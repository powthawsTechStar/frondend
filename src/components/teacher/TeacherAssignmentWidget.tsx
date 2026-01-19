import React, { useState, useEffect } from 'react';
import {
  BarChart3, TrendingUp, AlertTriangle, CheckCircle, Users,
  Clock, Activity, RefreshCw, ExternalLink
} from 'lucide-react';
import { Pie, Bar } from 'react-chartjs-2';
import {
  getTeacherAnalyticsOverview,
  getAssignmentConflicts,
  type SystemHealth
} from '../../services/teacherAnalyticsApi';
import Button from '../common/Button';
import { LoadingSpinner } from '../common/LoadingStates';

interface TeacherAssignmentWidgetProps {
  onViewFullAnalytics?: () => void;
}

const TeacherAssignmentWidget: React.FC<TeacherAssignmentWidgetProps> = ({
  onViewFullAnalytics
}) => {
  const [loading, setLoading] = useState(true);
  const [analyticsData, setAnalyticsData] = useState<any>(null);
  const [conflictData, setConflictData] = useState<any>(null);
  const [systemHealth, setSystemHealth] = useState<SystemHealth | null>(null);

  useEffect(() => {
    loadWidgetData();
  }, []);

  const loadWidgetData = async () => {
    try {
      setLoading(true);
      
      const [analyticsResponse, conflictsResponse] = await Promise.all([
        getTeacherAnalyticsOverview(),
        getAssignmentConflicts()
      ]);

      setAnalyticsData(analyticsResponse.data);
      setConflictData(conflictsResponse.data);
      setSystemHealth(analyticsResponse.data.systemHealth);
    } catch (error) {
      console.error('Error loading widget data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getHealthColor = (rate: string) => {
    const numRate = parseFloat(rate);
    if (numRate >= 90) return 'text-green-600';
    if (numRate >= 75) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getHealthIcon = (rate: string) => {
    const numRate = parseFloat(rate);
    if (numRate >= 90) return <CheckCircle className="h-5 w-5 text-green-600" />;
    if (numRate >= 75) return <Clock className="h-5 w-5 text-yellow-600" />;
    return <AlertTriangle className="h-5 w-5 text-red-600" />;
  };

  const getStatusChartData = () => {
    if (!analyticsData?.teacherStats) return null;

    const statusColors = {
      'ACTIVE': '#10B981',
      'ON_LEAVE': '#F59E0B',
      'RESIGNED': '#6B7280',
      'INACTIVE': '#EF4444'
    };

    return {
      labels: analyticsData.teacherStats.map((stat: any) => stat._id),
      datasets: [{
        data: analyticsData.teacherStats.map((stat: any) => stat.count),
        backgroundColor: analyticsData.teacherStats.map((stat: any) => 
          statusColors[stat._id as keyof typeof statusColors] || '#6B7280'
        ),
        borderWidth: 0
      }]
    };
  };

  const getWorkloadChartData = () => {
    if (!analyticsData?.workloadDistribution) return null;

    const workloadRanges = [
      { label: 'Light (0-20)', min: 0, max: 20 },
      { label: 'Balanced (21-50)', min: 21, max: 50 },
      { label: 'Heavy (51-80)', min: 51, max: 80 },
      { label: 'Overloaded (80+)', min: 81, max: Infinity }
    ];

    const distribution = workloadRanges.map(range => ({
      label: range.label,
      count: analyticsData.workloadDistribution.filter((teacher: any) => 
        teacher.workloadScore >= range.min && teacher.workloadScore <= range.max
      ).length
    }));

    return {
      labels: distribution.map(d => d.label.split(' ')[0]), // Short labels
      datasets: [{
        label: 'Teachers',
        data: distribution.map(d => d.count),
        backgroundColor: ['#10B981', '#3B82F6', '#F59E0B', '#EF4444'],
        borderWidth: 0
      }]
    };
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: {
          stepSize: 1
        }
      }
    }
  };

  const pieOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          boxWidth: 12,
          font: {
            size: 10
          }
        }
      }
    }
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

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header */}
      <div className="flex items-center justify-between p-6 border-b border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="p-2 bg-blue-100 rounded-lg">
            <BarChart3 className="h-5 w-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Assignment Analytics</h3>
            <p className="text-sm text-gray-500">System health and workload overview</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Button
            onClick={loadWidgetData}
            variant="outline"
            size="sm"
            icon={<RefreshCw size={14} />}
          >
            Refresh
          </Button>
          {onViewFullAnalytics && (
            <Button
              onClick={onViewFullAnalytics}
              size="sm"
              icon={<ExternalLink size={14} />}
            >
              View Details
            </Button>
          )}
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* System Health Metrics */}
        {systemHealth && (
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                {getHealthIcon(systemHealth.teacherAvailabilityRate)}
              </div>
              <div className={`text-2xl font-bold ${getHealthColor(systemHealth.teacherAvailabilityRate)}`}>
                {systemHealth.teacherAvailabilityRate}%
              </div>
              <div className="text-xs text-gray-500">Teacher Availability</div>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                {getHealthIcon(systemHealth.studentCoverageRate)}
              </div>
              <div className={`text-2xl font-bold ${getHealthColor(systemHealth.studentCoverageRate)}`}>
                {systemHealth.studentCoverageRate}%
              </div>
              <div className="text-xs text-gray-500">Student Coverage</div>
            </div>

            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Activity className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-blue-600">
                {systemHealth.averageWorkload}
              </div>
              <div className="text-xs text-gray-500">Avg Workload</div>
            </div>
          </div>
        )}

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Teacher Status Distribution */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Teacher Status</h4>
            <div className="h-32">
              {getStatusChartData() && (
                <Pie data={getStatusChartData()!} options={pieOptions} />
              )}
            </div>
          </div>

          {/* Workload Distribution */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-3">Workload Distribution</h4>
            <div className="h-32">
              {getWorkloadChartData() && (
                <Bar data={getWorkloadChartData()!} options={chartOptions} />
              )}
            </div>
          </div>
        </div>

        {/* Conflict Alerts */}
        {conflictData && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-gray-700">System Alerts</h4>
            
            {conflictData.conflicts.studentsWithoutTeachers.count > 0 && (
              <div className="flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-600" />
                  <span className="text-sm text-red-800">
                    {conflictData.conflicts.studentsWithoutTeachers.count} students without teachers
                  </span>
                </div>
                <span className="text-xs text-red-600 font-medium">CRITICAL</span>
              </div>
            )}

            {conflictData.conflicts.classTeacherConflicts.count > 0 && (
              <div className="flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <span className="text-sm text-yellow-800">
                    {conflictData.conflicts.classTeacherConflicts.count} class teacher conflicts
                  </span>
                </div>
                <span className="text-xs text-yellow-600 font-medium">WARNING</span>
              </div>
            )}

            {conflictData.conflicts.teachersOnLeaveWithoutReplacement.count > 0 && (
              <div className="flex items-center justify-between p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-blue-600" />
                  <span className="text-sm text-blue-800">
                    {conflictData.conflicts.teachersOnLeaveWithoutReplacement.count} teachers need replacements
                  </span>
                </div>
                <span className="text-xs text-blue-600 font-medium">INFO</span>
              </div>
            )}

            {conflictData.conflicts.overloadedTeachers.count > 0 && (
              <div className="flex items-center justify-between p-3 bg-orange-50 border border-orange-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <TrendingUp className="h-4 w-4 text-orange-600" />
                  <span className="text-sm text-orange-800">
                    {conflictData.conflicts.overloadedTeachers.count} teachers overloaded
                  </span>
                </div>
                <span className="text-xs text-orange-600 font-medium">WARNING</span>
              </div>
            )}

            {/* All Good Message */}
            {conflictData.conflicts.studentsWithoutTeachers.count === 0 &&
             conflictData.conflicts.classTeacherConflicts.count === 0 &&
             conflictData.conflicts.teachersOnLeaveWithoutReplacement.count === 0 &&
             conflictData.conflicts.overloadedTeachers.count === 0 && (
              <div className="flex items-center justify-center p-4 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span className="text-sm text-green-800 font-medium">
                    All systems healthy - No conflicts detected
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Quick Stats */}
        {analyticsData && (
          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-lg font-bold text-gray-900">
                  {analyticsData.coverage?.totalStudents || 0}
                </div>
                <div className="text-xs text-gray-500">Total Students</div>
              </div>
              <div>
                <div className="text-lg font-bold text-blue-600">
                  {analyticsData.teacherStats?.reduce((sum: number, stat: any) => sum + stat.count, 0) || 0}
                </div>
                <div className="text-xs text-gray-500">Total Teachers</div>
              </div>
              <div>
                <div className="text-lg font-bold text-green-600">
                  {analyticsData.teacherStats?.find((stat: any) => stat._id === 'ACTIVE')?.count || 0}
                </div>
                <div className="text-xs text-gray-500">Active Teachers</div>
              </div>
              <div>
                <div className="text-lg font-bold text-yellow-600">
                  {analyticsData.teacherStats?.find((stat: any) => stat._id === 'ON_LEAVE')?.count || 0}
                </div>
                <div className="text-xs text-gray-500">On Leave</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TeacherAssignmentWidget;
