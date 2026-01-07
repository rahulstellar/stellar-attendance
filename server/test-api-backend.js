const axios = require('axios');

const test = async () => {
    try {
        console.log('Testing Health Check...');
        const health = await axios.get('http://localhost:5000/api/health');
        console.log('Health:', health.data);

        console.log('\nTesting Login...');
        const login = await axios.post('http://localhost:5000/api/auth/login', {
            username: 'admin',
            password: 'admin',
            role: 'admin'
        });
        console.log('Login Success:', login.status);
    } catch (e) {
        console.error('Test Failed:', e.message);
        if (e.response) {
            console.error('Response Data:', e.response.data);
        }
    }
};

test();
