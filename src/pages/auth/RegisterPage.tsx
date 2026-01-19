import React, { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  User,
  Mail,
  Lock,
  School,
  Eye,
  EyeOff,
  Building,
  GraduationCap,
  Briefcase,
  UserPlus,
  Shield,
  Search,
  HelpCircle,
  CheckCircle,
  ArrowRight,
  Languages,
  CreditCard
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../../context/AuthContext';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';
import { useForm, Controller } from 'react-hook-form';
import type { SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { getPublicInstitutions } from '../../services/institutionApi';
import HodRegistrationGuide from '../../components/auth/HodRegistrationGuide';
import HodFormSection from '../../components/auth/HodFormSection';
import HodRegistrationProgress from '../../components/auth/HodRegistrationProgress';
import HodRoleSelector from '../../components/auth/HodRoleSelector';
import { STATIC_SCHOOLS } from '../../data/schools';
import { STATIC_COLLEGES } from '../../data/colleges';

// Types
type StudentType = 'school' | 'college' | 'university';
type TeacherType = 'school' | 'college' | 'university';
type Language = 'en' | 'ta';

interface Institution {
  id: string;
  name: string;
  institutionCode: string;
  type: 'school' | 'college' | 'university';
  address: {
    city: string;
    state: string;
  };
  establishedYear?: number;
  settings: {
    branding: {
      primaryColor: string;
      secondaryColor: string;
      logo?: string;
      motto?: string;
    };
  };
}

// Tamil Translations
const translations = {
  en: {
    // Page Headers
    createAccount: 'Create Account',
    fillDetails: 'Complete the form below to join our platform.',
    welcome: 'Welcome,',
    student: 'Student!',
    teacher: 'Teacher!',
    hod: 'Head of Dept!',
    admin: 'Administrator!',
    leader: 'Leader!',
    tagline: 'Leave Management System',
    heroDescription: 'Join thousands of students and educators streamlining their leave management with our intelligent platform.',

    // Features
    instantProcessing: 'Instant Leave Processing',
    realTimeNotifications: 'Real-time Notifications',
    secureReliable: 'Secure & Reliable',

    // Auth
    alreadyHaveAccount: 'Already have an account?',
    signInDashboard: 'Sign in to Dashboard',
    backToLogin: 'Back to Login',

    // Form Labels
    selectRole: 'Select Role',
    guide: 'Guide',
    personalDetails: 'Personal Details',
    personalDetailsDesc: 'Basic information to identify you on the platform.',
    fullName: 'Full Name',
    fullNamePlaceholder: 'e.g. John Doe',
    emailAddress: 'Email Address',
    emailPlaceholder: 'john@example.com',

    // Institution
    institutionDetails: 'Institution Details',
    institutionDetailsDesc: 'Select where you study or work.',
    searchInstitution: 'Search Institution',
    searchPlaceholder: 'Type name, code, or city...',
    foundMatches: 'Found {count} matches',
    selectInstitution: 'Select Institution',
    loading: 'Loading...',
    selectFromList: 'Select from list...',

    // Student Type
    studentType: 'Student Type',
    selectStudentCategory: 'Select Your Student Category',
    chooseStudentType: 'Choose: School, College, or University',
    schoolStudent: 'School Student',
    collegeStudent: 'College Student',
    universityStudent: 'University Student',

    // Class & Section
    class: 'Class',
    selectClass: 'Select Your Class',
    chooseClass: 'Choose your class (6-12)',
    section: 'Section',
    selectSection: 'Select Your Section',
    chooseSection: 'Choose section (A-E)',

    // College
    year: 'Year',
    firstYear: '1st Year',
    secondYear: '2nd Year',
    thirdYear: '3rd Year',
    fourthYear: '4th Year',
    finalYear: 'Final Year',

    // Roll Number
    rollNumber: 'Roll Number',
    rollNumberPlaceholder: 'e.g. 2023001',

    // Department
    department: 'Department',
    selectDepartment: 'Select Department',

    // Teacher
    teacherType: 'Teacher Type',
    schoolTeacher: 'School Teacher',
    collegeStaff: 'College Staff',
    universityStaff: 'University Staff',

    // Security
    security: 'Security',
    securityDesc: 'Set a strong password to protect your account.',
    password: 'Password',
    createPassword: 'Create a strong password',
    confirmPassword: 'Confirm Password',
    reenterPassword: 'Re-enter password',

    // Terms
    agreeToTerms: 'I agree to the',
    termsOfService: 'Terms of Service',
    and: 'and',
    privacyPolicy: 'Privacy Policy',

    // Submit
    createAccountBtn: 'Create Account',
    processing: 'Processing...',
    signIn: 'Sign in',

    // Classes
    class6: 'Class 6',
    class7: 'Class 7',
    class8: 'Class 8',
    class9: 'Class 9',
    class10: 'Class 10',
    class11: 'Class 11',
    class12: 'Class 12',

    // Sections
    sectionA: 'Section A',
    sectionB: 'Section B',
    sectionC: 'Section C',
    sectionD: 'Section D',
    sectionE: 'Section E',

    // Language
    language: 'Language',
    english: 'English',
    tamil: 'தமிழ்',
  },
  ta: {
    // Page Headers
    createAccount: 'கணக்கை உருவாக்கு',
    fillDetails: 'எங்கள் தளத்தில் சேர கீழே உள்ள படிவத்தை நிரப்பவும்.',
    welcome: 'வரவேற்கிறோம்,',
    student: 'மாணவர்!',
    teacher: 'ஆசிரியர்!',
    hod: 'துறைத் தலைவர்!',
    admin: 'நிர்வாகி!',
    leader: 'தலைவர்!',
    tagline: 'விடுப்பு மேலாண்மை அமைப்பு',
    heroDescription: 'எங்கள் புத்திசாலி தளத்துடன் விடுப்பு மேலாண்மையை எளிதாக்கும் ஆயிரக்கணக்கான மாணவர்கள் மற்றும் கல்வியாளர்களுடன் இணையுங்கள்.',

    // Features
    instantProcessing: 'உடனடி விடுப்பு செயலாக்கம்',
    realTimeNotifications: 'நிகழ்நேர அறிவிப்புகள்',
    secureReliable: 'பாதுகாப்பான & நம்பகமான',

    // Auth
    alreadyHaveAccount: 'ஏற்கனவே கணக்கு உள்ளதா?',
    signInDashboard: 'டாஷ்போர்டில் உள்நுழைக',
    backToLogin: 'உள்நுழைவுக்கு திரும்பு',

    // Form Labels
    selectRole: 'பாத்திரத்தைத் தேர்ந்தெடுக்கவும்',
    guide: 'வழிகாட்டி',
    personalDetails: 'தனிப்பட்ட விவரங்கள்',
    personalDetailsDesc: 'தளத்தில் உங்களை அடையாளம் காண அடிப்படை தகவல்.',
    fullName: 'முழு பெயர்',
    fullNamePlaceholder: 'எ.கா. ராஜ் குமார்',
    emailAddress: 'மின்னஞ்சல் முகவரி',
    emailPlaceholder: 'raj@example.com',

    // Institution
    institutionDetails: 'நிறுவன விவரங்கள்',
    institutionDetailsDesc: 'நீங்கள் படிக்கும் அல்லது பணிபுரியும் இடத்தைத் தேர்ந்தெடுக்கவும்.',
    searchInstitution: 'நிறுவனத்தைத் தேடுங்கள்',
    searchPlaceholder: 'பெயர், குறியீடு அல்லது நகரத்தை உள்ளிடவும்...',
    foundMatches: '{count} பொருத்தங்கள் கிடைத்தன',
    selectInstitution: 'நிறுவனத்தைத் தேர்ந்தெடுக்கவும்',
    loading: 'ஏற்றுகிறது...',
    selectFromList: 'பட்டியலிலிருந்து தேர்ந்தெடுக்கவும்...',

    // Student Type
    studentType: 'மாணவர் வகை',
    selectStudentCategory: 'உங்கள் மாணவர் வகையைத் தேர்ந்தெடுக்கவும்',
    chooseStudentType: 'தேர்வு: பள்ளி, கல்லூரி அல்லது பல்கலைக்கழகம்',
    schoolStudent: 'பள்ளி மாணவர்',
    collegeStudent: 'கல்லூரி மாணவர்',
    universityStudent: 'பல்கலைக்கழக மாணவர்',

    // Class & Section
    class: 'வகுப்பு',
    selectClass: 'உங்கள் வகுப்பைத் தேர்ந்தெடுக்கவும்',
    chooseClass: 'உங்கள் வகுப்பைத் தேர்ந்தெடுக்கவும் (6-12)',
    section: 'பிரிவு',
    selectSection: 'உங்கள் பிரிவைத் தேர்ந்தெடுக்கவும்',
    chooseSection: 'பிரிவைத் தேர்ந்தெடுக்கவும் (A-E)',

    // College
    year: 'ஆண்டு',
    firstYear: 'முதலாம் ஆண்டு',
    secondYear: 'இரண்டாம் ஆண்டு',
    thirdYear: 'மூன்றாம் ஆண்டு',
    fourthYear: 'நான்காம் ஆண்டு',
    finalYear: 'இறுதி ஆண்டு',

    // Roll Number
    rollNumber: 'பதிவெண்',
    rollNumberPlaceholder: 'எ.கா. 2023001',

    // Department
    department: 'துறை',
    selectDepartment: 'துறையைத் தேர்ந்தெடுக்கவும்',

    // Teacher
    teacherType: 'ஆசிரியர் வகை',
    schoolTeacher: 'பள்ளி ஆசிரியர்',
    collegeStaff: 'கல்லூரி ஊழியர்',
    universityStaff: 'பல்கலைக்கழக ஊழியர்',

    // Security
    security: 'பாதுகாப்பு',
    securityDesc: 'உங்கள் கணக்கைப் பாதுகாக்க வலுவான கடவுச்சொல்லை அமைக்கவும்.',
    password: 'கடவுச்சொல்',
    createPassword: 'வலுவான கடவுச்சொல்லை உருவாக்கவும்',
    confirmPassword: 'கடவுச்சொல்லை உறுதிப்படுத்தவும்',
    reenterPassword: 'கடவுச்சொல்லை மீண்டும் உள்ளிடவும்',

    // Terms
    agreeToTerms: 'நான் இதற்கு ஒப்புக்கொள்கிறேன்',
    termsOfService: 'சேவை விதிமுறைகள்',
    and: 'மற்றும்',
    privacyPolicy: 'தனியுரிமைக் கொள்கை',

    // Submit
    createAccountBtn: 'கணக்கை உருவாக்கு',
    processing: 'செயலாக்கம்...',
    signIn: 'உள்நுழைக',

    // Classes
    class6: 'வகுப்பு 6',
    class7: 'வகுப்பு 7',
    class8: 'வகுப்பு 8',
    class9: 'வகுப்பு 9',
    class10: 'வகுப்பு 10',
    class11: 'வகுப்பு 11',
    class12: 'வகுப்பு 12',

    // Sections
    sectionA: 'பிரிவு A',
    sectionB: 'பிரிவு B',
    sectionC: 'பிரிவு C',
    sectionD: 'பிரிவு D',
    sectionE: 'பிரிவு E',

    // Language
    language: 'மொழி',
    english: 'English',
    tamil: 'தமிழ்',
  }
};

// Get options based on language
const getStudentTypeOptions = (lang: Language) => [
  { value: 'school', label: translations[lang].schoolStudent },
  { value: 'college', label: translations[lang].collegeStudent },
  { value: 'university', label: translations[lang].universityStudent },
];

const getTeacherTypeOptions = (lang: Language) => [
  { value: 'school', label: translations[lang].schoolTeacher },
  { value: 'college', label: translations[lang].collegeStaff },
  { value: 'university', label: translations[lang].universityStaff },
];

const getClassOptions = (lang: Language) => [
  { value: '6', label: translations[lang].class6 },
  { value: '7', label: translations[lang].class7 },
  { value: '8', label: translations[lang].class8 },
  { value: '9', label: translations[lang].class9 },
  { value: '10', label: translations[lang].class10 },
  { value: '11', label: translations[lang].class11 },
  { value: '12', label: translations[lang].class12 },
];

const getSectionOptions = (lang: Language) => [
  { value: 'A', label: translations[lang].sectionA },
  { value: 'B', label: translations[lang].sectionB },
  { value: 'C', label: translations[lang].sectionC },
  { value: 'D', label: translations[lang].sectionD },
  { value: 'E', label: translations[lang].sectionE },
];

const getCollegeYearOptions = (lang: Language) => [
  { value: '1', label: translations[lang].firstYear },
  { value: '2', label: translations[lang].secondYear },
  { value: '3', label: translations[lang].thirdYear },
  { value: '4', label: translations[lang].fourthYear },
  { value: 'final', label: translations[lang].finalYear },
];

// Keep original constants for backward compatibility
const STUDENT_TYPE_OPTIONS = [
  { value: 'school', label: 'School Student' },
  { value: 'college', label: 'College Student' },
  { value: 'university', label: 'University Student' },
];

const TEACHER_TYPE_OPTIONS = [
  { value: 'school', label: 'School Teacher' },
  { value: 'college', label: 'College Staff' },
  { value: 'university', label: 'University Staff' },
];

const CLASS_OPTIONS = [
  { value: '6', label: 'Class 6' },
  { value: '7', label: 'Class 7' },
  { value: '8', label: 'Class 8' },
  { value: '9', label: 'Class 9' },
  { value: '10', label: 'Class 10' },
  { value: '11', label: 'Class 11' },
  { value: '12', label: 'Class 12' },
];

const SECTION_OPTIONS = [
  { value: 'A', label: 'Section A' },
  { value: 'B', label: 'Section B' },
  { value: 'C', label: 'Section C' },
  { value: 'D', label: 'Section D' },
  { value: 'E', label: 'Section E' },
];

const COLLEGE_YEAR_OPTIONS = [
  { value: '1', label: '1st Year' },
  { value: '2', label: '2nd Year' },
  { value: '3', label: '3rd Year' },
  { value: '4', label: '4th Year' },
  { value: 'final', label: 'Final Year' },
];

// Department options - comprehensive list for colleges and universities
const DEPARTMENT_OPTIONS: { value: string; label: string }[] = [
  // Engineering Departments
  { value: 'computer-science', label: 'Computer Science & Engineering' },
  { value: 'electrical', label: 'Electrical Engineering' },
  { value: 'mechanical', label: 'Mechanical Engineering' },
  { value: 'civil', label: 'Civil Engineering' },
  { value: 'electronics', label: 'Electronics & Communication' },
  { value: 'chemical', label: 'Chemical Engineering' },
  { value: 'aerospace', label: 'Aerospace Engineering' },
  { value: 'biomedical', label: 'Biomedical Engineering' },
  { value: 'industrial', label: 'Industrial Engineering' },
  { value: 'environmental', label: 'Environmental Engineering' },

  // Science Departments
  { value: 'physics', label: 'Physics' },
  { value: 'chemistry', label: 'Chemistry' },
  { value: 'mathematics', label: 'Mathematics' },
  { value: 'biology', label: 'Biology' },
  { value: 'biotechnology', label: 'Biotechnology' },
  { value: 'microbiology', label: 'Microbiology' },
  { value: 'biochemistry', label: 'Biochemistry' },
  { value: 'statistics', label: 'Statistics' },

  // Arts & Humanities
  { value: 'english', label: 'English Literature' },
  { value: 'history', label: 'History' },
  { value: 'philosophy', label: 'Philosophy' },
  { value: 'psychology', label: 'Psychology' },
  { value: 'sociology', label: 'Sociology' },
  { value: 'political-science', label: 'Political Science' },
  { value: 'economics', label: 'Economics' },
  { value: 'geography', label: 'Geography' },
  { value: 'anthropology', label: 'Anthropology' },
  { value: 'linguistics', label: 'Linguistics' },

  // Business & Management
  { value: 'business-administration', label: 'Business Administration' },
  { value: 'management', label: 'Management Studies' },
  { value: 'finance', label: 'Finance' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'human-resources', label: 'Human Resources' },
  { value: 'accounting', label: 'Accounting' },
  { value: 'international-business', label: 'International Business' },

  // Medical & Health Sciences
  { value: 'medicine', label: 'Medicine' },
  { value: 'nursing', label: 'Nursing' },
  { value: 'pharmacy', label: 'Pharmacy' },
  { value: 'dentistry', label: 'Dentistry' },
  { value: 'physiotherapy', label: 'Physiotherapy' },
  { value: 'public-health', label: 'Public Health' },

  // Law & Legal Studies
  { value: 'law', label: 'Law' },
  { value: 'criminal-justice', label: 'Criminal Justice' },

  // Education
  { value: 'education', label: 'Education' },
  { value: 'physical-education', label: 'Physical Education' },
  { value: 'special-education', label: 'Special Education' },

  // Fine Arts & Design
  { value: 'fine-arts', label: 'Fine Arts' },
  { value: 'graphic-design', label: 'Graphic Design' },
  { value: 'music', label: 'Music' },
  { value: 'dance', label: 'Dance' },
  { value: 'theater', label: 'Theater Arts' },

  // Information Technology
  { value: 'information-technology', label: 'Information Technology' },
  { value: 'data-science', label: 'Data Science' },
  { value: 'cybersecurity', label: 'Cybersecurity' },
  { value: 'artificial-intelligence', label: 'Artificial Intelligence' },

  // Agriculture & Environmental
  { value: 'agriculture', label: 'Agriculture' },
  { value: 'forestry', label: 'Forestry' },
  { value: 'environmental-science', label: 'Environmental Science' },

  // Architecture & Planning
  { value: 'architecture', label: 'Architecture' },
  { value: 'urban-planning', label: 'Urban Planning' },

  // Communication & Media
  { value: 'journalism', label: 'Journalism' },
  { value: 'mass-communication', label: 'Mass Communication' },
  { value: 'media-studies', label: 'Media Studies' },

  // Other
  { value: 'library-science', label: 'Library Science' },
  { value: 'social-work', label: 'Social Work' },
  { value: 'other', label: 'Other' },
];

// Schema uses refinement to ensure password match
export const registerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string()
    .email("Please enter a valid email address"),
  password: z.string()
    .min(8, "Password must be at least 8 characters")
    .regex(/[A-Z]/, "Include at least one uppercase letter")
    .regex(/[a-z]/, "Include at least one lowercase letter")
    .regex(/[0-9]/, "Include at least one number")
    .regex(/[^A-Za-z0-9]/, "Include at least one special character"),
  confirmPassword: z.string().min(1, "Please confirm your password"),
  role: z.enum(["student", "teacher", "hod", "principal", "headmaster", "admin"]),
  institutionId: z.string().optional(),
  institutionRole: z.string().optional(),
  department: z.string().optional(),
  year: z.string().optional(),
  class: z.string().optional(),
  section: z.string().optional(),
  rollNumber: z.string().optional(),
  institutionName: z.string().optional(),
  institutionType: z.enum(["school", "college", "university"]).optional(),
  studentType: z.enum(["school", "college", "university"]).optional(),
  teacherType: z.enum(["school", "college", "university"]).optional(),
  hodType: z.enum(["academic", "administrative"]).optional(),
  terms: z.literal(true, {
    errorMap: () => ({ message: "You must accept the terms and conditions" }),
  }),
})
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })
  .superRefine((data, ctx) => {
    if (data.role === "student") {
      if (!data.rollNumber) {
        ctx.addIssue({ code: "custom", path: ["rollNumber"], message: "Roll number is required" });
      }

      if (data.studentType === "college" || data.studentType === "university") {
        if (!data.department) {
          ctx.addIssue({ code: "custom", path: ["department"], message: "Department is required for college and university students" });
        }
        if (!data.year) {
          ctx.addIssue({ code: "custom", path: ["year"], message: "Year is required for college and university students" });
        }
      }

      if (data.studentType === "school") {
        if (!data.class) {
          ctx.addIssue({ code: "custom", path: ["class"], message: "Class is required for school students" });
        }
        if (!data.section) {
          ctx.addIssue({ code: "custom", path: ["section"], message: "Section is required for school students" });
        }
      }

      if (!data.studentType) {
        ctx.addIssue({ code: "custom", path: ["studentType"], message: "Student type is required" });
      }
    }

    if (data.role === "teacher") {
      if ((data.teacherType === "college" || data.teacherType === "university") && !data.department) {
        ctx.addIssue({ code: "custom", path: ["department"], message: "Department is required for college and university staff" });
      }

      if (!data.teacherType) {
        ctx.addIssue({ code: "custom", path: ["teacherType"], message: "Teacher type is required" });
      }
    }

    if (data.role === "hod") {
      if (!data.department) {
        ctx.addIssue({ code: "custom", path: ["department"], message: "Department is required for HOD" });
      }
      if (!data.hodType) {
        ctx.addIssue({ code: "custom", path: ["hodType"], message: "HOD type is required" });
      }
    }

    if ((data.role === "principal" || data.role === "headmaster") && !data.institutionName) {
      ctx.addIssue({ code: "custom", path: ["institutionName"], message: "Institution name is required" });
    }

    if ((data.role === "principal" || data.role === "headmaster") && !data.institutionType) {
      ctx.addIssue({ code: "custom", path: ["institutionType"], message: "Institution type is required" });
    }

    // Institution selection is required for all non-admin users
    if (data.role !== "admin" && !data.institutionId) {
      ctx.addIssue({ code: "custom", path: ["institutionId"], message: "Please select an institution" });
    }
  });

