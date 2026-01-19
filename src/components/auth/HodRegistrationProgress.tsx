import React from 'react';
import {
  User,
  Building,
  Lock,
  CheckCircle,
  Circle,
  AlertCircle
} from 'lucide-react';

interface HodRegistrationProgressProps {
  formData: {
    name?: string;
    email?: string;
    role?: string;
    hodType?: string;
    department?: string;
    institutionId?: string;
    password?: string;
    confirmPassword?: string;
    terms?: boolean;
  };
  errors: Record<string, any>;
  language?: 'en' | 'ta';
}

const HodRegistrationProgress: React.FC<HodRegistrationProgressProps> = ({
  formData,
  errors,
  language = 'en'
}) => {
  const steps = [
    {
      id: 'personal',
      title: language === 'ta' ? 'தனிப்பட்ட தகவல்' : 'Personal Information',
      icon: User,
      fields: ['name', 'email'],
      description: language === 'ta' ? 'அடிப்படை விவரங்கள்' : 'Basic profile details'
    },
    {
      id: 'role',
      title: language === 'ta' ? 'துறைத் தலைவர் அமைப்பு' : 'HOD Role Setup',
      icon: Building,
      fields: ['role', 'hodType', 'department', 'institutionId'],
      description: language === 'ta' ? 'துறை மற்றும் பங்கு கட்டமைப்பு' : 'Department and role configuration'
    },
    {
      id: 'security',
      title: language === 'ta' ? 'பாதுகாப்பு அமைப்பு' : 'Security Setup',
      icon: Lock,
      fields: ['password', 'confirmPassword', 'terms'],
      description: language === 'ta' ? 'கடவுச்சொல் மற்றும் விதிமுறைகள்' : 'Password and terms acceptance'
    }
  ];

  const getStepStatus = (step: typeof steps[0]) => {
    const hasErrors = step.fields.some(field => errors[field]);
    const isComplete = step.fields.every(field => {
      const value = formData[field as keyof typeof formData];
      return value !== undefined && value !== '' && value !== false;
    });

    if (hasErrors) return 'error';
    if (isComplete) return 'complete';

    // Check if any field has been started
    const hasStarted = step.fields.some(field => {
      const value = formData[field as keyof typeof formData];
      return value !== undefined && value !== '';
    });

    return hasStarted ? 'in-progress' : 'pending';
  };

  const getStepIcon = (step: typeof steps[0], status: string) => {
    const Icon = step.icon;

    switch (status) {
      case 'complete':
        return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-600" />;
      case 'in-progress':
        return <Icon className="w-5 h-5 text-blue-600" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getStepColor = (status: string) => {
    switch (status) {
      case 'complete':
        return 'border-green-200 bg-green-50';
      case 'error':
        return 'border-red-200 bg-red-50';
      case 'in-progress':
        return 'border-blue-200 bg-blue-50';
      default:
        return 'border-gray-200 bg-gray-50';
    }
  };

  const getProgressPercentage = () => {
    const totalFields = steps.flatMap(step => step.fields).length;
    const completedFields = steps.flatMap(step => step.fields).filter(field => {
      const value = formData[field as keyof typeof formData];
      return value !== undefined && value !== '' && value !== false;
    }).length;

    return Math.round((completedFields / totalFields) * 100);
  };

  const progressPercentage = getProgressPercentage();

  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-medium text-gray-900">
          {language === 'ta' ? 'பதிவு முன்னேற்றம்' : 'Registration Progress'}
        </h3>
        <div className="flex items-center gap-2">
          <div className="text-sm font-medium text-gray-700">{progressPercentage}%</div>
          <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-blue-600 transition-all duration-300 ease-out"
              style={{ width: `${progressPercentage}%` }}
            />
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {steps.map((step, index) => {
          const status = getStepStatus(step);
          const isLast = index === steps.length - 1;

          return (
            <div key={step.id} className="relative">
              <div className={`border rounded-lg p-3 transition-all ${getStepColor(status)}`}>
                <div className="flex items-center gap-3">
                  {getStepIcon(step, status)}
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{step.title}</h4>
                    <p className="text-sm text-gray-600">{step.description}</p>

                    {/* Field Status Indicators */}
                    <div className="flex items-center gap-2 mt-2">
                      {step.fields.map(field => {
                        const value = formData[field as keyof typeof formData];
                        const hasError = errors[field];
                        const isComplete = value !== undefined && value !== '' && value !== false;

                        return (
                          <div
                            key={field}
                            className={`w-2 h-2 rounded-full ${hasError
                                ? 'bg-red-400'
                                : isComplete
                                  ? 'bg-green-400'
                                  : 'bg-gray-300'
                              }`}
                            title={field}
                          />
                        );
                      })}
                    </div>
                  </div>

                  {status === 'complete' && (
                    <div className="text-xs font-medium text-green-700 bg-green-100 px-2 py-1 rounded">
                      {language === 'ta' ? 'முடிந்தது' : 'Complete'}
                    </div>
                  )}
                  {status === 'error' && (
                    <div className="text-xs font-medium text-red-700 bg-red-100 px-2 py-1 rounded">
                      {language === 'ta' ? 'கவனம் தேவை' : 'Needs Attention'}
                    </div>
                  )}
                  {status === 'in-progress' && (
                    <div className="text-xs font-medium text-blue-700 bg-blue-100 px-2 py-1 rounded">
                      {language === 'ta' ? 'செயல்பாட்டில் உள்ளது' : 'In Progress'}
                    </div>
                  )}
                </div>
              </div>

              {/* Connector Line */}
              {!isLast && (
                <div className="absolute left-6 top-full w-0.5 h-3 bg-gray-200" />
              )}
            </div>
          );
        })}
      </div>

      {/* Quick Tips */}
      {progressPercentage < 100 && (
        <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="text-sm font-medium text-blue-900 mb-1">
            {language === 'ta' ? 'குறிப்புகள்:' : 'Quick Tips:'}
          </h4>
          <ul className="text-xs text-blue-800 space-y-1">
            {progressPercentage < 33 && (
              <li>{language === 'ta' ? '• உங்கள் சுயவிவரத்தை உருவாக்க தனிப்பட்ட தகவலுடன் தொடங்கவும்' : '• Start with your personal information to establish your profile'}</li>
            )}
            {progressPercentage >= 33 && progressPercentage < 66 && (
              <li>{language === 'ta' ? '• உங்கள் துறைத் தலைவர் வகையை கவனமாகத் தேர்ந்தெடுக்கவும்' : '• Choose your HOD type carefully - it determines your primary responsibilities'}</li>
            )}
            {progressPercentage >= 66 && progressPercentage < 100 && (
              <li>{language === 'ta' ? '• பதிவை முடிக்க வலுவான கடவுச்சொல்லை உருவாக்கி விதிமுறைகளை ஏற்கவும்' : '• Create a strong password and accept the terms to complete registration'}</li>
            )}
          </ul>
        </div>
      )}

      {/* Completion Message */}
      {progressPercentage === 100 && (
        <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            <span className="text-sm font-medium text-green-900">
              {language === 'ta' ? 'சமர்ப்பிக்கத் தயார்! தேவையான அனைத்து தகவல்களும் வழங்கப்பட்டுள்ளன.' : 'Ready to submit! All required information has been provided.'}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};

export default HodRegistrationProgress;
