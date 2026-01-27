const mongoose = require('mongoose');

const OrderSchema = new mongoose.Schema({
    // Data Isolation: Every order belongs to a specific user
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true // Index for faster queries
    },
    
    // Order Details
    orderNumber: {
        type: String,
        unique: true,
        required: true
    },
    
    status: {
        type: String,
        enum: ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'],
        default: 'pending'
    },
    
    // Items in the order (snapshot at time of order)
    items: [{
        productId: { type: String, required: true },
        name: { type: String, required: true },
        price: { type: Number, required: true },
        quantity: { type: Number, required: true },
        unit: String,
        image: String,
        subtotal: { type: Number, required: true }
    }],
    
    // Pricing
    subtotal: { type: Number, required: true },
    tax: { type: Number, default: 0 },
    deliveryFee: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },
    total: { type: Number, required: true },
    
    // Delivery Information (snapshot at time of order)
    deliveryAddress: {
        name: { type: String, required: true },
        phone: { type: String, required: true },
        street: { type: String, required: true },
        city: { type: String, required: true },
        state: { type: String, required: true },
        pincode: { type: String, required: true }
    },
    
    // Payment Information
    paymentMethod: {
        type: String,
        enum: ['cash', 'upi', 'card', 'wallet'],
        required: true
    },
    
    paymentStatus: {
        type: String,
        enum: ['pending', 'paid', 'failed', 'refunded'],
        default: 'pending'
    },
    
    // Timestamps
    orderDate: { type: Date, default: Date.now },
    estimatedDelivery: Date,
    deliveredAt: Date,
    
    // Tracking
    trackingNumber: String,
    
    // Notes
    customerNotes: String,
    adminNotes: String,
    
    // Seller Information (for multi-vendor support)
    sellerId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
    }
}, {
    timestamps: true
});

// Indexes for data isolation and performance
OrderSchema.index({ userId: 1, createdAt: -1 });
OrderSchema.index({ userId: 1, status: 1 });
OrderSchema.index({ orderNumber: 1 });
OrderSchema.index({ sellerId: 1, createdAt: -1 });

// Generate order number
OrderSchema.pre('save', async function(next) {
    if (this.isNew && !this.orderNumber) {
        const count = await mongoose.model('Order').countDocuments();
        this.orderNumber = `VM${Date.now().toString().slice(-6)}${(count + 1).toString().padStart(3, '0')}`;
    }
    next();
});

// Static method to find orders by user (enforces data isolation)
OrderSchema.statics.findByUser = function(userId, options = {}) {
    return this.find({ userId, ...options.filter })
        .sort(options.sort || { createdAt: -1 })
        .limit(options.limit || 50)
        .skip(options.skip || 0);
};

// Static method to find orders by seller (for seller dashboard)
OrderSchema.statics.findBySeller = function(sellerId, options = {}) {
    return this.find({ sellerId, ...options.filter })
        .sort(options.sort || { createdAt: -1 })
        .limit(options.limit || 50)
        .skip(options.skip || 0);
};

// Instance method to check if user owns this order
OrderSchema.methods.isOwnedBy = function(userId) {
    return this.userId.toString() === userId.toString();
};

// Instance method to check if seller owns this order
OrderSchema.methods.isSoldBy = function(sellerId) {
    return this.sellerId && this.sellerId.toString() === sellerId.toString();
};

module.exports = mongoose.model('Order', OrderSchema);