import React, { useState } from 'react';
import { CheckCircle, XCircle, RefreshCw, AlertCircle } from 'lucide-react';
import { testConnection, getDashboardStats, getPendingLeaves } from '../../services/adminApi';

interface ConnectionTestProps {
  onClose?: () => void;
}

const ConnectionTest: React.FC<ConnectionTestProps> = ({ onClose }) => {
  const [testing, setTesting] = useState(false);
  const [results, setResults] = useState<{
    connection: boolean | null;
    dashboardStats: boolean | null;
    pendingLeaves: boolean | null;
  }>({
    connection: null,
    dashboardStats: null,
    pendingLeaves: null,
  });

  const runTests = async () => {
    setTesting(true);
    setResults({
      connection: null,
      dashboardStats: null,
      pendingLeaves: null,
    });

    // Test basic connection
    try {
      const connectionResult = await testConnection();
      setResults(prev => ({ ...prev, connection: connectionResult }));
    } catch (error) {
      setResults(prev => ({ ...prev, connection: false }));
    }

    // Test dashboard stats endpoint
    try {
      await getDashboardStats();
      setResults(prev => ({ ...prev, dashboardStats: true }));
    } catch (error) {
      setResults(prev => ({ ...prev, dashboardStats: false }));
    }

    // Test pending leaves endpoint
    try {
      await getPendingLeaves({ limit: 1 });
      setResults(prev => ({ ...prev, pendingLeaves: true }));
    } catch (error) {
      setResults(prev => ({ ...prev, pendingLeaves: false }));
    }

    setTesting(false);
  };

  const getStatusIcon = (status: boolean | null) => {
    if (status === null) {
      return <AlertCircle className="w-5 h-5 text-gray-400" />;
    }
    return status ? (
      <CheckCircle className="w-5 h-5 text-green-400" />
    ) : (
      <XCircle className="w-5 h-5 text-red-400" />
    );
  };

  const getStatusText = (status: boolean | null) => {
    if (status === null) return 'Not tested';
    return status ? 'Success' : 'Failed';
  };

  const getStatusColor = (status: boolean | null) => {
    if (status === null) return 'text-gray-400';
    return status ? 'text-green-400' : 'text-red-400';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-gray-900 rounded-xl shadow-2xl max-w-md w-full border border-gray-800">
        <div className="border-b border-gray-800 px-6 py-4">
          <h3 className="text-lg font-semibold text-white">Backend Connection Test</h3>
          <p className="text-sm text-gray-400 mt-1">
            Test the connection to backend API endpoints
          </p>
        </div>

        <div className="p-6 space-y-4">
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
              <span className="text-sm font-medium text-gray-300">Basic Connection</span>
              <div className="flex items-center space-x-2">
                {getStatusIcon(results.connection)}
                <span className={`text-sm ${getStatusColor(results.connection)}`}>
                  {getStatusText(results.connection)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
              <span className="text-sm font-medium text-gray-300">Dashboard Stats</span>
              <div className="flex items-center space-x-2">
                {getStatusIcon(results.dashboardStats)}
                <span className={`text-sm ${getStatusColor(results.dashboardStats)}`}>
                  {getStatusText(results.dashboardStats)}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-800 rounded-lg">
              <span className="text-sm font-medium text-gray-300">Pending Leaves</span>
              <div className="flex items-center space-x-2">
                {getStatusIcon(results.pendingLeaves)}
                <span className={`text-sm ${getStatusColor(results.pendingLeaves)}`}>
                  {getStatusText(results.pendingLeaves)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-gray-800 rounded-lg p-3">
            <p className="text-xs text-gray-400">
              <strong>Environment:</strong> {import.meta.env.DEV ? 'Development' : 'Production'}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              <strong>API Base URL:</strong> {import.meta.env.DEV ? '/api/v1 (via Vite proxy)' : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1')}
            </p>
            <p className="text-xs text-gray-400 mt-1">
              <strong>Admin Endpoint:</strong> {import.meta.env.DEV ? '/api/v1/admin' : (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1') + '/admin'}
            </p>
            {import.meta.env.DEV && (
              <p className="text-xs text-yellow-400 mt-1">
                <strong>Proxy Target:</strong> http://localhost:5001
              </p>
            )}
          </div>
        </div>

        <div className="border-t border-gray-800 px-6 py-4 flex space-x-3">
          <button
            onClick={runTests}
            disabled={testing}
            className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center justify-center"
          >
            {testing ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Testing...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Run Tests
              </>
            )}
          </button>

          {onClose && (
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-700 hover:bg-gray-600 text-white rounded-lg text-sm font-medium transition-colors"
            >
              Close
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ConnectionTest;
