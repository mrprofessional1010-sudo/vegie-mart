const User = require('../models/User');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const {
    generateRegistrationOptions,
    verifyRegistrationResponse,
    generateAuthenticationOptions,
    verifyAuthenticationResponse,
} = require('@simplewebauthn/server');

// Constants
const RP_NAME = process.env.WEBAUTHN_RP_NAME || 'Vegir Mart';
const RP_ID = process.env.WEBAUTHN_RP_ID || 'localhost';
const ORIGIN = process.env.WEBAUTHN_ORIGIN || 'http://localhost:5173';
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_change_me_in_prod';

// Helper: Generate JWT
const generateToken = (user) => {
    return jwt.sign(
        { userId: user._id, email: user.email, role: user.role },
        JWT_SECRET,
        { expiresIn: '7d' }
    );
};

// --- Standard Auth ---

exports.register = async (req, res) => {
    try {
        const { email, password, name, role, phone } = req.body;

        // Check existing
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ success: false, message: 'User already exists' });

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        user = new User({
            email,
            password: hashedPassword,
            name,
            role: role || 'buyer',
            phone,
            authProvider: 'email',
            isVerified: false, // Will be set to true after biometric setup
            requiresBiometricAuth: true // New field to enforce biometric authentication
        });

        await user.save();

        const token = generateToken(user);

        res.status(201).json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                biometricCredentials: [],
                requiresBiometricAuth: true
            }
        });
    } catch (error) {
        console.error('Register Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ success: false, message: 'Invalid credentials' });

        if (user.authProvider === 'email' && !user.password) {
            return res.status(400).json({ success: false, message: 'Please login with your social account' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid credentials' });

        user.lastLogin = Date.now();
        await user.save();

        const token = generateToken(user);

        res.json({
            success: true,
            token,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                role: user.role,
                image: user.picture,
                biometricCredentials: user.biometricCredentials // Frontend checks this to show prompt
            }
        });
    } catch (error) {
        console.error('Login Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// Verify password for multi-factor authentication
exports.verifyPassword = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) return res.status(400).json({ success: false, message: 'Invalid credentials' });

        if (user.authProvider === 'email' && !user.password) {
            return res.status(400).json({ success: false, message: 'Please login with your social account' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ success: false, message: 'Invalid credentials' });

        res.json({
            success: true,
            message: 'Password verified'
        });
    } catch (error) {
        console.error('Password Verification Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// --- Biometric Auth (WebAuthn) ---

// Check if user has biometric credentials
exports.checkBiometricCredentials = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        const hasCredentials = user.biometricCredentials && user.biometricCredentials.length > 0;
        res.json({ success: true, hasCredentials });
    } catch (error) {
        console.error('Check Biometric Credentials Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 1. Register Start
exports.registerBiometricStart = async (req, res) => {
    try {
        // user is already authenticated via JWT (middleware)
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        // Exclude existing credentials
        const excludeCredentials = user.biometricCredentials.map(cred => ({
            id: Buffer.from(cred.credentialId, 'base64'),
            type: 'public-key',
            // optional: transports
        }));

        const options = await generateRegistrationOptions({
            rpName: RP_NAME,
            rpID: RP_ID,
            userID: user._id.toString(),
            userName: user.email,
            userDisplayName: user.name || user.email,
            attestationType: 'none',
            excludeCredentials,
            authenticatorSelection: {
                residentKey: 'preferred',
                userVerification: 'required',
                authenticatorAttachment: 'platform' // Forces TouchID/FaceID if available
            },
        });

        // Save challenge to DB (needed for verification)
        user.currentChallenge = options.challenge;
        await user.save();

        res.json(options);
    } catch (error) {
        console.error('Biometric Register Start Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 2. Register Verify
exports.registerBiometricVerify = async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const { response } = req.body; // Credential from frontend
        const expectedChallenge = user.currentChallenge;

        if (!expectedChallenge) return res.status(400).json({ success: false, message: 'No challenge found' });

        const verification = await verifyRegistrationResponse({
            response,
            expectedChallenge,
            expectedOrigin: ORIGIN,
            expectedRPID: RP_ID,
        });

        if (verification.verified && verification.registrationInfo) {
            const { credentialID, credentialPublicKey, counter } = verification.registrationInfo;

            // Save credential
            const newCredential = {
                credentialId: Buffer.from(credentialID).toString('base64'), // SimpleWebAuthn usually returns Uint8Array or Buffer
                publicKey: Buffer.from(credentialPublicKey).toString('base64'),
                counter,
                deviceInfo: req.get('User-Agent') || 'Unknown Device'
            };

            user.biometricCredentials.push(newCredential);
            user.currentChallenge = undefined; // Clear challenge
            user.isVerified = true; // Mark account as fully verified after biometric setup
            user.requiresBiometricAuth = true; // Ensure biometric auth is required
            await user.save();

            res.json({ success: true, verified: true });
        } else {
            res.status(400).json({ success: false, verified: false, message: 'Verification failed' });
        }

    } catch (error) {
        console.error('Biometric Register Verify Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 3. Login Start
exports.loginBiometricStart = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const options = await generateAuthenticationOptions({
            rpID: RP_ID,
            allowCredentials: user.biometricCredentials.map(cred => ({
                id: Buffer.from(cred.credentialId, 'base64'), // Convert back to Buffer
                type: 'public-key',
            })),
            userVerification: 'required',
        });

        user.currentChallenge = options.challenge;
        await user.save();

        res.json(options);
    } catch (error) {
        console.error('Biometric Login Start Error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
};

// 4. Login Verify
exports.loginBiometricVerify = async (req, res) => {
    try {
        const { email, response } = req.body;
        const user = await User.findOne({ email });

        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        const expectedChallenge = user.currentChallenge;
        if (!expectedChallenge) return res.status(400).json({ success: false, message: 'No challenge pending' });

        // Find the credential involved
        const credentialId = response.id;
        const dbCredential = user.biometricCredentials.find(c => 
            c.credentialId === Buffer.from(credentialId).toString('base64')
        );

        if (!dbCredential) {
            return res.status(400).json({ success: false, message: 'Credential not registered' });
        }

        const verification = await verifyAuthenticationResponse({
            response,
            expectedChallenge,
            expectedOrigin: ORIGIN,
            expectedRPID: RP_ID,
            authenticator: {
                credentialID: Buffer.from(dbCredential.credentialId, 'base64'),
                credentialPublicKey: Buffer.from(dbCredential.publicKey, 'base64'),
                counter: dbCredential.counter,
            },
        });

        if (verification.verified) {
            // Update counter
            const { newCounter } = verification.authenticationInfo;
            dbCredential.counter = newCounter;
            dbCredential.lastUsed = new Date();
            user.currentChallenge = undefined;
            user.lastLogin = Date.now();
            await user.save();

            const token = generateToken(user);

            res.json({
                success: true,
                token,
                user: {
                    id: user._id,
                    name: user.name,
                    email: user.email,
                    role: user.role,
                    biometricCredentials: user.biometricCredentials
                }
            });
        } else {
            res.status(400).json({ success: false, verified: false });
        }

    } catch (error) {
        console.error('Biometric Login Verify Error:', error);
        res.status(500).json({ success: false, message: 'Verification failed' });
    }
};
