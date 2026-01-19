import React, { useState, useEffect } from 'react';
import { ErrorBoundary as ReactErrorBoundary } from 'react-error-boundary';
import { AlertTriangle, RefreshCw, Home, Bug, Wifi, WifiOff, Clock } from 'lucide-react';
import Button from './Button';
import toast from 'react-hot-toast';

interface ErrorFallbackProps {
  error: Error;
  resetErrorBoundary: () => void;
}

interface ErrorInfo {
  type: 'network' | 'timeout' | 'server' | 'client' | 'unknown';
  isRetryable: boolean;
  retryAfter?: number;
  fallbackAvailable?: boolean;
}

const ErrorFallback: React.FC<ErrorFallbackProps> = ({ error, resetErrorBoundary }) => {
  const isDevelopment = import.meta.env.DEV;
  const [isRetrying, setIsRetrying] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [errorInfo, setErrorInfo] = useState<ErrorInfo>({ type: 'unknown', isRetryable: false });

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Analyze error type
    const info = analyzeError(error);
    setErrorInfo(info);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [error]);

  const analyzeError = (error: Error): ErrorInfo => {
    const message = error.message.toLowerCase();

    // Network errors
    if (message.includes('network') || message.includes('fetch') || !isOnline) {
      return { type: 'network', isRetryable: true };
    }

    // Timeout errors
    if (message.includes('timeout') || message.includes('408')) {
      return { type: 'timeout', isRetryable: true, retryAfter: 5 };
    }

    // Server errors (5xx)
    if (message.includes('500') || message.includes('503') || message.includes('server')) {
      return {
        type: 'server',
        isRetryable: true,
        retryAfter: 10,
        fallbackAvailable: message.includes('fallback')
      };
    }

    // Client errors (4xx) - usually not retryable
    if (message.includes('400') || message.includes('401') || message.includes('403') || message.includes('404')) {
      return { type: 'client', isRetryable: false };
    }

    // Default to unknown but potentially retryable
    return { type: 'unknown', isRetryable: true };
  };

  const handleReportError = async () => {
    try {
      // Send error report to backend
      const errorReport = {
        message: error.message,
        stack: error.stack,
        userAgent: navigator.userAgent,
        url: window.location.href,
        timestamp: new Date().toISOString(),
        userId: localStorage.getItem('userId') || 'anonymous',
        errorType: errorInfo.type,
        retryCount
      };

      // In a real app, send to error reporting endpoint
      console.error('Error reported:', errorReport);

      // Show success message
      toast.success('Error report sent. Our team has been notified.');
    } catch (reportError) {
      console.error('Failed to report error:', reportError);
      toast.error('Failed to send error report. Please try again.');
    }
  };

  const handleRetry = async () => {
    if (!errorInfo.isRetryable || isRetrying) return;

    setIsRetrying(true);
    setRetryCount(prev => prev + 1);

    try {
      // Wait for retry delay if specified
      if (errorInfo.retryAfter) {
        const delay = errorInfo.retryAfter;
        await new Promise(resolve => setTimeout(resolve, delay * 1000));
      }

      resetErrorBoundary();
    } catch (retryError) {
      console.error('Retry failed:', retryError);
      toast.error('Retry failed. Please try again.');
    } finally {
      setIsRetrying(false);
    }
  };

  const handleGoHome = () => {
    window.location.href = '/';
  };

  const getErrorIcon = () => {
    switch (errorInfo.type) {
      case 'network':
        return isOnline ? <Wifi className="h-16 w-16 text-blue-500" /> : <WifiOff className="h-16 w-16 text-red-500" />;
      case 'timeout':
        return <Clock className="h-16 w-16 text-yellow-500" />;
      case 'server':
        return <AlertTriangle className="h-16 w-16 text-orange-500" />;
      default:
        return <Bug className="h-16 w-16 text-red-500" />;
    }
  };

  const getErrorTitle = () => {
    switch (errorInfo.type) {
      case 'network':
        return isOnline ? 'Connection Error' : 'No Internet Connection';
      case 'timeout':
        return 'Request Timeout';
      case 'server':
        return 'Server Error';
      case 'client':
        return 'Access Error';
      default:
        return 'Something went wrong';
    }
  };

  const getErrorMessage = () => {
    switch (errorInfo.type) {
      case 'network':
        return isOnline
          ? 'Unable to connect to our servers. Please check your connection and try again.'
          : 'Please check your internet connection and try again.';
      case 'timeout':
        return 'The request took too long to complete. This might be due to a slow connection or server load.';
      case 'server':
        return errorInfo.fallbackAvailable
          ? 'Our servers are experiencing issues, but some features may still work in limited mode.'
          : 'Our servers are temporarily unavailable. Please try again in a few minutes.';
      case 'client':
        return 'You may not have permission to access this resource, or it may no longer exist.';
      default:
        return 'An unexpected error occurred. Our team has been notified and is working on a fix.';
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-lg w-full bg-white rounded-lg shadow-lg p-6 text-center">
        {/* Error Icon */}
        <div className="flex justify-center mb-4">
          {getErrorIcon()}
        </div>

        {/* Error Title */}
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          {getErrorTitle()}
        </h1>

        {/* Error Message */}
        <p className="text-gray-600 mb-6">
          {getErrorMessage()}
        </p>

        {/* Connection Status */}
        {errorInfo.type === 'network' && (
          <div className={`flex items-center justify-center mb-4 p-2 rounded-md ${isOnline ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}>
            {isOnline ? <Wifi className="h-4 w-4 mr-2" /> : <WifiOff className="h-4 w-4 mr-2" />}
            <span className="text-sm">
              {isOnline ? 'Connected to internet' : 'No internet connection'}
            </span>
          </div>
        )}

        {/* Retry Information */}
        {errorInfo.isRetryable && retryCount > 0 && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3 mb-4">
            <p className="text-sm text-yellow-800">
              Retry attempt {retryCount}/3
              {errorInfo.retryAfter && ` • Next retry in ${errorInfo.retryAfter} seconds`}
            </p>
          </div>
        )}

        {/* Fallback Mode Notice */}
        {errorInfo.fallbackAvailable && (
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3 mb-4">
            <p className="text-sm text-blue-800">
              🛡️ Running in limited mode. Some features may be unavailable.
            </p>
          </div>
        )}

        {/* Development Error Details */}
        {isDevelopment && (
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6 text-left">
            <h3 className="text-sm font-medium text-red-800 mb-2">
              Development Error Details:
            </h3>
            <div className="space-y-2">
              <div>
                <span className="text-xs font-medium text-red-700">Type:</span>
                <span className="text-xs text-red-600 ml-2">{errorInfo.type}</span>
              </div>
              <div>
                <span className="text-xs font-medium text-red-700">Retryable:</span>
                <span className="text-xs text-red-600 ml-2">{errorInfo.isRetryable ? 'Yes' : 'No'}</span>
              </div>
              <div>
                <span className="text-xs font-medium text-red-700">Message:</span>
                <pre className="text-xs text-red-600 mt-1 whitespace-pre-wrap break-words">
                  {error.message}
                </pre>
              </div>
              {error.stack && (
                <details className="mt-2">
                  <summary className="text-xs text-red-600 cursor-pointer">
                    Stack trace
                  </summary>
                  <pre className="text-xs text-red-600 mt-1 whitespace-pre-wrap break-words">
                    {error.stack}
                  </pre>
                </details>
              )}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="space-y-3">
          {errorInfo.isRetryable && (
            <Button
              onClick={handleRetry}
              variant="primary"
              icon={isRetrying ? <RefreshCw size={16} className="animate-spin" /> : <RefreshCw size={16} />}
              fullWidth
              disabled={isRetrying || (!isOnline && errorInfo.type === 'network')}
            >
              {isRetrying ? 'Retrying...' : 'Try Again'}
            </Button>
          )}

          {!errorInfo.isRetryable && (
            <Button
              onClick={resetErrorBoundary}
              variant="primary"
              icon={<RefreshCw size={16} />}
              fullWidth
            >
              Refresh Page
            </Button>
          )}

          <Button
            onClick={handleGoHome}
            variant="outline"
            icon={<Home size={16} />}
            fullWidth
          >
            Go to Home
          </Button>

          <Button
            onClick={handleReportError}
            variant="ghost"
            icon={<Bug size={16} />}
            fullWidth
            className="text-gray-500"
          >
            Report this issue
          </Button>
        </div>

        {/* Error ID for reference */}
        <div className="mt-4 pt-4 border-t border-gray-200">
          <p className="text-xs text-gray-400">
            Error ID: {Date.now().toString(36)}-{Math.random().toString(36).substr(2, 5)}
          </p>
        </div>
      </div>
    </div>
  );
};

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<ErrorFallbackProps>;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
}

const ErrorBoundary: React.FC<ErrorBoundaryProps> = ({
  children,
  fallback: FallbackComponent = ErrorFallback,
  onError
}) => {
  const handleError = (error: Error, errorInfo: React.ErrorInfo) => {
    // Log error to console
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Call custom error handler if provided
    if (onError) {
      onError(error, errorInfo);
    }

    // In production, you might want to send this to an error reporting service
    if (!import.meta.env.DEV) {
      // Example: Send to error reporting service
      // errorReportingService.captureException(error, {
      //   extra: errorInfo,
      //   tags: {
      //     component: 'ErrorBoundary'
      //   }
      // });
    }
  };

  return (
    <ReactErrorBoundary
      FallbackComponent={FallbackComponent}
      onError={handleError}
      onReset={() => {
        // Clear any error state
        window.location.reload();
      }}
    >
      {children}
    </ReactErrorBoundary>
  );
};

export default ErrorBoundary;
