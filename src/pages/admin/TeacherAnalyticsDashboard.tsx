import React, { useState, useEffect } from 'react';
import {
  BarChart, Users, AlertTriangle, CheckCircle,
  Download, RefreshCw, PieChart,
  Activity, Clock, Target, Award
} from 'lucide-react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement } from 'chart.js';
import { Pie, Bar } from 'react-chartjs-2';
import {
  getTeacherAnalyticsOverview,
  getTeacherWorkloadAnalytics,
  getAssignmentConflicts,
  exportTeacherAnalytics,
  getWorkloadChartData,
  getStatusChartData,
  type TeacherAnalytics,
  type SystemHealth,
  type ConflictAnalysis,
  type Recommendation
} from '../../services/teacherAnalyticsApi';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';

ChartJS.register(ArcElement, Tooltip, Legend, CategoryScale, LinearScale, BarElement, Title, PointElement, LineElement);

interface AnalyticsData {
  teacherStats: any[];
  teacherTypeStats: any[];
  workloadDistribution: TeacherAnalytics[];
  systemHealth: SystemHealth;
  coverage: {
    totalStudents: number;
    assignedStudents: number;
    unassignedStudents: number;
  };
}

const TeacherAnalyticsDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  const [workloadData, setWorkloadData] = useState<TeacherAnalytics[]>([]);
  const [conflictData, setConflictData] = useState<ConflictAnalysis | null>(null);
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState('30');

  useEffect(() => {
    loadAnalyticsData();
  }, [selectedPeriod]);

  const loadAnalyticsData = async () => {
    try {
      setLoading(true);
      setError(null);
      const [overviewResponse, workloadResponse, conflictsResponse] = await Promise.all([
        getTeacherAnalyticsOverview(),
        getTeacherWorkloadAnalytics({ sortBy: 'workload', order: 'desc' }),
        getAssignmentConflicts()
      ]);
      setAnalyticsData(overviewResponse.data);
      setWorkloadData(workloadResponse.data.teachers);
      setConflictData(conflictsResponse.data.conflicts);
      setRecommendations(conflictsResponse.data.recommendations);
    } catch (err: any) {
      setError(err.message || 'Failed to load analytics data');
    } finally {
      setLoading(false);
    }
  };

  const handleExport = async (type: 'overview' | 'workload' | 'performance' | 'conflicts') => {
    try {
      await exportTeacherAnalytics(type);
    } catch (err: any) {
      setError(err.message || 'Failed to export data');
    }
  };

  const getHealthColor = (rate: string) => {
    const numRate = parseFloat(rate);
    if (numRate >= 90) return 'text-green-400';
    if (numRate >= 75) return 'text-yellow-400';
    return 'text-red-400';
  };

  const getWorkloadColor = (score: number) => {
    if (score <= 20) return 'bg-green-500';
    if (score <= 50) return 'bg-blue-500';
    if (score <= 80) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  if (loading) {
    return (
      <AdminLayout title="Teacher Analytics" subtitle="Loading analytics data...">
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size={48} />
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="Teacher Analytics" subtitle="Error loading analytics data">
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 sm:p-6">
          <div className="flex items-center">
            <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-medium text-red-800">Error Loading Analytics</h3>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
          </div>
          <Button
            onClick={loadAnalyticsData}
            className="mt-4"
            icon={<RefreshCw size={16} />}
          >
            Retry
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title="Teacher Analytics Dashboard"
      subtitle="Comprehensive insights into teacher assignments, workload distribution, and system performance"
    >
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-4">
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
          >
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
          </select>
          <Button
            onClick={loadAnalyticsData}
            variant="outline"
            icon={<RefreshCw size={16} />}
            className="text-xs sm:text-sm"
          >
            Refresh
          </Button>
          <Button
            onClick={() => handleExport('overview')}
            icon={<Download size={16} />}
            className="text-xs sm:text-sm"
          >
            Export Data
          </Button>
        </div>

          {/* System Health Overview */}
          {analyticsData && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-6 sm:mb-8">
              <div className="bg-white rounded-lg shadow p-4 sm:p-6">
                <div className="flex items-center">
                  <div className="p-2 sm:p-3 rounded-full bg-blue-100">
                    <Users className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                  </div>
                  <div className="ml-3 sm:ml-4">
                    <h3 className="text-xs sm:text-sm font-medium text-gray-500">Teacher Availability</h3>
                    <p className={`text-xl sm:text-2xl font-bold ${getHealthColor(analyticsData.systemHealth.teacherAvailabilityRate)}`}>
                      {analyticsData.systemHealth.teacherAvailabilityRate}%
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-4 sm:p-6">
                <div className="flex items-center">
                  <div className="p-2 sm:p-3 rounded-full bg-green-100">
                    <Target className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                  </div>
                  <div className="ml-3 sm:ml-4">
                    <h3 className="text-xs sm:text-sm font-medium text-gray-500">Student Coverage</h3>
                    <p className={`text-xl sm:text-2xl font-bold ${getHealthColor(analyticsData.systemHealth.studentCoverageRate)}`}>
                      {analyticsData.systemHealth.studentCoverageRate}%
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-4 sm:p-6">
                <div className="flex items-center">
                  <div className="p-2 sm:p-3 rounded-full bg-purple-100">
                    <Activity className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                  </div>
                  <div className="ml-3 sm:ml-4">
                    <h3 className="text-xs sm:text-sm font-medium text-gray-500">Avg Workload</h3>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">
                      {analyticsData.systemHealth.averageWorkload}
                    </p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-lg shadow p-4 sm:p-6">
                <div className="flex items-center">
                  <div className="p-2 sm:p-3 rounded-full bg-yellow-100">
                    <AlertTriangle className="h-5 w-5 sm:h-6 sm:w-6 text-yellow-600" />
                  </div>
                  <div className="ml-3 sm:ml-4">
                    <h3 className="text-xs sm:text-sm font-medium text-gray-500">Unassigned Students</h3>
                    <p className="text-xl sm:text-2xl font-bold text-gray-900">
                      {analyticsData.coverage.unassignedStudents}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-8 mb-6 sm:mb-8">
            {/* Teacher Status Distribution */}
            {analyticsData && (
              <div className="bg-white rounded-lg shadow p-4 sm:p-6 flex flex-col">
                <div className="flex items-center justify-between mb-2 sm:mb-4">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900">Teacher Status Distribution</h2>
                  <PieChart className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                </div>
                <div className="flex-1 min-h-[200px] sm:min-h-[256px]">
                  <Pie
                    data={getStatusChartData(analyticsData.teacherStats)}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: {
                        legend: { position: 'bottom' }
                      }
                    }}
                  />
                </div>
              </div>
            )}

            {/* Workload Distribution */}
            {workloadData.length > 0 && (
              <div className="bg-white rounded-lg shadow p-4 sm:p-6 flex flex-col">
                <div className="flex items-center justify-between mb-2 sm:mb-4">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900">Workload Distribution</h2>
                  <BarChart className="h-4 w-4 sm:h-5 sm:w-5 text-gray-400" />
                </div>
                <div className="flex-1 min-h-[200px] sm:min-h-[256px]">
                  <Bar
                    data={getWorkloadChartData(workloadData)}
                    options={{
                      responsive: true,
                      maintainAspectRatio: false,
                      plugins: { legend: { display: false } },
                      scales: {
                        y: {
                          beginAtZero: true,
                          ticks: { stepSize: 1 }
                        }
                      }
                    }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Recommendations */}
          {recommendations.length > 0 && (
            <div className="bg-white rounded-lg shadow p-4 sm:p-6 mb-6 sm:mb-8">
              <div className="flex items-center mb-2 sm:mb-4">
                <Award className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600 mr-2" />
                <h2 className="text-base sm:text-lg font-semibold text-gray-900">System Recommendations</h2>
              </div>
              <div className="space-y-3 sm:space-y-4">
                {recommendations.map((rec, index) => (
                  <div
                    key={index}
                    className={`p-3 sm:p-4 rounded-lg border-l-4 ${
                      rec.type === 'critical'
                        ? 'bg-red-50 border-red-400'
                        : rec.type === 'warning'
                        ? 'bg-yellow-50 border-yellow-400'
                        : 'bg-green-50 border-green-400'
                    }`}
                  >
                    <div className="flex items-start">
                      <div className="flex-shrink-0">
                        {rec.type === 'critical' ? (
                          <AlertTriangle className="h-4 w-4 sm:h-5 sm:w-5 text-red-600" />
                        ) : rec.type === 'warning' ? (
                          <Clock className="h-4 w-4 sm:h-5 sm:w-5 text-yellow-600" />
                        ) : (
                          <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                        )}
                      </div>
                      <div className="ml-2 sm:ml-3">
                        <h3 className={`text-xs sm:text-sm font-medium ${
                          rec.type === 'critical'
                            ? 'text-red-800'
                            : rec.type === 'warning'
                            ? 'text-yellow-800'
                            : 'text-green-800'
                        }`}>
                          {rec.title}
                        </h3>
                        <p className={`text-xs sm:text-sm mt-1 ${
                          rec.type === 'critical'
                            ? 'text-red-700'
                            : rec.type === 'warning'
                            ? 'text-yellow-700'
                            : 'text-green-700'
                        }`}>
                          {rec.description}
                        </p>
                        <p className={`text-[10px] sm:text-xs mt-2 font-medium ${
                          rec.type === 'critical'
                            ? 'text-red-600'
                            : rec.type === 'warning'
                            ? 'text-yellow-600'
                            : 'text-green-600'
                        }`}>
                          Action: {rec.action}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Teacher Workload Table */}
          {workloadData.length > 0 && (
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <h2 className="text-base sm:text-lg font-semibold text-gray-900">Teacher Workload Analysis</h2>
                  <Button
                    onClick={() => handleExport('workload')}
                    variant="outline"
                    size="sm"
                    icon={<Download size={16} />}
                    className="text-xs sm:text-sm"
                  >
                    Export
                  </Button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-[600px] w-full divide-y divide-gray-200 text-xs sm:text-sm">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Teacher</th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Type</th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Status</th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Students</th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Classes</th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Pending Leaves</th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Workload Score</th>
                      <th className="px-3 sm:px-6 py-2 sm:py-3 text-left font-medium text-gray-500 uppercase tracking-wider">Efficiency</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {workloadData.slice(0, 10).map((teacher) => (
                      <tr key={teacher.teacherId} className="hover:bg-gray-50">
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                          <div>
                            <div className="font-medium text-gray-900">{teacher.teacherName}</div>
                            <div className="text-gray-500">{teacher.email}</div>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                            {teacher.teacherType}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                            teacher.status === 'ACTIVE'
                              ? 'bg-green-100 text-green-800'
                              : teacher.status === 'ON_LEAVE'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {teacher.status}
                          </span>
                        </td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">{teacher.workload.assignedStudents}</td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">{teacher.workload.assignedClasses}</td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">{teacher.workload.pendingLeaves}</td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full mr-2 ${getWorkloadColor(teacher.workloadScore)}`}></div>
                            <span>{teacher.workloadScore}</span>
                          </div>
                        </td>
                        <td className="px-3 sm:px-6 py-2 sm:py-4 whitespace-nowrap">{teacher.efficiency}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
      </div>
    </AdminLayout>
  );
};

export default TeacherAnalyticsDashboard;
// ...end of file...