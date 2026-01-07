const jwt = require('jsonwebtoken');
const userService = require('../services/userService');

const protect = async (req, res, next) => {
    let token;

    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        try {
            token = req.headers.authorization.split(' ')[1];
            const decoded = jwt.verify(token, process.env.JWT_SECRET);

            // Get user from Firestore service
            const user = await userService.findUserById(decoded.id);

            if (user) {
                // Remove password from user object
                const { password, ...userWithoutPassword } = user;
                req.user = userWithoutPassword;
                next();
            } else {
                res.status(401).json({ message: 'Not authorized, user not found' });
            }
        } catch (error) {
            console.error('Auth Middleware Error:', error);
            res.status(401).json({ message: 'Not authorized, token failed' });
        }
    }

    if (!token) {
        res.status(401).json({ message: 'Not authorized, no token' });
    }
};

const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        next();
    } else {
        console.log('Admin Access Denied. User:', req.user ? req.user.username : 'No User', 'Role:', req.user ? req.user.role : 'N/A');
        res.status(403).json({ message: 'Not authorized as admin' });
    }
};

module.exports = { protect, admin };
