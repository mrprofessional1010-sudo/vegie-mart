const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');
const { 
    enforceDataIsolation, 
    validateResourceOwnership, 
    preventCrossUserAccess,
    sanitizeUserData 
} = require('../middleware/dataIsolationMiddleware');

// Apply data isolation to all user routes
router.use(authMiddleware);
router.use(enforceDataIsolation);
router.use(preventCrossUserAccess);

// Get user profile (isolated to current user only)
router.get('/profile', async (req, res) => {
    try {
        const user = await User.findById(req.userId).select('-password -currentChallenge');
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ 
            success: true, 
            user: sanitizeUserData(user)
        });
    } catch (error) {
        console.error('Get profile error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Update user profile (isolated to current user only)
router.put('/profile', async (req, res) => {
    try {
        const { name, phone } = req.body;
        
        // Only allow updating specific fields
        const allowedUpdates = { name, phone };
        
        const user = await User.findByIdAndUpdate(
            req.userId, 
            allowedUpdates, 
            { new: true, runValidators: true }
        ).select('-password -currentChallenge');

        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ 
            success: true, 
            user: sanitizeUserData(user),
            message: 'Profile updated successfully'
        });
    } catch (error) {
        console.error('Update profile error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Get user cart (isolated)
router.get('/cart', async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        
        if (!user) {
            return res.status(404).json({ success: false, message: 'User not found' });
        }

        res.json({ 
            success: true, 
            cart: user.cart || [],
            totalItems: user.cart?.length || 0
        });
    } catch (error) {
        console.error('Get cart error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Add item to cart (isolated)
router.post('/cart/add', async (req, res) => {
    try {
        const { productId, name, price, quantity = 1, unit, image } = req.body;
        
        if (!productId || !name || !price) {
            return res.status(400).json({ 
                success: false, 
                message: 'Product ID, name, and price are required' 
            });
        }

        const user = await User.findById(req.userId);
        
        // Check if item already exists in cart
        const existingItemIndex = user.cart.findIndex(
            item => item.productId === productId
        );

        if (existingItemIndex > -1) {
            // Update quantity
            user.cart[existingItemIndex].quantity += quantity;
        } else {
            // Add new item
            user.cart.push({
                id: `${productId}_${Date.now()}`, // Unique cart item ID
                productId,
                name,
                price,
                quantity,
                unit,
                image,
                addedAt: new Date()
            });
        }

        await user.save();

        res.json({ 
            success: true, 
            cart: user.cart,
            message: 'Item added to cart'
        });
    } catch (error) {
        console.error('Add to cart error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Update cart item quantity (isolated)
router.put('/cart/item/:itemId', validateResourceOwnership(), async (req, res) => {
    try {
        const { itemId } = req.params;
        const { quantity } = req.body;
        
        if (quantity < 0) {
            return res.status(400).json({ 
                success: false, 
                message: 'Quantity cannot be negative' 
            });
        }

        const user = req.isolatedUser;
        const itemIndex = user.cart.findIndex(item => item.id === itemId);
        
        if (itemIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Cart item not found' 
            });
        }

        if (quantity === 0) {
            // Remove item if quantity is 0
            user.cart.splice(itemIndex, 1);
        } else {
            // Update quantity
            user.cart[itemIndex].quantity = quantity;
        }

        await user.save();

        res.json({ 
            success: true, 
            cart: user.cart,
            message: quantity === 0 ? 'Item removed from cart' : 'Cart updated'
        });
    } catch (error) {
        console.error('Update cart error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Remove item from cart (isolated)
router.delete('/cart/item/:itemId', validateResourceOwnership(), async (req, res) => {
    try {
        const { itemId } = req.params;
        const user = req.isolatedUser;
        
        const itemIndex = user.cart.findIndex(item => item.id === itemId);
        
        if (itemIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Cart item not found' 
            });
        }

        user.cart.splice(itemIndex, 1);
        await user.save();

        res.json({ 
            success: true, 
            cart: user.cart,
            message: 'Item removed from cart'
        });
    } catch (error) {
        console.error('Remove cart item error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Clear entire cart (isolated)
router.delete('/cart', async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        user.cart = [];
        await user.save();

        res.json({ 
            success: true, 
            cart: [],
            message: 'Cart cleared'
        });
    } catch (error) {
        console.error('Clear cart error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Get user addresses (isolated)
router.get('/addresses', async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        
        res.json({ 
            success: true, 
            addresses: user.addresses || []
        });
    } catch (error) {
        console.error('Get addresses error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Add new address (isolated)
router.post('/addresses', async (req, res) => {
    try {
        const { name, phone, street, city, state, pincode, isDefault } = req.body;
        
        if (!name || !phone || !street || !city || !state || !pincode) {
            return res.status(400).json({ 
                success: false, 
                message: 'All address fields are required' 
            });
        }

        const user = await User.findById(req.userId);
        
        // If this is set as default, unset other defaults
        if (isDefault) {
            user.addresses.forEach(addr => addr.isDefault = false);
        }

        const newAddress = {
            id: `addr_${Date.now()}`,
            name,
            phone,
            street,
            city,
            state,
            pincode,
            isDefault: isDefault || user.addresses.length === 0, // First address is default
            createdAt: new Date()
        };

        user.addresses.push(newAddress);
        await user.save();

        res.json({ 
            success: true, 
            addresses: user.addresses,
            message: 'Address added successfully'
        });
    } catch (error) {
        console.error('Add address error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Update address (isolated)
router.put('/addresses/:addressId', validateResourceOwnership(), async (req, res) => {
    try {
        const { addressId } = req.params;
        const { name, phone, street, city, state, pincode, isDefault } = req.body;
        
        const user = req.isolatedUser;
        const addressIndex = user.addresses.findIndex(addr => addr.id === addressId);
        
        if (addressIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Address not found' 
            });
        }

        // If setting as default, unset others
        if (isDefault) {
            user.addresses.forEach(addr => addr.isDefault = false);
        }

        // Update address
        Object.assign(user.addresses[addressIndex], {
            name: name || user.addresses[addressIndex].name,
            phone: phone || user.addresses[addressIndex].phone,
            street: street || user.addresses[addressIndex].street,
            city: city || user.addresses[addressIndex].city,
            state: state || user.addresses[addressIndex].state,
            pincode: pincode || user.addresses[addressIndex].pincode,
            isDefault: isDefault !== undefined ? isDefault : user.addresses[addressIndex].isDefault
        });

        await user.save();

        res.json({ 
            success: true, 
            addresses: user.addresses,
            message: 'Address updated successfully'
        });
    } catch (error) {
        console.error('Update address error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

// Delete address (isolated)
router.delete('/addresses/:addressId', validateResourceOwnership(), async (req, res) => {
    try {
        const { addressId } = req.params;
        const user = req.isolatedUser;
        
        const addressIndex = user.addresses.findIndex(addr => addr.id === addressId);
        
        if (addressIndex === -1) {
            return res.status(404).json({ 
                success: false, 
                message: 'Address not found' 
            });
        }

        const wasDefault = user.addresses[addressIndex].isDefault;
        user.addresses.splice(addressIndex, 1);

        // If deleted address was default, make first remaining address default
        if (wasDefault && user.addresses.length > 0) {
            user.addresses[0].isDefault = true;
        }

        await user.save();

        res.json({ 
            success: true, 
            addresses: user.addresses,
            message: 'Address deleted successfully'
        });
    } catch (error) {
        console.error('Delete address error:', error);
        res.status(500).json({ success: false, message: 'Server Error' });
    }
});

module.exports = router;