import React, { useState, useEffect, useCallback, useMemo } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { FileText, Upload, AlertCircle, ChevronDown, ChevronUp, Globe, Save, CheckCircle, XCircle, Download, Printer, Star, Loader2 } from 'lucide-react';
import { leaveService } from '../../services/leaveService';
import type { LeaveFormData, LeaveDocument } from '../../services/leaveService';
import { useAuth } from '../../context/AuthContext';
import AppLayout from '../../components/layout/AppLayout';

// Enhanced types for form data with better validation
interface FormData {
  leaveType: string;
  startDate: string;
  endDate: string;
  expectedReturn: string;
  reason: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  phoneNumber: string;
  email: string;
  parentPhone: string;
  parentEmail: string;
  address: string;
  emergencyContact: string;
  medicalInfo: string;
  alternateContact: string;
  workCoverage: string;
  autoReminder: boolean;
  departmentApproval: boolean;
  // New fields for enhanced functionality
  attachmentDescription: string;
  previousLeaveHistory: boolean;
  returnConfirmation: boolean;
  urgencyJustification: string;
}

// Enhanced notification system types
interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  duration?: number;
  actions?: Array<{
    label: string;
    action: () => void;
    variant?: 'primary' | 'secondary';
  }>;
}

// Form step configuration
interface FormStep {
  id: number;
  title: { en: string; ta: string };
  description: { en: string; ta: string };
  fields: string[];
  validation: (data: FormData) => string[];
  isComplete: (data: FormData) => boolean;
}

// Define type for errors
interface FormErrors {
  leaveType?: string;
  startDate?: string;
  endDate?: string;
  reason?: string;
  phoneNumber?: string;
  email?: string;
  document?: string;
  [key: string]: string | undefined;
}

// Tamil translations
const translations = {
  en: {
    title: 'Apply for Leave',
    subtitle: 'Fill out the form below to submit your leave request',
    leaveType: 'Leave Type',
    startDate: 'Start Date',
    endDate: 'End Date',
    reason: 'Reason for Leave',
    documentRequired: 'Document Required',
    uploadFile: 'Upload a file',
    dragDrop: 'or drag and drop',
    fileFormats: 'PDF, PNG, JPG up to 10MB',
    fileSelected: 'File selected',
    letterPreview: 'Leave Application Letter Preview',
    cancel: 'Cancel',
    submit: 'Submit Leave Application',
    submitting: 'Submitting...',
    contactInfo: 'Contact Information',
    phoneNumber: 'Phone Number',
    email: 'Email Address',
    parentContact: 'Parent/Guardian Contact',
    parentPhone: 'Parent Phone',
    parentEmail: 'Parent Email',
    address: 'Current Address',
    priority: 'Priority Level',
    attachments: 'Additional Attachments',
    saveDraft: 'Save as Draft',
    previewLetter: 'Preview Letter',
    downloadLetter: 'Download Letter',
    printLetter: 'Print Letter',
    emergencyContact: 'Emergency Contact',
    medicalInfo: 'Medical Information (if applicable)',
    alternateContact: 'Alternate Contact Person',
    expectedReturn: 'Expected Return Date',
    workCoverage: 'Work Coverage Arrangement',
    previousLeaves: 'Previous Leave History',
    leaveBalance: 'Leave Balance',
    departmentApproval: 'Department Head Approval Required',
    autoReminder: 'Set Reminder for Return',
    language: 'Language'
  },
  ta: {
    title: 'விடுப்பு விண்ணப்பம்',
    subtitle: 'உங்கள் விடுப்பு கோரிக்கையை சமர்ப்பிக்க கீழே உள்ள படிவத்தை நிரப்பவும்',
    leaveType: 'விடுப்பு வகை',
    startDate: 'தொடக்க தேதி',
    endDate: 'முடிவு தேதி',
    reason: 'விடுப்பு காரணம்',
    documentRequired: 'ஆவணம் தேவை',
    uploadFile: 'கோப்பு பதிவேற்றம்',
    dragDrop: 'அல்லது இழுத்து விடவும்',
    fileFormats: 'PDF, PNG, JPG 10MB வரை',
    fileSelected: 'கோப்பு தேர்ந்தெடுக்கப்பட்டது',
    letterPreview: 'விடுப்பு விண்ணப்பக் கடிதம் முன்னோட்டம்',
    cancel: 'ரத்து செய்',
    submit: 'விடுப்பு விண்ணப்பம் சமர்ப்பிக்க',
    submitting: 'சமர்ப்பித்து வருகிறது...',
    contactInfo: 'தொடர்பு தகவல்',
    phoneNumber: 'தொலைபேசி எண்',
    email: 'மின்னஞ்சல் முகவரி',
    parentContact: 'பெற்றோர்/பாதுகாவலர் தொடர்பு',
    parentPhone: 'பெற்றோர் தொலைபேசி',
    parentEmail: 'பெற்றோர் மின்னஞ்சல்',
    address: 'தற்போதைய முகவரி',
    priority: 'முன்னுரிமை நிலை',
    attachments: 'கூடுதல் இணைப்புகள்',
    saveDraft: 'வரைவாக சேமி',
    previewLetter: 'கடிதம் முன்னோட்டம்',
    downloadLetter: 'கடிதம் பதிவிறக்கம்',
    printLetter: 'கடிதம் அச்சிடு',
    emergencyContact: 'அவசர தொடர்பு',
    medicalInfo: 'மருத்துவ தகவல் (பொருந்தினால்)',
    alternateContact: 'மாற்று தொடர்பு நபர்',
    expectedReturn: 'எதிர்பார்க்கப்படும் திரும்பும் தேதி',
    workCoverage: 'பணி கவரேஜ் ஏற்பாடு',
    previousLeaves: 'முந்தைய விடுப்பு வரலாறு',
    leaveBalance: 'விடுப்பு இருப்பு',
    departmentApproval: 'துறைத் தலைவர் ஒப்புதல் தேவை',
    autoReminder: 'திரும்புவதற்கு நினைவூட்டல் அமைக்க',
    language: 'மொழி'
  }
};

// Leave types with Tamil translations
const leaveTypes = [
  {
    value: 'medical',
    label: { en: 'Medical Leave', ta: 'மருத்துவ விடுப்பு' },
    requiresDocument: true,
    documentLabel: { en: 'Medical Certificate', ta: 'மருத்துவ சான்றிதழ்' },
    color: 'bg-rose-50 text-rose-700 border-rose-200'
  },
  {
    value: 'personal',
    label: { en: 'Personal Leave', ta: 'தனிப்பட்ட விடுப்பு' },
    requiresDocument: false,
    color: 'bg-indigo-50 text-indigo-700 border-indigo-200'
  },
  {
    value: 'academic',
    label: { en: 'Academic Leave', ta: 'கல்வி விடுப்பு' },
    requiresDocument: true,
    documentLabel: { en: 'Event Invitation/Schedule', ta: 'நிகழ்வு அழைப்பிதழ்/அட்டவணை' },
    color: 'bg-emerald-50 text-emerald-700 border-emerald-200'
  },
  {
    value: 'bereavement',
    label: { en: 'Bereavement Leave', ta: 'இரங்கல் விடுப்பு' },
    requiresDocument: false,
    color: 'bg-slate-100 text-slate-700 border-slate-200'
  },
  {
    value: 'sports',
    label: { en: 'Sports Leave', ta: 'விளையாட்டு விடுப்பு' },
    requiresDocument: true,
    documentLabel: { en: 'Sports Event Details', ta: 'விளையாட்டு நிகழ்வு விவரங்கள்' },
    color: 'bg-amber-50 text-amber-700 border-amber-200'
  },
  {
    value: 'emergency',
    label: { en: 'Emergency Leave', ta: 'அவசர விடுப்பு' },
    requiresDocument: false,
    color: 'bg-orange-50 text-orange-700 border-orange-200'
  },
  {
    value: 'family',
    label: { en: 'Family Function', ta: 'குடும்பச் சடங்கு' },
    requiresDocument: false,
    color: 'bg-violet-50 text-violet-700 border-violet-200'
  }
];

const priorityLevels = [
  { value: 'low', label: { en: 'Low', ta: 'குறைவு' }, color: 'text-emerald-600' },
  { value: 'medium', label: { en: 'Medium', ta: 'நடுத்தர' }, color: 'text-amber-600' },
  { value: 'high', label: { en: 'High', ta: 'அதிக' }, color: 'text-orange-600' },
  { value: 'urgent', label: { en: 'Urgent', ta: 'அவசர' }, color: 'text-rose-600' }
];

