const express = require('express');
const router = express.Router();
const { login, getMe, updatePassword, updateProfile, sendOtp, resetPasswordWithOtp, verifyOtp, verifyOtpLogin } = require('../controllers/authController');
const { protect } = require('../middleware/auth');

router.post('/login', login);
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);
router.put('/profile', protect, updateProfile);
router.post('/send-otp', sendOtp);
router.post('/verify-otp', verifyOtp);
router.post('/verify-otp-login', verifyOtpLogin);
router.post('/reset-password-otp', resetPasswordWithOtp);

module.exports = router;
