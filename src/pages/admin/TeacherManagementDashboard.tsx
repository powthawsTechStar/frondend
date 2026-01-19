import React, { useState, useEffect } from 'react';
import {
  Users, UserCheck, Clock, Search, Plus,
  RefreshCw, Download, AlertTriangle, CheckCircle,
  Activity
} from 'lucide-react';
import {
  getAllTeachers,
  getTeacherStatistics,
  setTeacherOnLeave,
  returnTeacherFromLeave,
  setTeacherInactive,
  reactivateTeacher,
  autoAssignReplacements,
  type Teacher,
  type TeacherStatistics
} from '../../services/teacherManagementApi';
import { useAuth } from '../../context/AuthContext';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/common/Button';
import { LoadingSpinner } from '../../components/common/LoadingStates';
import TeacherCard from '../../components/teacher/TeacherCard';
import TeacherStatusModal from '../../components/teacher/TeacherStatusModal';
import TeacherDetailsModal from '../../components/teacher/TeacherDetailsModal';
import BulkAssignmentModal from '../../components/teacher/BulkAssignmentModal';
import TeacherAssignmentWidget from '../../components/teacher/TeacherAssignmentWidget';
import ExcelImportExportModal from '../../components/teacher/ExcelImportExportModal';
import toast from 'react-hot-toast';

