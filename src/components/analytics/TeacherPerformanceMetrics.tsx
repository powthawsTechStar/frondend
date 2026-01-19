import React, { useState, useEffect } from 'react';
import { Line, Bar } from 'react-chartjs-2';
import {
  Clock, CheckCircle, XCircle, TrendingUp, Award,
  Filter, Calendar, Download, RefreshCw
} from 'lucide-react';
import { getTeacherPerformanceMetrics, type PerformanceMetric } from '../../services/teacherAnalyticsApi';
import Button from '../common/Button';
import { LoadingSpinner } from '../common/LoadingStates';

interface TeacherPerformanceMetricsProps {
  teacherId?: string;
  period?: number;
  showFilters?: boolean;
}

const TeacherPerformanceMetrics: React.FC<TeacherPerformanceMetricsProps> = ({
  teacherId,
  period = 30,
  showFilters = true
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [performanceData, setPerformanceData] = useState<PerformanceMetric[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState(period);
  const [selectedTeacher, setSelectedTeacher] = useState(teacherId || '');

  useEffect(() => {
    loadPerformanceData();
  }, [selectedPeriod, selectedTeacher]);

  const loadPerformanceData = async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await getTeacherPerformanceMetrics({
        teacherId: selectedTeacher || undefined,
        period: selectedPeriod
      });

      setPerformanceData(response.data.approvalMetrics || []);
    } catch (err: any) {
      console.error('Error loading performance data:', err);
      setError(err.message || 'Failed to load performance data');
    } finally {
      setLoading(false);
    }
  };

  const getApprovalRateChartData = () => {
    return {
      labels: performanceData.map(metric => metric.teacherName),
      datasets: [
        {
          label: 'Approval Rate (%)',
          data: performanceData.map(metric => metric.approvalRate),
          backgroundColor: performanceData.map(metric => 
            metric.approvalRate >= 80 ? 'rgba(16, 185, 129, 0.8)' :
            metric.approvalRate >= 60 ? 'rgba(245, 158, 11, 0.8)' :
            'rgba(239, 68, 68, 0.8)'
          ),
          borderColor: performanceData.map(metric => 
            metric.approvalRate >= 80 ? 'rgba(16, 185, 129, 1)' :
            metric.approvalRate >= 60 ? 'rgba(245, 158, 11, 1)' :
            'rgba(239, 68, 68, 1)'
          ),
          borderWidth: 2,
        }
      ]
    };
  };

  const getProcessingTimeChartData = () => {
    return {
      labels: performanceData.map(metric => metric.teacherName),
      datasets: [
        {
          label: 'Avg Processing Time (hours)',
          data: performanceData.map(metric => metric.avgProcessingHours),
          backgroundColor: performanceData.map(metric => 
            metric.avgProcessingHours <= 8 ? 'rgba(16, 185, 129, 0.8)' :
            metric.avgProcessingHours <= 24 ? 'rgba(245, 158, 11, 0.8)' :
            'rgba(239, 68, 68, 0.8)'
          ),
          borderColor: performanceData.map(metric => 
            metric.avgProcessingHours <= 8 ? 'rgba(16, 185, 129, 1)' :
            metric.avgProcessingHours <= 24 ? 'rgba(245, 158, 11, 1)' :
            'rgba(239, 68, 68, 1)'
          ),
          borderWidth: 2,
        }
      ]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top' as const,
      },
      tooltip: {
        callbacks: {
          afterLabel: (context: any) => {
            const metric = performanceData[context.dataIndex];
            return [
              `Total Processed: ${metric.totalProcessed}`,
              `Approved: ${metric.approved}`,
              `Rejected: ${metric.rejected}`
            ];
          }
        }
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        title: {
          display: true,
          text: 'Value'
        }
      }
    }
  };

  const calculateOverallMetrics = () => {
    if (performanceData.length === 0) return null;

    const totalProcessed = performanceData.reduce((sum, metric) => sum + metric.totalProcessed, 0);
    const totalApproved = performanceData.reduce((sum, metric) => sum + metric.approved, 0);
    const avgApprovalRate = performanceData.reduce((sum, metric) => sum + metric.approvalRate, 0) / performanceData.length;
    const avgProcessingTime = performanceData.reduce((sum, metric) => sum + metric.avgProcessingHours, 0) / performanceData.length;

    return {
      totalProcessed,
      totalApproved,
      avgApprovalRate,
      avgProcessingTime,
      totalTeachers: performanceData.length
    };
  };

  const overallMetrics = calculateOverallMetrics();

  const getPerformanceRating = (approvalRate: number, processingTime: number) => {
    if (approvalRate >= 85 && processingTime <= 8) return { rating: 'Excellent', color: 'text-green-600', bg: 'bg-green-100' };
    if (approvalRate >= 70 && processingTime <= 24) return { rating: 'Good', color: 'text-blue-600', bg: 'bg-blue-100' };
    if (approvalRate >= 50 && processingTime <= 48) return { rating: 'Average', color: 'text-yellow-600', bg: 'bg-yellow-100' };
    return { rating: 'Needs Improvement', color: 'text-red-600', bg: 'bg-red-100' };
  };

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-center h-64">
          <LoadingSpinner size={48} />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-lg shadow p-6">
        <div className="text-center">
          <XCircle className="h-12 w-12 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Performance Data</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <Button onClick={loadPerformanceData} icon={<RefreshCw size={16} />}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow p-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Performance Metrics</h3>
            <div className="flex items-center space-x-4">
              <select
                value={selectedPeriod}
                onChange={(e) => setSelectedPeriod(Number(e.target.value))}
                className="px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value={7}>Last 7 days</option>
                <option value={30}>Last 30 days</option>
                <option value={90}>Last 90 days</option>
              </select>
              <Button
                onClick={loadPerformanceData}
                variant="outline"
                size="sm"
                icon={<RefreshCw size={16} />}
              >
                Refresh
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Overall Metrics */}
      {overallMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-blue-100">
                <CheckCircle className="h-6 w-6 text-blue-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Total Processed</h3>
                <p className="text-2xl font-bold text-gray-900">{overallMetrics.totalProcessed}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-green-100">
                <Award className="h-6 w-6 text-green-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Avg Approval Rate</h3>
                <p className="text-2xl font-bold text-gray-900">{overallMetrics.avgApprovalRate.toFixed(1)}%</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-yellow-100">
                <Clock className="h-6 w-6 text-yellow-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Avg Processing Time</h3>
                <p className="text-2xl font-bold text-gray-900">{overallMetrics.avgProcessingTime.toFixed(1)}h</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="p-3 rounded-full bg-purple-100">
                <TrendingUp className="h-6 w-6 text-purple-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-500">Active Teachers</h3>
                <p className="text-2xl font-bold text-gray-900">{overallMetrics.totalTeachers}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Approval Rate by Teacher</h3>
          <div className="h-64">
            <Bar data={getApprovalRateChartData()} options={chartOptions} />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Processing Time by Teacher</h3>
          <div className="h-64">
            <Bar data={getProcessingTimeChartData()} options={chartOptions} />
          </div>
        </div>
      </div>

      {/* Detailed Performance Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Teacher Performance Details</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Teacher
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Processed
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Approved
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Rejected
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Approval Rate
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Avg Processing Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Performance
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {performanceData.map((metric) => {
                const performance = getPerformanceRating(metric.approvalRate, metric.avgProcessingHours);
                return (
                  <tr key={metric._id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{metric.teacherName}</div>
                        <div className="text-sm text-gray-500">{metric.teacherEmail}</div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {metric.totalProcessed}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-green-600 font-medium">
                      {metric.approved}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 font-medium">
                      {metric.rejected}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-2 ${
                          metric.approvalRate >= 80 ? 'bg-green-500' :
                          metric.approvalRate >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                        }`}></div>
                        {metric.approvalRate.toFixed(1)}%
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {metric.avgProcessingHours.toFixed(1)}h
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${performance.bg} ${performance.color}`}>
                        {performance.rating}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default TeacherPerformanceMetrics;
