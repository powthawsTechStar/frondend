import React, { useState } from 'react';
import { X, XCircle, AlertCircle, Send } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../common/Button';

interface LeaveRejectionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason: string) => void;
  studentName: string;
  leaveType: string;
  loading?: boolean;
}

const LeaveRejectionModal: React.FC<LeaveRejectionModalProps> = ({
  isOpen,
  onClose,
  onConfirm,
  studentName,
  leaveType,
  loading = false
}) => {
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newErrors: string[] = [];

    if (!reason.trim()) {
      newErrors.push('Rejection reason is required');
    }

    if (reason.trim().length < 10) {
      newErrors.push('Reason must be at least 10 characters long');
    }

    setErrors(newErrors);

    if (newErrors.length === 0) {
      onConfirm(reason.trim());
      setReason('');
      setErrors([]);
    }
  };

  const handleClose = () => {
    setReason('');
    setErrors([]);
    onClose();
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-[100] overflow-hidden">
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={handleClose}
            className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm"
          />

          {/* Modal Content */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 10 }}
            className="relative bg-white rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-gray-100 bg-gray-50/50">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-red-100 text-red-600 rounded-2xl shadow-sm">
                  <XCircle className="h-6 w-6" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 leading-tight">Reject Application</h2>
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mt-0.5">
                    {studentName} • {leaveType}
                  </p>
                </div>
              </div>
              <button
                onClick={handleClose}
                className="p-2 rounded-xl hover:bg-gray-200 transition-colors text-gray-400 hover:text-gray-600"
                disabled={loading}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Content */}
            <form onSubmit={handleSubmit} className="p-6">
              <div className="mb-6">
                <label htmlFor="rejection-reason" className="block text-sm font-bold text-gray-700 mb-2 px-1">
                  Reason for Rejection <span className="text-red-500 font-normal">*</span>
                </label>
                <textarea
                  id="rejection-reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Provide detailed feedback for the student..."
                  className={`w-full px-5 py-4 border rounded-2xl focus:ring-4 focus:ring-red-100 transition-all outline-none resize-none text-gray-700 placeholder:text-gray-300 ${errors.length > 0
                    ? 'border-red-300 bg-red-50/20'
                    : 'border-gray-100 bg-gray-50/50 hover:border-gray-200 focus:bg-white focus:border-red-400'
                    }`}
                  rows={5}
                  disabled={loading}
                  required
                />
                <AnimatePresence>
                  {errors.length > 0 && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="mt-3 space-y-1.5 px-1"
                    >
                      {errors.map((error, index) => (
                        <p key={index} className="text-red-500 text-xs font-semibold flex items-center">
                          <AlertCircle className="h-3 w-3 mr-1.5" />
                          {error}
                        </p>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              <div className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-8 flex items-start space-x-3">
                <AlertCircle className="h-5 w-5 text-amber-500 mt-0.5 shrink-0" />
                <p className="text-xs text-amber-800 leading-relaxed font-medium">
                  <strong>Notification:</strong> The student will receive an instant alert with your justification. Constructive feedback helps them understand administrative patterns.
                </p>
              </div>

              {/* Actions */}
              <div className="flex items-center space-x-3">
                <Button
                  type="button"
                  onClick={handleClose}
                  variant="outline"
                  disabled={loading}
                  className="flex-1 py-3 rounded-2xl font-bold border-gray-200"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={loading || !reason.trim()}
                  className="flex-[2] py-3 rounded-2xl font-bold bg-red-600 hover:bg-black text-white border-none shadow-lg shadow-red-200 flex items-center justify-center space-x-2 transition-all active:scale-95"
                >
                  {loading ? (
                    <div className="flex items-center space-x-2">
                      <span className="animate-spin rounded-full h-4 w-4 border-2 border-white/30 border-t-white"></span>
                      <span>Processing...</span>
                    </div>
                  ) : (
                    <>
                      <span>Submit Rejection</span>
                      <Send className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default LeaveRejectionModal;
