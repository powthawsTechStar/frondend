import React from 'react';
import {
  User, Mail, BookOpen, Clock, CheckCircle, XCircle,
  AlertTriangle, Eye, Calendar, Activity,
} from 'lucide-react';
import type { Teacher } from '../../services/teacherManagementApi';
import Button from '../common/Button';

interface TeacherCardProps {
  teacher: Teacher;
  onStatusChange: (teacher: Teacher, action: string) => void;
  onViewDetails: (teacher: Teacher) => void;
}

const TeacherCard: React.FC<TeacherCardProps> = ({
  teacher,
  onStatusChange,
  onViewDetails
}) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'ON_LEAVE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'RESIGNED':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'INACTIVE':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'ACTIVE':
        return <CheckCircle className="h-4 w-4" />;
      case 'ON_LEAVE':
        return <Clock className="h-4 w-4" />;
      case 'RESIGNED':
        return <XCircle className="h-4 w-4" />;
      case 'INACTIVE':
        return <AlertTriangle className="h-4 w-4" />;
      default:
        return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getWorkloadColor = (workload?: { assignedStudents: number }) => {
    if (!workload) return 'text-gray-500';
    const students = workload.assignedStudents;
    if (students === 0) return 'text-gray-500';
    if (students <= 20) return 'text-green-600';
    if (students <= 40) return 'text-blue-600';
    if (students <= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getAvailableActions = () => {
    const actions = [];
    
    switch (teacher.teacherStatus) {
      case 'ACTIVE':
        actions.push(
          { label: 'Set on Leave', action: 'leave', variant: 'outline' as const },
          { label: 'Set Inactive', action: 'inactive', variant: 'outline' as const }
        );
        break;
      case 'ON_LEAVE':
        actions.push(
          { label: 'Return from Leave', action: 'return', variant: 'primary' as const }
        );
        break;
      case 'INACTIVE':
        actions.push(
          { label: 'Reactivate', action: 'reactivate', variant: 'primary' as const }
        );
        break;
      case 'RESIGNED':
        // No actions available for resigned teachers
        break;
    }
    
    return actions;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString();
  };

  const actions = getAvailableActions();

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 overflow-hidden">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="h-6 w-6 text-blue-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900 truncate">
                {teacher.name}
              </h3>
              <div className="flex items-center text-sm text-gray-500 mt-1">
                <Mail className="h-4 w-4 mr-1" />
                <span className="truncate">{teacher.email}</span>
              </div>
            </div>
          </div>
          
          <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(teacher.teacherStatus)}`}>
            {getStatusIcon(teacher.teacherStatus)}
            <span className="ml-1">{teacher.teacherStatus.replace('_', ' ')}</span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Basic Info */}
        <div className="space-y-3 mb-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-500">Type:</span>
            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
              teacher.teacherType === 'school' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
            }`}>
              {teacher.teacherType}
            </span>
          </div>
          
          {teacher.department && (
            <div className="flex items-center justify-between text-sm">
              <span className="text-gray-500">Department:</span>
              <span className="text-gray-900 font-medium">{teacher.department}</span>
            </div>
          )}
        </div>

        {/* Workload Info */}
        {teacher.workload && (
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-3">Workload</h4>
            <div className="grid grid-cols-2 gap-3">
              <div className="text-center">
                <div className={`text-lg font-bold ${getWorkloadColor(teacher.workload)}`}>
                  {teacher.workload.assignedStudents}
                </div>
                <div className="text-xs text-gray-500">Students</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-gray-700">
                  {teacher.workload.assignedClasses}
                </div>
                <div className="text-xs text-gray-500">Classes</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-yellow-600">
                  {teacher.workload.pendingLeaves}
                </div>
                <div className="text-xs text-gray-500">Pending</div>
              </div>
              <div className="text-center">
                <div className="text-lg font-bold text-blue-600">
                  {teacher.workload.replacingTeachers}
                </div>
                <div className="text-xs text-gray-500">Replacing</div>
              </div>
            </div>
          </div>
        )}

        {/* Class Assignments */}
        {teacher.assignedClasses && teacher.assignedClasses.length > 0 && (
          <div className="mb-4">
            <h4 className="text-sm font-medium text-gray-700 mb-2">Assigned Classes</h4>
            <div className="flex flex-wrap gap-1">
              {teacher.assignedClasses.slice(0, 3).map((assignment, index) => (
                <span
                  key={index}
                  className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                    assignment.isClassTeacher 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  <BookOpen className="h-3 w-3 mr-1" />
                  {assignment.class}-{assignment.section}
                  {assignment.isClassTeacher && ' (CT)'}
                </span>
              ))}
              {teacher.assignedClasses.length > 3 && (
                <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-800">
                  +{teacher.assignedClasses.length - 3} more
                </span>
              )}
            </div>
          </div>
        )}

        {/* Leave Info */}
        {teacher.teacherStatus === 'ON_LEAVE' && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 mb-4">
            <div className="flex items-center mb-2">
              <Calendar className="h-4 w-4 text-yellow-600 mr-2" />
              <span className="text-sm font-medium text-yellow-800">Leave Period</span>
            </div>
            <div className="text-xs text-yellow-700">
              {formatDate(teacher.leaveStartDate)} - {formatDate(teacher.leaveEndDate)}
            </div>
            {teacher.replacementTeacher && (
              <div className="mt-2 text-xs text-yellow-700">
                <span className="font-medium">Replacement:</span> {teacher.replacementTeacher.name}
              </div>
            )}
          </div>
        )}

        {/* Replacement Info */}
        {teacher.replacingTeachers && teacher.replacingTeachers.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <div className="flex items-center mb-2">
              <Activity className="h-4 w-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-800">Replacing Teachers</span>
            </div>
            <div className="space-y-1">
              {teacher.replacingTeachers.slice(0, 2).map((replacedTeacher, index) => (
                <div key={index} className="text-xs text-blue-700">
                  {replacedTeacher.name}
                </div>
              ))}
              {teacher.replacingTeachers.length > 2 && (
                <div className="text-xs text-blue-700">
                  +{teacher.replacingTeachers.length - 2} more
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="flex items-center justify-between">
          <Button
            onClick={() => onViewDetails(teacher)}
            variant="outline"
            size="sm"
            icon={<Eye size={14} />}
          >
            Details
          </Button>
          
          <div className="flex items-center space-x-2">
            {actions.map((action, index) => (
              <Button
                key={index}
                onClick={() => onStatusChange(teacher, action.action)}
                variant={action.variant}
                size="sm"
                className="text-xs"
              >
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherCard;
