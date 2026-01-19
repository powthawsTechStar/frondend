import React, { useState } from 'react';
import {
  Building,
  GraduationCap,
  Briefcase,
  Shield,
  CheckCircle,
  Info,
  Star,
  ArrowRight
} from 'lucide-react';

interface RoleOption {
  value: string;
  label: string;
  icon: React.ComponentType<any>;
  description: string;
  features: string[];
  recommended?: boolean;
  badge?: string;
}

interface HodRoleSelectorProps {
  selectedRole: string;
  onRoleSelect: (role: string) => void;
  showHodHighlight?: boolean;
  language?: 'en' | 'ta';
}

const ROLE_OPTIONS_EN: RoleOption[] = [
  {
    value: 'student',
    label: 'Student',
    icon: GraduationCap,
    description: 'Access learning materials, submit assignments, and track academic progress',
    features: ['Course enrollment', 'Assignment submission', 'Grade tracking', 'Leave applications']
  },
  {
    value: 'teacher',
    label: 'Teacher',
    icon: Briefcase,
    description: 'Manage classes, grade assignments, and interact with students',
    features: ['Class management', 'Grade assignments', 'Attendance tracking', 'Student communication']
  },
  {
    value: 'hod',
    label: 'Head of Department',
    icon: Building,
    description: 'Lead your department with comprehensive administrative and academic oversight',
    features: [
      'Department management',
      'Leave approval system',
      'Student & teacher oversight',
      'Analytics & reporting',
      'Resource allocation',
      'Policy implementation'
    ],
    recommended: true,
    badge: 'Leadership Role'
  },
  {
    value: 'principal',
    label: 'Principal',
    icon: Shield,
    description: 'Institutional leadership with full administrative authority',
    features: ['Institution oversight', 'Policy creation', 'Staff management', 'Strategic planning']
  },
  {
    value: 'headmaster',
    label: 'Headmaster',
    icon: Shield,
    description: 'School leadership with comprehensive educational and administrative oversight',
    features: ['School management', 'Academic oversight', 'Staff coordination', 'Student welfare']
  },
  {
    value: 'admin',
    label: 'Administrator',
    icon: Shield,
    description: 'System administration with technical and operational control',
    features: ['System configuration', 'User management', 'Technical support', 'Data management']
  }
];

const ROLE_OPTIONS_TA: RoleOption[] = [
  {
    value: 'student',
    label: 'மாணவர்',
    icon: GraduationCap,
    description: 'கற்றல் பொருட்கள், பணிகள் மற்றும் கல்வி முன்னேற்றத்தைக் கண்காணிக்கவும்',
    features: ['பாடப்பிரிவு சேர்க்கை', 'ஒப்படைப்பு சமர்ப்பிப்பு', 'மதிப்பெண் கண்காணிப்பு', 'விடுப்பு விண்ணப்பங்கள்']
  },
  {
    value: 'teacher',
    label: 'ஆசிரியர்',
    icon: Briefcase,
    description: 'வகுப்புகளை நிர்வகித்தல், மதிப்பீடு செய்தல் மற்றும் மாணவர்களுடன் தொடர்பு கொள்ளுதல்',
    features: ['வகுப்பு மேலாண்மை', 'மதிப்பெண் வழங்குதல்', 'வருகை கண்காணிப்பு', 'மாணவர் தொடர்பு']
  },
  {
    value: 'hod',
    label: 'துறைத் தலைவர்',
    icon: Building,
    description: 'நிர்வாக மற்றும் கல்வி மேற்பார்வையுடன் உங்கள் துறையை வழிநடத்துங்கள்',
    features: [
      'துறை மேலாண்மை',
      'விடுப்பு ஒப்புதல் அமைப்பு',
      'மாணவர் & ஆசிரியர் மேற்பார்வை',
      'பகுப்பாய்வு & அறிக்கையிடல்',
      'வள ஒதுக்கீடு',
      'கொள்கை அமலாக்கம்'
    ],
    recommended: true,
    badge: 'தலைமைப் பங்கு'
  },
  {
    value: 'principal',
    label: 'முதல்வர்',
    icon: Shield,
    description: 'முழு நிர்வாக அதிகாரத்துடன் நிறுவனத் தலைமை',
    features: ['நிறுவன மேற்பார்வை', 'கொள்கை உருவாக்கம்', 'ஊழியர் மேலாண்மை', 'மூலோபாய திட்டமிடல்']
  },
  {
    value: 'headmaster',
    label: 'தலைமை ஆசிரியர்',
    icon: Shield,
    description: 'கல்வி மற்றும் நிர்வாக மேற்பார்வையுடன் பள்ளித் தலைமை',
    features: ['பள்ளி மேலாண்மை', 'கல்வி மேற்பார்வை', 'ஊழியர் ஒருங்கிணைப்பு', 'மாணவர் நலன்']
  },
  {
    value: 'admin',
    label: 'நிர்வாகி',
    icon: Shield,
    description: 'தொழில்நுட்ப மற்றும் செயல்பாட்டு கட்டுப்பாட்டுடன் கணினி நிர்வாகம்',
    features: ['கணினி கட்டமைப்பு', 'பயனர் மேலாண்மை', 'தொழில்நுட்ப ஆதரவு', 'தரவு மேலாண்மை']
  }
];

