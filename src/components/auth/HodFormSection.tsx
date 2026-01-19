import React, { useState } from 'react';
import { Controller } from 'react-hook-form';
import type { Control, FieldErrors } from 'react-hook-form';
import {
  Building,
  Users,
  Info,
  CheckCircle,
  AlertTriangle,
  HelpCircle,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import Select from '../common/Select';

interface HodFormSectionProps {
  control: Control<any>;
  errors: FieldErrors<any>;
  watchedValues: {
    hodType?: string;
    department?: string;
  };
}

const HOD_TYPE_OPTIONS = [
  {
    value: 'academic',
    label: 'Academic HOD',
    description: 'Focus on curriculum, teaching, and academic programs'
  },
  {
    value: 'administrative',
    label: 'Administrative HOD',
    description: 'Handle operations, resources, and staff coordination'
  },
];

const DEPARTMENT_OPTIONS = [
  { value: 'computer_science', label: 'Computer Science' },
  { value: 'information_technology', label: 'Information Technology' },
  { value: 'electronics', label: 'Electronics & Communication' },
  { value: 'mechanical', label: 'Mechanical Engineering' },
  { value: 'civil', label: 'Civil Engineering' },
  { value: 'electrical', label: 'Electrical Engineering' },
  { value: 'mathematics', label: 'Mathematics' },
  { value: 'physics', label: 'Physics' },
  { value: 'chemistry', label: 'Chemistry' },
  { value: 'biology', label: 'Biology' },
  { value: 'english', label: 'English Literature' },
  { value: 'business', label: 'Business Administration' },
  { value: 'economics', label: 'Economics' },
  { value: 'psychology', label: 'Psychology' },
  { value: 'other', label: 'Other' },
];

const HodFormSection: React.FC<HodFormSectionProps> = ({
  control,
  errors,
  watchedValues
}) => {
  const [showHelpText, setShowHelpText] = useState(false);
  const [selectedHodType, setSelectedHodType] = useState<string | null>(null);

  const getHodTypeDescription = (type: string) => {
    const option = HOD_TYPE_OPTIONS.find(opt => opt.value === type);
    return option?.description || '';
  };

  const getResponsibilitiesForType = (type: string) => {
    if (type === 'academic') {
      return [
        'Curriculum development and review',
        'Academic performance monitoring',
        'Faculty teaching assignments',
        'Student academic guidance',
        'Research program oversight'
      ];
    } else if (type === 'administrative') {
      return [
        'Resource allocation and budgeting',
        'Staff scheduling and coordination',
        'Facility management',
        'Policy implementation',
        'External relations and partnerships'
      ];
    }
    return [];
  };

  return (
    <div className="space-y-6">
      {/* Section Header with Help */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <Building className="w-4 h-4 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-medium text-gray-900">Department Leadership Information</h3>
            <p className="text-sm text-gray-600">Configure your HOD role and department details</p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShowHelpText(!showHelpText)}
          className="flex items-center gap-1 text-sm text-blue-600 hover:text-blue-700 transition-colors"
        >
          <HelpCircle className="w-4 h-4" />
          Help
          {showHelpText ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
        </button>
      </div>

      {/* Help Text */}
      {showHelpText && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 mb-2">HOD Registration Guidelines</h4>
              <ul className="space-y-1 text-sm text-blue-800">
                <li>• Choose the HOD type that best matches your primary responsibilities</li>
                <li>• Select your exact department as it appears in your institution</li>
                <li>• Academic HODs focus on teaching and curriculum matters</li>
                <li>• Administrative HODs handle operational and management tasks</li>
                <li>• You can have permissions for both academic and administrative functions</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* HOD Type Selection */}
      <div className="space-y-4">
        <Controller
          name="hodType"
          control={control}
          render={({ field }) => (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                HOD Type <span className="text-red-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {HOD_TYPE_OPTIONS.map((option) => (
                  <div
                    key={option.value}
                    className={`relative border-2 rounded-lg p-4 cursor-pointer transition-all ${field.value === option.value
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                      }`}
                    onClick={() => {
                      field.onChange(option.value);
                      setSelectedHodType(option.value);
                    }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-gray-900">{option.label}</h4>
                      {field.value === option.value && (
                        <CheckCircle className="w-5 h-5 text-blue-600" />
                      )}
                    </div>
                    <p className="text-sm text-gray-600">{option.description}</p>

                    {field.value === option.value && (
                      <div className="mt-3 pt-3 border-t border-blue-200">
                        <p className="text-xs font-medium text-blue-800 mb-1">Key Responsibilities:</p>
                        <ul className="space-y-1">
                          {getResponsibilitiesForType(option.value).slice(0, 3).map((responsibility, index) => (
                            <li key={index} className="text-xs text-blue-700 flex items-center gap-1">
                              <div className="w-1 h-1 bg-blue-500 rounded-full"></div>
                              {responsibility}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                ))}
              </div>
              {errors.hodType && (
                <p className="mt-2 text-sm text-red-600 flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4" />
                  {errors.hodType.message as string}
                </p>
              )}
            </div>
          )}
        />

        {/* Department Selection */}
        <Controller
          name="department"
          control={control}
          render={({ field }) => (
            <div>
              <Select
                {...field}
                id="department"
                label="Department"
                required
                options={DEPARTMENT_OPTIONS}
                error={errors.department?.message as string}
                placeholder="Select your department"
                icon={<Users className="w-4 h-4 text-gray-400" />}
              />
              <div className="mt-2 flex items-start gap-2 text-xs text-gray-600">
                <Info className="w-3 h-3 mt-0.5 text-gray-400" />
                <span>
                  Select the department you will be managing. This should match your official department assignment.
                </span>
              </div>
            </div>
          )}
        />
      </div>

      {/* Summary Card */}
      {watchedValues.hodType && watchedValues.department && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-green-900 mb-1">Registration Summary</h4>
              <div className="space-y-1 text-sm text-green-800">
                <p>
                  <span className="font-medium">Role:</span> {HOD_TYPE_OPTIONS.find(opt => opt.value === watchedValues.hodType)?.label}
                </p>
                <p>
                  <span className="font-medium">Department:</span> {DEPARTMENT_OPTIONS.find(opt => opt.value === watchedValues.department)?.label}
                </p>
                <p className="text-xs text-green-700 mt-2">
                  You will have full administrative access to manage your department's students, teachers, and operations.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HodFormSection;
