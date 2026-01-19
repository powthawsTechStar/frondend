import React, { useState } from 'react';
import { X, Plus, Trash2, Download, CheckCircle, AlertTriangle } from 'lucide-react';
import type { Teacher, BulkAssignmentRequest } from '../../services/teacherManagementApi';
import { bulkAssignTeachers } from '../../services/teacherManagementApi';
import Button from '../common/Button';
import { LoadingSpinner } from '../common/LoadingStates';
import toast from 'react-hot-toast';

interface BulkAssignmentModalProps {
  teachers: Teacher[];
  onClose: () => void;
  onSuccess: () => void;
}

interface Assignment {
  id: string;
  teacherId: string;
  classNumber: string;
  section: string;
  isClassTeacher: boolean;
}

const BulkAssignmentModal: React.FC<BulkAssignmentModalProps> = ({
  teachers,
  onClose,
  onSuccess
}) => {
  const [loading, setLoading] = useState(false);
  const [assignments, setAssignments] = useState<Assignment[]>([
    { id: '1', teacherId: '', classNumber: '', section: 'A', isClassTeacher: false }
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const addAssignment = () => {
    const newId = (assignments.length + 1).toString();
    setAssignments([
      ...assignments,
      { id: newId, teacherId: '', classNumber: '', section: 'A', isClassTeacher: false }
    ]);
  };

  const removeAssignment = (id: string) => {
    if (assignments.length === 1) return;
    setAssignments(assignments.filter(assignment => assignment.id !== id));
  };

  const updateAssignment = (id: string, field: keyof Assignment, value: string | boolean) => {
    setAssignments(assignments.map(assignment =>
      assignment.id === id ? { ...assignment, [field]: value } : assignment
    ));
  };

  const validateAssignments = () => {
    const newErrors: Record<string, string> = {};
    const classTeacherMap = new Map<string, string>();

    assignments.forEach((assignment, index) => {
      const prefix = `assignment-${assignment.id}`;

      // Validate teacher selection
      if (!assignment.teacherId) {
        newErrors[`${prefix}-teacher`] = 'Teacher is required';
      }

      // Validate class number
      if (!assignment.classNumber || isNaN(Number(assignment.classNumber))) {
        newErrors[`${prefix}-class`] = 'Valid class number is required';
      }

      // Check for duplicate class teacher assignments
      if (assignment.isClassTeacher && assignment.classNumber && assignment.section) {
        const classKey = `${assignment.classNumber}-${assignment.section}`;
        if (classTeacherMap.has(classKey)) {
          newErrors[`${prefix}-duplicate`] = `Class ${assignment.classNumber}-${assignment.section} already has a class teacher assigned`;
        } else {
          classTeacherMap.set(classKey, assignment.teacherId);
        }
      }
    });

    // Check for duplicate teacher-class combinations
    const teacherClassMap = new Map<string, Set<string>>();
    assignments.forEach((assignment, index) => {
      if (assignment.teacherId && assignment.classNumber && assignment.section) {
        const teacherKey = assignment.teacherId;
        const classKey = `${assignment.classNumber}-${assignment.section}`;

        if (!teacherClassMap.has(teacherKey)) {
          teacherClassMap.set(teacherKey, new Set());
        }

        const teacherClasses = teacherClassMap.get(teacherKey)!;
        if (teacherClasses.has(classKey)) {
          newErrors[`assignment-${assignment.id}-duplicate-teacher`] = `Teacher already assigned to this class`;
        } else {
          teacherClasses.add(classKey);
        }
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async () => {
    if (!validateAssignments()) {
      toast.error('Please fix the validation errors');
      return;
    }

    try {
      setLoading(true);

      const bulkData: BulkAssignmentRequest = {
        assignments: assignments
          .filter(assignment => assignment.teacherId && assignment.classNumber)
          .map(assignment => ({
            teacherId: assignment.teacherId,
            classNumber: parseInt(assignment.classNumber),
            section: assignment.section,
            isClassTeacher: assignment.isClassTeacher
          }))
      };

      const response = await bulkAssignTeachers(bulkData);

      if (response.data.successful && response.data.successful.length > 0) {
        toast.success(`Successfully assigned ${response.data.successful.length} classes`);
      }

      if (response.data.errors && response.data.errors.length > 0) {
        toast.error(`${response.data.errors.length} assignments failed`);
        console.error('Assignment errors:', response.data.errors);
      }

      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Error in bulk assignment:', error);
      toast.error(error.message || 'Failed to assign classes');
    } finally {
      setLoading(false);
    }
  };

  const generateSampleCSV = () => {
    const csvContent = [
      'Teacher Email,Class Number,Section,Is Class Teacher',
      'teacher1@school.com,10,A,true',
      'teacher2@school.com,10,B,true',
      'teacher1@school.com,11,A,false'
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'bulk-assignment-template.csv';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  };

  const getTeacherName = (teacherId: string) => {
    const teacher = teachers.find(t => t.id === teacherId);
    return teacher ? teacher.name : '';
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Bulk Class Assignment</h2>
            <p className="text-gray-600 mt-1">Assign multiple teachers to classes at once</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[70vh] overflow-y-auto">
          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-start space-x-3">
              <CheckCircle className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h3 className="text-sm font-medium text-blue-800">Instructions</h3>
                <ul className="text-sm text-blue-700 mt-1 space-y-1">
                  <li>• Select a teacher and assign them to specific classes</li>
                  <li>• Mark "Class Teacher" for primary class responsibility</li>
                  <li>• Each class-section can have only one class teacher</li>
                  <li>• Teachers can be assigned to multiple classes</li>
                </ul>
              </div>
            </div>
          </div>

          {/* CSV Template */}
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-medium text-gray-900">Manual Assignment</h3>
            <div className="flex items-center space-x-2">
              <Button
                onClick={generateSampleCSV}
                variant="outline"
                size="sm"
                icon={<Download size={16} />}
              >
                Download Template
              </Button>
              <Button
                onClick={addAssignment}
                size="sm"
                icon={<Plus size={16} />}
              >
                Add Assignment
              </Button>
            </div>
          </div>

          {/* Assignment Form */}
          <div className="space-y-4">
            {assignments.map((assignment, index) => (
              <div key={assignment.id} className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">Assignment #{index + 1}</h4>
                  {assignments.length > 1 && (
                    <Button
                      onClick={() => removeAssignment(assignment.id)}
                      variant="outline"
                      size="sm"
                      icon={<Trash2 size={14} />}
                      className="text-red-600 hover:text-red-700"
                    >
                      Remove
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  {/* Teacher Selection */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Teacher *
                    </label>
                    <select
                      value={assignment.teacherId}
                      onChange={(e) => updateAssignment(assignment.id, 'teacherId', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors[`assignment-${assignment.id}-teacher`] ? 'border-red-300' : 'border-gray-300'
                        }`}
                    >
                      <option value="">Select Teacher</option>
                      {teachers.map(teacher => (
                        <option key={teacher.id} value={teacher.id}>
                          {teacher.name} ({teacher.teacherType})
                        </option>
                      ))}
                    </select>
                    {errors[`assignment-${assignment.id}-teacher`] && (
                      <p className="text-red-500 text-xs mt-1">{errors[`assignment-${assignment.id}-teacher`]}</p>
                    )}
                  </div>

                  {/* Class Number */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Class *
                    </label>
                    <input
                      type="number"
                      placeholder="e.g., 10"
                      value={assignment.classNumber}
                      onChange={(e) => updateAssignment(assignment.id, 'classNumber', e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${errors[`assignment-${assignment.id}-class`] ? 'border-red-300' : 'border-gray-300'
                        }`}
                      min="1"
                      max="12"
                    />
                    {errors[`assignment-${assignment.id}-class`] && (
                      <p className="text-red-500 text-xs mt-1">{errors[`assignment-${assignment.id}-class`]}</p>
                    )}
                  </div>

                  {/* Section */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Section
                    </label>
                    <select
                      value={assignment.section}
                      onChange={(e) => updateAssignment(assignment.id, 'section', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {['A', 'B', 'C', 'D', 'E'].map(section => (
                        <option key={section} value={section}>{section}</option>
                      ))}
                    </select>
                  </div>

                  {/* Class Teacher Checkbox */}
                  <div className="flex items-center justify-center">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id={`classTeacher-${assignment.id}`}
                        checked={assignment.isClassTeacher}
                        onChange={(e) => updateAssignment(assignment.id, 'isClassTeacher', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor={`classTeacher-${assignment.id}`} className="text-sm text-gray-700">
                        Class Teacher
                      </label>
                    </div>
                  </div>
                </div>

                {/* Error Messages */}
                {(errors[`assignment-${assignment.id}-duplicate`] || errors[`assignment-${assignment.id}-duplicate-teacher`]) && (
                  <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-600">
                    <AlertTriangle className="h-4 w-4 inline mr-1" />
                    {errors[`assignment-${assignment.id}-duplicate`] || errors[`assignment-${assignment.id}-duplicate-teacher`]}
                  </div>
                )}

                {/* Preview */}
                {assignment.teacherId && assignment.classNumber && (
                  <div className="mt-3 p-2 bg-green-50 border border-green-200 rounded text-sm text-green-700">
                    <CheckCircle className="h-4 w-4 inline mr-1" />
                    {getTeacherName(assignment.teacherId)} → Class {assignment.classNumber}-{assignment.section}
                    {assignment.isClassTeacher && ' (Class Teacher)'}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="mt-6 bg-gray-50 rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-2">Assignment Summary</h4>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-500">Total Assignments:</span>
                <span className="ml-2 font-medium">{assignments.filter(a => a.teacherId && a.classNumber).length}</span>
              </div>
              <div>
                <span className="text-gray-500">Class Teachers:</span>
                <span className="ml-2 font-medium">{assignments.filter(a => a.isClassTeacher && a.teacherId && a.classNumber).length}</span>
              </div>
              <div>
                <span className="text-gray-500">Unique Teachers:</span>
                <span className="ml-2 font-medium">
                  {new Set(assignments.filter(a => a.teacherId).map(a => a.teacherId)).size}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
          <Button onClick={onClose} variant="outline" disabled={loading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={loading || assignments.filter(a => a.teacherId && a.classNumber).length === 0}
            icon={loading ? <LoadingSpinner size={16} /> : undefined}
          >
            {loading ? 'Assigning...' : 'Assign Classes'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default BulkAssignmentModal;