const HodRoleSelector: React.FC<HodRoleSelectorProps> = ({
  selectedRole,
  onRoleSelect,
  showHodHighlight = false,
  language = 'en'
}) => {
  const [hoveredRole, setHoveredRole] = useState<string | null>(null);
  const ROLE_OPTIONS = language === 'ta' ? ROLE_OPTIONS_TA : ROLE_OPTIONS_EN;

  const text = language === 'ta' ? {
    hodReg: 'துறைத் தலைவராகப் பதிவு செய்கிறீர்களா?',
    hodDesc: 'துறைத் தலைமை மற்றும் மேலாண்மைப் பொறுப்புகளுக்குச் சிறந்த தேர்வு.',
    hodComprehensive: 'முழு துறை கட்டுப்பாட்டுடன் கூடிய விரிவான பங்கு',
    keyFeatures: 'முக்கிய அம்சங்கள்:',
    moreFeatures: 'கூடுதல் அம்சங்கள்',
    hodSpecial: 'முழு துறை நிர்வாக அணுகல்',
    continueHod: 'துறைத் தலைவர் அமைப்பில் தொடரவும்',
    excellent: 'சிறந்த தேர்வு!',
    excellentDesc: 'ஒரு துறைத் தலைவராக, துறை மேலாண்மைக்கான விரிவான கருவிகளைப் பெறுவீர்கள்.',
    academic: 'கல்வி மேற்பார்வை:',
    academicList: ['மாணவர் செயல் திறன் கண்காணிப்பு', 'ஆசிரியர் மதிப்பீடு', 'பாடத்திட்ட மேலாண்மை'],
    adminControl: 'நிர்வாகக் கட்டுப்பாடு:',
    adminList: ['விடுப்பு ஒப்புதல் அமைப்பு', 'வள ஒதுக்கீடு', 'துறை பகுப்பாய்வு'],
    sysAdmin: 'கணினி நிர்வாகி அணுகல்',
    sysAdminDesc: 'ஒரு நிர்வாகியாக, நீங்கள் முழு கணினி கட்டுப்பாடு மற்றும் மேலாண்மை திறன்களைப் பெறுவீர்கள்.',
    sysMan: 'கணினி மேலாண்மை:',
    sysManList: ['பயனர் கணக்கு மேலாண்மை', 'நிறுவன மேலாண்மை', 'கணினி கட்டமைப்பு'],
    techCon: 'தொழில்நுட்பக் கட்டுப்பாடு:',
    techConList: ['தரவுத்தள நிர்வாகம்', 'பாதுகாப்பு அமைப்புகள்', 'கணினி கண்காணிப்பு'],
    adminNote: '⚠️ குறிப்பு: நிர்வாகக் கணக்குகளுக்கு நிறுவனத் தேர்வு தேவையில்லை.'
  } : {
    hodReg: 'Registering as HOD?',
    hodDesc: 'Perfect choice for department leadership and management responsibilities.',
    hodComprehensive: 'Most comprehensive role with full department control',
    keyFeatures: 'Key Features:',
    moreFeatures: 'more features',
    hodSpecial: 'Full department administrative access',
    continueHod: 'Continue with HOD setup',
    excellent: 'Excellent Choice!',
    excellentDesc: "As an HOD, you'll have the most comprehensive set of tools for department management.",
    academic: 'Academic Oversight:',
    academicList: ['Student performance tracking', 'Teacher evaluation', 'Curriculum management'],
    adminControl: 'Administrative Control:',
    adminList: ['Leave approval system', 'Resource allocation', 'Department analytics'],
    sysAdmin: 'System Administrator Access',
    sysAdminDesc: "As an Administrator, you'll have full system control and management capabilities.",
    sysMan: 'System Management:',
    sysManList: ['User account management', 'Institution management', 'System configuration'],
    techCon: 'Technical Control:',
    techConList: ['Database administration', 'Security settings', 'System monitoring'],
    adminNote: "⚠️ Note: Admin accounts don't require institution selection and have system-wide access."
  };

  return (
    <div className="space-y-4">
      {showHodHighlight && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
              <Building className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h3 className="font-medium text-blue-900">{text.hodReg}</h3>
              <p className="text-sm text-blue-700">
                {text.hodDesc}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm text-blue-800">
            <Star className="w-4 h-4 text-yellow-500" />
            <span>{text.hodComprehensive}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {ROLE_OPTIONS.map((role) => {
          const Icon = role.icon;
          const isSelected = selectedRole === role.value;
          const isHovered = hoveredRole === role.value;
          const isHod = role.value === 'hod';
          const isAdmin = role.value === 'admin';

          return (
            <div
              key={role.value}
              className={`relative border-2 rounded-lg p-4 cursor-pointer transition-all duration-200 ${isSelected
                  ? isHod
                    ? 'border-blue-500 bg-blue-50 shadow-lg scale-105'
                    : isAdmin
                      ? 'border-purple-500 bg-purple-50 shadow-lg'
                      : 'border-blue-500 bg-blue-50'
                  : isHovered
                    ? 'border-gray-300 bg-gray-50 shadow-md'
                    : 'border-gray-200 hover:border-gray-300'
                } ${isHod ? 'ring-2 ring-blue-100' : isAdmin ? 'ring-2 ring-purple-100' : ''}`}
              onClick={() => onRoleSelect(role.value)}
              onMouseEnter={() => setHoveredRole(role.value)}
              onMouseLeave={() => setHoveredRole(null)}
            >
              {/* Badge */}
              {role.badge && (
                <div className="absolute -top-2 -right-2 bg-blue-600 text-white text-xs px-2 py-1 rounded-full font-medium">
                  {role.badge}
                </div>
              )}

              {/* Recommended Badge */}
              {role.recommended && (
                <div className="absolute -top-2 left-4 bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-medium flex items-center gap-1">
                  <Star className="w-3 h-3" />
                  {language === 'ta' ? 'பரிந்துரைக்கப்படுகிறது' : 'Recommended'}
                </div>
              )}

              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${isSelected
                      ? isHod
                        ? 'bg-blue-100'
                        : isAdmin
                          ? 'bg-purple-100'
                          : 'bg-blue-100'
                      : 'bg-gray-100'
                    }`}>
                    <Icon className={`w-5 h-5 ${isSelected
                        ? isHod
                          ? 'text-blue-600'
                          : isAdmin
                            ? 'text-purple-600'
                            : 'text-blue-600'
                        : 'text-gray-600'
                      }`} />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{role.label}</h3>
                  </div>
                </div>

                {isSelected && (
                  <CheckCircle className="w-5 h-5 text-blue-600" />
                )}
              </div>

              <p className="text-sm text-gray-600 mb-3">{role.description}</p>

              {/* Features List */}
              <div className="space-y-1">
                <p className="text-xs font-medium text-gray-700 mb-1">{text.keyFeatures}</p>
                {role.features.slice(0, isHovered || isSelected ? role.features.length : 3).map((feature, index) => (
                  <div key={index} className="flex items-center gap-2 text-xs text-gray-600">
                    <div className="w-1 h-1 bg-gray-400 rounded-full"></div>
                    <span>{feature}</span>
                  </div>
                ))}
                {!isHovered && !isSelected && role.features.length > 3 && (
                  <div className="text-xs text-gray-500 italic">
                    +{role.features.length - 3} {text.moreFeatures}
                  </div>
                )}
              </div>

              {/* HOD Special Call-to-Action */}
              {isHod && (isSelected || isHovered) && (
                <div className="mt-3 pt-3 border-t border-blue-200">
                  <div className="flex items-center gap-2 text-xs text-blue-700">
                    <Info className="w-3 h-3" />
                    <span>{text.hodSpecial}</span>
                  </div>
                  {isSelected && (
                    <div className="mt-2 flex items-center gap-1 text-xs font-medium text-blue-800">
                      <span>{text.continueHod}</span>
                      <ArrowRight className="w-3 h-3" />
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Role Comparison for HOD */}
      {selectedRole === 'hod' && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-green-900 mb-1">{text.excellent}</h4>
              <p className="text-sm text-green-800 mb-2">
                {text.excellentDesc}
              </p>
              <div className="grid grid-cols-2 gap-4 text-xs text-green-700">
                <div>
                  <p className="font-medium mb-1">{text.academic}</p>
                  <ul className="space-y-0.5">
                    {text.academicList.map((item, i) => <li key={i}>• {item}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="font-medium mb-1">{text.adminControl}</p>
                  <ul className="space-y-0.5">
                    {text.adminList.map((item, i) => <li key={i}>• {item}</li>)}
                  </ul>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Role Comparison for Admin */}
      {selectedRole === 'admin' && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <Shield className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-purple-900 mb-1">{text.sysAdmin}</h4>
              <p className="text-sm text-purple-800 mb-2">
                {text.sysAdminDesc}
              </p>
              <div className="grid grid-cols-2 gap-4 text-xs text-purple-700">
                <div>
                  <p className="font-medium mb-1">{text.sysMan}</p>
                  <ul className="space-y-0.5">
                    {text.sysManList.map((item, i) => <li key={i}>• {item}</li>)}
                  </ul>
                </div>
                <div>
                  <p className="font-medium mb-1">{text.techCon}</p>
                  <ul className="space-y-0.5">
                    {text.techConList.map((item, i) => <li key={i}>• {item}</li>)}
                  </ul>
                </div>
              </div>
              <div className="mt-3 p-2 bg-purple-100 rounded-md">
                <p className="text-xs text-purple-800 font-medium">
                  {text.adminNote}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default HodRoleSelector;
