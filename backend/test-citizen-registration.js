import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testCitizenRegistration() {
  console.log('🧪 Testing Citizen Registration...\n');

  try {
    // Test 1: Register a new citizen
    console.log('1️⃣ Registering new citizen...');
    const registerData = {
      name: 'Rajesh Kumar',
      phone: '9876543210',
      password: 'test123456',
      email: 'rajesh@example.com',
      role: 'citizen'
    };

    const registerResponse = await axios.post(`${API_URL}/auth/register`, registerData);
    console.log('✅ Registration successful!');
    console.log('Token:', registerResponse.data.token.substring(0, 20) + '...');
    console.log('User:', registerResponse.data.user);
    console.log('');

    // Test 2: Try to register with same phone (should fail)
    console.log('2️⃣ Testing duplicate phone number...');
    try {
      await axios.post(`${API_URL}/auth/register`, registerData);
      console.log('❌ Should have failed but didn\'t!');
    } catch (error) {
      console.log('✅ Correctly rejected duplicate:', error.response.data.message);
    }
    console.log('');

    // Test 3: Login with the registered user
    console.log('3️⃣ Testing login...');
    const loginData = {
      phone: '9876543210',
      password: 'test123456'
    };

    const loginResponse = await axios.post(`${API_URL}/auth/login`, loginData);
    console.log('✅ Login successful!');
    console.log('Token:', loginResponse.data.token.substring(0, 20) + '...');
    console.log('User:', loginResponse.data.user);
    console.log('');

    // Test 4: Get profile
    console.log('4️⃣ Testing profile retrieval...');
    const token = loginResponse.data.token;
    const profileResponse = await axios.get(`${API_URL}/auth/profile`, {
      headers: { Authorization: `Bearer ${token}` }
    });
    console.log('✅ Profile retrieved!');
    console.log('Profile:', profileResponse.data);
    console.log('');

    console.log('🎉 All tests passed!');

  } catch (error) {
    console.error('❌ Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testCitizenRegistration();