// Enhanced validation utilities with better patterns
const validateEmail = (email: string): boolean => {
  const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;
  return emailRegex.test(email.trim());
};

const validatePhone = (phone: string): boolean => {
  const phoneRegex = /^(\+91[\-\s]?)?[0]?(91)?[6789]\d{9}$/;
  return phoneRegex.test(phone.replace(/\s/g, ''));
};

const validateDate = (date: string): boolean => {
  const selectedDate = new Date(date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return selectedDate >= today;
};

const validateDateRange = (startDate: string, endDate: string): boolean => {
  const start = new Date(startDate);
  const end = new Date(endDate);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);
  return start <= end; // Changed from start < end to allow same-day leaves
};

// Debounce utility for performance optimization
const useDebounce = (value: any, delay: number) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

// Add error boundary component
class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean }> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-100 text-red-700 rounded-lg">
          <h2 className="text-lg font-semibold">Something went wrong</h2>
          <p>Please try refreshing the page or contact support if the problem persists.</p>
        </div>
      );
    }

    return this.props.children;
  }
}

const ApplyLeave = () => {
  // Get authentication context
  const { user: authUser, loading: authLoading } = useAuth();

  // Add CSS animations for notifications
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slide-in {
        from {
          transform: translateX(100%);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      .animate-slide-in {
        animation: slide-in 0.3s ease-out;
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const [language, setLanguage] = useState('en');
  const [currentStep, setCurrentStep] = useState(1);
  const [showLetterPreview, setShowLetterPreview] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDraft, setIsDraft] = useState(false);

  // Use real user data from AuthContext or fallback
  const user = useMemo(() => {
    if (authUser) {
      return {
        name: authUser.name || 'Student',
        department: authUser.department || 'Unknown Department',
        year: authUser.year || 'Unknown Year',
        rollNumber: authUser.rollNumber || 'Unknown',
        email: authUser.email || '',
        phone: authUser.phone || ''
      };
    }
    // Fallback for development/testing
    return {
      name: 'John Doe',
      department: 'Computer Science',
      year: '3rd Year',
      rollNumber: 'CS2021001',
      email: 'john.doe@college.edu',
      phone: '+91 9876543210'
    };
  }, [authUser]);

  const [formData, setFormData] = useState<FormData>({
    leaveType: '',
    startDate: '',
    endDate: '',
    expectedReturn: '',
    reason: '',
    priority: 'medium',
    phoneNumber: '',
    email: '',
    parentPhone: '',
    parentEmail: '',
    address: '',
    emergencyContact: '',
    medicalInfo: '',
    alternateContact: '',
    workCoverage: '',
    autoReminder: false,
    departmentApproval: true,
    // New enhanced fields
    attachmentDescription: '',
    previousLeaveHistory: false,
    returnConfirmation: false,
    urgencyJustification: ''
  });

  // Update form data when user data changes
  useEffect(() => {
    setFormData(prev => ({
      ...prev,
      phoneNumber: prev.phoneNumber || user.phone || '',
      email: prev.email || user.email || ''
    }));
  }, [user.phone, user.email]);

  const [documents, setDocuments] = useState<LeaveDocument[]>([]);
  const [errors, setErrors] = useState<FormErrors>({});
  const [letterContent, setLetterContent] = useState('');
  const [leaveBalance] = useState({ total: 30, used: 8, remaining: 22 });
  const [notifications, setNotifications] = useState<Notification[]>([]);

  // Enhanced notification system
  const addNotification = useCallback((notification: Omit<Notification, 'id'>) => {
    const id = Date.now().toString();
    const newNotification: Notification = {
      ...notification,
      id,
      duration: notification.duration || 5000
    };

    setNotifications(prev => [...prev, newNotification]);

    // Auto-remove notification after duration
    if (newNotification.duration && newNotification.duration > 0) {
      setTimeout(() => {
        setNotifications(prev => prev.filter(n => n.id !== id));
      }, newNotification.duration);
    }
  }, []);

  const removeNotification = useCallback((id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  }, []);

  const t = translations[language as keyof typeof translations];

  // Find selected leave type object
  const selectedLeaveType = leaveTypes.find(type => type.value === formData.leaveType);
  const isDocumentRequired = selectedLeaveType?.requiresDocument || false;

  // Memoized leave duration calculation for performance
  const calculateLeaveDays = useMemo(() => {
    if (formData.startDate && formData.endDate) {
      const start = new Date(formData.startDate);
      const end = new Date(formData.endDate);
      const diffTime = Math.abs(end.getTime() - start.getTime());
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
      return diffDays;
    }
    return 0;
  }, [formData.startDate, formData.endDate]);

  // Enhanced form input handler with real-time validation
  const handleChange = useCallback((e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;
    const newValue = type === 'checkbox' ? checked : value;

    setFormData(prev => {
      const updated = { ...prev, [name]: newValue };

      // Enhanced date validation
      if (name === 'startDate') {
        if (!validateDate(value)) {
          setErrors(prevErrors => ({
            ...prevErrors,
            startDate: 'Start date cannot be in the past'
          }));
        } else if (formData.endDate && !validateDateRange(value, formData.endDate)) {
          setErrors(prevErrors => ({
            ...prevErrors,
            endDate: 'End date cannot be before start date'
          }));
        } else {
          setErrors(prevErrors => ({
            ...prevErrors,
            startDate: '',
            endDate: formData.endDate ? '' : prevErrors.endDate
          }));
        }
      }

      if (name === 'endDate') {
        if (!validateDate(value)) {
          setErrors(prevErrors => ({
            ...prevErrors,
            endDate: 'End date cannot be in the past'
          }));
        } else if (formData.startDate && !validateDateRange(formData.startDate, value)) {
          setErrors(prevErrors => ({
            ...prevErrors,
            endDate: 'End date cannot be before start date'
          }));
        } else {
          setErrors(prevErrors => ({
            ...prevErrors,
            endDate: ''
          }));
        }
      }

      // Other field validations
      if (name === 'email' && value && !validateEmail(value)) {
        setErrors(prevErrors => ({
          ...prevErrors,
          [name]: 'Please enter a valid email address'
        }));
      } else if (name === 'phoneNumber' && value && !validatePhone(value)) {
        setErrors(prevErrors => ({
          ...prevErrors,
          [name]: 'Please enter a valid phone number'
        }));
      } else if (errors[name]) {
        setErrors(prevErrors => ({
          ...prevErrors,
          [name]: ''
        }));
      }

      return updated;
    });
  }, [errors, formData.startDate, formData.endDate]);

  // Move this after formSteps is defined

  // Enhanced document upload with validation
  const handleDocumentChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const maxFileSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    const newDocuments: LeaveDocument[] = [];
    const fileErrors: string[] = [];

    Array.from(files).forEach((file, index) => {
      // Validate file size
      if (file.size > maxFileSize) {
        fileErrors.push(`${file.name}: File size exceeds 10MB limit`);
        return;
      }

      // Validate file type
      if (!allowedTypes.includes(file.type)) {
        fileErrors.push(`${file.name}: Only PDF, PNG, and JPG files are allowed`);
        return;
      }

      // Check for duplicate files
      const isDuplicate = documents.some(doc =>
        doc.name === file.name && doc.size === file.size
      );

      if (isDuplicate) {
        fileErrors.push(`${file.name}: File already uploaded`);
        return;
      }

      const newDoc: LeaveDocument = {
        id: Date.now() + index,
        file,
        name: file.name,
        size: file.size,
        type: file.type
      };
      newDocuments.push(newDoc);
    });

    if (fileErrors.length > 0) {
      setErrors(prev => ({ ...prev, document: fileErrors.join('; ') }));
      return;
    }

    setDocuments(prev => [...prev, ...newDocuments]);

    // Clear document error if files are valid
    setErrors(prev => ({ ...prev, document: '' }));

    // Clear the input to allow re-uploading the same file if needed
    e.target.value = '';
  }, [documents]);

  // Remove document
  const removeDocument = (id: number) => {
    setDocuments(prev => prev.filter(doc => doc.id !== id));
  };

  // Generate leave letter content
  useEffect(() => {
    if (!formData.startDate || !formData.endDate || !formData.reason || !formData.leaveType) {
      return;
    }

    const leaveTypeName = selectedLeaveType?.label[language as keyof typeof selectedLeaveType.label] || formData.leaveType;
    const today = new Date().toLocaleDateString(language === 'ta' ? 'ta-IN' : 'en-GB');
    const days = calculateLeaveDays;

    const letter = language === 'ta' ?
      `பெற்றோர்/பாதுகாவலர்களுக்கு,
முதல்வர் அவர்களுக்கு
ABC கல்லூரி

பொருள்: ${leaveTypeName} விண்ணப்பம்

மாண்புமிகு ஐயா/அம்மா,

நான் ${user.name}, ${user.department} துறையின் ${user.year} மாணவன்/மாணவி, ${formData.startDate} முதல் ${formData.endDate} வரை (${days} நாட்கள்) ${formData.reason} காரணமாக விடுப்பு கோருகிறேன்.

குறிப்பிட்ட காலத்திற்கு எனக்கு விடுப்பு வழங்குமாறு தாழ்மையுடன் கேட்டுக்கொள்கிறேன். உங்கள் கருணையான பரிசீலனைக்கு நன்றி.

நன்றி.
உங்கள் உண்மையுள்ள மாணவன்/மாணவி,
${user.name}
பதிவு எண்: ${user.rollNumber}
தேதி: ${today}` :
      `To
The Principal
ABC College

Subject: Application for ${leaveTypeName}

Respected Sir/Madam,

I am ${user.name}, a student of ${user.department}, Year ${user.year}, requesting leave from ${formData.startDate} to ${formData.endDate} (${days} days) due to ${formData.reason}.

${formData.emergencyContact ? `Emergency Contact: ${formData.emergencyContact}` : ''}
${formData.alternateContact ? `Alternate Contact: ${formData.alternateContact}` : ''}
${formData.workCoverage ? `Work Coverage: ${formData.workCoverage}` : ''}

I kindly request you to grant me leave for the mentioned period. I shall be thankful for your consideration.

Thank you.
Yours sincerely,
${user.name}
Roll No: ${user.rollNumber}
Date: ${today}`;

    setLetterContent(letter);
  }, [formData, language, selectedLeaveType, user, calculateLeaveDays]);

  // Add loading state
  const [isLoading, setIsLoading] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  // Advanced form analytics and tracking
  const [, setFormAnalytics] = useState({
    startTime: Date.now(),
    fieldInteractions: {} as Record<string, number>,
    timeSpentPerStep: {} as Record<number, number>,
    validationErrors: [] as Array<{ field: string; error: string; timestamp: number }>,
    completionPercentage: 0
  });

  // Track form completion percentage
  const completionPercentage = useMemo(() => {
    const totalFields = Object.keys(formData).length;
    const completedFields = Object.values(formData).filter(value => {
      if (typeof value === 'boolean') return true;
      if (typeof value === 'string') return value.trim() !== '';
      return value !== null && value !== undefined;
    }).length;

    return Math.round((completedFields / totalFields) * 100);
  }, [formData]);

  // Track field interactions for analytics
  const trackFieldInteraction = useCallback((fieldName: string) => {
    setFormAnalytics(prev => ({
      ...prev,
      fieldInteractions: {
        ...prev.fieldInteractions,
        [fieldName]: (prev.fieldInteractions[fieldName] || 0) + 1
      }
    }));
  }, []);

  // Enhanced form validation with analytics
  const validateFormWithAnalytics = useCallback(() => {
    const newErrors: FormErrors = {};
    const validationErrors: Array<{ field: string; error: string; timestamp: number }> = [];

    // Basic field validation
    if (!formData.leaveType) {
      newErrors.leaveType = 'Please select a leave type';
      validationErrors.push({ field: 'leaveType', error: 'Required field missing', timestamp: Date.now() });
    }

    if (!formData.reason?.trim()) {
      newErrors.reason = 'Reason is required and cannot be empty';
      validationErrors.push({ field: 'reason', error: 'Required field missing', timestamp: Date.now() });
    }

    // Enhanced date validation
    if (!formData.startDate) {
      newErrors.startDate = 'Start date is required';
      validationErrors.push({ field: 'startDate', error: 'Required field missing', timestamp: Date.now() });
    } else if (!validateDate(formData.startDate)) {
      newErrors.startDate = 'Start date cannot be in the past';
      validationErrors.push({ field: 'startDate', error: 'Invalid date', timestamp: Date.now() });
    }

    if (!formData.endDate) {
      newErrors.endDate = 'End date is required';
      validationErrors.push({ field: 'endDate', error: 'Required field missing', timestamp: Date.now() });
    } else if (!validateDate(formData.endDate)) {
      newErrors.endDate = 'End date cannot be in the past';
      validationErrors.push({ field: 'endDate', error: 'Invalid date', timestamp: Date.now() });
    }

    // Date range validation
    if (formData.startDate && formData.endDate && !validateDateRange(formData.startDate, formData.endDate)) {
      newErrors.endDate = 'End date cannot be before start date';
      validationErrors.push({ field: 'endDate', error: 'Invalid date range', timestamp: Date.now() });
    }

    // Contact validation
    if (!formData.email?.trim()) {
      newErrors.email = 'Email is required';
      validationErrors.push({ field: 'email', error: 'Required field missing', timestamp: Date.now() });
    } else if (!validateEmail(formData.email)) {
      newErrors.email = 'Please enter a valid email address (e.g., user@domain.com)';
      validationErrors.push({ field: 'email', error: 'Invalid format', timestamp: Date.now() });
    }

    if (!formData.phoneNumber?.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
      validationErrors.push({ field: 'phoneNumber', error: 'Required field missing', timestamp: Date.now() });
    } else if (!validatePhone(formData.phoneNumber)) {
      newErrors.phoneNumber = 'Please enter a valid Indian phone number (e.g., +91 9876543210)';
      validationErrors.push({ field: 'phoneNumber', error: 'Invalid format', timestamp: Date.now() });
    }

    // Update analytics
    setFormAnalytics(prev => ({
      ...prev,
      validationErrors: [...prev.validationErrors, ...validationErrors],
      completionPercentage
    }));

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [formData, completionPercentage]);

  // Removed old validateForm - using validateFormWithAnalytics instead

  // Enhanced save draft with better error handling and auto-save
  const saveDraft = useCallback(async () => {
    setIsSavingDraft(true);
    try {
      const draftData = {
        formData,
        documents: documents.map(doc => ({
          id: doc.id,
          name: doc.name,
          size: doc.size,
          type: doc.type
          // Note: File object cannot be serialized, would need to handle separately
        })),
        timestamp: new Date().toISOString(),
        version: '1.0'
      };

      localStorage.setItem('leaveApplicationDraft', JSON.stringify(draftData));
      setIsDraft(true);

      // Auto-hide success message after 3 seconds
      setTimeout(() => setIsDraft(false), 3000);
    } catch (error) {
      console.error('Error saving draft:', error);
      alert('Failed to save draft. Your browser storage might be full.');
    } finally {
      setIsSavingDraft(false);
    }
  }, [formData, documents]);

  // Auto-save draft every 30 seconds if form has data
  const debouncedFormData = useDebounce(formData, 30000);

  useEffect(() => {
    if (debouncedFormData.leaveType || debouncedFormData.reason) {
      saveDraft();
    }
  }, [debouncedFormData, saveDraft]);

  // Load draft on component mount
  useEffect(() => {
    try {
      const savedDraft = localStorage.getItem('leaveApplicationDraft');
      if (savedDraft) {
        const draftData = JSON.parse(savedDraft);
        if (draftData.formData) {
          setFormData(draftData.formData);
          // Note: Documents would need special handling to restore File objects
        }
      }
    } catch (error) {
      console.error('Error loading draft:', error);
    }
  }, []);

  // Enhanced form submission with analytics and better error handling
  const handleSubmit = useCallback(async (e: FormEvent) => {
    e.preventDefault();

    // Use analytics-enhanced validation
    if (!validateFormWithAnalytics()) {
      // Scroll to first error
      const firstErrorElement = document.querySelector('.text-red-400');
      firstErrorElement?.scrollIntoView({ behavior: 'smooth', block: 'center' });

      addNotification({
        type: 'error',
        title: 'Validation Failed',
        message: 'Please fix the errors in the form before submitting.',
        duration: 4000
      });
      return;
    }

    setIsSubmitting(true);
    setIsLoading(true);

    try {
      // Check authentication before submission
      if (!authUser) {
        throw new Error('Authentication required. Please login again.');
      }

      // Prepare the leave data with proper field mapping for backend
      const leaveData: LeaveFormData = {
        leaveType: formData.leaveType,
        startDate: formData.startDate,
        endDate: formData.endDate,
        expectedReturn: formData.expectedReturn || formData.endDate, // Default to end date if not provided
        reason: formData.reason.trim(),
        priority: formData.priority,
        phoneNumber: formData.phoneNumber.trim(),
        email: formData.email.trim(),
        parentPhone: formData.parentPhone?.trim() || '',
        parentEmail: formData.parentEmail?.trim() || '',
        address: formData.address?.trim() || '',
        emergencyContact: formData.emergencyContact?.trim() || '',
        medicalInfo: formData.medicalInfo?.trim() || '',
        alternateContact: formData.alternateContact?.trim() || '',
        workCoverage: formData.workCoverage?.trim() || '',
        autoReminder: formData.autoReminder,
        departmentApprovalRequired: formData.departmentApproval,
        // Enhanced fields for better frontend-backend compatibility
        attachmentDescription: formData.attachmentDescription?.trim() || '',
        previousLeaveHistory: formData.previousLeaveHistory || false,
        returnConfirmation: formData.returnConfirmation || false,
        urgencyJustification: formData.urgencyJustification?.trim() || ''
      };

      // Add progress notification
      addNotification({
        type: 'info',
        title: 'Submitting Application',
        message: 'Please wait while we process your leave application...',
        duration: 0 // Don't auto-remove
      });

      const response = await leaveService.submitLeaveApplication(leaveData, documents);

      // Clear draft and show success
      localStorage.removeItem('leaveApplicationDraft');

      // Remove progress notification
      setNotifications(prev => prev.filter(n => n.title !== 'Submitting Application'));

      // Show success message with application ID if available
      const applicationId = response?.data?.leave?._id || 'N/A';
      const successMsg = `Leave application submitted successfully! Application ID: ${applicationId}`;


      addNotification({
        type: 'success',
        title: 'Application Submitted',
        message: successMsg,
        duration: 8000,
        actions: [
          {
            label: 'View Applications',
            action: () => window.location.href = '/student/applications',
            variant: 'primary'
          }
        ]
      });

      // Reset form after successful submission
      setTimeout(() => {
        setFormData({
          leaveType: '',
          startDate: '',
          endDate: '',
          expectedReturn: '',
          reason: '',
          priority: 'medium',
          phoneNumber: user.phone || '',
          email: user.email || '',
          parentPhone: '',
          parentEmail: '',
          address: '',
          emergencyContact: '',
          medicalInfo: '',
          alternateContact: '',
          workCoverage: '',
          autoReminder: false,
          departmentApproval: true,
          attachmentDescription: '',
          previousLeaveHistory: false,
          returnConfirmation: false,
          urgencyJustification: ''
        });
        setDocuments([]);
        setCurrentStep(1);
      }, 3000);

    } catch (error) {
      console.error('Submission error:', error);

      // Remove progress notification
      setNotifications(prev => prev.filter(n => n.title !== 'Submitting Application'));

      let errorMessage = 'Failed to submit leave application. Please try again.';
      let shouldRedirectToLogin = false;

      if (error instanceof Error) {
        if (error.message.includes('network') || error.message.includes('fetch')) {
          errorMessage = 'Network error. Please check your internet connection and try again.';
        } else if (error.message.includes('401') || error.message.includes('unauthorized') || error.message.includes('Authentication required')) {
          errorMessage = 'Session expired. Please login again.';
          shouldRedirectToLogin = true;
        } else if (error.message.includes('400')) {
          errorMessage = 'Invalid data submitted. Please check your inputs and try again.';
        } else if (error.message.includes('403')) {
          errorMessage = 'You do not have permission to submit leave applications.';
        } else if (error.message.includes('500')) {
          errorMessage = 'Server error. Please try again later or contact support.';
        } else {
          errorMessage = error.message;
        }
      }


      addNotification({
        type: 'error',
        title: 'Submission Failed',
        message: errorMessage,
        duration: shouldRedirectToLogin ? 0 : 6000,
        actions: shouldRedirectToLogin ? [
          {
            label: 'Login',
            action: () => window.location.href = '/login',
            variant: 'primary'
          }
        ] : [
          {
            label: 'Retry',
            action: () => handleSubmit(e),
            variant: 'secondary'
          }
        ]
      });

      // Auto-redirect to login if authentication failed
      if (shouldRedirectToLogin) {
        setTimeout(() => {
          window.location.href = '/login';
        }, 5000);
      }

    } finally {
      setIsSubmitting(false);
      setIsLoading(false);
    }
  }, [formData, documents, validateFormWithAnalytics, addNotification, user, authUser]);

  // Fix the leave type selection handler
  const handleLeaveTypeSelect = (type: string) => {
    setFormData(prev => ({
      ...prev,
      leaveType: type
    }));

    if (errors.leaveType) {
      setErrors(prev => ({ ...prev, leaveType: '' }));
    }
  };

  // Enhanced form step configuration with validation
  const formSteps: FormStep[] = useMemo(() => [
    {
      id: 1,
      title: { en: 'Basic Information', ta: 'அடிப்படை தகவல்' },
      description: { en: 'Leave details & contact info', ta: 'விடுப்பு மற்றும் தொடர்பு விவரங்கள்' },
      fields: ['leaveType', 'startDate', 'endDate', 'reason', 'priority', 'phoneNumber', 'email'],
      validation: (data) => {
        const errors = [];
        if (!data.leaveType) errors.push('Leave type is required');
        if (!data.startDate) errors.push('Start date is required');
        if (!data.endDate) errors.push('End date is required');
        if (!data.reason?.trim()) errors.push('Reason is required');
        if (!data.phoneNumber?.trim()) errors.push('Phone number is required');
        if (!data.email?.trim()) errors.push('Email is required');
        return errors;
      },
      isComplete: (data) => !!(data.leaveType && data.startDate && data.endDate && data.reason?.trim() && data.phoneNumber?.trim() && data.email?.trim())
    },
    {
      id: 2,
      title: { en: 'Additional Information', ta: 'கூடுதல் தகவல்' },
      description: { en: 'Upload documents and additional details', ta: 'ஆவணங்கள் மற்றும் கூடுதல் விவரங்கள்' },
      fields: ['medicalInfo', 'workCoverage', 'attachmentDescription', 'urgencyJustification'],
      validation: (data) => {
        const errors = [];
        if (isDocumentRequired && documents.length === 0) {
          errors.push('Required document is missing');
        }
        if (data.priority === 'urgent' && !data.urgencyJustification?.trim()) {
          errors.push('Urgent leave requires justification');
        }
        return errors;
      },
      isComplete: (data) => {
        if (isDocumentRequired && documents.length === 0) return false;
        if (data.priority === 'urgent' && !data.urgencyJustification?.trim()) return false;
        return true;
      }
    },
    {
      id: 3,
      title: { en: 'Review & Submit', ta: 'மதிப்பாய்வு & சமர்ப்பிப்பு' },
      description: { en: 'Review your application and submit', ta: 'உங்கள் விண்ணப்பத்தை மதிப்பாய்வு செய்து சமர்ப்பிக்கவும்' },
      fields: ['returnConfirmation'],
      validation: (data) => {
        const errors = [];
        if (!data.returnConfirmation) errors.push('Please confirm your return date');
        return errors;
      },
      isComplete: (data) => data.returnConfirmation
    }

  ], [isDocumentRequired, documents.length]);

  const steps = formSteps.map(step => ({
    number: step.id,
    title: step.title[language as keyof typeof step.title],
    description: step.description[language as keyof typeof step.description],
    isComplete: step.isComplete(formData),
    hasErrors: step.validation(formData).length > 0
  }));

  // Smart step navigation with validation (moved here after formSteps definition)
  const canProceedToStep = useCallback((stepNumber: number) => {
    const currentStepConfig = formSteps.find(step => step.id === stepNumber - 1);
    if (!currentStepConfig) return true;

    const stepErrors = currentStepConfig.validation(formData);
    return stepErrors.length === 0;
  }, [formSteps, formData]);

  const handleStepChange = useCallback((newStep: number) => {
    if (newStep > currentStep && !canProceedToStep(newStep)) {
      addNotification({
        type: 'warning',
        title: 'Incomplete Step',
        message: 'Please complete the current step before proceeding.',
        duration: 3000
      });
      return;
    }
    setCurrentStep(newStep);
  }, [currentStep, canProceedToStep, addNotification]);

  // Notification Component
  const NotificationContainer = () => (
    <div className="fixed top-6 right-6 z-50 space-y-3 max-w-sm">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`animate-slide-in p-4 rounded-xl shadow-xl border ${notification.type === 'success' ? 'bg-emerald-50 border-emerald-200 text-emerald-800' :
            notification.type === 'error' ? 'bg-rose-50 border-rose-200 text-rose-800' :
              notification.type === 'warning' ? 'bg-amber-50 border-amber-200 text-amber-800' :
                'bg-indigo-50 border-indigo-200 text-indigo-800'
            }`}
          role="alert"
          aria-live="polite"
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <h4 className="font-bold text-sm tracking-tight">{notification.title}</h4>
              <p className="text-sm mt-1 opacity-90 leading-relaxed">{notification.message}</p>
              {notification.actions && (
                <div className="flex gap-2 mt-4">
                  {notification.actions.map((action, index) => (
                    <button
                      key={index}
                      onClick={action.action}
                      className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-all ${action.variant === 'primary'
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700 shadow-sm shadow-indigo-100'
                        : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
                        }`}
                    >
                      {action.label}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => removeNotification(notification.id)}
              className="mt-0.5 text-current opacity-40 hover:opacity-100 transition-opacity"
              aria-label="Close notification"
            >
              <XCircle size={18} />
            </button>
          </div>
        </div>
      ))}
    </div>
  );

  // Show loading state while checking authentication
  if (authLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="animate-spin h-10 w-10 text-indigo-600 mx-auto mb-4" />
          <p className="text-slate-500 font-medium">Loading your session...</p>
        </div>
      </div>
    );
  }

  // Show authentication required message if user is not logged in
  if (!authUser) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8 bg-white rounded-2xl shadow-sm border border-slate-200">
          <div className="w-16 h-16 bg-rose-50 rounded-full flex items-center justify-center mx-auto mb-6">
            <AlertCircle className="h-8 w-8 text-rose-500" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-3">Authentication Required</h2>
          <p className="text-slate-600 mb-8 leading-relaxed">Please sign in to your account to access the leave application system.</p>
          <button
            onClick={() => window.location.href = '/login'}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3.5 rounded-xl font-bold transition-all shadow-md shadow-indigo-100 active:scale-95"
          >
            Sign In to Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <AppLayout>
      <ErrorBoundary>
        <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900" role="main" aria-label="Leave Application Form">
          <NotificationContainer />
          <div className="container mx-auto px-4 py-8 sm:px-6 lg:px-8 max-w-5xl">
            {/* Header */}
            <div className="mb-10">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-6">
                <div>
                  <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">{t.title}</h1>
                  <p className="text-slate-500 mt-2 font-medium">{t.subtitle}</p>
                </div>

                {/* Language Toggle and Test Button */}
                <div className="flex items-center gap-4">

                  <div className="flex items-center gap-3">
                    <Globe size={18} className="text-slate-400" />
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-white text-slate-900 border border-slate-200 rounded-xl px-4 py-2 text-sm font-semibold shadow-sm focus:outline-none focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 transition-all outline-none"
                    >
                      <option value="en">English</option>
                      <option value="ta">தமிழ்</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Enhanced Progress Steps with completion indicators */}
              <div className="mt-10">
                <div className="mb-6">
                  <div className="flex justify-between items-center mb-2.5">
                    <span className="text-sm font-bold text-slate-600 uppercase tracking-wider">Application Progress</span>
                    <span className="text-sm font-extrabold text-indigo-600">{completionPercentage}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2.5 shadow-inner">
                    <div
                      className="bg-indigo-600 h-2.5 rounded-full transition-all duration-700 ease-in-out shadow-sm"
                      style={{ width: `${completionPercentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  {steps.map((step, index) => (
                    <React.Fragment key={step.number}>
                      <div className="flex flex-col items-center">
                        <div
                          className={`w-10 h-10 sm:w-12 sm:h-12 rounded-2xl flex items-center justify-center text-sm font-bold cursor-pointer transition-all duration-300 border-2
                          ${currentStep >= step.number
                              ? step.isComplete
                                ? 'bg-emerald-500 border-emerald-500 text-white shadow-lg shadow-emerald-100'
                                : step.hasErrors
                                  ? 'bg-rose-500 border-rose-500 text-white shadow-lg shadow-rose-100'
                                  : 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-100 scale-110'
                              : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300 shadow-sm'}`}
                          onClick={() => handleStepChange(step.number)}
                        >
                          {step.isComplete ? (
                            <CheckCircle size={22} />
                          ) : step.hasErrors && currentStep >= step.number ? (
                            <AlertCircle size={22} />
                          ) : (
                            step.number
                          )}
                        </div>
                        <span className={`text-xs sm:text-sm mt-3 font-bold text-center max-w-20 sm:max-w-none transition-colors duration-300 ${currentStep >= step.number ? 'text-slate-900' : 'text-slate-400'}`}>
                          {step.title}
                        </span>
                        {step.hasErrors && currentStep >= step.number && (
                          <span className="text-[10px] text-rose-500 font-bold uppercase mt-1 tracking-wider">Errors</span>
                        )}
                      </div>
                      {index < steps.length - 1 && (
                        <div className={`flex-1 h-1 mx-2 sm:mx-6 rounded-full transition-all duration-500
                        ${currentStep > step.number
                            ? step.isComplete
                              ? 'bg-emerald-500 shadow-sm shadow-emerald-50'
                              : 'bg-indigo-600 shadow-sm shadow-indigo-50'
                            : 'bg-slate-200'}`}
                        />
                      )}
                    </React.Fragment>
                  ))}
                </div>
              </div>
            </div>

            {/* Leave Balance Card */}
            {/* Leave Balance Card */}
            <div className="mb-10 bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 overflow-hidden relative">
              <div className="absolute top-0 left-0 w-2 h-full bg-indigo-600" />
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-8">
                <div className="flex-1">
                  <h3 className="text-sm font-black text-slate-400 uppercase tracking-[0.2em] mb-6">{t.leaveBalance}</h3>
                  <div className="grid grid-cols-3 gap-4 sm:gap-10">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Total</span>
                      <div className="text-2xl sm:text-3xl font-black text-slate-900">{leaveBalance.total}</div>
                    </div>
                    <div className="space-y-1 border-l border-slate-100 pl-4 sm:pl-10">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Used</span>
                      <div className="text-2xl sm:text-3xl font-black text-rose-600">{leaveBalance.used}</div>
                    </div>
                    <div className="space-y-1 border-l border-slate-100 pl-4 sm:pl-10">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Remaining</span>
                      <div className="text-2xl sm:text-3xl font-black text-emerald-600">{leaveBalance.remaining}</div>
                    </div>
                  </div>
                </div>
                <div className="bg-indigo-50 px-8 py-6 rounded-[2rem] text-center md:text-right border border-indigo-100 shadow-inner flex flex-col justify-center min-w-[180px]">
                  <div className="text-4xl font-black text-indigo-700 leading-none">{calculateLeaveDays}</div>
                  <div className="text-[10px] font-black text-indigo-600 uppercase tracking-[0.15em] mt-2">Days Requested</div>
                </div>
              </div>
            </div>

            {/* Main Form */}
            {/* Main Form */}
            <div className="bg-white rounded-[2rem] shadow-xl shadow-slate-200/50 overflow-hidden border border-slate-200 transition-all">
              <form onSubmit={handleSubmit} className="p-6 sm:p-10 lg:p-12">
                {/* Step 1: Basic Information */}
                {currentStep === 1 && (
                  <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                      <span className="w-1.5 h-8 bg-indigo-600 rounded-full" />
                      Basic Information
                    </h2>

                    {/* Leave Type */}
                    <div className="space-y-4">
                      <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                        {t.leaveType} <span className="text-rose-500">*</span>
                      </label>
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                        {leaveTypes.map(type => (
                          <div
                            key={type.value}
                            onClick={() => handleLeaveTypeSelect(type.value)}
                            className={`relative rounded-2xl border-2 cursor-pointer transition-all duration-300 p-5 group
                            ${formData.leaveType === type.value
                                ? 'border-indigo-600 bg-indigo-50/50 shadow-md shadow-indigo-100/50 scale-[1.02]'
                                : 'border-slate-100 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50'}`}
                          >
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className={`inline-flex items-center px-3 py-1 rounded-lg text-xs font-bold mb-3 shadow-sm border ${type.color}`}>
                                  {type.label[language as keyof typeof type.label]}
                                </div>
                                {type.requiresDocument && (
                                  <div className="flex items-center text-[10px] text-amber-600 font-bold uppercase tracking-wider">
                                    <AlertCircle size={12} className="mr-1.5" />
                                    Required Document
                                  </div>
                                )}
                              </div>
                              <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
                              ${formData.leaveType === type.value ? 'border-indigo-600 bg-indigo-600' : 'border-slate-300 bg-white group-hover:border-slate-400'}`}>
                                {formData.leaveType === type.value && <div className="w-1.5 h-1.5 bg-white rounded-full" />}
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                      {errors.leaveType && (
                        <p className="text-rose-600 text-sm font-bold flex items-center gap-1.5 mt-2 animate-in fade-in slide-in-from-left-2" role="alert">
                          <AlertCircle size={16} />
                          {errors.leaveType}
                        </p>
                      )}
                    </div>

                    {/* Date Range */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                      <div className="space-y-3">
                        <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {t.startDate} <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative group">
                          <input
                            type="date"
                            name="startDate"
                            value={formData.startDate}
                            onChange={handleChange}
                            min={new Date().toISOString().split('T')[0]}
                            className={`w-full px-5 py-4 bg-white border-2 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none
                            ${errors.startDate ? 'border-rose-300' : 'border-slate-100 hover:border-slate-200'}`}
                            aria-describedby={errors.startDate ? 'startDate-error' : undefined}
                            aria-invalid={!!errors.startDate}
                          />
                        </div>
                        {errors.startDate && (
                          <p id="startDate-error" className="text-rose-600 text-sm font-bold flex items-center gap-1.5 mt-1" role="alert">
                            <AlertCircle size={14} />
                            {errors.startDate}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {t.endDate} <span className="text-rose-500">*</span>
                        </label>
                        <div className="relative group">
                          <input
                            type="date"
                            name="endDate"
                            value={formData.endDate}
                            onChange={handleChange}
                            min={formData.startDate || new Date().toISOString().split('T')[0]}
                            className={`w-full px-5 py-4 bg-white border-2 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none
                            ${errors.endDate ? 'border-rose-300' : 'border-slate-100 hover:border-slate-200'}`}
                            aria-describedby={errors.endDate ? 'endDate-error' : undefined}
                            aria-invalid={!!errors.endDate}
                          />
                        </div>
                        {errors.endDate && (
                          <p id="endDate-error" className="text-rose-600 text-sm font-bold flex items-center gap-1.5 mt-1" role="alert">
                            <AlertCircle size={14} />
                            {errors.endDate}
                          </p>
                        )}
                      </div>

                      <div className="space-y-3">
                        <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {t.expectedReturn}
                        </label>
                        <div className="relative group">
                          <input
                            type="date"
                            name="expectedReturn"
                            value={formData.expectedReturn}
                            onChange={handleChange}
                            min={formData.endDate || new Date().toISOString().split('T')[0]}
                            className="w-full px-5 py-4 bg-white border-2 border-slate-100 hover:border-slate-200 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Approval Pathway Visualization */}
                    {calculateLeaveDays > 0 && (
                      <div className="p-8 bg-indigo-50/30 border-2 border-indigo-100 rounded-[2.5rem] space-y-6">
                        <div className="flex items-center justify-between">
                          <h3 className="text-sm font-black text-indigo-900 uppercase tracking-widest flex items-center gap-2">
                            <CheckCircle size={18} className="text-indigo-600" />
                            Approval Workflow Pathway
                          </h3>
                          <span className="px-3 py-1 bg-indigo-100 text-indigo-700 text-[10px] font-black rounded-full uppercase tracking-tighter shadow-sm border border-indigo-200">
                            {calculateLeaveDays === 1 ? 'Standard' : calculateLeaveDays === 2 ? 'Intermediate' : 'Advanced'} Process
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-0">
                          {/* Step 1: Class Teacher */}
                          <div className="flex flex-col items-center flex-1 text-center group">
                            <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-200 transition-transform group-hover:scale-110 duration-300">
                              <FileText size={20} />
                            </div>
                            <span className="mt-3 text-[11px] font-black text-slate-900 uppercase tracking-widest leading-tight">Class Teacher</span>
                            <span className="text-[10px] font-bold text-slate-400 mt-1">Initial Verification</span>
                          </div>

                          <div className="w-0.5 h-6 sm:w-12 sm:h-0.5 bg-indigo-200 rounded-full" />

                          {/* Step 2: HOD (Required for > 1 day) */}
                          <div className={`flex flex-col items-center flex-1 text-center transition-all duration-500 ${calculateLeaveDays >= 2 ? 'opacity-100' : 'opacity-30 grayscale'}`}>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform hover:scale-110 duration-300 ${calculateLeaveDays >= 2 ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-slate-200 text-slate-400 shadow-none'}`}>
                              <Save size={20} />
                            </div>
                            <span className="mt-3 text-[11px] font-black text-slate-900 uppercase tracking-widest leading-tight">Dept. Head</span>
                            <span className="text-[10px] font-bold text-slate-400 mt-1">HOD Approval</span>
                          </div>

                          <div className="w-0.5 h-6 sm:w-12 sm:h-0.5 bg-indigo-200 rounded-full" />

                          {/* Step 3: Principal (Required for > 2 days) */}
                          <div className={`flex flex-col items-center flex-1 text-center transition-all duration-500 ${calculateLeaveDays >= 3 ? 'opacity-100' : 'opacity-30 grayscale'}`}>
                            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg transition-transform hover:scale-110 duration-300 ${calculateLeaveDays >= 3 ? 'bg-indigo-600 text-white shadow-indigo-200' : 'bg-slate-200 text-slate-400 shadow-none'}`}>
                              <Globe size={20} />
                            </div>
                            <span className="mt-3 text-[11px] font-black text-slate-900 uppercase tracking-widest leading-tight">Institution Head</span>
                            <span className="text-[10px] font-bold text-slate-400 mt-1">Final Authority</span>
                          </div>
                        </div>

                        <div className="pt-4 border-t border-indigo-100/50">
                          <p className="text-[11px] font-bold text-indigo-700 italic leading-relaxed text-center">
                            Based on your {calculateLeaveDays} day(s) request, your application will follow the above sequence
                            {calculateLeaveDays === 1 ? ' starting with your Teacher.' : calculateLeaveDays === 2 ? ' and requires HOD elevation.' : ' requiring full Administrative clearance.'}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Priority Level */}
                    <div className="space-y-4">
                      <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                        {t.priority}
                      </label>
                      <div className="flex flex-wrap gap-4">
                        {priorityLevels.map(priority => (
                          <label key={priority.value} className={`flex items-center cursor-pointer px-6 py-3 rounded-2xl border-2 transition-all duration-300
                          ${formData.priority === priority.value
                              ? 'border-indigo-600 bg-indigo-50 text-indigo-700 shadow-sm'
                              : 'border-slate-100 bg-white hover:border-slate-200 text-slate-600'}`}>
                            <input
                              type="radio"
                              name="priority"
                              value={priority.value}
                              checked={formData.priority === priority.value}
                              onChange={handleChange}
                              onFocus={() => trackFieldInteraction('priority')}
                              className="hidden"
                            />
                            <span className={`font-bold text-sm uppercase tracking-wider ${formData.priority === priority.value ? '' : priority.color.replace('text-', 'text-opacity-70 text-')}`}>
                              {priority.label[language as keyof typeof priority.label]}
                            </span>
                            {priority.value === 'urgent' && <Star size={14} className="ml-2 text-amber-500 fill-amber-500" />}
                          </label>
                        ))}
                      </div>
                    </div>

                    {/* Urgency Justification - Show only for urgent priority */}
                    {formData.priority === 'urgent' && (
                      <div className="space-y-4 p-6 bg-amber-50/50 border-2 border-amber-200 rounded-[2rem] animate-in zoom-in-95 duration-300">
                        <label className="block text-sm font-bold text-amber-800 uppercase tracking-wide">
                          Urgency Justification <span className="text-rose-500">*</span>
                        </label>
                        <textarea
                          name="urgencyJustification"
                          rows={3}
                          value={formData.urgencyJustification}
                          onChange={handleChange}
                          onFocus={() => trackFieldInteraction('urgencyJustification')}
                          className="w-full px-5 py-4 bg-white border-2 border-amber-200 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-amber-500/5 focus:border-amber-500 transition-all outline-none resize-none"
                          placeholder="Explain why this request requires immediate attention..."
                        />
                        {errors.urgencyJustification && (
                          <p className="text-rose-600 text-sm font-bold flex items-center gap-1.5" role="alert">
                            <AlertCircle size={16} />
                            {errors.urgencyJustification}
                          </p>
                        )}
                      </div>
                    )}

                    {/* Reason */}
                    <div className="space-y-4">
                      <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                        {t.reason} <span className="text-rose-500">*</span>
                      </label>
                      <textarea
                        name="reason"
                        rows={5}
                        value={formData.reason}
                        onChange={handleChange}
                        onFocus={() => trackFieldInteraction('reason')}
                        className={`w-full px-6 py-5 bg-white border-2 rounded-[2rem] text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none resize-none leading-relaxed
                        ${errors.reason ? 'border-rose-300' : 'border-slate-100 hover:border-slate-200'}`}
                        placeholder="Please provide a comprehensive explanation for your leave request..."
                        aria-describedby={errors.reason ? 'reason-error' : undefined}
                        aria-invalid={!!errors.reason}
                      />
                      {/* Contact Info (Moved to Step 1) */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-4 border-t border-slate-100">
                        <div className="space-y-3">
                          <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                            {t.phoneNumber} <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="tel"
                            name="phoneNumber"
                            value={formData.phoneNumber}
                            onChange={handleChange}
                            onFocus={() => trackFieldInteraction('phoneNumber')}
                            className={`w-full px-5 py-4 bg-white border-2 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none
                          ${errors.phoneNumber ? 'border-rose-300' : 'border-slate-100 hover:border-slate-200'}`}
                            placeholder="+91 9876543210"
                            aria-describedby={errors.phoneNumber ? 'phoneNumber-error' : undefined}
                            aria-invalid={!!errors.phoneNumber}
                          />
                          {errors.phoneNumber && (
                            <p id="phoneNumber-error" className="text-rose-600 text-sm font-bold flex items-center gap-1.5 mt-1" role="alert">
                              <AlertCircle size={14} />
                              {errors.phoneNumber}
                            </p>
                          )}
                        </div>

                        <div className="space-y-3">
                          <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                            {t.email} <span className="text-rose-500">*</span>
                          </label>
                          <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleChange}
                            className="w-full px-5 py-4 bg-white border-2 border-slate-100 hover:border-slate-200 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none"
                            placeholder="your.email@college.edu"
                          />
                          {errors.email && <p className="text-rose-600 text-sm font-bold mt-1">{errors.email}</p>}
                        </div>
                      </div>
                    </div>
                  </div>

                )}

                {/* Step 3: Additional Information */}
                {/* Step 2: Additional Information */}
                {currentStep === 2 && (
                  <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                      <span className="w-1.5 h-8 bg-indigo-600 rounded-full" />
                      Additional Information
                    </h2>

                    {/* Medical Information */}
                    {(formData.leaveType === 'medical' || formData.priority === 'urgent') && (
                      <div className="space-y-3">
                        <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {t.medicalInfo}
                        </label>
                        <textarea
                          name="medicalInfo"
                          rows={3}
                          value={formData.medicalInfo}
                          onChange={handleChange}
                          className="w-full px-5 py-4 bg-white border-2 border-slate-100 hover:border-slate-200 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none resize-none"
                          placeholder="Provide relevant medical details or observations..."
                        />
                      </div>
                    )}

                    {/* Work Coverage */}
                    <div className="space-y-3">
                      <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                        {t.workCoverage}
                      </label>
                      <textarea
                        value={formData.workCoverage}
                        onChange={handleChange}
                        className="w-full px-5 py-4 bg-white border-2 border-slate-100 hover:border-slate-200 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none resize-none"
                        placeholder="How will your responsibilities be managed during your absence?"
                      />
                    </div>

                    {/* Document Upload */}
                    {isDocumentRequired && (
                      <div className="space-y-4">
                        <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                          {selectedLeaveType?.documentLabel?.[language as keyof typeof selectedLeaveType.documentLabel]} <span className="text-rose-500">*</span>
                        </label>

                        <div className={`border-2 border-dashed rounded-3xl p-10 text-center transition-all duration-300 bg-slate-50/50
                        ${errors.document ? 'border-rose-300 bg-rose-50/30' : 'border-slate-200 hover:border-indigo-400 hover:bg-indigo-50/30'}`}>
                          <div className="w-16 h-16 bg-white rounded-2xl shadow-sm flex items-center justify-center mx-auto mb-4 border border-slate-100">
                            <Upload className="h-8 w-8 text-indigo-500" />
                          </div>
                          <div className="space-y-2">
                            <label className="cursor-pointer text-indigo-600 hover:text-indigo-700 font-bold tracking-tight">
                              {t.uploadFile}
                              <input
                                type="file"
                                onChange={handleDocumentChange}
                                className="hidden"
                                accept=".pdf,.png,.jpg,.jpeg"
                              />
                            </label>
                            <p className="text-slate-500 text-sm font-medium">{t.dragDrop}</p>
                            <p className="text-slate-400 text-xs font-bold uppercase tracking-widest">{t.fileFormats}</p>
                          </div>
                        </div>

                        {documents.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                            {documents.map(doc => (
                              <div key={doc.id} className="flex items-center justify-between bg-white border-2 border-slate-50 p-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-3">
                                  <div className="w-10 h-10 bg-indigo-50 rounded-xl flex items-center justify-center">
                                    <FileText size={20} className="text-indigo-600" />
                                  </div>
                                  <div className="flex flex-col">
                                    <span className="text-sm font-bold text-slate-900 truncate max-w-[150px]">{doc.name}</span>
                                    <span className="text-[10px] font-black text-slate-400 uppercase">
                                      {(doc.size / 1024 / 1024).toFixed(2)} MB
                                    </span>
                                  </div>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => removeDocument(doc.id)}
                                  className="text-slate-300 hover:text-rose-500 p-2 rounded-xl hover:bg-rose-50 transition-all active:scale-95"
                                >
                                  <XCircle size={18} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        {errors.document && <p className="text-rose-600 text-sm font-bold flex items-center gap-2 mt-2"><AlertCircle size={16} /> {errors.document}</p>}
                      </div>
                    )}

                    {/* Attachment Description */}
                    <div className="space-y-3">
                      <label className="block text-sm font-bold text-slate-700 uppercase tracking-wide">
                        Attachment Description
                      </label>
                      <textarea
                        name="attachmentDescription"
                        rows={2}
                        value={formData.attachmentDescription}
                        onChange={handleChange}
                        onFocus={() => trackFieldInteraction('attachmentDescription')}
                        className="w-full px-5 py-4 bg-white border-2 border-slate-100 hover:border-slate-200 rounded-2xl text-slate-900 font-medium focus:ring-8 focus:ring-indigo-500/5 focus:border-indigo-500 transition-all outline-none resize-none"
                        placeholder="Briefly explain the contents of your uploaded documents..."
                      />
                    </div>

                    {/* Settings & Declarations */}
                    <div className="grid grid-cols-1 gap-4">
                      <div className="flex items-center justify-between p-6 bg-slate-50/50 border-2 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-colors group">
                        <div className="flex-1 pr-4">
                          <h4 className="text-slate-900 font-bold">Previous Leave History</h4>
                          <p className="text-slate-500 text-xs font-medium mt-1">I acknowledge that my previous leave records may be reviewed during processing</p>
                        </div>
                        <div className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            name="previousLeaveHistory"
                            checked={formData.previousLeaveHistory}
                            onChange={handleChange}
                            onFocus={() => trackFieldInteraction('previousLeaveHistory')}
                            className="w-6 h-6 text-indigo-600 bg-white border-2 border-slate-200 rounded-lg focus:ring-indigo-500/20 focus:ring-4 transition-all"
                          />
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-6 bg-slate-50/50 border-2 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-colors">
                        <div className="flex-1 pr-4">
                          <h4 className="text-slate-900 font-bold">{t.autoReminder}</h4>
                          <p className="text-slate-500 text-xs font-medium mt-1">Receive an automated notification 24 hours before your expected return</p>
                        </div>
                        <input
                          type="checkbox"
                          name="autoReminder"
                          checked={formData.autoReminder}
                          onChange={handleChange}
                          className="w-6 h-6 text-indigo-600 bg-white border-2 border-slate-200 rounded-lg focus:ring-indigo-500/20 focus:ring-4 transition-all"
                        />
                      </div>

                      <div className="flex items-center justify-between p-6 bg-slate-50/50 border-2 border-slate-100 rounded-[2rem] hover:bg-slate-50 transition-colors">
                        <div className="flex-1 pr-4">
                          <h4 className="text-slate-900 font-bold">{t.departmentApproval}</h4>
                          <p className="text-slate-500 text-xs font-medium mt-1">This request will be routed to your Department Head for preliminary review</p>
                        </div>
                        <input
                          type="checkbox"
                          name="departmentApproval"
                          checked={formData.departmentApproval}
                          onChange={handleChange}
                          className="w-6 h-6 text-indigo-600 bg-white border-2 border-slate-200 rounded-lg focus:ring-indigo-500/20 focus:ring-4 transition-all"
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Review & Submit */}
                {/* Step 3: Review & Submit */}
                {currentStep === 3 && (
                  <div className="space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-500">
                    <h2 className="text-2xl font-black text-slate-900 flex items-center gap-3">
                      <span className="w-1.5 h-8 bg-indigo-600 rounded-full" />
                      Review & Submit
                    </h2>

                    {/* Return Confirmation */}
                    <div className="space-y-4">
                      <div className="flex items-center justify-between p-8 bg-indigo-50/50 border-2 border-indigo-100 rounded-[2rem] shadow-sm">
                        <div className="flex-1 pr-6">
                          <h4 className="text-indigo-900 font-bold text-lg">Return Date Confirmation</h4>
                          <p className="text-indigo-700/80 font-medium mt-1 leading-relaxed">
                            I officially confirm that I will return to college on <span className="font-bold underline underline-offset-4">{formData.expectedReturn || formData.endDate}</span> and undertake to notify the department immediately of any unavoidable changes.
                          </p>
                        </div>
                        <input
                          type="checkbox"
                          name="returnConfirmation"
                          checked={formData.returnConfirmation}
                          onChange={handleChange}
                          onFocus={() => trackFieldInteraction('returnConfirmation')}
                          className="w-8 h-8 text-indigo-600 bg-white border-2 border-indigo-200 rounded-xl focus:ring-indigo-500/20 focus:ring-8 transition-all"
                          required
                        />
                      </div>
                      {errors.returnConfirmation && (
                        <p className="text-rose-600 text-sm font-bold flex items-center gap-2 mt-2 animate-bounce" role="alert">
                          <AlertCircle size={18} />
                          {errors.returnConfirmation}
                        </p>
                      )}
                    </div>

                    {/* Application Summary */}
                    <div className="bg-slate-50 border-2 border-slate-100 rounded-[2rem] p-8 space-y-8">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-slate-400 uppercase tracking-widest">Application Summary</h3>
                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-tighter shadow-sm border ${priorityLevels.find(p => p.value === formData.priority)?.color.replace('text-', 'bg-').replace('-600', '-50') + ' ' + priorityLevels.find(p => p.value === formData.priority)?.color + ' ' + priorityLevels.find(p => p.value === formData.priority)?.color.replace('text-', 'border-').replace('-600', '-200')}`}>
                          {formData.priority} Priority
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-8 gap-x-12">
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Leave Category</span>
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full mr-2 ${selectedLeaveType?.color.split(' ')[0]}`} />
                            <span className="text-slate-900 font-bold">{selectedLeaveType?.label[language as keyof typeof selectedLeaveType.label]}</span>
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Duration</span>
                          <span className="text-slate-900 font-black block">{calculateLeaveDays} Academic Days</span>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Effective Dates</span>
                          <span className="text-slate-900 font-bold block">{formData.startDate} → {formData.endDate}</span>
                        </div>
                        <div className="space-y-1.5">
                          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Supporting Documents</span>
                          <span className="text-slate-900 font-bold block">{documents.length} File(s) attached</span>
                        </div>
                      </div>

                      <div className="pt-6 border-t border-slate-200/60">
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest block mb-3">Primary Reason</span>
                        <p className="text-slate-700 font-medium p-6 bg-white rounded-2xl border border-slate-100 leading-relaxed italic">"{formData.reason}"</p>
                      </div>
                    </div>

                    {/* Letter Preview */}
                    <div className="bg-white border-2 border-slate-100 rounded-[2rem] overflow-hidden shadow-sm">
                      <div
                        className="px-8 py-5 bg-slate-100/50 flex justify-between items-center cursor-pointer hover:bg-slate-100 transition-colors"
                        onClick={() => setShowLetterPreview(!showLetterPreview)}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-md shadow-indigo-100">
                            <FileText size={20} className="text-white" />
                          </div>
                          <h3 className="text-slate-900 font-black text-sm uppercase tracking-wide">{t.letterPreview}</h3>
                        </div>
                        <div className="flex items-center gap-4">
                          <div className="hidden sm:flex items-center gap-2">
                            <button type="button" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all" title={t.downloadLetter}><Download size={18} /></button>
                            <button type="button" className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-white rounded-lg transition-all" title={t.printLetter}><Printer size={18} /></button>
                          </div>
                          <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shadow-sm border border-slate-100">
                            {showLetterPreview ? <ChevronUp size={18} className="text-slate-600" /> : <ChevronDown size={18} className="text-slate-600" />}
                          </div>
                        </div>
                      </div>

                      {showLetterPreview && (
                        <div className="p-8 bg-slate-50 animate-in slide-in-from-top-2 duration-300">
                          <div className="bg-white text-slate-900 p-10 rounded-2xl shadow-inner font-serif text-sm whitespace-pre-line leading-relaxed border border-slate-200 max-w-2xl mx-auto shadow-slate-200/20">
                            {letterContent}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Optimized Navigation Buttons for Mobile & Desktop */}
                <div className="flex flex-col sm:flex-row justify-between items-center pt-10 mt-10 border-t border-slate-100 gap-6">
                  <div className="flex flex-wrap items-center gap-4 w-full sm:w-auto justify-center sm:justify-start">
                    {currentStep > 1 && (
                      <button
                        type="button"
                        onClick={() => setCurrentStep(currentStep - 1)}
                        className="flex-1 sm:flex-none px-8 py-3.5 bg-slate-100 text-slate-700 rounded-2xl hover:bg-slate-200 transition-all font-bold active:scale-95"
                      >
                        Previous
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={saveDraft}
                      disabled={isSavingDraft || isDraft}
                      className="flex-1 sm:flex-none flex items-center justify-center gap-3 px-8 py-3.5 bg-white text-slate-700 border-2 border-slate-100 rounded-2xl hover:bg-slate-50 hover:border-slate-200 transition-all font-bold disabled:opacity-50 active:scale-95 shadow-sm"
                      aria-label={isSavingDraft ? 'Saving draft...' : t.saveDraft}
                    >
                      <Save size={18} className={isSavingDraft ? "animate-spin text-indigo-500" : "text-slate-400"} />
                      {isSavingDraft ? 'Saving...' : isDraft ? 'Saved!' : t.saveDraft}
                    </button>
                  </div>

                  <div className="flex items-center gap-4 w-full sm:w-auto">
                    {currentStep < 3 ? (
                      <button
                        type="button"
                        onClick={() => handleStepChange(currentStep + 1)}
                        className="w-full sm:w-auto px-12 py-4 bg-indigo-600 text-white rounded-2xl hover:bg-indigo-700 transition-all font-bold shadow-lg shadow-indigo-100 active:scale-95"
                      >
                        Next Step
                      </button>
                    ) : (
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className="w-full sm:w-auto flex items-center justify-center gap-3 px-12 py-4 bg-emerald-600 text-white rounded-2xl hover:bg-emerald-700 transition-all font-bold shadow-lg shadow-emerald-100 disabled:opacity-50 active:scale-95"
                        aria-label={isSubmitting ? t.submitting : t.submit}
                      >
                        <Save size={20} />
                        {isSubmitting ? t.submitting : t.submit}
                      </button>
                    )}
                  </div>
                </div>
              </form>
            </div>

            {/* Enhanced loading overlay */}
            {(isLoading || isSubmitting) && (
              <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                <div className="bg-white p-6 rounded-lg shadow-lg max-w-sm mx-4">
                  <div className="flex items-center justify-center mb-4">
                    <Loader2 className="animate-spin h-8 w-8 text-blue-600" />
                  </div>
                  <p className="text-black text-center font-medium">
                    {isSubmitting ? t.submitting : 'Loading...'}
                  </p>
                  <p className="text-gray-600 text-sm text-center mt-2">
                    {isSubmitting ? 'Please wait while we process your application' : 'Please wait...'}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </ErrorBoundary >
    </AppLayout >
  );
};

export default ApplyLeave;
