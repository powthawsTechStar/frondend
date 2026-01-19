import React, { useState, useEffect } from 'react';
import {
  X, User, Mail, MapPin, BookOpen, Users,
  Clock, Activity, Save, Plus, Trash2, CheckCircle,
  AlertTriangle, History
} from 'lucide-react';
import type { Teacher, ClassAssignment } from '../../services/teacherManagementApi';
import { getTeacherDetails, assignTeacherToClass, removeTeacherFromClass } from '../../services/teacherManagementApi';
import Button from '../common/Button';
import { LoadingSpinner } from '../common/LoadingStates';
import toast from 'react-hot-toast';

interface TeacherDetailsModalProps {
  teacher: Teacher;
  onClose: () => void;
  onUpdate: () => void;
}

const TeacherDetailsModal: React.FC<TeacherDetailsModalProps> = ({
  teacher,
  onClose,
  onUpdate
}) => {
  const [loading, setLoading] = useState(true);
  const [detailedTeacher, setDetailedTeacher] = useState<Teacher | null>(null);
  const [activeTab, setActiveTab] = useState<'overview' | 'classes' | 'history'>('overview');
  const [editingClass, setEditingClass] = useState(false);
  const [newClass, setNewClass] = useState({
    classNumber: '',
    section: 'A',
    isClassTeacher: false,
    subject: ''
  });

  useEffect(() => {
    loadTeacherDetails();
  }, [teacher.id]);

  const loadTeacherDetails = async () => {
    try {
      setLoading(true);
      const response = await getTeacherDetails(teacher.id);
      setDetailedTeacher(response.data.teacher);
    } catch (error: any) {
      console.error('Error loading teacher details:', error);
      toast.error('Failed to load teacher details');
    } finally {
      setLoading(false);
    }
  };

  const handleAddClass = async () => {
    if (!newClass.classNumber) {
      toast.error('Please enter a class number');
      return;
    }

    try {
      await assignTeacherToClass(teacher.id, {
        classNumber: parseInt(newClass.classNumber),
        section: newClass.section,
        isClassTeacher: newClass.isClassTeacher,
        subject: newClass.subject || undefined
      });

      toast.success('Class assigned successfully');
      setEditingClass(false);
      setNewClass({ classNumber: '', section: 'A', isClassTeacher: false, subject: '' });
      await loadTeacherDetails();
      onUpdate();
    } catch (error: any) {
      console.error('Error assigning class:', error);
      toast.error(error.message || 'Failed to assign class');
    }
  };

  const handleRemoveClass = async (classNumber: number, section: string) => {
    if (!confirm(`Remove ${teacher.name} from Class ${classNumber}-${section}?`)) {
      return;
    }

    try {
      await removeTeacherFromClass(teacher.id, classNumber, section);
      toast.success('Class assignment removed');
      await loadTeacherDetails();
      onUpdate();
    } catch (error: any) {
      console.error('Error removing class:', error);
      toast.error(error.message || 'Failed to remove class assignment');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'text-green-600 bg-green-100';
      case 'ON_LEAVE': return 'text-yellow-600 bg-yellow-100';
      case 'RESIGNED': return 'text-gray-600 bg-gray-100';
      case 'INACTIVE': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <LoadingSpinner size={48} />
        </div>
      </div>
    );
  }

  if (!detailedTeacher) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
        <div className="bg-white rounded-lg shadow-xl p-8">
          <div className="text-center">
            <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Error Loading Details</h3>
            <p className="text-gray-600 mb-4">Failed to load teacher details</p>
            <Button onClick={onClose}>Close</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center space-x-4">
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{detailedTeacher.name}</h2>
              <p className="text-gray-600">{detailedTeacher.email}</p>
              <div className="flex items-center space-x-2 mt-1">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(detailedTeacher.teacherStatus)}`}>
                  {detailedTeacher.teacherStatus.replace('_', ' ')}
                </span>
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${detailedTeacher.teacherType === 'school' ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
                  }`}>
                  {detailedTeacher.teacherType}
                </span>
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'overview', label: 'Overview', icon: User },
              { id: 'classes', label: 'Classes', icon: BookOpen },
              { id: 'history', label: 'History', icon: History }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
              >
                <tab.icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Basic Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h3 className="text-lg font-medium text-gray-900">Basic Information</h3>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-3">
                      <Mail className="h-5 w-5 text-gray-400" />
                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="text-sm font-medium text-gray-900">{detailedTeacher.email}</p>
                      </div>
                    </div>

                    {detailedTeacher.department && (
                      <div className="flex items-center space-x-3">
                        <MapPin className="h-5 w-5 text-gray-400" />
                        <div>
                          <p className="text-sm text-gray-500">Department</p>
                          <p className="text-sm font-medium text-gray-900">{detailedTeacher.department}</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Workload Statistics */}
                {detailedTeacher.workload && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-medium text-gray-900">Current Workload</h3>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-blue-50 rounded-lg p-4 text-center">
                        <Users className="h-6 w-6 text-blue-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-blue-600">{detailedTeacher.workload.assignedStudents}</p>
                        <p className="text-sm text-blue-600">Students</p>
                      </div>

                      <div className="bg-green-50 rounded-lg p-4 text-center">
                        <BookOpen className="h-6 w-6 text-green-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-green-600">{detailedTeacher.workload.assignedClasses}</p>
                        <p className="text-sm text-green-600">Classes</p>
                      </div>

                      <div className="bg-yellow-50 rounded-lg p-4 text-center">
                        <Clock className="h-6 w-6 text-yellow-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-yellow-600">{detailedTeacher.workload.pendingLeaves}</p>
                        <p className="text-sm text-yellow-600">Pending</p>
                      </div>

                      <div className="bg-purple-50 rounded-lg p-4 text-center">
                        <Activity className="h-6 w-6 text-purple-600 mx-auto mb-2" />
                        <p className="text-2xl font-bold text-purple-600">{detailedTeacher.workload.replacingTeachers}</p>
                        <p className="text-sm text-purple-600">Replacing</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Leave Information */}
              {detailedTeacher.teacherStatus === 'ON_LEAVE' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-yellow-800 mb-3">Leave Information</h3>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-yellow-600">Start Date</p>
                      <p className="font-medium text-yellow-800">{formatDate(detailedTeacher.leaveStartDate)}</p>
                    </div>
                    <div>
                      <p className="text-sm text-yellow-600">End Date</p>
                      <p className="font-medium text-yellow-800">{formatDate(detailedTeacher.leaveEndDate)}</p>
                    </div>
                  </div>
                  {detailedTeacher.replacementTeacher && (
                    <div className="mt-3">
                      <p className="text-sm text-yellow-600">Replacement Teacher</p>
                      <p className="font-medium text-yellow-800">{detailedTeacher.replacementTeacher.name}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Replacement Information */}
              {detailedTeacher.replacingTeachers && detailedTeacher.replacingTeachers.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-blue-800 mb-3">Currently Replacing</h3>
                  <div className="space-y-2">
                    {detailedTeacher.replacingTeachers.map((replacedTeacher, index) => (
                      <div key={index} className="flex items-center justify-between bg-white rounded p-2">
                        <span className="font-medium text-blue-800">{replacedTeacher.name}</span>
                        <span className="text-sm text-blue-600">{replacedTeacher.email}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'classes' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900">Class Assignments</h3>
                <Button
                  onClick={() => setEditingClass(true)}
                  icon={<Plus size={16} />}
                  size="sm"
                >
                  Add Class
                </Button>
              </div>

              {/* Add Class Form */}
              {editingClass && (
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 mb-3">Add New Class Assignment</h4>
                  <div className="grid grid-cols-4 gap-3">
                    <input
                      type="number"
                      placeholder="Class (e.g., 10)"
                      value={newClass.classNumber}
                      onChange={(e) => setNewClass({ ...newClass, classNumber: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <select
                      value={newClass.section}
                      onChange={(e) => setNewClass({ ...newClass, section: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    >
                      {['A', 'B', 'C', 'D', 'E'].map(section => (
                        <option key={section} value={section}>{section}</option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Subject (optional)"
                      value={newClass.subject}
                      onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
                      className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="isClassTeacher"
                        checked={newClass.isClassTeacher}
                        onChange={(e) => setNewClass({ ...newClass, isClassTeacher: e.target.checked })}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <label htmlFor="isClassTeacher" className="text-sm text-gray-700">Class Teacher</label>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 mt-3">
                    <Button onClick={handleAddClass} size="sm" icon={<Save size={14} />}>
                      Save
                    </Button>
                    <Button
                      onClick={() => {
                        setEditingClass(false);
                        setNewClass({ classNumber: '', section: 'A', isClassTeacher: false, subject: '' });
                      }}
                      variant="outline"
                      size="sm"
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              )}

              {/* Current Assignments */}
              <div className="space-y-3">
                {detailedTeacher.assignedClasses && detailedTeacher.assignedClasses.length > 0 ? (
                  detailedTeacher.assignedClasses.map((assignment, index) => (
                    <div key={index} className="flex items-center justify-between bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center space-x-4">
                        <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${assignment.isClassTeacher ? 'bg-green-100' : 'bg-blue-100'
                          }`}>
                          <BookOpen className={`h-6 w-6 ${assignment.isClassTeacher ? 'text-green-600' : 'text-blue-600'
                            }`} />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">
                            Class {assignment.class} - Section {assignment.section}
                          </h4>
                          <div className="flex items-center space-x-2 text-sm text-gray-500">
                            {assignment.subject && <span>Subject: {assignment.subject}</span>}
                            {assignment.isClassTeacher && (
                              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                <CheckCircle className="h-3 w-3 mr-1" />
                                Class Teacher
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                      <Button
                        onClick={() => handleRemoveClass(assignment.class, assignment.section)}
                        variant="outline"
                        size="sm"
                        icon={<Trash2 size={14} />}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        Remove
                      </Button>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p>No class assignments found</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-6">
              <h3 className="text-lg font-medium text-gray-900">Status Change History</h3>

              {detailedTeacher.statusChangeHistory && detailedTeacher.statusChangeHistory.length > 0 ? (
                <div className="space-y-4">
                  {detailedTeacher.statusChangeHistory.map((change, index) => (
                    <div key={index} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(change.newStatus)}`}>
                            {change.newStatus.replace('_', ' ')}
                          </span>
                          {change.previousStatus && (
                            <>
                              <span className="text-gray-400">←</span>
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(change.previousStatus)}`}>
                                {change.previousStatus.replace('_', ' ')}
                              </span>
                            </>
                          )}
                        </div>
                        <span className="text-sm text-gray-500">{formatDate(change.changedAt)}</span>
                      </div>
                      {change.reason && (
                        <p className="text-sm text-gray-600 mb-2">{change.reason}</p>
                      )}
                      {(change.leaveStartDate || change.leaveEndDate) && (
                        <p className="text-xs text-gray-500">
                          Leave Period: {formatDate(change.leaveStartDate)} - {formatDate(change.leaveEndDate)}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-gray-500">
                  <History className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                  <p>No status change history found</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end space-x-3 p-6 border-t border-gray-200">
          <Button onClick={onClose} variant="outline">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

export default TeacherDetailsModal;
