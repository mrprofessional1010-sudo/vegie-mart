// Simple authentication test script
// Run with: node test-auth.js

const API_URL = 'http://localhost:5000';

async function testAuthEndpoints() {
    console.log('🧪 Testing Authentication Endpoints...\n');

    // Test 1: Server Health Check
    try {
        const response = await fetch(API_URL);
        const text = await response.text();
        console.log('✅ Server Health:', text);
    } catch (error) {
        console.log('❌ Server Health:', error.message);
        return;
    }

    // Test 2: Registration
    console.log('\n📝 Testing Registration...');
    try {
        const registerResponse = await fetch(`${API_URL}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'test@example.com',
                password: 'testpassword123',
                name: 'Test User',
                role: 'buyer'
            })
        });
        const registerData = await registerResponse.json();
        
        if (registerData.success) {
            console.log('✅ Registration successful');
            console.log('   User ID:', registerData.user.id);
            console.log('   Token received:', !!registerData.token);
        } else {
            console.log('⚠️  Registration response:', registerData.message);
        }
    } catch (error) {
        console.log('❌ Registration error:', error.message);
    }

    // Test 3: Login
    console.log('\n🔐 Testing Login...');
    try {
        const loginResponse = await fetch(`${API_URL}/api/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'test@example.com',
                password: 'testpassword123'
            })
        });
        const loginData = await loginResponse.json();
        
        if (loginData.success) {
            console.log('✅ Login successful');
            console.log('   User:', loginData.user.name);
            console.log('   Role:', loginData.user.role);
            
            // Test 4: Biometric Check
            console.log('\n🔍 Testing Biometric Check...');
            const biometricResponse = await fetch(`${API_URL}/api/auth/biometric/check`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: 'test@example.com' })
            });
            const biometricData = await biometricResponse.json();
            console.log('✅ Biometric check:', biometricData.hasCredentials ? 'Has credentials' : 'No credentials');
            
        } else {
            console.log('⚠️  Login response:', loginData.message);
        }
    } catch (error) {
        console.log('❌ Login error:', error.message);
    }

    console.log('\n🎉 Authentication test completed!');
    console.log('\n📋 Next steps:');
    console.log('   1. Set up your Google OAuth credentials');
    console.log('   2. Test the frontend authentication flow');
    console.log('   3. Test biometric authentication on HTTPS');
}

// Run the test
testAuthEndpoints().catch(console.error);