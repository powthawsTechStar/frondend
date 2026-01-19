import React, { useState, useEffect } from 'react';
import { X, Calendar, User, AlertTriangle, Clock, CheckCircle } from 'lucide-react';
import type { Teacher } from '../../services/teacherManagementApi';
import { getAvailableTeachersForReplacement } from '../../services/teacherManagementApi';
import Button from '../common/Button';
import { LoadingSpinner } from '../common/LoadingStates';

interface TeacherStatusModalProps {
  teacher: Teacher;
  action: 'leave' | 'inactive' | 'reactivate' | 'return';
  onConfirm: (data: any) => void;
  onCancel: () => void;
}

const TeacherStatusModal: React.FC<TeacherStatusModalProps> = ({
  teacher,
  action,
  onConfirm,
  onCancel
}) => {
  const [loading, setLoading] = useState(false);
  const [availableTeachers, setAvailableTeachers] = useState<Teacher[]>([]);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    reason: '',
    replacementTeacherId: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (action === 'leave' || action === 'inactive') {
      loadAvailableTeachers();
    }
  }, [action, teacher]);

  const loadAvailableTeachers = async () => {
    try {
      setLoading(true);
      const response = await getAvailableTeachersForReplacement({
        teacherType: teacher.teacherType,
        department: teacher.department
      });
      setAvailableTeachers(response.data.teachers || []);
    } catch (error) {
      console.error('Error loading available teachers:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (action === 'leave') {
      if (!formData.startDate) {
        newErrors.startDate = 'Start date is required';
      }
      if (!formData.endDate) {
        newErrors.endDate = 'End date is required';
      }
      if (formData.startDate && formData.endDate && new Date(formData.startDate) >= new Date(formData.endDate)) {
        newErrors.endDate = 'End date must be after start date';
      }
      if (!formData.reason.trim()) {
        newErrors.reason = 'Reason is required';
      }
    }

    if (action === 'inactive' && !formData.reason.trim()) {
      newErrors.reason = 'Reason is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    onConfirm(formData);
  };

  const getModalTitle = () => {
    switch (action) {
      case 'leave':
        return 'Set Teacher on Leave';
      case 'inactive':
        return 'Set Teacher as Inactive';
      case 'reactivate':
        return 'Reactivate Teacher';
      case 'return':
        return 'Return Teacher from Leave';
      default:
        return 'Update Teacher Status';
    }
  };

  const getModalIcon = () => {
    switch (action) {
      case 'leave':
        return <Calendar className="h-6 w-6 text-yellow-600" />;
      case 'inactive':
        return <AlertTriangle className="h-6 w-6 text-red-600" />;
      case 'reactivate':
        return <CheckCircle className="h-6 w-6 text-green-600" />;
      case 'return':
        return <Clock className="h-6 w-6 text-blue-600" />;
      default:
        return <User className="h-6 w-6 text-gray-600" />;
    }
  };

  const getConfirmationMessage = () => {
    switch (action) {
      case 'leave':
        return `This will set ${teacher.name} on leave and route their students' requests to the replacement teacher.`;
      case 'inactive':
        return `This will set ${teacher.name} as inactive and they will no longer receive leave requests.`;
      case 'reactivate':
        return `This will reactivate ${teacher.name} and they will start receiving leave requests again.`;
      case 'return':
        return `This will return ${teacher.name} from leave and restore their normal duties.`;
      default:
        return '';
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            {getModalIcon()}
            <h2 className="text-lg font-semibold text-gray-900">
              {getModalTitle()}
            </h2>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6">
          {/* Teacher Info */}
          <div className="bg-gray-50 rounded-lg p-4 mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <h3 className="font-medium text-gray-900">{teacher.name}</h3>
                <p className="text-sm text-gray-500">{teacher.email}</p>
                <p className="text-xs text-gray-500">
                  {teacher.teacherType} • Current Status: {teacher.teacherStatus}
                </p>
              </div>
            </div>
          </div>

          {/* Confirmation Message */}
          <div className="mb-6">
            <p className="text-sm text-gray-600">
              {getConfirmationMessage()}
            </p>
          </div>

          {/* Form Fields */}
          {action === 'leave' && (
            <>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Date *
                  </label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.startDate ? 'border-red-300' : 'border-gray-300'
                      }`}
                    min={new Date().toISOString().split('T')[0]}
                  />
                  {errors.startDate && (
                    <p className="text-red-500 text-xs mt-1">{errors.startDate}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Date *
                  </label>
                  <input
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.endDate ? 'border-red-300' : 'border-gray-300'
                      }`}
                    min={formData.startDate || new Date().toISOString().split('T')[0]}
                  />
                  {errors.endDate && (
                    <p className="text-red-500 text-xs mt-1">{errors.endDate}</p>
                  )}
                </div>
              </div>
            </>
          )}

          {(action === 'leave' || action === 'inactive') && (
            <>
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Reason *
                </label>
                <textarea
                  value={formData.reason}
                  onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                  placeholder={action === 'leave' ? 'e.g., Maternity leave, Medical leave' : 'e.g., Disciplinary action, Performance issues'}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors.reason ? 'border-red-300' : 'border-gray-300'
                    }`}
                  rows={3}
                />
                {errors.reason && (
                  <p className="text-red-500 text-xs mt-1">{errors.reason}</p>
                )}
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Replacement Teacher (Optional)
                </label>
                {loading ? (
                  <div className="flex items-center justify-center py-4">
                    <LoadingSpinner size={16} />
                  </div>
                ) : (
                  <select
                    value={formData.replacementTeacherId}
                    onChange={(e) => setFormData({ ...formData, replacementTeacherId: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Select a replacement teacher</option>
                    {availableTeachers.map((availableTeacher) => (
                      <option key={availableTeacher.id} value={availableTeacher.id}>
                        {availableTeacher.name} ({availableTeacher.email})
                        {availableTeacher.workload && ` - ${availableTeacher.workload.assignedStudents} students`}
                      </option>
                    ))}
                  </select>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  If no replacement is selected, leave requests will be escalated to admin.
                </p>
              </div>
            </>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
            <Button
              type="button"
              onClick={onCancel}
              variant="outline"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              className={action === 'inactive' ? 'bg-red-600 hover:bg-red-700 text-white' : ''}
            >
              {action === 'leave' && 'Set on Leave'}
              {action === 'inactive' && 'Set Inactive'}
              {action === 'reactivate' && 'Reactivate'}
              {action === 'return' && 'Return from Leave'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TeacherStatusModal;
