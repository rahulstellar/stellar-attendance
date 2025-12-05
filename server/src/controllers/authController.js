const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Generate JWT Token
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRE
    });
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res) => {
    try {
        const { username, password, role } = req.body;

        // Find user
        const user = await User.findOne({ username, role });

        if (user && (await user.matchPassword(password))) {
            res.json({
                _id: user._id,
                employeeId: user.employeeId,
                username: user.username,
                name: user.name,
                email: user.email,
                role: user.role,
                batch: user.batch,
                token: generateToken(user._id)
            });
        } else {
            res.status(401).json({ message: 'Invalid credentials' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Get current user
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = async (req, res) => {
    try {
        console.log('Update Password Request:', req.body);
        console.log('User from Token:', req.user);

        const { currentPassword, newPassword } = req.body;
        const user = await User.findById(req.user._id);

        if (!user) {
            console.log('User not found');
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await user.matchPassword(currentPassword);
        console.log('Password match:', isMatch);

        if (isMatch) {
            user.password = newPassword;
            await user.save();
            console.log('Password updated successfully');
            res.json({ message: 'Password updated successfully' });
        } else {
            console.log('Invalid current password');
            res.status(401).json({ message: 'Invalid current password' });
        }
    } catch (error) {
        console.error('Update Password Error:', error);
        res.status(500).json({ message: error.message });
    }
};

module.exports = { login, getMe, updatePassword };
