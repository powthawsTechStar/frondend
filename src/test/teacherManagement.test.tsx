import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react';
import { screen } from '@testing-library/dom';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import TeacherManagementDashboard from '../pages/admin/TeacherManagementDashboard';
import TeacherCard from '../components/teacher/TeacherCard';
import TeacherStatusModal from '../components/teacher/TeacherStatusModal';
import BulkAssignmentModal from '../components/teacher/BulkAssignmentModal';
import { AuthProvider } from '../context/AuthContext';
import * as teacherManagementApi from '../services/teacherManagementApi';

// Mock the API
vi.mock('../services/teacherManagementApi');

// Mock react-hot-toast
vi.mock('react-hot-toast', () => ({
  default: {
    success: vi.fn(),
    error: vi.fn(),
  },
}));

// Mock Chart.js
vi.mock('react-chartjs-2', () => ({
  Pie: () => <div data-testid="pie-chart">Pie Chart</div>,
  Bar: () => <div data-testid="bar-chart">Bar Chart</div>,
  Line: () => <div data-testid="line-chart">Line Chart</div>,
}));

// Test data
const mockTeacher = {
  id: '1',
  name: 'John Doe',
  email: 'john.doe@school.com',
  teacherType: 'school' as const,
  teacherStatus: 'ACTIVE' as const,
  department: 'Mathematics',
  assignedClasses: [
    { class: 10, section: 'A', isClassTeacher: true },
    { class: 10, section: 'B', isClassTeacher: false }
  ],
  workload: {
    assignedStudents: 25,
    assignedClasses: 2,
    pendingLeaves: 3,
    replacingTeachers: 0
  },
  availability: true,
  isActive: true
};

const mockTeachers = [
  mockTeacher,
  {
    ...mockTeacher,
    id: '2',
    name: 'Jane Smith',
    email: 'jane.smith@school.com',
    teacherStatus: 'ON_LEAVE' as const,
    leaveStartDate: '2024-01-15',
    leaveEndDate: '2024-02-15'
  }
];

const mockStatistics = {
  teachers: {
    total: 50,
    active: 45,
    onLeave: 3,
    resigned: 1,
    inactive: 1
  },
  students: {
    total: 500,
    withoutAssignedTeacher: 5
  },
  systemHealth: {
    teacherAvailabilityRate: '90.00',
    studentCoverageRate: '99.00'
  }
};

// Test wrapper component
const TestWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false }
    }
  });

  const mockUser = {
    id: 'admin1',
    name: 'Admin User',
    email: 'admin@school.com',
    role: 'admin'
  };

  return (
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <AuthProvider>
          <div data-testid="auth-context" data-user={JSON.stringify(mockUser)}>
            {children}
          </div>
        </AuthProvider>
      </BrowserRouter>
    </QueryClientProvider>
  );
};