type RegisterFormData = z.infer<typeof registerSchema>;

// Components
const PasswordStrength = ({ password }: { password: string }) => {
  const strength = useMemo(() => {
    if (!password) return 0;
    let score = 0;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score;
  }, [password]);

  const strengthText = ['Very Weak', 'Weak', 'Fair', 'Good', 'Strong'][strength];
  const barColor = ['bg-gray-200', 'bg-red-500', 'bg-yellow-500', 'bg-blue-500', 'bg-green-500'][strength];
  const textColor = ['text-gray-500', 'text-red-600', 'text-yellow-600', 'text-blue-600', 'text-green-600'][strength];

  return (
    <div className="mt-2 text-xs">
      <div className="flex gap-1 mb-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full overflow-hidden bg-gray-100`}>
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: i <= strength ? "100%" : "0%" }}
              className={`h-full ${i <= strength ? barColor : 'bg-transparent'}`}
            />
          </div>
        ))}
      </div>
      <p className={`mt-1 font-medium ${textColor}`}>{strengthText}</p>
    </div>
  );
};

const FormSection = ({ title, children, icon, description }: { title: string; children: React.ReactNode; icon?: React.ReactNode, description?: string }) => (
  <div className="space-y-6 pt-6 first:pt-0">
    <div className="flex flex-col gap-1 border-b border-gray-100 pb-4">
      <div className="flex items-center gap-2 text-gray-900">
        {icon && <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">{icon}</div>}
        <h3 className="text-lg font-semibold">{title}</h3>
      </div>
      {description && <p className="text-sm text-gray-500 ml-11">{description}</p>}
    </div>
    <div className="space-y-4 ml-1">
      {children}
    </div>
  </div>
);

const prepareRegistrationData = (data: RegisterFormData) => {
  const baseData: any = {
    name: data.name.trim(),
    email: data.email.toLowerCase().trim(),
    password: data.password,
    role: data.role
  };

  if (data.role !== 'admin' && data.institutionId) {
    baseData.institutionId = data.institutionId;
    if (data.institutionRole && data.institutionRole.trim() !== '') {
      baseData.institutionRole = data.institutionRole;
    }
  }

  switch (data.role) {
    case 'student':
      return {
        ...baseData,
        studentType: data.studentType,
        department: (data.studentType === 'college' || data.studentType === 'university') ? data.department : undefined,
        year: (data.studentType === 'college' || data.studentType === 'university') && data.year ? parseInt(data.year, 10) : undefined,
        class: data.studentType === 'school' ? data.class : undefined,
        section: data.studentType === 'school' ? data.section : undefined,
        rollNumber: data.rollNumber?.trim()
      };
    case 'teacher':
      return {
        ...baseData,
        teacherType: data.teacherType,
        department: (data.teacherType === 'college' || data.teacherType === 'university') ? data.department : undefined
      };
    case 'hod':
      return {
        ...baseData,
        department: data.department,
        hodType: data.hodType
      };
    case 'principal':
    case 'headmaster':
      return {
        ...baseData,
        institutionName: data.institutionName?.trim(),
        institutionType: data.institutionType
      };
    case 'admin':
      return baseData;
    default:
      return baseData;
  }
};

const RegisterPage: React.FC = () => {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [language, setLanguage] = useState<Language>('en');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [institutions, setInstitutions] = useState<Institution[]>([]);
  const [institutionSearch, setInstitutionSearch] = useState('');
  const [loadingInstitutions, setLoadingInstitutions] = useState(false);
  const [showHodGuide, setShowHodGuide] = useState(false);

  const t = translations[language];

  const {
    control,
    handleSubmit,
    watch,
    resetField,
    formState: { errors },
  } = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    mode: 'onBlur',
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
      role: 'student',
      institutionId: '',
      institutionRole: '',
      department: '',
      year: '',
      class: '',
      section: '',
      rollNumber: '',
      institutionName: '',
      institutionType: undefined,
      studentType: undefined,
      teacherType: undefined,
      hodType: undefined,
      terms: true,
    },
  });

  const role = watch('role');
  const studentType = watch('studentType');
  const teacherType = watch('teacherType');
  const password = watch('password');
  const hodType = watch('hodType');
  const department = watch('department');
  const formData = watch();

  useEffect(() => {
    const fetchInstitutions = async () => {
      try {
        setLoadingInstitutions(true);
        let institutionsData: Institution[] = [];
        try {
          const response = await getPublicInstitutions();
          institutionsData = response.data?.institutions || response.institutions || response.data || [];
        } catch (apiError) {
          console.warn('API fetch failed, falling back to static data only', apiError);
        }

        const staticInstitutions: Institution[] = [...STATIC_SCHOOLS, ...STATIC_COLLEGES].map((school: any) => ({
          id: school.institutionCode,
          name: school.name,
          institutionCode: school.institutionCode,
          type: school.type as 'school' | 'college' | 'university',
          address: {
            city: school.name.split(',').pop()?.trim() || '',
            state: school.state
          },
          settings: {
            branding: {
              primaryColor: '#000000',
              secondaryColor: '#ffffff'
            }
          }
        }));

        const uniqueInstitutions = [...institutionsData];
        const existingCodes = new Set(uniqueInstitutions.map(i => i.institutionCode));
        staticInstitutions.forEach(school => {
          if (!existingCodes.has(school.institutionCode)) {
            uniqueInstitutions.push(school);
            existingCodes.add(school.institutionCode);
          }
        });

        setInstitutions(uniqueInstitutions);
      } catch (error: any) {
        console.error('Error fetching institutions:', error);
        toast.error('Failed to load institutions. Please try again.');
        const staticInstitutions: Institution[] = [...STATIC_SCHOOLS, ...STATIC_COLLEGES].map((school: any) => ({
          id: school.institutionCode,
          name: school.name,
          institutionCode: school.institutionCode,
          type: school.type as 'school' | 'college' | 'university',
          address: { city: school.name.split(',').pop()?.trim() || '', state: school.state },
          settings: { branding: { primaryColor: '#000000', secondaryColor: '#ffffff' } }
        }));
        setInstitutions(staticInstitutions);
      } finally {
        setLoadingInstitutions(false);
      }
    };
    fetchInstitutions();
  }, []);

  const filteredInstitutions = useMemo(() => {
    if (!Array.isArray(institutions)) return [];
    let filtered = institutions;
    if (role === 'student' && studentType) filtered = filtered.filter(inst => inst.type === studentType);
    else if (role === 'teacher' && teacherType) filtered = filtered.filter(inst => inst.type === teacherType);
    else if (role === 'hod') filtered = filtered.filter(inst => inst.type === 'college' || inst.type === 'university');

    if (institutionSearch && institutionSearch.trim()) {
      const searchLower = institutionSearch.toLowerCase().trim();
      filtered = filtered.filter(inst => {
        const name = inst.name?.toLowerCase() || '';
        const code = inst.institutionCode?.toLowerCase() || '';
        const city = inst.address?.city?.toLowerCase() || '';
        return name.includes(searchLower) || code.includes(searchLower) || city.includes(searchLower);
      });
    }
    return filtered;
  }, [institutions, role, studentType, teacherType, institutionSearch]);

  const shouldShowDepartment = useMemo(() => {
    return (
      (role === 'student' && (studentType === 'college' || studentType === 'university')) ||
      (role === 'teacher' && (teacherType === 'college' || teacherType === 'university')) ||
      (role === 'hod')
    );
  }, [role, studentType, teacherType]);

  const calculatedFee = useMemo(() => {
    if (role === 'student') {
      if (studentType === 'school') return 110;
      if (studentType === 'college' || studentType === 'university') return 230;
      return 0;
    }
    if (role === 'teacher') {
      if (teacherType === 'school') return 230;
      if (teacherType === 'college' || teacherType === 'university') return 350;
      return 0;
    }
    if (role === 'hod') return 590;
    if (role === 'headmaster') return 590;
    if (role === 'principal') return 1190;
    return 0;
  }, [role, studentType, teacherType]);

  useEffect(() => {
    if (role !== 'student') {
      resetField('rollNumber'); resetField('year'); resetField('class'); resetField('section'); resetField('studentType');
    } else {
      if (studentType === 'school') { resetField('year'); resetField('department'); }
      else if (studentType === 'college' || studentType === 'university') { resetField('class'); resetField('section'); }
    }
    if (role !== 'teacher') resetField('teacherType');
    else if (teacherType === 'school') resetField('department');
    if (role !== 'hod') resetField('hodType');

    const needsDepartment = (role === 'student' && (studentType === 'college' || studentType === 'university')) ||
      (role === 'teacher' && (teacherType === 'college' || teacherType === 'university')) || (role === 'hod');
    if (!needsDepartment) resetField('department');

    if (role !== 'principal' && role !== 'headmaster') { resetField('institutionName'); resetField('institutionType'); }
    if (role === 'admin') {
      resetField('rollNumber'); resetField('year'); resetField('class'); resetField('section');
      resetField('studentType'); resetField('teacherType'); resetField('hodType');
      resetField('department'); resetField('institutionName'); resetField('institutionType');
      resetField('institutionId');
    }
  }, [role, studentType, teacherType, resetField]);

  useEffect(() => {
    const firstError = Object.keys(errors)[0];
    if (firstError) {
      const element = document.querySelector(`[name="${firstError}"]`);
      if (element) (element as HTMLElement).focus();
    }
  }, [errors]);

  const onSubmit: SubmitHandler<RegisterFormData> = async (data) => {
    setIsLoading(true);
    try {
      const registrationData = prepareRegistrationData(data);
      const result = await registerUser(registrationData);
      if (!result) throw new Error('No response received from server');
      if (!result.user) throw new Error('Registration failed - no user data received');
      toast.success('Registration successful! Please login to continue.');
      navigate('/login');
    } catch (error: any) {
      console.error('Registration error:', error);
      let errorMessage = 'Registration failed. Please try again.';
      if (error?.response?.data?.message) errorMessage = error.response.data.message;
      else if (error?.message) errorMessage = error.message;
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-40 -right-40 w-96 h-96 bg-blue-400/10 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-1/3 -left-32 w-80 h-80 bg-indigo-400/10 rounded-full blur-3xl animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 right-1/4 w-64 h-64 bg-purple-400/10 rounded-full blur-3xl animate-pulse delay-2000"></div>
      </div>

      {/* Left Side - Hero / Branding (Sticky on Desktop) */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.6 }}
        className="md:w-5/12 lg:w-4/12 bg-gradient-to-br from-indigo-950 via-indigo-900 to-blue-900 text-white p-8 md:p-12 relative overflow-hidden flex flex-col justify-between min-h-[300px] md:min-h-screen md:fixed md:left-0 md:top-0 md:h-full z-10 shadow-2xl"
      >
        {/* Animated Mesh Gradient Background */}
        <div className="absolute top-0 left-0 w-full h-full opacity-20 pointer-events-none">
          <div className="absolute -top-24 -left-24 w-72 h-72 rounded-full border-[40px] border-blue-400/30 animate-spin-slow"></div>
          <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full border-[2px] border-white/20 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-80 h-80 bg-gradient-to-tl from-blue-500/30 to-purple-500/30 blur-3xl animate-pulse"></div>
          <div className="absolute top-1/4 right-1/4 w-48 h-48 bg-indigo-400/20 rounded-full blur-2xl"></div>
        </div>

        {/* Logo and Branding */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="relative z-10"
        >
          <div className="flex items-center justify-between gap-3 mb-10">
            <div className="flex items-center gap-3">
              <div className="bg-white/15 p-3 rounded-xl backdrop-blur-md border border-white/20 shadow-xl">
                <School size={32} className="text-blue-200" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white to-blue-200 bg-clip-text text-transparent">Stulev</h1>
                <p className="text-xs text-blue-300/80 font-medium">{t.tagline}</p>
              </div>
            </div>

            {/* Language Toggle */}
            <div className="relative z-20">
              <button
                type="button"
                onClick={() => setLanguage(l => l === 'en' ? 'ta' : 'en')}
                className="flex items-center gap-2 px-3 py-1.5 bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10 rounded-full text-xs font-medium transition-all group"
              >
                <Languages size={14} className="text-blue-200" />
                <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
              </button>
            </div>
          </div>

          <div className="space-y-6">
            <motion.h2
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.5 }}
              className="text-4xl md:text-5xl font-extrabold leading-tight"
            >
              {t.welcome}<br />
              <span className="bg-gradient-to-r from-blue-300 via-indigo-300 to-purple-300 bg-clip-text text-transparent">
                {role === 'student' ? t.student :
                  role === 'teacher' ? t.teacher :
                    role === 'hod' ? t.hod :
                      role === 'admin' ? t.admin :
                        t.leader}
              </span>
            </motion.h2>
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="text-blue-100/90 text-base md:text-lg leading-relaxed max-w-sm font-light"
            >
              {t.heroDescription}
            </motion.p>
          </div>
        </motion.div>

        {/* Features and CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8, duration: 0.5 }}
          className="relative z-10 mt-8 md:mt-0 hidden md:block"
        >
          <div className="space-y-3 mb-8">
            <div className="flex items-center gap-3 text-blue-100/90 hover:text-white transition-colors group">
              <div className="p-1.5 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                <CheckCircle className="w-4 h-4 text-blue-300" />
              </div>
              <span className="text-sm font-medium">{t.instantProcessing}</span>
            </div>
            <div className="flex items-center gap-3 text-blue-100/90 hover:text-white transition-colors group">
              <div className="p-1.5 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                <CheckCircle className="w-4 h-4 text-blue-300" />
              </div>
              <span className="text-sm font-medium">{t.realTimeNotifications}</span>
            </div>
            <div className="flex items-center gap-3 text-blue-100/90 hover:text-white transition-colors group">
              <div className="p-1.5 bg-blue-500/20 rounded-lg group-hover:bg-blue-500/30 transition-colors">
                <CheckCircle className="w-4 h-4 text-blue-300" />
              </div>
              <span className="text-sm font-medium">{t.secureReliable}</span>
            </div>
          </div>

          <div className="mt-8 pt-8 border-t border-white/10">
            <p className="text-sm text-blue-200/80 mb-3 font-light">{t.alreadyHaveAccount}</p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-white/10 hover:bg-white/20 backdrop-blur-sm border border-white/20 rounded-lg text-white font-medium transition-all duration-300 hover:scale-105 hover:shadow-xl group"
            >
              <span>{t.signInDashboard}</span>
              <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </motion.div>

      {/* Right Side - Scrollable Form */}
      <div className="md:w-7/12 lg:w-8/12 md:ml-auto min-h-screen relative z-0">
        <div className="max-w-3xl mx-auto px-4 py-8 md:py-16 md:px-12">

          <div className="mb-8 md:hidden">
            <Link to="/login" className="inline-flex items-center gap-2 text-sm text-blue-600 font-semibold hover:text-blue-700 transition-colors">
              <ArrowRight size={16} className="rotate-180" />
              <span>{t.backToLogin}</span>
            </Link>
          </div>

          {/* Page Header */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
            className="mb-10"
          >
            <div className="flex items-center justify-between gap-4 mb-3">
              <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-900 bg-clip-text text-transparent">
                {t.createAccount}
              </h1>
              {/* Mobile Language Toggle */}
              <div className="md:hidden">
                <button
                  type="button"
                  onClick={() => setLanguage(l => l === 'en' ? 'ta' : 'en')}
                  className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-full text-xs font-semibold"
                >
                  <Languages size={14} />
                  <span>{language === 'en' ? 'தமிழ்' : 'English'}</span>
                </button>
              </div>
            </div>
            <p className="text-gray-600 text-base md:text-lg font-light">{t.fillDetails}</p>
          </motion.div>

          {/* Main Form Container */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="bg-white/80 backdrop-blur-xl rounded-3xl shadow-2xl border border-white/50 p-6 md:p-10 relative overflow-hidden"
          >
            {/* Decorative Elements */}
            <div className="absolute -top-24 -right-24 w-48 h-48 bg-gradient-to-br from-blue-400/10 to-indigo-400/10 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-gradient-to-tr from-purple-400/10 to-pink-400/10 rounded-full blur-3xl"></div>
            <form className="space-y-8 relative z-10" onSubmit={handleSubmit(onSubmit)} noValidate>

              {/* Progress for HODs */}
              {role === 'hod' && (
                <div className="mb-6">
                  <HodRegistrationProgress formData={formData} errors={errors} language={language} />
                </div>
              )}

              {/* Account Type Selection */}
              <div className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="h-8 w-1 bg-gradient-to-b from-blue-500 to-indigo-600 rounded-full"></div>
                    <label className="block text-base font-bold text-gray-900 uppercase tracking-wide">
                      {t.selectRole}
                    </label>
                  </div>
                  {role === 'hod' && (
                    <button
                      type="button"
                      onClick={() => setShowHodGuide(true)}
                      className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1.5 font-semibold transition-colors"
                    >
                      <HelpCircle size={16} /> {t.guide}
                    </button>
                  )}
                </div>
                <Controller
                  name="role"
                  control={control}
                  render={({ field }) => (
                    <HodRoleSelector
                      selectedRole={field.value}
                      onRoleSelect={field.onChange}
                      showHodHighlight={false} // Clean version
                      language={language}
                    />
                  )}
                />
                {errors.role && <p className="text-sm text-red-600 font-medium">{errors.role.message}</p>}
              </div>

              {/* Dynamic Form Sections */}

              <FormSection title={t.personalDetails} icon={<User size={18} />} description={t.personalDetailsDesc}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Controller
                    name="name"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="name"
                        label={t.fullName}
                        required
                        placeholder={t.fullNamePlaceholder}
                        icon={<User size={18} className="text-gray-400" />}
                        error={errors.name?.message}
                      />
                    )}
                  />
                  <Controller
                    name="email"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="email"
                        label={t.emailAddress}
                        type="email"
                        required
                        placeholder={t.emailPlaceholder}
                        icon={<Mail size={18} className="text-gray-400" />}
                        error={errors.email?.message}
                      />
                    )}
                  />
                </div>
              </FormSection>

              {role !== 'admin' && (
                <FormSection title={t.institutionDetails} icon={<Building size={18} />} description={t.institutionDetailsDesc}>
                  <div className="space-y-4">
                    {/* Search & Select Institution */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-1">{t.searchInstitution}</label>
                      <div className="relative group">
                        <Search size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
                        <input
                          type="text"
                          placeholder={t.searchPlaceholder}
                          value={institutionSearch}
                          onChange={(e) => setInstitutionSearch(e.target.value)}
                          className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:bg-white transition-all outline-none"
                        />
                      </div>
                      {!loadingInstitutions && filteredInstitutions.length > 0 && (
                        <p className="text-xs text-gray-500 mt-2 text-right">{t.foundMatches.replace('{count}', filteredInstitutions.length.toString())}</p>
                      )}
                    </div>

                    <Controller
                      name="institutionId"
                      control={control}
                      render={({ field }) => (
                        <Select
                          {...field}
                          id="institutionId"
                          label={t.selectInstitution}
                          required
                          options={filteredInstitutions.map(inst => ({
                            value: inst.id,
                            label: `${inst.name} (${inst.institutionCode}) - ${inst.address?.city}`
                          }))}
                          error={errors.institutionId?.message}
                          placeholder={loadingInstitutions ? t.loading : t.selectFromList}
                          disabled={loadingInstitutions || filteredInstitutions.length === 0}
                          icon={<School size={18} className="text-gray-400" />}
                        />
                      )}
                    />

                    {/* Dynamic Role Specific Fields */}
                    {role === 'student' && (
                      <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
                        {/* Student Type Header Section */}
                        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 rounded-lg p-4">
                          <div className="flex items-center gap-2 mb-3">
                            <div className="p-1.5 bg-blue-500 text-white rounded-md">
                              <GraduationCap size={16} />
                            </div>
                            <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">{t.studentType}</h4>
                          </div>
                          <Controller
                            name="studentType"
                            control={control}
                            render={({ field }) => (
                              <Select
                                {...field}
                                id="studentType"
                                label={t.selectStudentCategory}
                                required
                                options={getStudentTypeOptions(language)}
                                error={errors.studentType?.message}
                                placeholder={t.chooseStudentType}
                              />
                            )}
                          />
                        </div>

                        {/* Dynamic Fields Based on Student Type */}
                        <div className="space-y-4">
                          {studentType === 'school' && (
                            <>
                              {/* Class Selection */}
                              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="p-1.5 bg-green-500 text-white rounded-md">
                                    <School size={16} />
                                  </div>
                                  <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">{t.class}</h4>
                                </div>
                                <Controller
                                  name="class"
                                  control={control}
                                  render={({ field }) => (
                                    <Select
                                      {...field}
                                      id="class"
                                      label={t.selectClass}
                                      required
                                      options={getClassOptions(language)}
                                      error={errors.class?.message}
                                      placeholder={t.chooseClass}
                                    />
                                  )}
                                />
                              </div>

                              {/* Section Selection */}
                              <div className="bg-gradient-to-r from-purple-50 to-pink-50 border border-purple-100 rounded-lg p-4">
                                <div className="flex items-center gap-2 mb-3">
                                  <div className="p-1.5 bg-purple-500 text-white rounded-md">
                                    <School size={16} />
                                  </div>
                                  <h4 className="text-sm font-semibold text-gray-900 uppercase tracking-wide">{t.section}</h4>
                                </div>
                                <Controller
                                  name="section"
                                  control={control}
                                  render={({ field }) => (
                                    <Select
                                      {...field}
                                      id="section"
                                      label={t.selectSection}
                                      required
                                      options={getSectionOptions(language)}
                                      error={errors.section?.message}
                                      placeholder={t.chooseSection}
                                    />
                                  )}
                                />
                              </div>
                            </>
                          )}

                          {(studentType === 'college' || studentType === 'university') && (
                            <Controller name="year" control={control} render={({ field }) => <Select {...field} id="year" label={t.year} required options={getCollegeYearOptions(language)} error={errors.year?.message} />} />
                          )}

                          <Controller
                            name="rollNumber"
                            control={control}
                            render={({ field }) => (
                              <Input {...field} id="rollNumber" label={t.rollNumber} required placeholder={t.rollNumberPlaceholder} icon={<School size={18} className="text-gray-400" />} error={errors.rollNumber?.message} />
                            )}
                          />

                          {shouldShowDepartment && (
                            <div className="sm:col-span-2">
                              <Controller name="department" control={control} render={({ field }) => <Select {...field} id="department" label={t.department} required options={DEPARTMENT_OPTIONS} error={errors.department?.message} placeholder={t.selectDepartment} />} />
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {role === 'teacher' && (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 animate-in fade-in slide-in-from-top-2 duration-300">
                        <Controller name="teacherType" control={control} render={({ field }) => <Select {...field} id="teacherType" label={t.teacherType} required options={getTeacherTypeOptions(language)} error={errors.teacherType?.message} />} />
                        {shouldShowDepartment && (
                          <Controller name="department" control={control} render={({ field }) => <Select {...field} id="department" label={t.department} required options={DEPARTMENT_OPTIONS} error={errors.department?.message} placeholder={t.selectDepartment} />} />
                        )}
                      </div>
                    )}

                    {role === 'hod' && (
                      <HodFormSection control={control} errors={errors} watchedValues={{ hodType, department }} />
                    )}

                    {(role === 'principal' || role === 'headmaster') && (
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 animate-in fade-in slide-in-from-top-2 duration-300">
                        <Controller name="institutionName" control={control} render={({ field }) => <Input {...field} id="institutionName" label="Institution Name" required placeholder="Name of your institution" icon={<Building size={18} className="text-gray-400" />} error={errors.institutionName?.message} />} />
                        <Controller name="institutionType" control={control} render={({ field }) => <Select {...field} id="institutionType" label="Type" required options={[{ value: 'school', label: 'School' }, { value: 'college', label: 'College' }, { value: 'university', label: 'University' }]} error={errors.institutionType?.message} />} />
                      </div>
                    )}
                  </div>
                </FormSection>
              )}

              <FormSection title={t.security} icon={<Lock size={18} />} description={t.securityDesc}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Controller
                    name="password"
                    control={control}
                    render={({ field }) => (
                      <div>
                        <Input
                          {...field}
                          id="password"
                          label={t.password}
                          type={showPassword ? 'text' : 'password'}
                          required
                          placeholder={t.createPassword}
                          icon={<Lock size={18} className="text-gray-400" />}
                          error={errors.password?.message}
                          rightIcon={
                            <button type="button" tabIndex={-1} onClick={() => setShowPassword((v) => !v)} className="focus:outline-none text-gray-500 hover:text-gray-700">
                              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                          }
                        />
                        <PasswordStrength password={password} />
                      </div>
                    )}
                  />
                  <Controller
                    name="confirmPassword"
                    control={control}
                    render={({ field }) => (
                      <Input
                        {...field}
                        id="confirmPassword"
                        label={t.confirmPassword}
                        type={showConfirmPassword ? 'text' : 'password'}
                        required
                        placeholder={t.reenterPassword}
                        icon={<Lock size={18} className="text-gray-400" />}
                        error={errors.confirmPassword?.message}
                        rightIcon={
                          <button type="button" tabIndex={-1} onClick={() => setShowConfirmPassword((v) => !v)} className="focus:outline-none text-gray-500 hover:text-gray-700">
                            {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                          </button>
                        }
                      />
                    )}
                  />
                </div>
              </FormSection>

              {calculatedFee > 0 && (
                <FormSection title="Membership Payment" icon={<CreditCard size={18} />} description="Annual subscription fee for your role.">
                  <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center justify-between">
                    <div>
                      <p className="text-sm text-blue-800 font-medium">Annual Membership</p>
                      <p className="text-xs text-blue-600">Valid for 1 year</p>
                    </div>
                    <div className="text-2xl font-bold text-blue-900">
                      ₹{calculatedFee}
                    </div>
                  </div>
                  <div className="text-xs text-center text-gray-500 mt-2">
                    Secure payment processing via our payment partners.
                  </div>
                </FormSection>
              )}

              <div className="pt-4 border-t border-gray-100">
                <Controller
                  name="terms"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-start">
                      <div className="flex items-center h-5">
                        <input
                          id="terms"
                          type="checkbox"
                          name={field.name}
                          ref={field.ref}
                          onChange={field.onChange}
                          onBlur={field.onBlur}
                          checked={!!field.value}
                          className="focus:ring-blue-500 h-4 w-4 text-blue-600 border-gray-300 rounded cursor-pointer"
                        />
                      </div>
                      <div className="ml-3 text-sm">
                        <label htmlFor="terms" className="font-medium text-gray-700 cursor-pointer select-none">
                          {t.agreeToTerms}{' '}
                          <Link to="/terms" className="text-blue-600 hover:underline" target="_blank">{t.termsOfService}</Link>
                          {' '}{t.and}{' '}
                          <Link to="/privacy" className="text-blue-600 hover:underline" target="_blank">{t.privacyPolicy}</Link>
                        </label>
                        {errors.terms && <p className="mt-1 text-sm text-red-600">{errors.terms.message}</p>}
                      </div>
                    </div>
                  )}
                />
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" fullWidth disabled={isLoading} className="h-12 text-base font-semibold shadow-lg shadow-blue-200">
                  <span className="flex items-center justify-center gap-2">
                    {isLoading ? (
                      <>
                        <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                        {t.processing}
                      </>
                    ) : (
                      calculatedFee > 0 ? (
                        <>Pay ₹{calculatedFee} & Register <CreditCard size={18} /></>
                      ) : (
                        <>{t.createAccountBtn} <UserPlus size={18} /></>
                      )
                    )}
                  </span>
                </Button>
                <p className="mt-4 text-center text-sm text-gray-500 md:hidden">
                  {t.alreadyHaveAccount} <Link to="/login" className="text-blue-600 font-semibold">{t.signIn}</Link>
                </p>
              </div>

            </form>
          </motion.div>
        </div>
      </div>

      <HodRegistrationGuide isVisible={showHodGuide} onClose={() => setShowHodGuide(false)} />
    </div>
  );
};

export default RegisterPage;
