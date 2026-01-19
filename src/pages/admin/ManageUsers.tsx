import React, { useState } from 'react';
import { Users, Search, Filter, UserPlus, Edit, Trash2 } from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/common/Button';

// Mock users data
const mockUsers = [
  {
    id: '1',
    name: 'Amit Kumar',
    email: 'amit.kumar@example.com',
    role: 'student',
    department: 'Computer Science',
    year: 2,
    rollNumber: '123456',
    status: 'active',
  },
  {
    id: '2',
    name: 'Priya Sharma',
    email: 'priya.sharma@example.com',
    role: 'student',
    department: 'Electrical Engineering',
    year: 3,
    rollNumber: '234567',
    status: 'active',
  },
  {
    id: '3',
    name: 'Rajesh Singh',
    email: 'rajesh.singh@example.com',
    role: 'teacher',
    department: 'Computer Science',
    status: 'active',
  },
  {
    id: '4',
    name: 'Ananya Patel',
    email: 'ananya.patel@example.com',
    role: 'student',
    department: 'Mechanical Engineering',
    year: 1,
    rollNumber: '345678',
    status: 'inactive',
  },
  {
    id: '5',
    name: 'Local Coffee Shop',
    email: 'info@localcoffee.com',
    role: 'business',
    businessName: 'Local Coffee Shop',
    status: 'active',
  },
];

const ManageUsers: React.FC = () => {
  const [users, setUsers] = useState(mockUsers);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  
  // Filter users based on search term and role filter
  const filteredUsers = users.filter((user) => {
    // Filter by search term
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (user.rollNumber && user.rollNumber.includes(searchTerm));
    
    // Filter by role
    const matchesRole = roleFilter === 'all' || user.role === roleFilter;
    
    return matchesSearch && matchesRole;
  });
  
  // Delete user
  const handleDeleteUser = (id: string) => {
    // In a real app, this would call an API
    setUsers(users.filter(user => user.id !== id));
  };
  
  return (
    <AdminLayout
      title="Manage Users"
      subtitle="Add, edit, or remove users from the system"
    >
      <div className="space-y-6">
        <div className="bg-white rounded-lg shadow overflow-hidden">
          
          {/* Filters and Search */}
          <div className="p-6 border-b">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
              <div className="flex flex-col sm:flex-row sm:items-center space-y-4 sm:space-y-0 sm:space-x-4">
                {/* Search */}
                <div className="relative w-full sm:w-64">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search size={18} className="text-gray-400" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search users..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-primary focus:border-primary border-gray-300"
                  />
                </div>
                
                {/* Role Filter */}
                <div className="relative w-full sm:w-48">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Filter size={18} className="text-gray-400" />
                  </div>
                  <select
                    value={roleFilter}
                    onChange={(e) => setRoleFilter(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border rounded-md shadow-sm focus:ring-2 focus:ring-primary focus:border-primary border-gray-300"
                  >
                    <option value="all">All Roles</option>
                    <option value="student">Students</option>
                    <option value="teacher">Teachers</option>
                    <option value="admin">Admins</option>
                    <option value="business">Businesses</option>
                  </select>
                </div>
              </div>
              
              {/* Add User Button */}
              <div>
                <Button
                  variant="primary"
                  icon={<UserPlus size={18} />}
                  onClick={() => {}}
                >
                  Add New User
                </Button>
              </div>
            </div>
          </div>
          
          {/* User List */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    User
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Email
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Role
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Department/Business
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredUsers.length > 0 ? (
                  filteredUsers.map((user) => (
                    <tr key={user.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center">
                            <Users size={14} />
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">
                              {user.name}
                            </div>
                            {user.role === 'student' && (
                              <div className="text-xs text-gray-500">
                                {user.rollNumber}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-500">
                          {user.email}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 capitalize">
                          {user.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-gray-500">
                          {user.role === 'business' 
                            ? user.businessName
                            : user.department 
                              ? `${user.department}${user.year ? `, Year ${user.year}` : ''}`
                              : '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                          ${user.status === 'active' 
                            ? 'bg-success-light text-success' 
                            : 'bg-error-light text-error'}`}>
                          {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <div className="flex space-x-2">
                          <button
                            className="text-primary hover:text-primary-dark"
                            onClick={() => {}}
                          >
                            <Edit size={18} />
                          </button>
                          <button
                            className="text-error hover:text-error-dark"
                            onClick={() => handleDeleteUser(user.id)}
                          >
                            <Trash2 size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-4 text-center text-gray-500">
                      No users found matching your search criteria.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default ManageUsers;