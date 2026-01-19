import React, { useState, useEffect } from 'react';
import {
  Users,
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Eye,
  Building,
  UserCheck,
  Mail,
  Calendar
} from 'lucide-react';
import AdminLayout from './AdminLayout';
import apiClient from '../../services/apiClient';
import { toast } from 'react-hot-toast';

interface HOD {
  id: string;
  name: string;
  email: string;
  department: string;
  hodType: 'academic' | 'administrative';
  institutionId: string;
  institutionName?: string;
  createdAt: string;
  lastLogin?: string;
  isActive: boolean;
}

interface CreateHODData {
  name: string;
  email: string;
  password: string;
  department: string;
  hodType: 'academic' | 'administrative';
  institutionId: string;
}

const HodManagement: React.FC = () => {
  const [hods, setHods] = useState<HOD[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [institutions, setInstitutions] = useState<any[]>([]);
  const [departments] = useState([
    'Computer Science',
    'Information Technology',
    'Electronics',
    'Mechanical',
    'Civil',
    'Electrical',
    'Chemical',
    'Mathematics',
    'Physics',
    'Chemistry',
    'English',
    'Business Administration'
  ]);

  useEffect(() => {
    fetchHODs();
    fetchInstitutions();
  }, []);

  const fetchHODs = async () => {
    try {
      setLoading(true);
      const response = await apiClient.get('/admin/users?role=hod');
      console.log('HODs response:', response.data); // Debug log
      setHods(response.data.data?.users || []);
    } catch (error) {
      console.error('Error fetching HODs:', error);
      toast.error('Failed to load HODs');
    } finally {
      setLoading(false);
    }
  };

  const fetchInstitutions = async () => {
    try {
      const response = await apiClient.get('/institutions');
      console.log('Institutions response:', response.data); // Debug log
      setInstitutions(response.data.data?.institutions || []);
    } catch (error) {
      console.error('Error fetching institutions:', error);
      toast.error('Failed to load institutions');
    }
  };

  const createHOD = async (data: CreateHODData) => {
    try {
      await apiClient.post('/admin/users', {
        ...data,
        role: 'hod'
      });
      toast.success('HOD created successfully');
      setShowCreateModal(false);
      fetchHODs();
    } catch (error) {
      console.error('Error creating HOD:', error);
      toast.error('Failed to create HOD');
    }
  };

  const deleteHOD = async (hodId: string) => {
    if (!confirm('Are you sure you want to delete this HOD?')) return;

    try {
      await apiClient.delete(`/admin/users/${hodId}`);
      toast.success('HOD deleted successfully');
      fetchHODs();
    } catch (error) {
      console.error('Error deleting HOD:', error);
      toast.error('Failed to delete HOD');
    }
  };

  const filteredHODs = hods.filter(hod => {
    const matchesSearch = hod.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hod.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      hod.department.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = departmentFilter === 'all' || hod.department === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  const CreateHODModal = () => {
    const [formData, setFormData] = useState<CreateHODData>({
      name: '',
      email: '',
      password: '',
      department: '',
      hodType: 'academic',
      institutionId: ''
    });

    const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      createHOD(formData);
    };

    if (!showCreateModal) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-lg p-6 w-full max-w-md">
          <h3 className="text-lg font-semibold mb-4">Create New HOD</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Full Name
              </label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Email
              </label>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department
              </label>
              <select
                required
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                HOD Type
              </label>
              <select
                value={formData.hodType}
                onChange={(e) => setFormData({ ...formData, hodType: e.target.value as 'academic' | 'administrative' })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="academic">Academic HOD</option>
                <option value="administrative">Administrative HOD</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Institution
              </label>
              <select
                required
                value={formData.institutionId}
                onChange={(e) => setFormData({ ...formData, institutionId: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Select Institution</option>
                {institutions.map(inst => (
                  <option key={inst.id} value={inst.id}>
                    {inst.name} ({inst.institutionCode})
                  </option>
                ))}
              </select>
            </div>
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
              >
                Create HOD
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  };

  const HODCard = ({ hod }: { hod: HOD }) => (
    <div className="bg-white rounded-lg shadow-sm border p-6 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
            <UserCheck className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">{hod.name}</h3>
            <p className="text-sm text-gray-600">{hod.department}</p>
          </div>
        </div>
        <div className="flex gap-2">
          <button className="text-blue-600 hover:text-blue-700">
            <Eye className="w-4 h-4" />
          </button>
          <button className="text-gray-600 hover:text-gray-700">
            <Edit className="w-4 h-4" />
          </button>
          <button
            onClick={() => deleteHOD(hod.id)}
            className="text-red-600 hover:text-red-700"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <Mail className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600 truncate">{hod.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <Building className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600 capitalize">{hod.hodType} HOD</span>
        </div>
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-gray-400" />
          <span className="text-gray-600">
            Joined {new Date(hod.createdAt).toLocaleDateString()}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-2 h-2 rounded-full ${hod.isActive ? 'bg-green-500' : 'bg-red-500'
            }`} />
          <span className="text-gray-600">
            {hod.isActive ? 'Active' : 'Inactive'}
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <AdminLayout
      title="HOD Management"
      subtitle="Manage Heads of Department across all institutions"
    >
      {/* Header Actions */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search HODs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={departmentFilter}
              onChange={(e) => setDepartmentFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">All Departments</option>
              {departments.map(dept => (
                <option key={dept} value={dept}>{dept}</option>
              ))}
            </select>
          </div>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-600 text-white px-4 py-2 rounded-lg flex items-center gap-2 hover:bg-blue-700 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add HOD
        </button>
      </div>

      {/* HODs Grid */}
      {loading ? (
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
        </div>
      ) : filteredHODs.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredHODs.map((hod) => (
            <HODCard key={hod.id} hod={hod} />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No HODs found</h3>
          <p className="text-gray-600">
            {searchTerm || departmentFilter !== 'all'
              ? 'Try adjusting your search criteria'
              : 'No HODs have been created yet'
            }
          </p>
        </div>
      )}

      <CreateHODModal />
    </AdminLayout>
  );
};

export default HodManagement;
