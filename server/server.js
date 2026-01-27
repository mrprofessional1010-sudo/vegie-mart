require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { OAuth2Client } = require('google-auth-library');
const jwt = require('jsonwebtoken');
const User = require('./models/User');
const authMiddleware = require('./middleware/authMiddleware');

const app = express();

// Middleware
app.use(cors({
    origin: [
        'https://vegi-mart.netlify.app',
        'http://localhost:5173',
        'http://localhost:3000',
        'http://localhost:5174', // Additional Vite port
        'http://127.0.0.1:5173'  // Alternative localhost
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

// Add preflight handling
app.options('*', cors());

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Environment Variables
const PORT = process.env.PORT || 5000;
const CLIENT_ID = process.env.GOOGLE_CLIENT_ID || "708406310304-keaer54dmcjfq49onrs776e8v6iqhm5f.apps.googleusercontent.com";
const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_change_me_in_prod';

// Validate required environment variables
if (!CLIENT_ID) {
    console.error('GOOGLE_CLIENT_ID is required');
    process.exit(1);
}

const client = new OAuth2Client(CLIENT_ID);

// Database Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const orderRoutes = require('./routes/orderRoutes');

app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/orders', orderRoutes);

app.get('/', (req, res) => {
    res.json({
        message: 'Vegir Mart Backend is Running (MongoDB)',
        status: 'healthy',
        timestamp: new Date().toISOString(),
        googleClientId: CLIENT_ID ? 'configured' : 'missing'
    });
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'healthy',
        timestamp: new Date().toISOString(),
        services: {
            mongodb: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected',
            googleAuth: CLIENT_ID ? 'configured' : 'missing'
        }
    });
});

// Google Auth Endpoint
app.post('/api/auth/google/login', async (req, res) => {
    const { token, role } = req.body;

    if (!token) {
        return res.status(400).json({
            success: false,
            message: 'Google token is required'
        });
    }

    try {
        // 1. Verify Google Token
        const ticket = await client.verifyIdToken({
            idToken: token,
            audience: CLIENT_ID,
        });
        const payload = ticket.getPayload();

        const { sub: googleId, email, name, picture } = payload;

        // 2. Find or Create User (MongoDB)
        let user = await User.findOne({ email });

        if (user) {
            // Update existing user
            user.googleId = googleId;
            user.picture = picture;
            // Only update name if missing
            if (!user.name) user.name = name;
            user.lastLogin = Date.now();
            await user.save();
        } else {
            // Create new user
            user = new User({
                googleId,
                email,
                name,
                picture,
                role: role || 'buyer',
                isVerified: false, // Will be set to true after biometric setup
                authProvider: 'google',
                requiresBiometricAuth: true // Enforce biometric auth for Google users too
            });
            await user.save();
        }

        // 3. Generate JWT
        const jwtToken = jwt.sign(
            { userId: user._id, email: user.email, role: user.role },
            JWT_SECRET,
            { expiresIn: '7d' }
        );

        // 4. Return Response
        res.status(200).json({
            success: true,
            token: jwtToken,
            user: {
                id: user._id,
                name: user.name,
                email: user.email,
                picture: user.picture,
                role: user.role,
                biometricCredentials: user.biometricCredentials || [],
                requiresBiometricAuth: user.requiresBiometricAuth || false,
                isNewUser: false
            }
        });

    } catch (error) {
        console.error('Google Auth Error:', error.message);

        // More specific error handling
        if (error.message.includes('Token used too early')) {
            return res.status(401).json({
                success: false,
                message: 'Google token is not yet valid. Please try again.',
            });
        }

        if (error.message.includes('Token used too late')) {
            return res.status(401).json({
                success: false,
                message: 'Google token has expired. Please sign in again.',
            });
        }

        if (error.message.includes('Invalid token')) {
            return res.status(401).json({
                success: false,
                message: 'Invalid Google token. Please try signing in again.',
            });
        }

        res.status(500).json({
            success: false,
            message: 'Google authentication failed. Please try again.',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// --- Legacy Protected Data Routes (Deprecated - use /api/user routes instead) ---

// Get User Cart (Legacy - use /api/user/cart instead)
app.get('/api/cart', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ success: false, message: 'User not found' });

        res.json({ success: true, cart: user.cart || [] });
    } catch (error) {
        console.error("Cart Fetch Error:", error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Update Cart (Legacy - use /api/user/cart/add instead)
app.post('/api/cart', authMiddleware, async (req, res) => {
    try {
        const { item } = req.body; // Expects item object
        const user = await User.findById(req.userId);

        // Data Isolation: Only modify current user's cart
        const existingItemIndex = user.cart.findIndex(c => c.id === item.id || c.productId === item.id);

        if (existingItemIndex > -1) {
            // Update quantity
            user.cart[existingItemIndex].quantity += (item.quantity || 1);
        } else {
            // Add new
            const newItem = {
                ...item,
                productId: item.id, // Ensure ID is saved as reference
                addedAt: new Date()
            };
            user.cart.push(newItem);
        }

        await user.save();
        res.json({ success: true, cart: user.cart });
    } catch (error) {
        console.error("Cart Add Error:", error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Clear Cart (Legacy - use /api/user/cart instead)
app.delete('/api/cart', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        // Data Isolation: Only clear current user's cart
        user.cart = [];
        await user.save();
        res.json({ success: true, cart: [] });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
