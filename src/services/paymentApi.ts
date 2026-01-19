import axios from 'axios';
import { getAuthToken } from '../utils/auth';

declare global {
  interface Window {
    Stripe?: any;
    Razorpay?: any;
  }
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5001/api/v1';

// Create axios instance for payment operations
const paymentApi = axios.create({
  baseURL: `${API_BASE_URL}/payments`,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 30000, // 30 second timeout for payment operations
});

// Add auth token to requests
paymentApi.interceptors.request.use((config) => {
  const token = getAuthToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor for error handling
paymentApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Payment API Error:', error);
    throw error;
  }
);

// Payment interfaces
export interface PaymentIntent {
  amount: number;
  currency: string;
  paymentMethod: string;
  subscriptionId?: string;
  description?: string;
}

export interface PaymentConfirmation {
  gatewayPaymentId?: string;
  gatewaySignature?: string;
}

export interface RefundRequest {
  amount?: number;
  reason?: string;
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  price: number;
  limits: {
    maxStudents: number;
    maxTeachers: number;
    maxAdmins: number;
    storageGB: number;
  };
  features: string[];
  billingCycles: string[];
}

export interface SubscriptionRequest {
  plan: string;
  interval?: string;
  addOns?: string[];
}

export interface PaymentStats {
  totalPayments: number;
  totalAmount: number;
  successfulPayments: number;
  failedPayments: number;
  refundedAmount: number;
}

// Payment API functions
export const paymentApiService = {
  // Get all payments
  async getPayments(params?: {
    status?: string;
    page?: number;
    limit?: number;
    startDate?: string;
    endDate?: string;
  }) {
    const response = await paymentApi.get('/payments', { params });
    return response.data;
  },

  // Get payment by ID
  async getPayment(paymentId: string) {
    const response = await paymentApi.get(`/payments/${paymentId}`);
    return response.data;
  },

  // Create payment intent
  async createPaymentIntent(paymentData: PaymentIntent) {
    const response = await paymentApi.post('/payments', paymentData);
    return response.data;
  },

  // Confirm payment
  async confirmPayment(paymentId: string, confirmationData: PaymentConfirmation) {
    const response = await paymentApi.patch(`/payments/${paymentId}/confirm`, confirmationData);
    return response.data;
  },

  // Process refund
  async processRefund(paymentId: string, refundData: RefundRequest) {
    const response = await paymentApi.post(`/payments/${paymentId}/refund`, refundData);
    return response.data;
  },

  // Get payment statistics
  async getPaymentStats(params?: {
    startDate?: string;
    endDate?: string;
  }) {
    const response = await paymentApi.get('/payments/stats/summary', { params });
    return response.data;
  },

  // Subscription API functions
  async getSubscriptionPlans() {
    const response = await paymentApi.get('/subscriptions/plans');
    return response.data;
  },

  async getCurrentSubscription() {
    const response = await paymentApi.get('/subscriptions/current');
    return response.data;
  },

  async createSubscription(subscriptionData: SubscriptionRequest) {
    const response = await paymentApi.post('/subscriptions', subscriptionData);
    return response.data;
  },

  async updateSubscription(subscriptionId: string, updateData: Partial<SubscriptionRequest>) {
    const response = await paymentApi.patch(`/subscriptions/${subscriptionId}`, updateData);
    return response.data;
  },

  async cancelSubscription(subscriptionId: string, data?: { reason?: string; immediate?: boolean }) {
    const response = await paymentApi.delete(`/subscriptions/${subscriptionId}`, { data });
    return response.data;
  },

  async getSubscriptionUsage() {
    const response = await paymentApi.get('/subscriptions/usage');
    return response.data;
  },

  async getSubscriptionHistory() {
    const response = await paymentApi.get('/subscriptions/history');
    return response.data;
  }
};

// Payment gateway specific functions
export const stripeService = {
  // Load Stripe script
  async loadStripe() {
    if (window.Stripe) {
      return window.Stripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
    }

    const script = document.createElement('script');
    script.src = 'https://js.stripe.com/v3/';
    script.async = true;
    document.head.appendChild(script);

    return new Promise((resolve, reject) => {
      script.onload = () => {
        if (window.Stripe) {
          resolve(window.Stripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY));
        } else {
          reject(new Error('Stripe failed to load'));
        }
      };
      script.onerror = () => reject(new Error('Failed to load Stripe script'));
    });
  },

  // Create payment element
  async createPaymentElement(stripe: any, clientSecret: string) {
    const elements = stripe.elements({ clientSecret });

    const paymentElement = elements.create('payment', {
      layout: 'tabs'
    });

    return { elements, paymentElement };
  }
};

export const razorpayService = {
  // Load Razorpay script
  async loadRazorpay() {
    if (window.Razorpay) {
      return window.Razorpay;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.head.appendChild(script);

    return new Promise((resolve, reject) => {
      script.onload = () => {
        if (window.Razorpay) {
          resolve(window.Razorpay);
        } else {
          reject(new Error('Razorpay failed to load'));
        }
      };
      script.onerror = () => reject(new Error('Failed to load Razorpay script'));
    });
  },

  // Create Razorpay options
  createPaymentOptions(orderData: any, onSuccess: (response: any) => void, onError: (error: any) => void) {
    return {
      key: import.meta.env.VITE_RAZORPAY_KEY_ID,
      amount: orderData.amount,
      currency: orderData.currency,
      order_id: orderData.id,
      name: 'Student Leave Management System',
      description: 'Subscription Payment',
      image: '/logo.png',
      handler: onSuccess,
      prefill: {
        name: '',
        email: '',
        contact: ''
      },
      notes: orderData.notes || {},
      theme: {
        color: '#3B82F6'
      },
      modal: {
        ondismiss: () => {
          onError(new Error('Payment cancelled by user'));
        }
      }
    };
  }
};

// Utility functions
export const paymentUtils = {
  formatCurrency(amount: number, currency: string = 'INR') {
    const formatter = new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    });
    return formatter.format(amount);
  },

  formatPaymentMethod(method: string) {
    const methods: { [key: string]: string } = {
      card: 'Credit/Debit Card',
      upi: 'UPI',
      netbanking: 'Net Banking',
      wallet: 'Wallet',
      bank_transfer: 'Bank Transfer'
    };
    return methods[method] || method;
  },

  formatPaymentStatus(status: string) {
    const statuses: { [key: string]: { label: string; color: string } } = {
      pending: { label: 'Pending', color: 'yellow' },
      processing: { label: 'Processing', color: 'blue' },
      succeeded: { label: 'Successful', color: 'green' },
      failed: { label: 'Failed', color: 'red' },
      cancelled: { label: 'Cancelled', color: 'gray' },
      refunded: { label: 'Refunded', color: 'orange' },
      partially_refunded: { label: 'Partially Refunded', color: 'orange' }
    };
    return statuses[status] || { label: status, color: 'gray' };
  },

  calculateDiscount(basePrice: number, interval: string) {
    const discounts: { [key: string]: number } = {
      monthly: 0,
      quarterly: 0.05,
      annual: 0.15,
      biennial: 0.25
    };

    const discount = discounts[interval] || 0;
    const discountAmount = basePrice * discount;
    const finalPrice = basePrice - discountAmount;

    return {
      basePrice,
      discount,
      discountAmount,
      finalPrice
    };
  }
};

export default paymentApiService;