describe('Teacher Management Components', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    // Setup default API mocks
    vi.mocked(teacherManagementApi.getAllTeachers).mockResolvedValue({
      status: 'success',
      data: { teachers: mockTeachers, total: 2, page: 1, totalPages: 1 }
    });

    vi.mocked(teacherManagementApi.getTeacherStatistics).mockResolvedValue({
      status: 'success',
      data: { statistics: mockStatistics }
    });
  });

  describe('TeacherCard Component', () => {
    it('renders teacher information correctly', () => {
      const mockOnStatusChange = vi.fn();
      const mockOnViewDetails = vi.fn();

      render(
        <TestWrapper>
          <TeacherCard
            teacher={mockTeacher}
            onStatusChange={mockOnStatusChange}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByText('john.doe@school.com')).toBeInTheDocument();
      expect(screen.getByText('ACTIVE')).toBeInTheDocument();
      expect(screen.getByText('school')).toBeInTheDocument();
      expect(screen.getByText('Mathematics')).toBeInTheDocument();
    });

    it('displays workload information', () => {
      const mockOnStatusChange = vi.fn();
      const mockOnViewDetails = vi.fn();

      render(
        <TestWrapper>
          <TeacherCard
            teacher={mockTeacher}
            onStatusChange={mockOnStatusChange}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('25')).toBeInTheDocument(); // Students
      expect(screen.getByText('2')).toBeInTheDocument(); // Classes
      expect(screen.getByText('3')).toBeInTheDocument(); // Pending
      expect(screen.getByText('0')).toBeInTheDocument(); // Replacing
    });

    it('shows class assignments', () => {
      const mockOnStatusChange = vi.fn();
      const mockOnViewDetails = vi.fn();

      render(
        <TestWrapper>
          <TeacherCard
            teacher={mockTeacher}
            onStatusChange={mockOnStatusChange}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('10-A (CT)')).toBeInTheDocument();
      expect(screen.getByText('10-B')).toBeInTheDocument();
    });

    it('calls onViewDetails when Details button is clicked', () => {
      const mockOnStatusChange = vi.fn();
      const mockOnViewDetails = vi.fn();

      render(
        <TestWrapper>
          <TeacherCard
            teacher={mockTeacher}
            onStatusChange={mockOnStatusChange}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      fireEvent.click(screen.getByText('Details'));
      expect(mockOnViewDetails).toHaveBeenCalledWith(mockTeacher);
    });

    it('shows appropriate action buttons based on teacher status', () => {
      const mockOnStatusChange = vi.fn();
      const mockOnViewDetails = vi.fn();

      render(
        <TestWrapper>
          <TeacherCard
            teacher={mockTeacher}
            onStatusChange={mockOnStatusChange}
            onViewDetails={mockOnViewDetails}
          />
        </TestWrapper>
      );

      expect(screen.getByText('Set on Leave')).toBeInTheDocument();
      expect(screen.getByText('Set Inactive')).toBeInTheDocument();
    });
  });

  describe('TeacherStatusModal Component', () => {
    it('renders leave modal correctly', () => {
      const mockOnConfirm = vi.fn();
      const mockOnCancel = vi.fn();

      render(
        <TestWrapper>
          <TeacherStatusModal
            teacher={mockTeacher}
            action="leave"
            onConfirm={mockOnConfirm}
            onCancel={mockOnCancel}
          />
        </TestWrapper>
      );

      expect(screen.getByText('Set Teacher on Leave')).toBeInTheDocument();
      expect(screen.getByText('John Doe')).toBeInTheDocument();
      expect(screen.getByLabelText('Start Date *')).toBeInTheDocument();
      expect(screen.getByLabelText('End Date *')).toBeInTheDocument();
      expect(screen.getByLabelText('Reason *')).toBeInTheDocument();
    });

    it('validates required fields', async () => {
      const mockOnConfirm = vi.fn();
      const mockOnCancel = vi.fn();

      render(
        <TestWrapper>
          <TeacherStatusModal
            teacher={mockTeacher}
            action="leave"
            onConfirm={mockOnConfirm}
            onCancel={mockOnCancel}
          />
        </TestWrapper>
      );

      fireEvent.click(screen.getByText('Set on Leave'));

      await waitFor(() => {
        expect(screen.getByText('Start date is required')).toBeInTheDocument();
        expect(screen.getByText('End date is required')).toBeInTheDocument();
        expect(screen.getByText('Reason is required')).toBeInTheDocument();
      });

      expect(mockOnConfirm).not.toHaveBeenCalled();
    });

    it('submits form with valid data', async () => {
      const mockOnConfirm = vi.fn();
      const mockOnCancel = vi.fn();

      render(
        <TestWrapper>
          <TeacherStatusModal
            teacher={mockTeacher}
            action="leave"
            onConfirm={mockOnConfirm}
            onCancel={mockOnCancel}
          />
        </TestWrapper>
      );

      fireEvent.change(screen.getByLabelText('Start Date *'), {
        target: { value: '2024-01-15' }
      });
      fireEvent.change(screen.getByLabelText('End Date *'), {
        target: { value: '2024-02-15' }
      });
      fireEvent.change(screen.getByLabelText('Reason *'), {
        target: { value: 'Medical leave' }
      });

      fireEvent.click(screen.getByText('Set on Leave'));

      await waitFor(() => {
        expect(mockOnConfirm).toHaveBeenCalledWith({
          startDate: '2024-01-15',
          endDate: '2024-02-15',
          reason: 'Medical leave',
          replacementTeacherId: ''
        });
      });
    });
  });

  describe('BulkAssignmentModal Component', () => {
    it('renders bulk assignment form', () => {
      const mockOnClose = vi.fn();
      const mockOnSuccess = vi.fn();

      render(
        <TestWrapper>
          <BulkAssignmentModal
            teachers={mockTeachers}
            onClose={mockOnClose}
            onSuccess={mockOnSuccess}
          />
        </TestWrapper>
      );

      expect(screen.getByText('Bulk Class Assignment')).toBeInTheDocument();
      expect(screen.getByText('Assignment #1')).toBeInTheDocument();
      expect(screen.getByText('Select Teacher')).toBeInTheDocument();
    });

    it('allows adding new assignments', () => {
      const mockOnClose = vi.fn();
      const mockOnSuccess = vi.fn();

      render(
        <TestWrapper>
          <BulkAssignmentModal
            teachers={mockTeachers}
            onClose={mockOnClose}
            onSuccess={mockOnSuccess}
          />
        </TestWrapper>
      );

      fireEvent.click(screen.getByText('Add Assignment'));
      expect(screen.getByText('Assignment #2')).toBeInTheDocument();
    });

    it('validates assignment data', async () => {
      const mockOnClose = vi.fn();
      const mockOnSuccess = vi.fn();

      render(
        <TestWrapper>
          <BulkAssignmentModal
            teachers={mockTeachers}
            onClose={mockOnClose}
            onSuccess={mockOnSuccess}
          />
        </TestWrapper>
      );

      fireEvent.click(screen.getByText('Assign Classes'));

      await waitFor(() => {
        expect(screen.getByText('Teacher is required')).toBeInTheDocument();
        expect(screen.getByText('Valid class number is required')).toBeInTheDocument();
      });
    });
  });

  describe('TeacherManagementDashboard Integration', () => {
    it('loads and displays teacher data', async () => {
      render(
        <TestWrapper>
          <TeacherManagementDashboard />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Teacher Management')).toBeInTheDocument();
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      });

      expect(teacherManagementApi.getAllTeachers).toHaveBeenCalled();
      expect(teacherManagementApi.getTeacherStatistics).toHaveBeenCalled();
    });

    it('displays statistics correctly', async () => {
      render(
        <TestWrapper>
          <TeacherManagementDashboard />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('50')).toBeInTheDocument(); // Total teachers
        expect(screen.getByText('45')).toBeInTheDocument(); // Active teachers
        expect(screen.getByText('3')).toBeInTheDocument(); // On leave
        expect(screen.getByText('99.00%')).toBeInTheDocument(); // Coverage rate
      });
    });

    it('filters teachers by search term', async () => {
      render(
        <TestWrapper>
          <TeacherManagementDashboard />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      });

      const searchInput = screen.getByPlaceholderText('Search teachers...');
      fireEvent.change(searchInput, { target: { value: 'John' } });

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument();
      });
    });

    it('filters teachers by status', async () => {
      render(
        <TestWrapper>
          <TeacherManagementDashboard />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.getByText('Jane Smith')).toBeInTheDocument();
      });

      const statusFilter = screen.getByDisplayValue('All Status');
      fireEvent.change(statusFilter, { target: { value: 'ACTIVE' } });

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
        expect(screen.queryByText('Jane Smith')).not.toBeInTheDocument();
      });
    });

    it('handles auto-assign replacements', async () => {
      vi.mocked(teacherManagementApi.autoAssignReplacements).mockResolvedValue({
        status: 'success',
        data: { assignments: [], errors: [] },
        message: 'Auto-assignment completed'
      });

      render(
        <TestWrapper>
          <TeacherManagementDashboard />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Auto Assign')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Auto Assign'));

      await waitFor(() => {
        expect(teacherManagementApi.autoAssignReplacements).toHaveBeenCalled();
      });
    });
  });

  describe('Error Handling', () => {
    it('displays error message when API fails', async () => {
      vi.mocked(teacherManagementApi.getAllTeachers).mockRejectedValue(
        new Error('Failed to fetch teachers')
      );

      render(
        <TestWrapper>
          <TeacherManagementDashboard />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Error Loading Teacher Data')).toBeInTheDocument();
        expect(screen.getByText('Failed to fetch teachers')).toBeInTheDocument();
      });
    });

    it('allows retry after error', async () => {
      vi.mocked(teacherManagementApi.getAllTeachers)
        .mockRejectedValueOnce(new Error('Network error'))
        .mockResolvedValueOnce({
          status: 'success',
          data: { teachers: mockTeachers, total: 2, page: 1, totalPages: 1 }
        });

      render(
        <TestWrapper>
          <TeacherManagementDashboard />
        </TestWrapper>
      );

      await waitFor(() => {
        expect(screen.getByText('Retry')).toBeInTheDocument();
      });

      fireEvent.click(screen.getByText('Retry'));

      await waitFor(() => {
        expect(screen.getByText('John Doe')).toBeInTheDocument();
      });
    });
  });
});

