import React, { useState, useEffect, useCallback } from 'react';
import {
  Building,
  Plus,
  Search,
  Trash2,
  Users,
  School,
  MapPin,
  Calendar,
  Settings,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  X,
  Save,
  Globe,
  Mail,
  Filter,
  Download,
  RefreshCw,
  BarChart3,
  TrendingUp,
  Award,
  Shield
} from 'lucide-react';
import toast from 'react-hot-toast';
import AdminLayout from './AdminLayout';
import InstitutionQuickAccess from './InstitutionQuickAccess';
import {
  getAllInstitutions,
  createInstitution,
  updateInstitution,
  deleteInstitution
} from '../../services/institutionApi';
import type {
  Institution,
  CreateInstitutionData,
  InstitutionFilters
} from '../../services/institutionApi';


// Institution interface is imported from institutionApi

interface CreateInstitutionForm {
  name: string;
  institutionCode: string;
  type: 'school' | 'college' | 'university';
  address: {
    street: string;
    city: string;
    state: string;
    zipCode: string;
    country: string;
  };
  contactInfo: {
    phone: string;
    email: string;
    website: string;
  };
  establishedYear: number | '';
  settings: {
    academicYear: string;
    maxStudents: number;
    maxTeachers: number;
    branding: {
      primaryColor: string;
      secondaryColor: string;
      motto: string;
    };
    features: {
      leaveManagement: boolean;
      attendanceTracking: boolean;
      gradebook: boolean;
      messaging: boolean;
      announcements: boolean;
      parentPortal: boolean;
    };
  };
}

