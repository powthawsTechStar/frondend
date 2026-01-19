import React, { useState } from 'react';
import { User, Mail, Phone, MapPin, Book, Edit2, Save } from 'lucide-react';
import Button from '../common/Button';
import Input from '../common/Input';

interface StudentProfileProps {
  student: {
    name: string;
    email: string;
    phone: string;
    address: string;
    department: string;
    year: number;
    rollNumber: string;
    admissionDate: string;
    attendance: number;
  };
}

const StudentProfile: React.FC<StudentProfileProps> = ({ student }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [profile, setProfile] = useState(student);

  const handleSave = () => {
    // In a real app, this would call an API
    setIsEditing(false);
  };

  return (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="bg-primary px-6 py-4">
        <div className="flex justify-between items-center">
          <h2 className="text-white text-xl font-semibold">Student Profile</h2>
          <Button
            variant={isEditing ? 'success' : 'outline'}
            size="sm"
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            icon={isEditing ? <Save size={16} /> : <Edit2 size={16} />}
          >
            {isEditing ? 'Save Changes' : 'Edit Profile'}
          </Button>
        </div>
      </div>

      <div className="p-6 space-y-6">
        <div className="flex items-center space-x-4">
          <div className="h-20 w-20 rounded-full bg-primary text-white flex items-center justify-center">
            <User size={40} />
          </div>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{profile.name}</h3>
            <p className="text-sm text-gray-500">Roll No: {profile.rollNumber}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Input
            id="email"
            label="Email Address"
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
            disabled={!isEditing}
            icon={<Mail size={18} className="text-gray-400" />}
          />

          <Input
            id="phone"
            label="Phone Number"
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
            disabled={!isEditing}
            icon={<Phone size={18} className="text-gray-400" />}
          />

          <Input
            id="address"
            label="Address"
            value={profile.address}
            onChange={(e) => setProfile({ ...profile, address: e.target.value })}
            disabled={!isEditing}
            icon={<MapPin size={18} className="text-gray-400" />}
          />

          <Input
            id="department"
            label="Department"
            value={profile.department}
            onChange={(e) => setProfile({ ...profile, department: e.target.value })}
            disabled={!isEditing}
            icon={<Book size={18} className="text-gray-400" />}
          />
        </div>

        <div className="border-t pt-6">
          <h4 className="text-lg font-medium text-gray-900 mb-4">Academic Information</h4>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500">Current Year</p>
              <p className="text-xl font-semibold text-gray-900">{profile.year}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500">Admission Date</p>
              <p className="text-xl font-semibold text-gray-900">{profile.admissionDate}</p>
            </div>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-sm text-gray-500">Attendance</p>
              <p className="text-xl font-semibold text-gray-900">{profile.attendance}%</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfile;