const express = require('express');
const router = express.Router();
const Order = require('../models/Order');
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { 
    enforceDataIsolation, 
    validateResourceOwnership, 
    preventCrossUserAccess,
    enforceRoleBasedAccess 
} = require('../middleware/dataIsolationMiddleware');

// Apply data isolation to all order routes
router.use(authMiddleware);
router.use(enforceDataIsolation);
router.use(preventCrossUserAccess);

// Get user's orders (isolated to current user)
router.get('/', async (req, res) => {
    try {
        const { page = 1, limit = 10, status } = req.query;
        const skip = (page - 1) * limit;
        
        const filter = {};
        if (status) filter.status = status;
        
        // Use static method that enforces data isolation
        const orders = await Order.findByUser(req.userId, {
            filter,
            sort: { createdAt: -1 },
            limit: parseInt(limit),
            skip: parseInt(skip)
        });
        
        const total = await Order.countDocuments({ userId: req.userId, ...filter });
        
        res.json({
            success: true,
            orders,
            pagination: {
                page: parseInt(page),
                limit: parseInt(limit),
                total,
                pages: Math.ceil(total / limit)
            }
        });
    } catch (error) {
        console.error('Get orders error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Get specific order (isolated to current user)
router.get('/:orderId', async (req, res) => {
    try {
        const { orderId } = req.params;
        
        const order = await Order.findOne({ 
            _id: orderId, 
            userId: req.userId // Data isolation: only user's orders
        });
        
        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Order not found' 
            });
        }
        
        res.json({ success: true, order });
    } catch (error) {
        console.error('Get order error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Create new order (isolated to current user)
router.post('/', async (req, res) => {
    try {
        const { 
            items, 
            deliveryAddress, 
            paymentMethod, 
            customerNotes,
            subtotal,
            tax = 0,
            deliveryFee = 0,
            discount = 0
        } = req.body;
        
        if (!items || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Order items are required' 
            });
        }
        
        if (!deliveryAddress || !paymentMethod) {
            return res.status(400).json({ 
                success: false, 
                message: 'Delivery address and payment method are required' 
            });
        }
        
        // Calculate total
        const total = subtotal + tax + deliveryFee - discount;
        
        // Create order with data isolation (userId automatically set)
        const order = new Order({
            userId: req.userId, // Explicit data isolation
            items: items.map(item => ({
                ...item,
                subtotal: item.price * item.quantity
            })),
            deliveryAddress,
            paymentMethod,
            customerNotes,
            subtotal,
            tax,
            deliveryFee,
            discount,
            total,
            estimatedDelivery: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000) // 3 days
        });
        
        await order.save();
        
        // Clear user's cart after successful order
        const user = await User.findById(req.userId);
        user.cart = [];
        await user.save();
        
        res.status(201).json({
            success: true,
            order,
            message: 'Order created successfully'
        });
    } catch (error) {
        console.error('Create order error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Update order status (only for order owner or admin)
router.put('/:orderId/status', async (req, res) => {
    try {
        const { orderId } = req.params;
        const { status } = req.body;
        
        const validStatuses = ['pending', 'confirmed', 'processing', 'shipped', 'delivered', 'cancelled'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Invalid status' 
            });
        }
        
        const order = await Order.findOne({ 
            _id: orderId, 
            userId: req.userId // Data isolation
        });
        
        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Order not found' 
            });
        }
        
        // Users can only cancel their own orders
        if (req.userRole === 'buyer' && status !== 'cancelled') {
            return res.status(403).json({ 
                success: false, 
                message: 'Buyers can only cancel orders' 
            });
        }
        
        order.status = status;
        
        // Set delivery timestamp if delivered
        if (status === 'delivered') {
            order.deliveredAt = new Date();
        }
        
        await order.save();
        
        res.json({
            success: true,
            order,
            message: `Order ${status} successfully`
        });
    } catch (error) {
        console.error('Update order status error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Cancel order (only order owner)
router.put('/:orderId/cancel', async (req, res) => {
    try {
        const { orderId } = req.params;
        const { reason } = req.body;
        
        const order = await Order.findOne({ 
            _id: orderId, 
            userId: req.userId // Data isolation
        });
        
        if (!order) {
            return res.status(404).json({ 
                success: false, 
                message: 'Order not found' 
            });
        }
        
        // Check if order can be cancelled
        if (['delivered', 'cancelled'].includes(order.status)) {
            return res.status(400).json({ 
                success: false, 
                message: 'Order cannot be cancelled' 
            });
        }
        
        order.status = 'cancelled';
        order.customerNotes = reason ? `Cancelled: ${reason}` : 'Cancelled by customer';
        
        await order.save();
        
        res.json({
            success: true,
            order,
            message: 'Order cancelled successfully'
        });
    } catch (error) {
        console.error('Cancel order error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Get order statistics (isolated to current user)
router.get('/stats/summary', async (req, res) => {
    try {
        const stats = await Order.aggregate([
            { $match: { userId: req.userId } }, // Data isolation
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 },
                    totalAmount: { $sum: '$total' }
                }
            }
        ]);
        
        const totalOrders = await Order.countDocuments({ userId: req.userId });
        const totalSpent = await Order.aggregate([
            { $match: { userId: req.userId, status: { $ne: 'cancelled' } } },
            { $group: { _id: null, total: { $sum: '$total' } } }
        ]);
        
        res.json({
            success: true,
            stats: {
                totalOrders,
                totalSpent: totalSpent[0]?.total || 0,
                byStatus: stats.reduce((acc, stat) => {
                    acc[stat._id] = {
                        count: stat.count,
                        totalAmount: stat.totalAmount
                    };
                    return acc;
                }, {})
            }
        });
    } catch (error) {
        console.error('Get order stats error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Seller routes (for sellers to manage their orders)
router.get('/seller/orders', 
    enforceRoleBasedAccess(['seller']), 
    async (req, res) => {
        try {
            const { page = 1, limit = 10, status } = req.query;
            const skip = (page - 1) * limit;
            
            const filter = {};
            if (status) filter.status = status;
            
            // Sellers can only see orders for their products
            const orders = await Order.findBySeller(req.userId, {
                filter,
                sort: { createdAt: -1 },
                limit: parseInt(limit),
                skip: parseInt(skip)
            });
            
            const total = await Order.countDocuments({ sellerId: req.userId, ...filter });
            
            res.json({
                success: true,
                orders,
                pagination: {
                    page: parseInt(page),
                    limit: parseInt(limit),
                    total,
                    pages: Math.ceil(total / limit)
                }
            });
        } catch (error) {
            console.error('Get seller orders error:', error);
            res.status(500).json({ success: false, message: 'Server Error' });
        }
    }
);

module.exports = router;