const InstitutionManagement: React.FC = () => {
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'name' | 'created' | 'students' | 'status'>('name');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [createLoading, setCreateLoading] = useState(false);

  const [formData, setFormData] = useState<CreateInstitutionForm>({
    name: '',
    institutionCode: '',
    type: 'school',
    address: {
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'India'
    },
    contactInfo: {
      phone: '',
      email: '',
      website: ''
    },
    establishedYear: '',
    settings: {
      academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
      maxStudents: 1000,
      maxTeachers: 100,
      branding: {
        primaryColor: '#3B82F6',
        secondaryColor: '#1E40AF',
        motto: ''
      },
      features: {
        leaveManagement: true,
        attendanceTracking: true,
        gradebook: false,
        messaging: true,
        announcements: true,
        parentPortal: false
      }
    }
  });

  // Fetch institutions
  const fetchInstitutions = useCallback(async () => {
    try {
      setLoading(true);
      const filters: InstitutionFilters = {
        limit: 100, // Get more institutions for better filtering
      };

      if (searchTerm) filters.search = searchTerm;
      if (selectedType) filters.type = selectedType;
      if (selectedStatus) filters.status = selectedStatus;

      const response = await getAllInstitutions(filters);
      setInstitutions(response.data.institutions);
    } catch (error) {
      console.error('Error fetching institutions:', error);
      toast.error('Failed to load institutions');
    } finally {
      setLoading(false);
    }
  }, [searchTerm, selectedType, selectedStatus]);

  useEffect(() => {
    fetchInstitutions();
  }, [fetchInstitutions]);

  // Filter institutions based on search and filters
  const filteredInstitutions = institutions.filter(institution => {
    const matchesSearch = institution.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      institution.institutionCode.toLowerCase().includes(searchTerm.toLowerCase()) ||
      institution.contactInfo.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesType = !selectedType || institution.type === selectedType;
    const matchesStatus = !selectedStatus || institution.status === selectedStatus;

    return matchesSearch && matchesType && matchesStatus;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'inactive':
        return <XCircle className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800';
      case 'inactive':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const handleToggleStatus = async (institutionId: string, currentStatus: string) => {
    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';

    try {
      await updateInstitution(institutionId, { status: newStatus });
      toast.success(`Institution ${newStatus === 'active' ? 'activated' : 'deactivated'} successfully`);
      fetchInstitutions();
    } catch (error: any) {
      console.error('Error updating institution status:', error);
      const message = error.response?.data?.message || 'Failed to update institution status';
      toast.error(message);
    }
  };

  const handleDeleteInstitution = async (institutionId: string) => {
    if (!confirm('Are you sure you want to delete this institution? This action cannot be undone.')) {
      return;
    }

    try {
      await deleteInstitution(institutionId);
      toast.success('Institution deleted successfully');
      fetchInstitutions();
    } catch (error: any) {
      console.error('Error deleting institution:', error);
      const message = error.response?.data?.message || 'Failed to delete institution';
      toast.error(message);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => {
      const keys = field.split('.');
      if (keys.length === 1) {
        return { ...prev, [field]: value };
      } else if (keys.length === 2) {
        return {
          ...prev,
          [keys[0]]: {
            ...(prev[keys[0] as keyof CreateInstitutionForm] as any),
            [keys[1]]: value
          }
        };
      } else if (keys.length === 3) {
        return {
          ...prev,
          [keys[0]]: {
            ...(prev[keys[0] as keyof CreateInstitutionForm] as any),
            [keys[1]]: {
              ...(prev[keys[0] as keyof CreateInstitutionForm] as any)[keys[1]],
              [keys[2]]: value
            }
          }
        };
      }
      return prev;
    });
  };

  const resetForm = () => {
    setFormData({
      name: '',
      institutionCode: '',
      type: 'school',
      address: {
        street: '',
        city: 'ERODE',
        state: 'TAMILNADU',
        zipCode: '',
        country: 'India'
      },
      contactInfo: {
        phone: '',
        email: '',
        website: ''
      },
      establishedYear: '',
      settings: {
        academicYear: `${new Date().getFullYear()}-${new Date().getFullYear() + 1}`,
        maxStudents: 1000,
        maxTeachers: 100,
        branding: {
          primaryColor: '#3B82F6',
          secondaryColor: '#1E40AF',
          motto: ''
        },
        features: {
          leaveManagement: true,
          attendanceTracking: true,
          gradebook: false,
          messaging: true,
          announcements: true,
          parentPortal: false
        }
      }
    });
  };

  const validateForm = (): boolean => {
    if (!formData.name.trim()) {
      toast.error('Institution name is required');
      return false;
    }
    if (!formData.contactInfo.email.trim()) {
      toast.error('Email is required');
      return false;
    }
    if (!formData.address.city.trim()) {
      toast.error('City is required');
      return false;
    }
    if (!formData.address.state.trim()) {
      toast.error('State is required');
      return false;
    }
    return true;
  };

  const handleCreateInstitution = async () => {
    if (!validateForm()) return;

    try {
      setCreateLoading(true);

      // Clean and prepare the payload
      const payload: CreateInstitutionData = {
        name: formData.name.trim(),
        type: formData.type,
        address: {
          street: formData.address.street.trim() || undefined,
          city: formData.address.city.trim(),
          state: formData.address.state.trim(),
          zipCode: formData.address.zipCode.trim() || undefined,
          country: formData.address.country.trim()
        },
        contactInfo: {
          phone: formData.contactInfo.phone.trim() || undefined,
          email: formData.contactInfo.email.trim(),
          website: formData.contactInfo.website.trim() || undefined
        },
        establishedYear: formData.establishedYear ? Number(formData.establishedYear) : undefined,
        settings: formData.settings
      };

      // Only include institutionCode if it's provided and not empty
      if (formData.institutionCode.trim()) {
        payload.institutionCode = formData.institutionCode.trim();
      }

      console.log('Sending payload:', payload); // Debug log
      await createInstitution(payload);
      toast.success('Institution created successfully');
      setShowCreateModal(false);
      resetForm();
      fetchInstitutions();
    } catch (error: any) {
      console.error('Error creating institution:', error);
      console.error('Error response:', error.response?.data); // More detailed error logging
      const message = error.response?.data?.message || error.response?.data?.error || 'Failed to create institution';
      toast.error(message);
    } finally {
      setCreateLoading(false);
    }
  };

  const generateInstitutionCode = () => {
    const prefix = formData.type.toUpperCase().substring(0, 3);
    const random = Math.random().toString(36).substring(2, 8).toUpperCase();
    const code = `${prefix}${random}`;
    handleInputChange('institutionCode', code);
  };

  const getFeatureDescription = (feature: string): string => {
    const descriptions: Record<string, string> = {
      leaveManagement: 'Enable leave request and approval system',
      attendanceTracking: 'Track student and teacher attendance',
      gradebook: 'Manage grades and academic records',
      messaging: 'Internal messaging system for communication',
      announcements: 'Broadcast announcements to users',
      parentPortal: 'Allow parents to access student information'
    };
    return descriptions[feature] || 'Feature configuration';
  };



  return (
    <AdminLayout
      title="Institution Management"
      subtitle="Manage educational institutions in the system"
    >
      {/* Quick Access Component */}
      <InstitutionQuickAccess />

      {/* Enhanced Header with Statistics */}
      <div className="mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white mb-2">Institution Management</h2>
            <p className="text-gray-300">Manage and monitor educational institutions across your network</p>
          </div>
          <div className="flex items-center gap-3 mt-4 lg:mt-0">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-gray-700"
            >
              <Filter className="w-4 h-4" />
              Filters
            </button>
            <button
              onClick={fetchInstitutions}
              className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-gray-700"
            >
              <RefreshCw className="w-4 h-4" />
              Refresh
            </button>
            <button
              onClick={() => setShowCreateModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg flex items-center gap-2 font-medium shadow-lg"
            >
              <Plus className="w-4 h-4" />
              Add Institution
            </button>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-blue-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-blue-100 text-sm font-medium">Total Institutions</p>
                <p className="text-3xl font-bold">{institutions.length}</p>
              </div>
              <div className="bg-blue-500 bg-opacity-30 rounded-lg p-3">
                <Building className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-green-600 to-green-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-green-100 text-sm font-medium">Active Institutions</p>
                <p className="text-3xl font-bold">
                  {institutions.filter(i => i.status === 'active').length}
                </p>
              </div>
              <div className="bg-green-500 bg-opacity-30 rounded-lg p-3">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-purple-600 to-purple-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-purple-100 text-sm font-medium">Total Students</p>
                <p className="text-3xl font-bold">
                  {institutions.reduce((sum, i) => sum + i.statistics.totalStudents, 0).toLocaleString()}
                </p>
              </div>
              <div className="bg-purple-500 bg-opacity-30 rounded-lg p-3">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="bg-gradient-to-r from-orange-600 to-orange-700 rounded-xl p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-orange-100 text-sm font-medium">Total Teachers</p>
                <p className="text-3xl font-bold">
                  {institutions.reduce((sum, i) => sum + i.statistics.totalTeachers, 0).toLocaleString()}
                </p>
              </div>
              <div className="bg-orange-500 bg-opacity-30 rounded-lg p-3">
                <Award className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Enhanced Filters */}
      <div className={`bg-gray-900 rounded-xl border border-gray-800 p-6 mb-6 transition-all duration-300 ${showFilters ? 'block' : 'hidden'}`}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search institutions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg w-full text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-3 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Types</option>
            <option value="school">School</option>
            <option value="college">College</option>
            <option value="university">University</option>
          </select>

          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="name">Sort by Name</option>
            <option value="created">Sort by Created Date</option>
            <option value="students">Sort by Students</option>
            <option value="status">Sort by Status</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-gray-700"
          >
            <TrendingUp className="w-4 h-4" />
            {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
          </button>

          <button
            onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
            className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-gray-700"
          >
            <BarChart3 className="w-4 h-4" />
            {viewMode === 'grid' ? 'List View' : 'Grid View'}
          </button>

          <button
            className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 border border-gray-700"
          >
            <Download className="w-4 h-4" />
            Export Data
          </button>

          <div className="ml-auto text-sm text-gray-400">
            Showing {filteredInstitutions.length} of {institutions.length} institutions
          </div>
        </div>
      </div>

      {/* Quick Search Bar (Always Visible) */}
      <div className="bg-gray-900 rounded-xl border border-gray-800 p-4 mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
          <input
            type="text"
            placeholder="Quick search institutions..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-12 pr-4 py-3 bg-gray-800 border border-gray-700 rounded-lg w-full text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Institution Cards */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        </div>
      ) : (
        <div className={`${viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}`}>
          {filteredInstitutions.filter(Boolean).map((institution) => (
            <div key={institution.id} className="bg-gray-900 rounded-xl border border-gray-800 hover:border-gray-700 transition-all duration-300 hover:shadow-xl hover:shadow-blue-500/10">
              {/* Institution Header */}
              <div className="p-6 border-b border-gray-800">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-white shadow-lg"
                      style={{ backgroundColor: institution.settings?.branding?.primaryColor || '#2563eb' }}
                    >
                      <Building className="w-7 h-7" />
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-lg">{institution.name}</h3>
                      <p className="text-sm text-gray-400 font-mono">{institution.institutionCode}</p>
                      {institution.settings?.branding?.motto && (
                        <p className="text-xs text-gray-500 italic mt-1">{institution.settings.branding.motto}</p>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(institution.status)}
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(institution.status)}`}>
                        {institution.status.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Shield className="w-3 h-3" />
                      <span>ID: {institution.id.slice(-6)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Institution Details */}
              <div className="p-6">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="flex items-center gap-3 text-sm text-gray-300">
                    <div className="bg-blue-600 bg-opacity-20 p-2 rounded-lg">
                      <School className="w-4 h-4 text-blue-400" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Type</p>
                      <p className="capitalize font-medium">{institution.type}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 text-sm text-gray-300">
                    <div className="bg-green-600 bg-opacity-20 p-2 rounded-lg">
                      <MapPin className="w-4 h-4 text-green-400" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Location</p>
                      <p className="font-medium">{institution.address?.city || 'N/A'}, {institution.address?.state || 'N/A'}</p>
                    </div>
                  </div>

                  {institution.establishedYear && (
                    <div className="flex items-center gap-3 text-sm text-gray-300">
                      <div className="bg-purple-600 bg-opacity-20 p-2 rounded-lg">
                        <Calendar className="w-4 h-4 text-purple-400" />
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Established</p>
                        <p className="font-medium">{institution.establishedYear}</p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3 text-sm text-gray-300">
                    <div className="bg-orange-600 bg-opacity-20 p-2 rounded-lg">
                      <Users className="w-4 h-4 text-orange-400" />
                    </div>
                    <div>
                      <p className="text-gray-500 text-xs">Active Users</p>
                      <p className="font-medium">{institution.statistics?.activeUsers || 0}</p>
                    </div>
                  </div>

                  {institution.contactInfo?.email && (
                    <div className="flex items-center gap-3 text-sm text-gray-300">
                      <div className="bg-cyan-600 bg-opacity-20 p-2 rounded-lg">
                        <Mail className="w-4 h-4 text-cyan-400" />
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Email</p>
                        <p className="font-medium text-xs">{institution.contactInfo?.email}</p>
                      </div>
                    </div>
                  )}

                  {institution.contactInfo?.website && (
                    <div className="flex items-center gap-3 text-sm text-gray-300">
                      <div className="bg-indigo-600 bg-opacity-20 p-2 rounded-lg">
                        <Globe className="w-4 h-4 text-indigo-400" />
                      </div>
                      <div>
                        <p className="text-gray-500 text-xs">Website</p>
                        <p className="font-medium text-xs">{institution.contactInfo?.website}</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Enhanced Statistics */}
                <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                  <h4 className="text-white font-semibold mb-3 text-sm">Statistics Overview</h4>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-400">{institution.statistics?.totalStudents?.toLocaleString() || '0'}</div>
                      <div className="text-xs text-gray-500">Students</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-400">{institution.statistics?.totalTeachers?.toLocaleString() || '0'}</div>
                      <div className="text-xs text-gray-500">Teachers</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-400">{institution.statistics?.totalStaff?.toLocaleString() || '0'}</div>
                      <div className="text-xs text-gray-500">Staff</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Enhanced Actions */}
              <div className="px-6 py-4 bg-gray-800 rounded-b-xl border-t border-gray-700 flex justify-between items-center">
                <button
                  onClick={() => {/* Navigate to institution details */ }}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors"
                >
                  <Eye className="w-4 h-4" />
                  View Details
                </button>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleToggleStatus(institution.id, institution.status)}
                    className={`px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium transition-colors ${institution.status === 'active'
                      ? 'bg-orange-600 hover:bg-orange-700 text-white'
                      : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    title={institution.status === 'active' ? 'Deactivate Institution' : 'Activate Institution'}
                  >
                    {institution.status === 'active' ? (
                      <>
                        <XCircle className="w-4 h-4" />
                        Deactivate
                      </>
                    ) : (
                      <>
                        <CheckCircle className="w-4 h-4" />
                        Activate
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleDeleteInstitution(institution.id)}
                    className="bg-red-600 hover:bg-red-700 text-white p-2 rounded-lg transition-colors"
                    title="Delete Institution"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {filteredInstitutions.length === 0 && !loading && (
        <div className="text-center py-16 bg-gray-900 rounded-xl border border-gray-800">
          <Building className="w-16 h-16 text-gray-600 mx-auto mb-6" />
          <h3 className="text-xl font-semibold text-white mb-2">No institutions found</h3>
          <p className="text-gray-400 mb-6 max-w-md mx-auto">
            {searchTerm || selectedType || selectedStatus
              ? "No institutions match your current filters. Try adjusting your search criteria."
              : "Get started by creating your first institution to begin managing your educational network."
            }
          </p>
          <button
            onClick={() => setShowCreateModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium flex items-center gap-2 mx-auto"
          >
            <Plus className="w-5 h-5" />
            Add Institution
          </button>
        </div>
      )}

      {/* Create Institution Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-gray-900 rounded-2xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto border border-gray-800">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gray-900 border-b border-gray-800 px-8 py-6 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-white">Create New Institution</h2>
                  <p className="text-gray-400 mt-1">Add a new educational institution to your network</p>
                </div>
                <button
                  onClick={() => {
                    setShowCreateModal(false);
                    resetForm();
                  }}
                  className="text-gray-400 hover:text-white p-2 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Modal Content */}
            <div className="p-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Basic Information */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Building className="w-5 h-5 text-blue-400" />
                      Basic Information
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Institution Name *
                        </label>
                        <input
                          type="text"
                          value={formData.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter institution name"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Institution Code (Optional - Auto-generated if empty)
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={formData.institutionCode}
                            onChange={(e) => handleInputChange('institutionCode', e.target.value.toUpperCase())}
                            className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="INST001"
                          />
                          <button
                            type="button"
                            onClick={generateInstitutionCode}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-lg flex items-center gap-2"
                          >
                            <RefreshCw className="w-4 h-4" />
                            Generate
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Institution Type *
                        </label>
                        <select
                          value={formData.type}
                          onChange={(e) => handleInputChange('type', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        >
                          <option value="school">School</option>
                          <option value="college">College</option>
                          <option value="university">University</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Established Year
                        </label>
                        <input
                          type="number"
                          value={formData.establishedYear}
                          onChange={(e) => handleInputChange('establishedYear', e.target.value ? parseInt(e.target.value) : '')}
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="2020"
                          min="1800"
                          max={new Date().getFullYear()}
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Contact Information */}
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                      <Mail className="w-5 h-5 text-green-400" />
                      Contact Information
                    </h3>

                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Email Address *
                        </label>
                        <input
                          type="email"
                          value={formData.contactInfo.email}
                          onChange={(e) => handleInputChange('contactInfo.email', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="admin@institution.edu"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Phone Number
                        </label>
                        <input
                          type="tel"
                          value={formData.contactInfo.phone}
                          onChange={(e) => handleInputChange('contactInfo.phone', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="+1 (555) 123-4567"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-300 mb-2">
                          Website
                        </label>
                        <input
                          type="url"
                          value={formData.contactInfo.website}
                          onChange={(e) => handleInputChange('contactInfo.website', e.target.value)}
                          className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="https://www.institution.edu"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Address Information */}
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-purple-400" />
                  Address Information
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={formData.address.street}
                      onChange={(e) => handleInputChange('address.street', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="123 Education Street"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      City *
                    </label>
                    <input
                      type="text"
                      value={formData.address.city}
                      onChange={(e) => handleInputChange('address.city', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="New York"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      State *
                    </label>
                    <input
                      type="text"
                      value={formData.address.state}
                      onChange={(e) => handleInputChange('address.state', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="New York"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      ZIP Code
                    </label>
                    <input
                      type="text"
                      value={formData.address.zipCode}
                      onChange={(e) => handleInputChange('address.zipCode', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="10001"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Country
                    </label>
                    <input
                      type="text"
                      value={formData.address.country}
                      onChange={(e) => handleInputChange('address.country', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="United States"
                    />
                  </div>
                </div>
              </div>

              {/* Institution Settings */}
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Settings className="w-5 h-5 text-cyan-400" />
                  Institution Settings
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Academic Year
                    </label>
                    <input
                      type="text"
                      value={formData.settings.academicYear}
                      onChange={(e) => handleInputChange('settings.academicYear', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="2024-2025"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Max Students
                    </label>
                    <input
                      type="number"
                      value={formData.settings.maxStudents}
                      onChange={(e) => handleInputChange('settings.maxStudents', parseInt(e.target.value) || 0)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="1000"
                      min="1"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Max Teachers
                    </label>
                    <input
                      type="number"
                      value={formData.settings.maxTeachers}
                      onChange={(e) => handleInputChange('settings.maxTeachers', parseInt(e.target.value) || 0)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="100"
                      min="1"
                    />
                  </div>
                </div>
              </div>

              {/* Branding Settings */}
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Award className="w-5 h-5 text-yellow-400" />
                  Branding & Appearance
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Primary Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={formData.settings.branding.primaryColor}
                        onChange={(e) => handleInputChange('settings.branding.primaryColor', e.target.value)}
                        className="w-16 h-12 bg-gray-800 border border-gray-700 rounded-lg cursor-pointer"
                      />
                      <input
                        type="text"
                        value={formData.settings.branding.primaryColor}
                        onChange={(e) => handleInputChange('settings.branding.primaryColor', e.target.value)}
                        className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="#3B82F6"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Secondary Color
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="color"
                        value={formData.settings.branding.secondaryColor}
                        onChange={(e) => handleInputChange('settings.branding.secondaryColor', e.target.value)}
                        className="w-16 h-12 bg-gray-800 border border-gray-700 rounded-lg cursor-pointer"
                      />
                      <input
                        type="text"
                        value={formData.settings.branding.secondaryColor}
                        onChange={(e) => handleInputChange('settings.branding.secondaryColor', e.target.value)}
                        className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                        placeholder="#1E40AF"
                      />
                    </div>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-300 mb-2">
                      Institution Motto
                    </label>
                    <input
                      type="text"
                      value={formData.settings.branding.motto}
                      onChange={(e) => handleInputChange('settings.branding.motto', e.target.value)}
                      className="w-full px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Excellence in Education"
                    />
                  </div>
                </div>
              </div>

              {/* Feature Settings */}
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-white mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-green-400" />
                  Feature Configuration
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries(formData.settings.features).map(([feature, enabled]) => (
                    <div key={feature} className="flex items-center justify-between p-4 bg-gray-800 rounded-lg border border-gray-700">
                      <div>
                        <h4 className="text-white font-medium capitalize">
                          {feature.replace(/([A-Z])/g, ' $1').trim()}
                        </h4>
                        <p className="text-gray-400 text-sm">
                          {getFeatureDescription(feature)}
                        </p>
                      </div>
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input
                          type="checkbox"
                          checked={enabled}
                          onChange={(e) => handleInputChange(`settings.features.${feature}`, e.target.checked)}
                          className="sr-only peer"
                        />
                        <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Modal Footer */}
            <div className="sticky bottom-0 bg-gray-900 border-t border-gray-800 px-8 py-6 rounded-b-2xl">
              <div className="flex items-center justify-between">
                <div className="text-sm text-gray-400">
                  * Required fields
                </div>
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCreateModal(false);
                      resetForm();
                    }}
                    className="px-6 py-3 bg-gray-800 hover:bg-gray-700 text-gray-300 hover:text-white rounded-lg font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleCreateInstitution}
                    disabled={createLoading}
                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-800 disabled:cursor-not-allowed text-white rounded-lg font-medium flex items-center gap-2 transition-colors"
                  >
                    {createLoading ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Creating...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Create Institution
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminLayout>
  );
};

export default InstitutionManagement;
