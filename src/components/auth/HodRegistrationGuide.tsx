import React, { useState } from 'react';
import { 
  Building, 
  Users, 
  CheckCircle, 
  AlertCircle, 
  Info, 
  ChevronRight,
  ChevronDown,
  BookOpen,
  Shield,
  Calendar,
  BarChart3
} from 'lucide-react';

interface HodRegistrationGuideProps {
  isVisible: boolean;
  onClose: () => void;
}

const HodRegistrationGuide: React.FC<HodRegistrationGuideProps> = ({ isVisible, onClose }) => {
  const [expandedSection, setExpandedSection] = useState<string | null>('overview');

  const sections = [
    {
      id: 'overview',
      title: 'HOD Role Overview',
      icon: Building,
      content: (
        <div className="space-y-3">
          <p className="text-gray-700">
            As a Head of Department (HOD), you'll have administrative responsibilities for your department including:
          </p>
          <ul className="space-y-2 text-sm text-gray-600">
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Managing department students and teachers
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Approving and rejecting leave requests
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Viewing department analytics and reports
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              Creating department announcements
            </li>
          </ul>
        </div>
      )
    },
    {
      id: 'types',
      title: 'HOD Types Explained',
      icon: Users,
      content: (
        <div className="space-y-4">
          <div className="bg-blue-50 p-3 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">Academic HOD</h4>
            <p className="text-sm text-blue-700">
              Focuses on academic activities, curriculum management, student academic performance, 
              and educational programs within the department.
            </p>
          </div>
          <div className="bg-purple-50 p-3 rounded-lg">
            <h4 className="font-medium text-purple-900 mb-2">Administrative HOD</h4>
            <p className="text-sm text-purple-700">
              Handles administrative tasks, resource management, staff coordination, 
              and operational aspects of the department.
            </p>
          </div>
        </div>
      )
    },
    {
      id: 'requirements',
      title: 'Registration Requirements',
      icon: Shield,
      content: (
        <div className="space-y-3">
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-yellow-600" />
              <span className="font-medium text-yellow-800">Required Information</span>
            </div>
            <ul className="space-y-1 text-sm text-yellow-700">
              <li>• Valid institutional email address</li>
              <li>• Department selection (must match your actual department)</li>
              <li>• HOD type (Academic or Administrative)</li>
              <li>• Institution affiliation</li>
              <li>• Strong password with security requirements</li>
            </ul>
          </div>
        </div>
      )
    },
    {
      id: 'permissions',
      title: 'HOD Permissions & Access',
      icon: BookOpen,
      content: (
        <div className="space-y-3">
          <p className="text-gray-700 text-sm">
            Your HOD account will have access to the following features:
          </p>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-green-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-800">Leave Management</span>
              </div>
              <p className="text-xs text-green-700">Approve/reject student and teacher leaves</p>
            </div>
            <div className="bg-blue-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Users className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium text-blue-800">User Management</span>
              </div>
              <p className="text-xs text-blue-700">Manage department students and teachers</p>
            </div>
            <div className="bg-purple-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <BarChart3 className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-800">Analytics</span>
              </div>
              <p className="text-xs text-purple-700">View department performance metrics</p>
            </div>
            <div className="bg-orange-50 p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-1">
                <Building className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-orange-800">Department</span>
              </div>
              <p className="text-xs text-orange-700">Full department administrative access</p>
            </div>
          </div>
        </div>
      )
    }
  ];

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">HOD Registration Guide</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </div>

        <div className="p-4 space-y-4">
          {sections.map((section) => {
            const Icon = section.icon;
            const isExpanded = expandedSection === section.id;
            
            return (
              <div key={section.id} className="border border-gray-200 rounded-lg">
                <button
                  onClick={() => setExpandedSection(isExpanded ? null : section.id)}
                  className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5 text-blue-600" />
                    <span className="font-medium text-gray-900">{section.title}</span>
                  </div>
                  {isExpanded ? (
                    <ChevronDown className="w-4 h-4 text-gray-400" />
                  ) : (
                    <ChevronRight className="w-4 h-4 text-gray-400" />
                  )}
                </button>
                
                {isExpanded && (
                  <div className="px-3 pb-3 border-t border-gray-100">
                    {section.content}
                  </div>
                )}
              </div>
            );
          })}

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Info className="w-4 h-4 text-blue-600" />
              <span className="font-medium text-blue-800">Need Help?</span>
            </div>
            <p className="text-sm text-blue-700 mb-3">
              If you have questions about HOD registration or need assistance, contact your institution's administrator.
            </p>
            <button
              onClick={onClose}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
            >
              Start Registration
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HodRegistrationGuide;
