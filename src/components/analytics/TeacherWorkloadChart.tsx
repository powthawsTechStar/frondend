import React from 'react';
import { Bar, Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  LineElement,
  PointElement,
  ArcElement,
  Title,
  Tooltip,
  Legend
);

interface TeacherWorkload {
  assignedStudents: number;
  assignedClasses: number;
  pendingLeaves: number;
  replacingTeachers: number;
}

interface TeacherAnalytics {
  teacherId: string;
  teacherName: string;
  teacherType: 'school' | 'college';
  status: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED' | 'INACTIVE';
  workload: TeacherWorkload;
  workloadScore: number;
  efficiency: number;
}

interface TeacherWorkloadChartProps {
  teachers: TeacherAnalytics[];
  chartType: 'bar' | 'line' | 'doughnut';
  title: string;
  showTrend?: boolean;
}

const TeacherWorkloadChart: React.FC<TeacherWorkloadChartProps> = ({
  teachers,
  chartType,
  title,
  showTrend = false
}) => {
  // Prepare data for different chart types
  const getChartData = () => {
    switch (chartType) {
      case 'bar':
        return {
          labels: teachers.slice(0, 10).map(t => t.teacherName),
          datasets: [
            {
              label: 'Assigned Students',
              data: teachers.slice(0, 10).map(t => t.workload.assignedStudents),
              backgroundColor: 'rgba(59, 130, 246, 0.8)',
              borderColor: 'rgba(59, 130, 246, 1)',
              borderWidth: 1,
            },
            {
              label: 'Pending Leaves',
              data: teachers.slice(0, 10).map(t => t.workload.pendingLeaves),
              backgroundColor: 'rgba(245, 158, 11, 0.8)',
              borderColor: 'rgba(245, 158, 11, 1)',
              borderWidth: 1,
            },
            {
              label: 'Replacing Teachers',
              data: teachers.slice(0, 10).map(t => t.workload.replacingTeachers),
              backgroundColor: 'rgba(239, 68, 68, 0.8)',
              borderColor: 'rgba(239, 68, 68, 1)',
              borderWidth: 1,
            }
          ]
        };

      case 'line':
        return {
          labels: teachers.slice(0, 15).map(t => t.teacherName),
          datasets: [
            {
              label: 'Workload Score',
              data: teachers.slice(0, 15).map(t => t.workloadScore),
              borderColor: 'rgba(16, 185, 129, 1)',
              backgroundColor: 'rgba(16, 185, 129, 0.1)',
              tension: 0.4,
              fill: true,
            },
            {
              label: 'Efficiency %',
              data: teachers.slice(0, 15).map(t => t.efficiency),
              borderColor: 'rgba(139, 92, 246, 1)',
              backgroundColor: 'rgba(139, 92, 246, 0.1)',
              tension: 0.4,
              fill: true,
              yAxisID: 'y1',
            }
          ]
        };

      case 'doughnut':
        const workloadCategories = {
          light: teachers.filter(t => t.workloadScore <= 20).length,
          balanced: teachers.filter(t => t.workloadScore > 20 && t.workloadScore <= 50).length,
          heavy: teachers.filter(t => t.workloadScore > 50 && t.workloadScore <= 80).length,
          overloaded: teachers.filter(t => t.workloadScore > 80).length,
        };

        return {
          labels: ['Light (0-20)', 'Balanced (21-50)', 'Heavy (51-80)', 'Overloaded (80+)'],
          datasets: [
            {
              data: [
                workloadCategories.light,
                workloadCategories.balanced,
                workloadCategories.heavy,
                workloadCategories.overloaded,
              ],
              backgroundColor: [
                'rgba(16, 185, 129, 0.8)',
                'rgba(59, 130, 246, 0.8)',
                'rgba(245, 158, 11, 0.8)',
                'rgba(239, 68, 68, 0.8)',
              ],
              borderColor: [
                'rgba(16, 185, 129, 1)',
                'rgba(59, 130, 246, 1)',
                'rgba(245, 158, 11, 1)',
                'rgba(239, 68, 68, 1)',
              ],
              borderWidth: 2,
            }
          ]
        };

      default:
        return { labels: [], datasets: [] };
    }
  };

  const getChartOptions = () => {
    const baseOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'top' as const,
        },
        title: {
          display: true,
          text: title,
          font: {
            size: 16,
            weight: 'bold' as const,
          },
        },
        tooltip: {
          callbacks: {
            afterLabel: (context: any) => {
              if (chartType === 'line' && context.datasetIndex === 1) {
                return '%';
              }
              return '';
            }
          }
        }
      },
    };

    if (chartType === 'line') {
      return {
        ...baseOptions,
        scales: {
          y: {
            type: 'linear' as const,
            display: true,
            position: 'left' as const,
            title: {
              display: true,
              text: 'Workload Score'
            }
          },
          y1: {
            type: 'linear' as const,
            display: true,
            position: 'right' as const,
            title: {
              display: true,
              text: 'Efficiency %'
            },
            grid: {
              drawOnChartArea: false,
            },
            max: 100,
            min: 0,
          },
        },
      };
    }

    if (chartType === 'bar') {
      return {
        ...baseOptions,
        scales: {
          y: {
            beginAtZero: true,
            title: {
              display: true,
              text: 'Count'
            }
          },
          x: {
            title: {
              display: true,
              text: 'Teachers'
            }
          }
        },
      };
    }

    return baseOptions;
  };

  const calculateTrend = () => {
    if (!showTrend || teachers.length < 2) return null;

    const avgWorkload = teachers.reduce((sum, t) => sum + t.workloadScore, 0) / teachers.length;
    const avgEfficiency = teachers.reduce((sum, t) => sum + t.efficiency, 0) / teachers.length;

    // Simple trend calculation (you could make this more sophisticated)
    const workloadTrend = avgWorkload > 40 ? 'up' : avgWorkload < 25 ? 'down' : 'stable';
    const efficiencyTrend = avgEfficiency > 85 ? 'up' : avgEfficiency < 70 ? 'down' : 'stable';

    return { workloadTrend, efficiencyTrend, avgWorkload, avgEfficiency };
  };

  const trend = calculateTrend();

  const renderChart = () => {
    const data = getChartData();
    const options = getChartOptions();

    switch (chartType) {
      case 'bar':
        return <Bar data={data} options={options} />;
      case 'line':
        return <Line data={data} options={options} />;
      case 'doughnut':
        return <Doughnut data={data} options={options} />;
      default:
        return null;
    }
  };

  const getTrendIcon = (trendDirection: string) => {
    switch (trendDirection) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-red-500" />;
      case 'down':
        return <TrendingDown className="h-4 w-4 text-green-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
        {trend && showTrend && (
          <div className="flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <span className="text-gray-500">Workload:</span>
              {getTrendIcon(trend.workloadTrend)}
              <span className="font-medium">{trend.avgWorkload.toFixed(1)}</span>
            </div>
            <div className="flex items-center space-x-1">
              <span className="text-gray-500">Efficiency:</span>
              {getTrendIcon(trend.efficiencyTrend)}
              <span className="font-medium">{trend.avgEfficiency.toFixed(1)}%</span>
            </div>
          </div>
        )}
      </div>
      
      <div className="h-80">
        {renderChart()}
      </div>

      {/* Summary Statistics */}
      <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-gray-200">
        <div className="text-center">
          <div className="text-2xl font-bold text-blue-600">
            {teachers.filter(t => t.status === 'ACTIVE').length}
          </div>
          <div className="text-sm text-gray-500">Active Teachers</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">
            {teachers.filter(t => t.workloadScore <= 50).length}
          </div>
          <div className="text-sm text-gray-500">Balanced Load</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600">
            {teachers.filter(t => t.workloadScore > 50 && t.workloadScore <= 80).length}
          </div>
          <div className="text-sm text-gray-500">Heavy Load</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">
            {teachers.filter(t => t.workloadScore > 80).length}
          </div>
          <div className="text-sm text-gray-500">Overloaded</div>
        </div>
      </div>
    </div>
  );
};

export default TeacherWorkloadChart;
