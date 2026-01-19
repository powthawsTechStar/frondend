import React from 'react';
import { render, type RenderOptions } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import ErrorBoundary from '../components/common/ErrorBoundary';

// Mock user for testing
const mockUser = {
  id: '1',
  name: 'Test User',
  email: 'test@example.com',
  role: 'student' as const,
  department: 'Computer Science',
  year: 3,
  rollNumber: 'CS2021001',
};

// Create a custom render function that includes providers
interface CustomRenderOptions extends Omit<RenderOptions, 'wrapper'> {
  initialEntries?: string[];
  user?: typeof mockUser | null;
  queryClient?: QueryClient;
}

export function renderWithProviders(
  ui: React.ReactElement,
  {
    initialEntries = ['/'],
    user = mockUser,
    queryClient = createTestQueryClient(),
    ...renderOptions
  }: CustomRenderOptions = {}
) {
  // Mock AuthContext
  const MockAuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    /*
      const mockAuthValue = {
        user,
        loading: false,
        login: vi.fn(),
        register: vi.fn(),
        logout: vi.fn(),
        isAuthenticated: !!user,
      };
      */

    return (
      <AuthProvider>
        {children}
      </AuthProvider>
    );
  };

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <ErrorBoundary>
        <QueryClientProvider client={queryClient}>
          <BrowserRouter>
            <MockAuthProvider>
              {children}
            </MockAuthProvider>
          </BrowserRouter>
        </QueryClientProvider>
      </ErrorBoundary>
    );
  }

  return render(ui, { wrapper: Wrapper, ...renderOptions });
}

// Create a test query client
export function createTestQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        retry: false,
        gcTime: 0,
      },
      mutations: {
        retry: false,
      },
    },
    // logger: {
    //   log: console.log,
    //   warn: console.warn,
    //   error: () => {}, // Suppress error logs in tests
    // },
  });
}

// Mock API responses
export const mockApiResponses = {
  // Auth responses
  loginSuccess: {
    status: 'success',
    token: 'mock-jwt-token',
    data: {
      user: mockUser,
    },
  },

  loginError: {
    status: 'fail',
    message: 'Invalid credentials',
  },

  // Leave responses
  leavesSuccess: {
    status: 'success',
    results: 2,
    total: 2,
    page: 1,
    totalPages: 1,
    data: {
      leaves: [
        {
          _id: '1',
          leaveType: 'sick',
          startDate: '2024-01-15',
          endDate: '2024-01-17',
          reason: 'Medical checkup',
          status: 'pending',
          appliedDate: '2024-01-10',
          duration: 3,
          user: mockUser,
        },
        {
          _id: '2',
          leaveType: 'personal',
          startDate: '2024-02-01',
          endDate: '2024-02-02',
          reason: 'Personal work',
          status: 'approved',
          appliedDate: '2024-01-25',
          duration: 2,
          user: mockUser,
        },
      ],
    },
  },

  leaveCreateSuccess: {
    status: 'success',
    data: {
      leave: {
        _id: '3',
        leaveType: 'sick',
        startDate: '2024-03-01',
        endDate: '2024-03-03',
        reason: 'Flu',
        status: 'pending',
        appliedDate: '2024-02-28',
        duration: 3,
        user: mockUser,
      },
    },
  },

  // Error responses
  unauthorizedError: {
    status: 'fail',
    message: 'You are not logged in. Please log in to get access.',
  },

  validationError: {
    status: 'fail',
    message: 'Validation failed',
    errors: [
      {
        field: 'email',
        message: 'Please provide a valid email address',
      },
    ],
  },

  serverError: {
    status: 'error',
    message: 'Internal server error',
  },
};

// Mock fetch responses
export function mockFetch(response: any, options: { ok?: boolean; status?: number } = {}) {
  const { ok = true, status = 200 } = options;

  (global.fetch as any).mockResolvedValueOnce({
    ok,
    status,
    json: async () => response,
  });
}

export function mockFetchError(error: Error) {
  (global.fetch as any).mockRejectedValueOnce(error);
}

// Wait for async operations
export const waitFor = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

// Mock file for testing file uploads
export function createMockFile(name = 'test.pdf', type = 'application/pdf', size = 1024) {
  const file = new File(['test content'], name, { type });
  Object.defineProperty(file, 'size', { value: size });
  return file;
}

// Mock form data
export const mockFormData = {
  leaveApplication: {
    leaveType: 'sick',
    startDate: '2024-01-15',
    endDate: '2024-01-17',
    reason: 'Medical checkup',
    priority: 'medium',
    phoneNumber: '+91 9876543210',
    email: 'test@example.com',
  },

  userRegistration: {
    name: 'Test User',
    email: 'test@example.com',
    password: 'password123',
    role: 'student',
    department: 'Computer Science',
    year: 3,
    rollNumber: 'CS2021001',
  },

  userLogin: {
    email: 'test@example.com',
    password: 'password123',
  },
};

// Custom matchers for testing
export const customMatchers = {
  toBeInTheDocument: (received: any) => {
    const pass = received !== null && received !== undefined;
    return {
      message: () => `expected element ${pass ? 'not ' : ''}to be in the document`,
      pass,
    };
  },

  toHaveClass: (received: Element, className: string) => {
    const pass = received.classList.contains(className);
    return {
      message: () => `expected element ${pass ? 'not ' : ''}to have class "${className}"`,
      pass,
    };
  },
};

// Test data generators
export const generateTestData = {
  user: (overrides = {}) => ({
    id: Math.random().toString(36).substr(2, 9),
    name: 'Test User',
    email: 'test@example.com',
    role: 'student',
    department: 'Computer Science',
    year: 3,
    rollNumber: 'CS2021001',
    ...overrides,
  }),

  leave: (overrides = {}) => ({
    _id: Math.random().toString(36).substr(2, 9),
    leaveType: 'sick',
    startDate: '2024-01-15',
    endDate: '2024-01-17',
    reason: 'Medical checkup',
    status: 'pending',
    appliedDate: '2024-01-10',
    duration: 3,
    user: generateTestData.user(),
    ...overrides,
  }),

  leaves: (count = 5) => Array.from({ length: count }, () => generateTestData.leave()),
};

// Mock localStorage for testing
export const mockLocalStorage = {
  store: {} as Record<string, string>,

  getItem: vi.fn((key: string) => mockLocalStorage.store[key] || null),
  setItem: vi.fn((key: string, value: string) => {
    mockLocalStorage.store[key] = value;
  }),
  removeItem: vi.fn((key: string) => {
    delete mockLocalStorage.store[key];
  }),
  clear: vi.fn(() => {
    mockLocalStorage.store = {};
  }),
};

// Setup localStorage mock
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

// Export everything for easy importing
export * from '@testing-library/react';
export * from '@testing-library/user-event';
export { default as userEvent } from '@testing-library/user-event';
export { renderWithProviders as render };
