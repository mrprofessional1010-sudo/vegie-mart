const jwt = require('jsonwebtoken');

const authMiddleware = (req, res, next) => {
    // 1. Get Token from Header
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.replace('Bearer ', '');

    if (!token) {
        return res.status(401).json({ success: false, message: 'Access Denied: No Token Provided' });
    }

    try {
        // 2. Verify Token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // 3. Attach User ID to Request
        req.userId = decoded.userId;
        req.userRole = decoded.role;

        next();
    } catch (error) {
        console.error("Token Verification Error:", error.message);
        res.status(401).json({ success: false, message: 'Invalid Token' });
    }
};

module.exports = authMiddleware;