describe('API Integration', () => {
  it('calls correct API endpoints with proper parameters', async () => {
    const mockGetAllTeachers = vi.mocked(teacherManagementApi.getAllTeachers);
    const mockGetStatistics = vi.mocked(teacherManagementApi.getTeacherStatistics);

    render(
      <TestWrapper>
        <TeacherManagementDashboard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(mockGetAllTeachers).toHaveBeenCalledWith({ limit: 100 });
      expect(mockGetStatistics).toHaveBeenCalled();
    });
  });

  it('handles pagination correctly', async () => {
    const manyTeachers = Array.from({ length: 15 }, (_, i) => ({
      ...mockTeacher,
      id: `teacher-${i}`,
      name: `Teacher ${i}`,
      email: `teacher${i}@school.com`
    }));

    vi.mocked(teacherManagementApi.getAllTeachers).mockResolvedValue({
      status: 'success',
      data: { teachers: manyTeachers, total: 15, page: 1, totalPages: 2 }
    });

    render(
      <TestWrapper>
        <TeacherManagementDashboard />
      </TestWrapper>
    );

    await waitFor(() => {
      expect(screen.getByText('Page 1 of 2')).toBeInTheDocument();
      expect(screen.getByText('Next')).toBeInTheDocument();
    });
  });
});
