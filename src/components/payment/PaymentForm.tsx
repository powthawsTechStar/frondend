import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { CreditCardIcon, DevicePhoneMobileIcon, GlobeAltIcon } from '@heroicons/react/24/outline';
import { paymentApiService, stripeService, razorpayService, paymentUtils } from '../../services/paymentApi';

interface PaymentFormProps {
  amount: number;
  currency: string;
  description: string;
  subscriptionId?: string;
  onSuccess: (paymentData: any) => void;
  onError: (error: string) => void;
  onCancel: () => void;
}

const PaymentForm: React.FC<PaymentFormProps> = ({
  amount,
  currency,
  description,
  subscriptionId,
  onSuccess,
  onError,
  onCancel
}) => {
  const [selectedMethod, setSelectedMethod] = useState<string>('card');
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentIntent, setPaymentIntent] = useState<any>(null);
  const [stripeElements, setStripeElements] = useState<any>(null);
  const [stripe, setStripe] = useState<any>(null);

  const paymentMethods = [
    {
      id: 'card',
      name: 'Credit/Debit Card',
      icon: CreditCardIcon,
      gateway: currency === 'INR' ? 'razorpay' : 'stripe',
      description: 'Visa, MasterCard, RuPay'
    },
    {
      id: 'upi',
      name: 'UPI',
      icon: DevicePhoneMobileIcon,
      gateway: 'razorpay',
      description: 'GPay, PhonePe, Paytm',
      available: currency === 'INR'
    },
    {
      id: 'netbanking',
      name: 'Net Banking',
      icon: GlobeAltIcon,
      gateway: 'razorpay',
      description: 'All major banks',
      available: currency === 'INR'
    }
  ];

  useEffect(() => {
    if (selectedMethod === 'card' && currency !== 'INR') {
      initializeStripe();
    }
  }, [selectedMethod, currency]);

  const initializeStripe = async () => {
    try {
      const stripeInstance = await stripeService.loadStripe();
      setStripe(stripeInstance);
    } catch (error) {
      console.error('Failed to load Stripe:', error);
      onError('Failed to initialize payment system');
    }
  };

  const createPaymentIntent = async () => {
    try {
      setIsProcessing(true);
      
      const response = await paymentApiService.createPaymentIntent({
        amount,
        currency,
        paymentMethod: selectedMethod,
        subscriptionId,
        description
      });

      setPaymentIntent(response.data.paymentIntent);
      
      // Initialize payment elements based on gateway
      if (response.data.paymentIntent.gateway === 'stripe') {
        await initializeStripeElements(response.data.paymentIntent.clientSecret);
      }
      
      return response.data;
    } catch (error: any) {
      console.error('Failed to create payment intent:', error);
      onError(error.response?.data?.message || 'Failed to initialize payment');
      return null;
    } finally {
      setIsProcessing(false);
    }
  };

  const initializeStripeElements = async (clientSecret: string) => {
    if (!stripe) return;
    
    try {
      const { elements, paymentElement } = await stripeService.createPaymentElement(stripe, clientSecret);
      setStripeElements({ elements, paymentElement });
      
      // Mount the payment element
      setTimeout(() => {
        const container = document.getElementById('stripe-payment-element');
        if (container && paymentElement) {
          paymentElement.mount('#stripe-payment-element');
        }
      }, 100);
    } catch (error) {
      console.error('Failed to initialize Stripe elements:', error);
      onError('Failed to initialize payment form');
    }
  };

  const handleStripePayment = async () => {
    if (!stripe || !stripeElements) {
      onError('Payment system not initialized');
      return;
    }

    setIsProcessing(true);
    
    try {
      const { error, paymentIntent: confirmedPaymentIntent } = await stripe.confirmPayment({
        elements: stripeElements.elements,
        confirmParams: {
          return_url: `${window.location.origin}/payment/success`
        },
        redirect: 'if_required'
      });

      if (error) {
        onError(error.message);
      } else if (confirmedPaymentIntent.status === 'succeeded') {
        // Confirm payment on backend
        await paymentApiService.confirmPayment(paymentIntent.payment.paymentId, {
          gatewayPaymentId: confirmedPaymentIntent.id
        });
        
        onSuccess({
          paymentId: paymentIntent.payment.paymentId,
          gatewayPaymentId: confirmedPaymentIntent.id,
          amount,
          currency
        });
      }
    } catch (error: any) {
      console.error('Stripe payment error:', error);
      onError(error.message || 'Payment failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRazorpayPayment = async () => {
    try {
      setIsProcessing(true);
      
      const paymentData = await createPaymentIntent();
      if (!paymentData) return;

      const Razorpay = await razorpayService.loadRazorpay();
      
      const options = razorpayService.createPaymentOptions(
        paymentData.paymentIntent,
        async (response: any) => {
          try {
            // Verify payment on backend
            await paymentApiService.confirmPayment(paymentData.payment.paymentId, {
              gatewayPaymentId: response.razorpay_payment_id,
              gatewaySignature: response.razorpay_signature
            });
            
            onSuccess({
              paymentId: paymentData.payment.paymentId,
              gatewayPaymentId: response.razorpay_payment_id,
              amount,
              currency
            });
          } catch (error: any) {
            console.error('Payment verification failed:', error);
            onError('Payment verification failed');
          }
        },
        (error: any) => {
          console.error('Razorpay payment error:', error);
          onError(error.message || 'Payment failed');
        }
      );

      const rzp = new Razorpay(options);
      rzp.open();
    } catch (error: any) {
      console.error('Failed to initialize Razorpay:', error);
      onError('Failed to initialize payment');
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePayment = async () => {
    const method = paymentMethods.find(m => m.id === selectedMethod);
    if (!method) return;

    if (method.gateway === 'stripe') {
      if (!paymentIntent) {
        await createPaymentIntent();
      } else {
        await handleStripePayment();
      }
    } else {
      await handleRazorpayPayment();
    }
  };

  const availableMethods = paymentMethods.filter(method => 
    method.available !== false
  );

  return (
    <div className="max-w-md mx-auto bg-white rounded-lg shadow-lg p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Complete Payment
        </h3>
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex justify-between items-center mb-2">
            <span className="text-gray-600">Amount:</span>
            <span className="font-semibold text-lg">
              {paymentUtils.formatCurrency(amount, currency)}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Description:</span>
            <span className="text-sm text-gray-800">{description}</span>
          </div>
        </div>
      </div>

      {/* Payment Method Selection */}
      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Select Payment Method
        </label>
        <div className="space-y-2">
          {availableMethods.map((method) => (
            <motion.div
              key={method.id}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                selectedMethod === method.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => setSelectedMethod(method.id)}
            >
              <div className="flex items-center">
                <method.icon className="h-5 w-5 text-gray-600 mr-3" />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{method.name}</div>
                  <div className="text-sm text-gray-500">{method.description}</div>
                </div>
                <div className={`w-4 h-4 rounded-full border-2 ${
                  selectedMethod === method.id
                    ? 'border-blue-500 bg-blue-500'
                    : 'border-gray-300'
                }`}>
                  {selectedMethod === method.id && (
                    <div className="w-full h-full rounded-full bg-white scale-50"></div>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stripe Payment Element */}
      {selectedMethod === 'card' && currency !== 'INR' && paymentIntent && (
        <div className="mb-6">
          <div id="stripe-payment-element" className="p-4 border rounded-lg"></div>
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-3">
        <button
          onClick={onCancel}
          disabled={isProcessing}
          className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 disabled:opacity-50"
        >
          Cancel
        </button>
        <button
          onClick={handlePayment}
          disabled={isProcessing}
          className="flex-1 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isProcessing ? (
            <div className="flex items-center justify-center">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Processing...
            </div>
          ) : (
            `Pay ${paymentUtils.formatCurrency(amount, currency)}`
          )}
        </button>
      </div>

      {/* Security Notice */}
      <div className="mt-4 text-xs text-gray-500 text-center">
        <p>🔒 Your payment information is secure and encrypted</p>
      </div>
    </div>
  );
};

export default PaymentForm;
