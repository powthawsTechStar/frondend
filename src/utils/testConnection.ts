// Test utility to verify backend connection
import { API_CONFIG, getApiUrl } from '../config/api';

export const testBackendConnection = async () => {
  try {
    console.log('🔍 Testing backend connection...');
    
    // Test 1: Basic API health check
    const healthResponse = await fetch(getApiUrl('/'));
    const healthData = await healthResponse.json();
    
    if (healthData.status === 'success') {
      console.log('✅ Backend server is running');
      console.log('📊 Server info:', healthData);
    } else {
      console.log('❌ Backend server health check failed');
      return false;
    }

    // Test 2: Check if leave endpoints are accessible (without auth)
    try {
      const leavesResponse = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LEAVES.LIST));
      console.log('📝 Leave endpoint status:', leavesResponse.status);
      
      if (leavesResponse.status === 401) {
        console.log('🔐 Leave endpoints require authentication (expected)');
      }
    } catch (error) {
      console.log('⚠️ Leave endpoint test failed:', error);
    }

    // Test 3: Check auth endpoints
    try {
      const authResponse = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.AUTH.LOGIN), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'wrongpassword'
        })
      });
      
      console.log('🔑 Auth endpoint status:', authResponse.status);
      
      if (authResponse.status === 401) {
        console.log('🔐 Auth endpoints are working (expected 401 for wrong credentials)');
      }
    } catch (error) {
      console.log('⚠️ Auth endpoint test failed:', error);
    }

    return true;
  } catch (error) {
    console.error('❌ Backend connection test failed:', error);
    return false;
  }
};

export const testLeaveSubmission = async (token: string) => {
  try {
    console.log('🧪 Testing leave submission with auth token...');
    
    const testLeaveData = {
      leaveType: 'personal',
      startDate: '2024-12-20',
      endDate: '2024-12-22',
      reason: 'Test leave application',
      priority: 'medium',
      phoneNumber: '+91 9876543210',
      email: 'test@example.com',
      autoReminder: false,
      departmentApprovalRequired: true
    };

    const formData = new FormData();
    Object.entries(testLeaveData).forEach(([key, value]) => {
      formData.append(key, value.toString());
    });

    const response = await fetch(getApiUrl(API_CONFIG.ENDPOINTS.LEAVES.CREATE), {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: formData,
    });

    const result = await response.json();
    
    if (response.ok) {
      console.log('✅ Leave submission test successful');
      console.log('📄 Response:', result);
      return true;
    } else {
      console.log('❌ Leave submission test failed');
      console.log('📄 Error:', result);
      return false;
    }
  } catch (error) {
    console.error('❌ Leave submission test error:', error);
    return false;
  }
};

// Helper to check if user is authenticated
export const checkAuthStatus = () => {
  const token = localStorage.getItem('auth_token');
  if (token) {
    console.log('🔑 Auth token found in localStorage');
    return true;
  } else {
    console.log('❌ No auth token found');
    return false;
  }
};

// Run all tests
export const runAllTests = async () => {
  console.log('🚀 Starting comprehensive backend connection tests...');
  
  const connectionTest = await testBackendConnection();
  const authStatus = checkAuthStatus();
  
  if (connectionTest) {
    console.log('✅ All basic tests passed');
    
    if (authStatus) {
      const token = localStorage.getItem('auth_token');
      if (token) {
        await testLeaveSubmission(token);
      }
    } else {
      console.log('ℹ️ To test leave submission, please login first');
    }
  }
  
  console.log('🏁 Tests completed');
};
