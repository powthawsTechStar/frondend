import React, { useEffect, useRef, useState } from 'react';
import { Activity, Zap, Clock, AlertTriangle } from 'lucide-react';

interface PerformanceMetrics {
  renderTime: number;
  memoryUsage: number;
  fps: number;
  loadTime: number;
  networkRequests: number;
  errors: number;
}

interface PerformanceMonitorProps {
  enabled?: boolean;
  showOverlay?: boolean;
  onMetricsUpdate?: (metrics: PerformanceMetrics) => void;
}

const PerformanceMonitor: React.FC<PerformanceMonitorProps> = ({
  enabled = import.meta.env.DEV,
  showOverlay = import.meta.env.DEV,
  onMetricsUpdate,
}) => {
  const [metrics, setMetrics] = useState<PerformanceMetrics>({
    renderTime: 0,
    memoryUsage: 0,
    fps: 0,
    loadTime: 0,
    networkRequests: 0,
    errors: 0,
  });
  
  const [isVisible, setIsVisible] = useState(false);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());
  const renderStartTime = useRef(0);
  const networkRequestCount = useRef(0);
  const errorCount = useRef(0);

  // Monitor render performance
  useEffect(() => {
    if (!enabled) return;

    renderStartTime.current = performance.now();
    
    return () => {
      const renderTime = performance.now() - renderStartTime.current;
      setMetrics(prev => ({ ...prev, renderTime }));
    };
  });

  // Monitor FPS and memory
  useEffect(() => {
    if (!enabled) return;

    const measurePerformance = () => {
      const now = performance.now();
      frameCount.current++;
      
      // Calculate FPS every second
      if (now - lastTime.current >= 1000) {
        const fps = Math.round((frameCount.current * 1000) / (now - lastTime.current));
        frameCount.current = 0;
        lastTime.current = now;
        
        // Get memory usage (if available)
        const memoryUsage = (performance as any).memory 
          ? Math.round((performance as any).memory.usedJSHeapSize / 1024 / 1024)
          : 0;
        
        setMetrics(prev => ({
          ...prev,
          fps,
          memoryUsage,
        }));
      }
      
      requestAnimationFrame(measurePerformance);
    };

    const animationId = requestAnimationFrame(measurePerformance);
    return () => cancelAnimationFrame(animationId);
  }, [enabled]);

  // Monitor network requests
  useEffect(() => {
    if (!enabled) return;

    const originalFetch = window.fetch;
    window.fetch = async (...args) => {
      networkRequestCount.current++;
      setMetrics(prev => ({ ...prev, networkRequests: networkRequestCount.current }));
      return originalFetch(...args);
    };

    return () => {
      window.fetch = originalFetch;
    };
  }, [enabled]);

  // Monitor errors
  useEffect(() => {
    if (!enabled) return;

    const handleError = () => {
      errorCount.current++;
      setMetrics(prev => ({ ...prev, errors: errorCount.current }));
    };

    window.addEventListener('error', handleError);
    window.addEventListener('unhandledrejection', handleError);

    return () => {
      window.removeEventListener('error', handleError);
      window.removeEventListener('unhandledrejection', handleError);
    };
  }, [enabled]);

  // Monitor page load time
  useEffect(() => {
    if (!enabled) return;

    const loadTime = performance.timing 
      ? performance.timing.loadEventEnd - performance.timing.navigationStart
      : 0;
    
    setMetrics(prev => ({ ...prev, loadTime }));
  }, [enabled]);

  // Call metrics update callback
  useEffect(() => {
    if (onMetricsUpdate) {
      onMetricsUpdate(metrics);
    }
  }, [metrics, onMetricsUpdate]);

  // Performance warnings
  const getPerformanceWarnings = () => {
    const warnings = [];
    
    if (metrics.fps < 30) {
      warnings.push('Low FPS detected');
    }
    
    if (metrics.memoryUsage > 100) {
      warnings.push('High memory usage');
    }
    
    if (metrics.renderTime > 16) {
      warnings.push('Slow render detected');
    }
    
    if (metrics.errors > 0) {
      warnings.push(`${metrics.errors} errors detected`);
    }
    
    return warnings;
  };

  if (!enabled || !showOverlay) {
    return null;
  }

  const warnings = getPerformanceWarnings();

  return (
    <>
      {/* Toggle button */}
      <button
        onClick={() => setIsVisible(!isVisible)}
        className="fixed bottom-4 right-4 z-50 bg-blue-600 text-white p-2 rounded-full shadow-lg hover:bg-blue-700 transition-colors"
        title="Performance Monitor"
      >
        <Activity size={20} />
      </button>

      {/* Performance overlay */}
      {isVisible && (
        <div className="fixed bottom-16 right-4 z-50 bg-black bg-opacity-90 text-white p-4 rounded-lg shadow-xl max-w-xs">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold flex items-center">
              <Zap size={16} className="mr-1" />
              Performance
            </h3>
            <button
              onClick={() => setIsVisible(false)}
              className="text-gray-400 hover:text-white"
            >
              ×
            </button>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between">
              <span>FPS:</span>
              <span className={metrics.fps < 30 ? 'text-red-400' : 'text-green-400'}>
                {metrics.fps}
              </span>
            </div>
            
            <div className="flex justify-between">
              <span>Memory:</span>
              <span className={metrics.memoryUsage > 100 ? 'text-red-400' : 'text-green-400'}>
                {metrics.memoryUsage}MB
              </span>
            </div>
            
            <div className="flex justify-between">
              <span>Render:</span>
              <span className={metrics.renderTime > 16 ? 'text-red-400' : 'text-green-400'}>
                {metrics.renderTime.toFixed(1)}ms
              </span>
            </div>
            
            <div className="flex justify-between">
              <span>Load:</span>
              <span>{metrics.loadTime}ms</span>
            </div>
            
            <div className="flex justify-between">
              <span>Requests:</span>
              <span>{metrics.networkRequests}</span>
            </div>
            
            <div className="flex justify-between">
              <span>Errors:</span>
              <span className={metrics.errors > 0 ? 'text-red-400' : 'text-green-400'}>
                {metrics.errors}
              </span>
            </div>
          </div>

          {warnings.length > 0 && (
            <div className="mt-3 pt-3 border-t border-gray-600">
              <div className="flex items-center text-yellow-400 mb-1">
                <AlertTriangle size={12} className="mr-1" />
                <span className="text-xs font-semibold">Warnings</span>
              </div>
              {warnings.map((warning, index) => (
                <div key={index} className="text-xs text-yellow-300">
                  • {warning}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};

// Hook for performance monitoring
export const usePerformanceMonitor = () => {
  const [metrics, setMetrics] = useState<PerformanceMetrics | null>(null);
  
  const logPerformance = (label: string) => {
    if (import.meta.env.DEV) {
      console.log(`[Performance] ${label}:`, metrics);
    }
  };
  
  const measureRender = (componentName: string) => {
    const startTime = performance.now();
    
    return () => {
      const endTime = performance.now();
      const renderTime = endTime - startTime;
      
      if (import.meta.env.DEV && renderTime > 16) {
        console.warn(`[Performance] Slow render in ${componentName}: ${renderTime.toFixed(2)}ms`);
      }
    };
  };
  
  return {
    metrics,
    setMetrics,
    logPerformance,
    measureRender,
  };
};

export default PerformanceMonitor;
