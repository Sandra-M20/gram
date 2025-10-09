import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testAdminPanel() {
  try {
    console.log('🧪 Testing Admin Panel API...\n');

    // First login as admin
    console.log('1️⃣ Logging in as admin...');
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      phone: '9000000001',
      password: 'admin123'
    });
    
    const token = loginResponse.data.token;
    console.log('✅ Admin logged in successfully!\n');

    // Get all users from admin endpoint
    console.log('2️⃣ Fetching all users from admin panel...');
    const usersResponse = await axios.get(`${API_URL}/admin/users`, {
      headers: { Authorization: `Bearer ${token}` }
    });

    const users = usersResponse.data;
    console.log(`✅ Found ${users.length} user(s) in admin panel:\n`);
    
    users.forEach((user, index) => {
      console.log(`${index + 1}. ${user.name}`);
      console.log(`   Phone: ${user.phone}`);
      console.log(`   Email: ${user.email || 'N/A'}`);
      console.log(`   Role: ${user.role}`);
      console.log(`   Created: ${new Date(user.createdAt).toLocaleString()}`);
      console.log('');
    });

    console.log('🎉 Admin panel is working correctly!');
    console.log('\n💡 If users are not showing in your frontend admin panel,');
    console.log('   the issue is likely in the frontend code, not the backend.');

  } catch (error) {
    console.error('❌ Error:', error.response?.data || error.message);
  }
}

testAdminPanel();
