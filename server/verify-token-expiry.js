const axios = require('axios');
const jwt = require('jsonwebtoken');

const verifyToken = async () => {
    try {
        console.log('🔐 Logging in to get a fresh token...');
        const response = await axios.post('http://localhost:5000/api/auth/login', {
            username: 'rahul',
            password: 'password',
            role: 'employee'
        });

        const token = response.data.token;
        console.log('✅ Token received.');

        const decoded = jwt.decode(token);
        if (!decoded || !decoded.exp) {
            console.error('❌ Failed to decode token or no expiration claim found.');
            return;
        }

        const expDate = new Date(decoded.exp * 1000); // JWT exp is in seconds
        const nowDate = new Date();

        const diffDays = Math.round((expDate - nowDate) / (1000 * 60 * 60 * 24));

        console.log('\n--- Token Analysis ---');
        console.log(`Issued At:  ${nowDate.toLocaleString()}`);
        console.log(`Expires At: ${expDate.toLocaleString()}`);
        console.log(`Duration:   ~${diffDays} days`);

        if (diffDays >= 29) {
            console.log('\n✅ TEST PASSED: Token is valid for 30 days.');
        } else {
            console.log('\n❌ TEST FAILED: Token duration is incorrect.');
        }

    } catch (error) {
        console.error('Login failed:', error.message);
    }
};

verifyToken();
