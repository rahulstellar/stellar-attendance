const jwt = require('jsonwebtoken');
const userService = require('../services/userService');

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

        // Check if input is email
        const isEmail = username.includes('@');
        let user;

        if (isEmail) {
            user = await userService.findUserByEmail(username);
        } else {
            // Find by username without filtering by role initially
            user = await userService.findUserByUsername(username);
        }

        if (!user) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Check Role Match
        if (user.role !== role) {
            return res.status(401).json({
                message: `Account exists as ${user.role}. Please switch to ${user.role === 'admin' ? 'Admin' : 'Employee'} login.`
            });
        }

        // Check Password
        const isMatch = await userService.comparePassword(password, user.password);
        if (isMatch) {
            res.json({
                _id: user.id,
                employeeId: user.employeeId,
                username: user.username,
                name: user.name,
                email: user.email,
                role: user.role,
                batch: user.batch,
                token: generateToken(user.id)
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
        const user = await userService.findUserById(req.user.id);
        // Remove password from response
        const { password, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;
        const user = await userService.findUserById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const isMatch = await userService.comparePassword(currentPassword, user.password);

        if (isMatch) {
            await userService.updateUser(user.id, { password: newPassword });
            res.json({ message: 'Password updated successfully' });
        } else {
            res.status(401).json({ message: 'Invalid current password' });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Update user profile (Phone, Name, Email)
// @route   PUT /api/auth/profile
// @access  Private
const updateProfile = async (req, res) => {
    try {
        const { name, email, phone } = req.body;
        const user = await userService.findUserById(req.user.id);

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        const updates = {};
        if (name) updates.name = name;
        if (email) updates.email = email;
        if (phone) updates.phone = phone;

        const updatedUser = await userService.updateUser(user.id, updates);

        res.json({
            _id: updatedUser.id,
            employeeId: updatedUser.employeeId,
            username: updatedUser.username,
            name: updatedUser.name,
            email: updatedUser.email,
            phone: updatedUser.phone,
            role: updatedUser.role,
            batch: updatedUser.batch
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// ... import sendEmail
const sendEmail = require('../utils/sendEmail');

// @desc    Send OTP (Auto Register if new)
// @route   POST /api/auth/send-otp
// @access  Public
const sendOtp = async (req, res) => {
    try {
        let { email: identifier, username: inputUsername } = req.body;
        console.log(`[sendOtp] Request received. Identifier/Email: '${identifier}', Username: '${inputUsername}'`);

        let user;
        let emailToSend;

        if (identifier) {
            // New Flow: Priority on Email (identifier)
            // "username can be anything based on the mail id give send a otp"

            const isEmail = String(identifier).includes('@');
            if (isEmail) {
                user = await userService.findUserByEmail(identifier);
            }

            // If user not found by email (or identifier wasn't strictly an email), try username fallback
            if (!user) {
                const targetUsername = inputUsername || identifier;
                // If checking inputUsername, we are trusting it if email lookup failed
                user = await userService.findUserByUsername(targetUsername);
            }

            if (!user) {
                return res.status(404).json({ message: 'User not found' });
            }

            // Found a user. We proceed with THEIR email.
            emailToSend = user.email;

        } else if (inputUsername) {
            // Fallback if only username provided
            user = await userService.findUserByUsername(inputUsername);
            if (!user) return res.status(404).json({ message: 'User not found' });
            emailToSend = user.email;
        } else {
            return res.status(400).json({ message: 'Missing credentials' });
        }

        // Generate 6-digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        const otpExpire = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        await userService.updateUser(user.id, { otp, otpExpire });

        const message = `Your OTP for Stellar Attendance login is: ${otp}\n\nThis OTP is valid for 10 minutes.`;

        // Always log OTP to console for development/fallback
        console.log(`### LOGIN OTP ###\nTo: ${emailToSend}\nOTP: ${otp}\n#################`);

        try {
            await sendEmail({
                email: user.email,
                subject: 'Stellar Attendance Login OTP',
                message
            });

            res.json({ message: 'OTP sent to your email', email: user.email });
        } catch (err) {
            console.error('Email sending failed:', err.message);
            // Fallback: Return OTP in response so user can still login (Dev Mode)
            res.json({
                message: 'Email failed (Invalid Config). Using Dev Fallback.',
                warning: 'Email configuration issue: ' + err.message,
                // devOtp: otp, // Hidden per user request
                // email: user.email 
            });
        }

    } catch (error) {
        console.error('Send OTP Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify OTP (without login or reset)
// @route   POST /api/auth/verify-otp
// @access  Public
const verifyOtp = async (req, res) => {
    try {
        const { email, otp } = req.body;
        console.log(`Verifying OTP for ${email}: ${otp}`);

        const user = await userService.findUserByOtp(email, otp);

        if (!user) {
            console.log('OTP verification failed: User not found or OTP invalid/expired');
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        console.log('OTP verified successfully');
        res.json({ message: 'OTP verified' });
    } catch (error) {
        console.error('Verify OTP Error:', error);
        res.status(500).json({ message: error.message });
    }
};

// @desc    Verify OTP and Login
// @route   POST /api/auth/verify-otp-login
// @access  Public
const verifyOtpLogin = async (req, res) => {
    try {
        const { email, otp } = req.body;
        const user = await userService.findUserByOtp(email, otp);

        if (!user) {
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        // Clear OTP
        await userService.updateUser(user.id, { otp: null, otpExpire: null });

        res.json({
            _id: user.id,
            employeeId: user.employeeId,
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role,
            batch: user.batch,
            token: generateToken(user.id)
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// @desc    Reset Password with OTP
// @route   POST /api/auth/reset-password-otp
// @access  Public
const resetPasswordWithOtp = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const user = await userService.findUserByOtp(email, otp);

        if (!user) {
            console.log('Reset Password: User not found via OTP');
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }

        console.log(`Resetting password for user: ${user.username} (${user.id})`);

        await userService.updateUser(user.id, {
            password: newPassword,
            otp: null,
            otpExpire: null
        });

        console.log('Password update completed for:', user.username);

        const updatedUser = await userService.findUserById(user.id);

        res.json({
            _id: updatedUser.id,
            employeeId: user.employeeId,
            username: user.username,
            name: user.name,
            email: user.email,
            role: user.role,
            batch: user.batch,
            token: generateToken(user._id),
            message: 'Password reset successfully'
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

module.exports = { login, getMe, updatePassword, updateProfile, sendOtp, resetPasswordWithOtp, verifyOtp, verifyOtpLogin };
