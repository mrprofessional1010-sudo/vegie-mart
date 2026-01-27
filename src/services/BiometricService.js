import { startRegistration, startAuthentication } from '@simplewebauthn/browser';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const BiometricService = {
    // Check if biometric is available
    isAvailable: async () => {
        if (!window.PublicKeyCredential) {
            return false;
        }
        
        try {
            // Check for platform authenticator (TouchID, FaceID, Windows Hello)
            const available = await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
            return available;
        } catch (error) {
            console.warn('Biometric availability check failed:', error);
            return false;
        }
    },

    // Get available biometric types
    getBiometricTypes: async () => {
        const types = [];
        
        if (!await BiometricService.isAvailable()) {
            return types;
        }

        // Check user agent for platform-specific biometrics
        const userAgent = navigator.userAgent.toLowerCase();
        
        if (userAgent.includes('mac') || userAgent.includes('iphone') || userAgent.includes('ipad')) {
            types.push('TouchID', 'FaceID');
        } else if (userAgent.includes('windows')) {
            types.push('Windows Hello');
        } else if (userAgent.includes('android')) {
            types.push('Fingerprint', 'Face Unlock');
        } else {
            types.push('Platform Authenticator');
        }

        return types;
    },

    // --- Registration ---

    registerBiometric: async (token) => {
        try {
            // 1. Get options from backend
            const resp = await fetch(`${API_URL}/api/auth/biometric/register-options`, {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            
            if (!resp.ok) {
                const error = await resp.json();
                throw new Error(error.message || 'Failed to get registration options');
            }
            
            const options = await resp.json();

            // 2. Browser calls authenticator (supports both fingerprint and face recognition)
            const registrationJSON = await startRegistration(options);

            // 3. Verify with backend
            const verifyResp = await fetch(`${API_URL}/api/auth/biometric/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ response: registrationJSON })
            });

            if (!verifyResp.ok) {
                const error = await verifyResp.json();
                throw new Error(error.message || 'Biometric registration failed');
            }

            const verification = await verifyResp.json();
            return verification;
        } catch (error) {
            console.error('Biometric registration error:', error);
            throw error;
        }
    },

    // --- Login ---

    loginBiometric: async (email) => {
        try {
            // 1. Get options
            const resp = await fetch(`${API_URL}/api/auth/biometric/login-options`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });

            if (!resp.ok) {
                const err = await resp.json();
                throw new Error(err.message || 'User not found or no biometric credentials');
            }

            const options = await resp.json();

            // 2. Browser calls authenticator (handles both fingerprint and face recognition)
            const authJSON = await startAuthentication(options);

            // 3. Verify
            const verifyResp = await fetch(`${API_URL}/api/auth/biometric/login`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, response: authJSON })
            });

            if (!verifyResp.ok) {
                const error = await verifyResp.json();
                throw new Error(error.message || 'Biometric verification failed');
            }

            const verification = await verifyResp.json();
            if (verification.success) {
                return {
                    user: verification.user,
                    token: verification.token
                };
            } else {
                throw new Error('Verification failed');
            }
        } catch (error) {
            console.error('Biometric login error:', error);
            throw error;
        }
    },

    // Check if user has biometric credentials
    hasBiometricCredentials: async (email) => {
        try {
            const resp = await fetch(`${API_URL}/api/auth/biometric/check`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email })
            });
            
            if (resp.ok) {
                const data = await resp.json();
                return data.hasCredentials || false;
            }
            return false;
        } catch (error) {
            console.warn('Failed to check biometric credentials:', error);
            return false;
        }
    }
};
