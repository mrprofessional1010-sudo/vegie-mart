const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    googleId: {
        type: String,
        unique: true,
        sparse: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: function () { return this.authProvider === 'email'; }
    },
    authProvider: {
        type: String,
        enum: ['google', 'phone', 'email'],
        default: 'email'
    },
    name: {
        type: String
    },
    picture: {
        type: String
    },
    role: {
        type: String,
        enum: ['buyer', 'seller'],
        default: 'buyer'
    },
    phone: {
        type: String,
        sparse: true
    },
    isVerified: {
        type: Boolean,
        default: false
    },
    requiresBiometricAuth: {
        type: Boolean,
        default: false
    },
    // Biometric Credentials (WebAuthn)
    biometricCredentials: [{
        credentialId: { type: String, required: true },
        publicKey: { type: String, required: true }, // stored as base64
        counter: { type: Number, default: 0 },
        deviceInfo: String,
        registeredAt: { type: Date, default: Date.now },
        lastUsed: { type: Date }
    }],
    currentChallenge: { type: String }, // Temporary storage for WebAuthn challenge

    createdAt: {
        type: Date,
        default: Date.now
    },
    lastLogin: {
        type: Date,
        default: Date.now
    },
    // Data Isolation Fields
    cart: [{
        _id: false,
        id: String,
        productId: { type: String },
        name: String,
        price: Number,
        quantity: Number,
        unit: String,
        image: String,
        addedAt: { type: Date, default: Date.now }
    }],
    orders: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order'
    }],
    addresses: [{
        _id: false,
        id: String,
        name: String,
        phone: String,
        street: String,
        city: String,
        state: String,
        pincode: String,
        isDefault: { type: Boolean, default: false },
        createdAt: { type: Date, default: Date.now }
    }]
});

module.exports = mongoose.model('User', UserSchema);
