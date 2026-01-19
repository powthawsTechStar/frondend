import React from 'react';
import { useAuth } from '../../context/AuthContext';

const AuthDebug: React.FC = () => {
  const { user, isAuthenticated, loading, error } = useAuth();

  // Get localStorage values
  const token = localStorage.getItem('auth_token');
  const userRole = localStorage.getItem('user_role');
  const sessionExpiry = localStorage.getItem('session_expiry');

  return (
    <div className="fixed top-4 right-4 bg-gray-900 text-white p-4 rounded-lg shadow-lg max-w-sm z-50 border border-gray-700">
      <h3 className="text-lg font-bold mb-3 text-blue-400">🔍 Auth Debug Info</h3>
      
      <div className="space-y-2 text-sm">
        <div>
          <strong>Auth Status:</strong> 
          <span className={`ml-2 px-2 py-1 rounded text-xs ${
            isAuthenticated ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'
          }`}>
            {isAuthenticated ? 'Authenticated' : 'Not Authenticated'}
          </span>
        </div>
        
        <div>
          <strong>Loading:</strong> 
          <span className={`ml-2 ${loading ? 'text-yellow-400' : 'text-gray-400'}`}>
            {loading ? 'Yes' : 'No'}
          </span>
        </div>
        
        <div>
          <strong>User:</strong> 
          <span className="ml-2 text-gray-300">
            {user ? user.name : 'None'}
          </span>
        </div>
        
        <div>
          <strong>Role:</strong> 
          <span className={`ml-2 px-2 py-1 rounded text-xs ${
            user?.role === 'admin' ? 'bg-blue-900 text-blue-300' : 'bg-gray-800 text-gray-300'
          }`}>
            {user?.role || 'None'}
          </span>
        </div>
        
        <div>
          <strong>Error:</strong> 
          <span className="ml-2 text-red-400">
            {error?.message || 'None'}
          </span>
        </div>
        
        <hr className="border-gray-700 my-2" />
        
        <div>
          <strong>Token in localStorage:</strong> 
          <span className={`ml-2 text-xs ${token ? 'text-green-400' : 'text-red-400'}`}>
            {token ? `${token.substring(0, 20)}...` : 'None'}
          </span>
        </div>
        
        <div>
          <strong>Stored Role:</strong> 
          <span className="ml-2 text-gray-300">
            {userRole || 'None'}
          </span>
        </div>
        
        <div>
          <strong>Session Expiry:</strong> 
          <span className="ml-2 text-gray-300">
            {sessionExpiry ? new Date(parseInt(sessionExpiry)).toLocaleString() : 'None'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default AuthDebug;
