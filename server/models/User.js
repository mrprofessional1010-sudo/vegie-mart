const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    googleId: {
        type: String,
        unique: true,
        sparse: true // Allows users without googleId (e.g. phone users)
    },
    email: {
        type: String,
        required: true,
        unique: true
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
    authProvider: {
        type: String,
        enum: ['google', 'phone', 'email'],
        default: 'email'
    },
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
        _id: false, // Don't create ID for subdoc if purely a container
        id: String, // Allow frontend ID if passed, or rely on product ID
        productId: { type: String }, // Storing as String/Number or potentially ObjectId if you have a Product model. 
        // NOTE: If Product model exists, use: { type: mongoose.Schema.Types.ObjectId, ref: 'Product' }
        // For now, using loose schema to match frontend data structure which might be simple ID
        name: String,
        price: Number,
        quantity: Number,
        unit: String,
        image: String
    }],
    orders: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Order' // Assuming we will create an Order model later
    }],
    addresses: [{
        name: String,
        phone: String,
        street: String,
        city: String,
        state: String,
        pincode: String,
        isDefault: { type: Boolean, default: false }
    }]
});

module.exports = mongoose.model('User', UserSchema);
