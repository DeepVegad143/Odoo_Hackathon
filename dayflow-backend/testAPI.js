const axios = require('axios');

const testLogin = async () => {
    try {
        console.log('Testing Login API...');
        const response = await axios.post('http://localhost:5000/api/auth/login', {
            userId: 'HR_ADMIN_NEW',
            password: 'hrPass123!'
        });
        console.log('Response Status:', response.status);
        console.log('Response Data:', response.data);
        console.log('SUCCESS: Login working on running server.');
    } catch (error) {
        console.error('Login Failed!');
        if (error.response) {
            console.error('Status:', error.response.status);
            console.error('Data:', error.response.data);
        } else {
            console.error('Error:', error.message);
        }
    }
};

testLogin();
