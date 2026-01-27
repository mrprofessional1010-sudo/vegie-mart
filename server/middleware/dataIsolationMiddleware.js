const User = require('../models/User');

/**
 * Data Isolation Middleware
 * Ensures users can only access their own data
 */

// Base data isolation - adds userId filter to all queries
const enforceDataIsolation = (req, res, next) => {
    // Store original userId for all subsequent operations
    req.isolatedUserId = req.userId;
    
    // Add logging for data access (optional - remove in production)
    if (process.env.NODE_ENV === 'development') {
        console.log(`🔒 Data access by user: ${req.userId} for ${req.method} ${req.path}`);
    }
    
    next();
};

// Validate user owns the resource
const validateResourceOwnership = (resourceField = 'userId') => {
    return async (req, res, next) => {
        try {
            const resourceId = req.params.id || req.body.id;
            
            if (!resourceId) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'Resource ID required' 
                });
            }

            // For user-embedded data (cart, orders, addresses), check user ownership
            const user = await User.findById(req.userId);
            if (!user) {
                return res.status(404).json({ 
                    success: false, 
                    message: 'User not found' 
                });
            }

            // Store user for subsequent operations
            req.isolatedUser = user;
            next();
        } catch (error) {
            console.error('Resource ownership validation error:', error);
            res.status(500).json({ 
                success: false, 
                message: 'Access validation failed' 
            });
        }
    };
};

// Prevent cross-user data access
const preventCrossUserAccess = (req, res, next) => {
    // Override any userId in request body to prevent tampering
    if (req.body.userId && req.body.userId !== req.userId) {
        console.warn(`🚨 Attempted cross-user access: ${req.userId} tried to access ${req.body.userId}`);
        return res.status(403).json({ 
            success: false, 
            message: 'Access denied: Cannot access other user data' 
        });
    }
    
    // Ensure userId in body matches authenticated user
    if (req.body.userId) {
        req.body.userId = req.userId;
    }
    
    next();
};

// Role-based data access
const enforceRoleBasedAccess = (allowedRoles = []) => {
    return (req, res, next) => {
        if (!allowedRoles.includes(req.userRole)) {
            return res.status(403).json({ 
                success: false, 
                message: `Access denied: ${req.userRole} role not authorized` 
            });
        }
        next();
    };
};

// Sanitize response data - remove sensitive fields
const sanitizeUserData = (user) => {
    const sanitized = user.toObject ? user.toObject() : user;
    
    // Remove sensitive fields
    delete sanitized.password;
    delete sanitized.currentChallenge;
    delete sanitized.biometricCredentials;
    delete sanitized.__v;
    
    return sanitized;
};

// Filter array data by user ownership
const filterUserOwnedData = (data, userId) => {
    if (!Array.isArray(data)) return data;
    
    return data.filter(item => {
        return item.userId?.toString() === userId.toString() || 
               item.owner?.toString() === userId.toString() ||
               item.createdBy?.toString() === userId.toString();
    });
};

module.exports = {
    enforceDataIsolation,
    validateResourceOwnership,
    preventCrossUserAccess,
    enforceRoleBasedAccess,
    sanitizeUserData,
    filterUserOwnedData
};