const TeacherManagementDashboard: React.FC = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [statistics, setStatistics] = useState<TeacherStatistics | null>(null);
  const [filteredTeachers, setFilteredTeachers] = useState<Teacher[]>([]);

  // Filter states
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');

  // Modal states
  const [selectedTeacher, setSelectedTeacher] = useState<Teacher | null>(null);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [showBulkAssignModal, setShowBulkAssignModal] = useState(false);
  const [showExcelModal, setShowExcelModal] = useState(false);
  const [statusAction, setStatusAction] = useState<'leave' | 'inactive' | 'reactivate' | 'return'>('leave');

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(12);

  useEffect(() => {
    loadTeacherData();
  }, []);

  useEffect(() => {
    filterAndSortTeachers();
  }, [teachers, searchTerm, statusFilter, typeFilter, sortBy, sortOrder]);

  const loadTeacherData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [teachersResponse, statsResponse] = await Promise.all([
        getAllTeachers({ limit: 100 }),
        getTeacherStatistics()
      ]);

      setTeachers(teachersResponse.data.teachers || []);
      setStatistics(statsResponse.data.statistics || null);
    } catch (err: any) {
      console.error('Error loading teacher data:', err);
      setError(err.message || 'Failed to load teacher data');
      toast.error('Failed to load teacher data');
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortTeachers = () => {
    let filtered = [...teachers];

    // Apply search filter
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(teacher =>
        teacher.name.toLowerCase().includes(searchLower) ||
        teacher.email.toLowerCase().includes(searchLower) ||
        teacher.department?.toLowerCase().includes(searchLower)
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(teacher => teacher.teacherStatus === statusFilter);
    }

    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(teacher => teacher.teacherType === typeFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;

      switch (sortBy) {
        case 'name':
          aValue = a.name;
          bValue = b.name;
          break;
        case 'status':
          aValue = a.teacherStatus;
          bValue = b.teacherStatus;
          break;
        case 'workload':
          aValue = a.workload?.assignedStudents || 0;
          bValue = b.workload?.assignedStudents || 0;
          break;
        case 'type':
          aValue = a.teacherType;
          bValue = b.teacherType;
          break;
        default:
          aValue = a.name;
          bValue = b.name;
      }

      if (typeof aValue === 'string') {
        aValue = aValue.toLowerCase();
        bValue = bValue.toLowerCase();
      }

      if (sortOrder === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    setFilteredTeachers(filtered);
    setCurrentPage(1); // Reset to first page when filters change
  };

  const handleStatusChange = async (teacher: Teacher, action: string) => {
    setSelectedTeacher(teacher);
    setStatusAction(action as any);
    setShowStatusModal(true);
  };

  const handleStatusConfirm = async (data: any) => {
    if (!selectedTeacher) return;

    try {
      let response;

      switch (statusAction) {
        case 'leave':
          response = await setTeacherOnLeave(selectedTeacher.id, data);
          break;
        case 'inactive':
          response = await setTeacherInactive(selectedTeacher.id, data.reason, data.replacementTeacherId);
          break;
        case 'reactivate':
          response = await reactivateTeacher(selectedTeacher.id);
          break;
        case 'return':
          response = await returnTeacherFromLeave(selectedTeacher.id);
          break;
        default:
          throw new Error('Invalid status action');
      }

      toast.success(response.message || 'Teacher status updated successfully');
      await loadTeacherData(); // Reload data
      setShowStatusModal(false);
      setSelectedTeacher(null);
    } catch (err: any) {
      console.error('Error updating teacher status:', err);
      toast.error(err.message || 'Failed to update teacher status');
    }
  };

  const handleAutoAssignReplacements = async () => {
    try {
      const response = await autoAssignReplacements();
      toast.success(response.message || 'Auto-assignment completed');
      await loadTeacherData();
    } catch (err: any) {
      console.error('Error auto-assigning replacements:', err);
      toast.error(err.message || 'Failed to auto-assign replacements');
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

  // Pagination
  const totalPages = Math.ceil(filteredTeachers.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentTeachers = filteredTeachers.slice(startIndex, endIndex);

  if (loading) {
    return (
      <AdminLayout title="Teacher Management" subtitle="Loading teacher data...">
        <div className="flex items-center justify-center min-h-screen">
          <LoadingSpinner size={48} />
        </div>
      </AdminLayout>
    );
  }

  if (error) {
    return (
      <AdminLayout title="Teacher Management" subtitle="Error loading data">
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <AlertTriangle className="h-6 w-6 text-red-600 mr-3" />
            <div>
              <h3 className="text-lg font-medium text-red-800">Error Loading Teacher Data</h3>
              <p className="text-red-600 mt-1">{error}</p>
            </div>
          </div>
          <Button
            onClick={loadTeacherData}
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
      title="Teacher Management"
      subtitle="Manage teacher assignments, status changes, and workload distribution"
    >
      <div className="space-y-8">
        {/* Header Actions */}
        <div className="flex items-center justify-end space-x-4">
          <Button
            onClick={() => setShowExcelModal(true)}
            icon={<Download size={16} />}
            className="bg-green-600 hover:bg-green-700 text-white"
          >
            Excel Import/Export
          </Button>
          <Button
            onClick={() => setShowBulkAssignModal(true)}
            icon={<Plus size={16} />}
          >
            Bulk Assign
          </Button>
          <Button
            onClick={handleAutoAssignReplacements}
            variant="outline"
            icon={<Activity size={16} />}
          >
            Auto Assign
          </Button>
          <Button
            onClick={loadTeacherData}
            variant="outline"
            icon={<RefreshCw size={16} />}
          >
            Refresh
          </Button>
        </div>


        {/* Analytics Widget */}
        <div className="mb-8">
          <TeacherAssignmentWidget
            onViewFullAnalytics={() => {
              // Navigate to full analytics page
              window.open('/admin/teacher-analytics', '_blank');
            }}
          />
        </div>

        {/* Statistics Cards */}
        {statistics && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-blue-100">
                  <Users className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-500">Total Teachers</h3>
                  <p className="text-2xl font-bold text-gray-900">{statistics.teachers.total}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-green-100">
                  <UserCheck className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-500">Active Teachers</h3>
                  <p className="text-2xl font-bold text-gray-900">{statistics.teachers.active}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-yellow-100">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-500">On Leave</h3>
                  <p className="text-2xl font-bold text-gray-900">{statistics.teachers.onLeave}</p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center">
                <div className="p-3 rounded-full bg-purple-100">
                  <CheckCircle className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-sm font-medium text-gray-500">Coverage Rate</h3>
                  <p className="text-2xl font-bold text-gray-900">{statistics.systemHealth.studentCoverageRate}%</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filters and Search */}
        <div className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div className="md:col-span-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <input
                  type="text"
                  placeholder="Search teachers..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Status</option>
              <option value="ACTIVE">Active</option>
              <option value="ON_LEAVE">On Leave</option>
              <option value="RESIGNED">Resigned</option>
              <option value="INACTIVE">Inactive</option>
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Types</option>
              <option value="school">School</option>
              <option value="college">College</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="name">Sort by Name</option>
              <option value="status">Sort by Status</option>
              <option value="workload">Sort by Workload</option>
              <option value="type">Sort by Type</option>
            </select>

            <button
              onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {sortOrder === 'asc' ? '↑' : '↓'} {sortOrder.toUpperCase()}
            </button>
          </div>
        </div>

        {/* Teachers Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-8">
          {currentTeachers.map((teacher) => (
            <TeacherCard
              key={teacher.id}
              teacher={teacher}
              onStatusChange={handleStatusChange}
              onViewDetails={(teacher) => {
                setSelectedTeacher(teacher);
                setShowDetailsModal(true);
              }}
            />
          ))}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between bg-white px-6 py-3 rounded-lg shadow">
            <div className="text-sm text-gray-700">
              Showing {startIndex + 1} to {Math.min(endIndex, filteredTeachers.length)} of {filteredTeachers.length} teachers
            </div>
            <div className="flex items-center space-x-2">
              <Button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                variant="outline"
                size="sm"
              >
                Previous
              </Button>
              <span className="text-sm text-gray-700">
                Page {currentPage} of {totalPages}
              </span>
              <Button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                variant="outline"
                size="sm"
              >
                Next
              </Button>
            </div>
          </div>
        )}

        {/* Modals */}
        {showStatusModal && selectedTeacher && (
          <TeacherStatusModal
            teacher={selectedTeacher}
            action={statusAction}
            onConfirm={handleStatusConfirm}
            onCancel={() => {
              setShowStatusModal(false);
              setSelectedTeacher(null);
            }}
          />
        )}

        {showDetailsModal && selectedTeacher && (
          <TeacherDetailsModal
            teacher={selectedTeacher}
            onClose={() => {
              setShowDetailsModal(false);
              setSelectedTeacher(null);
            }}
            onUpdate={loadTeacherData}
          />
        )}

        {showBulkAssignModal && (
          <BulkAssignmentModal
            teachers={teachers.filter(t => t.teacherStatus === 'ACTIVE')}
            onClose={() => setShowBulkAssignModal(false)}
            onSuccess={loadTeacherData}
          />
        )}

        {showExcelModal && (
          <ExcelImportExportModal
            onClose={() => setShowExcelModal(false)}
            onImportSuccess={loadTeacherData}
          />
        )}
      </div>
    </AdminLayout>
  );
};

export default TeacherManagementDashboard;
