import React, { useState } from 'react';
import {
  CheckSquare,
  Square,
  Download,
  Mail,
  UserPlus,
  UserMinus,
  FileText,
  Send,
  AlertTriangle,
  CheckCircle,
  X,
  Users
} from 'lucide-react';
import { toast } from 'react-hot-toast';

interface BulkOperationsProps {
  selectedItems: string[];
  onSelectAll: () => void;
  onDeselectAll: () => void;
  onClose: () => void;
  itemType: 'students' | 'teachers' | 'leaves';
  totalItems: number;
}

interface BulkAction {
  id: string;
  label: string;
  icon: React.ComponentType<any>;
  description: string;
  color: string;
  requiresConfirmation: boolean;
  supportedTypes: ('students' | 'teachers' | 'leaves')[];
}

const BULK_ACTIONS: BulkAction[] = [
  {
    id: 'export',
    label: 'Export Data',
    icon: Download,
    description: 'Export selected items to CSV/Excel format',
    color: 'bg-blue-600 hover:bg-blue-700',
    requiresConfirmation: false,
    supportedTypes: ['students', 'teachers', 'leaves']
  },
  {
    id: 'send_notification',
    label: 'Send Notification',
    icon: Mail,
    description: 'Send bulk notification to selected users',
    color: 'bg-green-600 hover:bg-green-700',
    requiresConfirmation: false,
    supportedTypes: ['students', 'teachers']
  },
  {
    id: 'approve_leaves',
    label: 'Approve Leaves',
    icon: CheckCircle,
    description: 'Approve all selected leave requests',
    color: 'bg-green-600 hover:bg-green-700',
    requiresConfirmation: true,
    supportedTypes: ['leaves']
  },
  {
    id: 'reject_leaves',
    label: 'Reject Leaves',
    icon: X,
    description: 'Reject all selected leave requests',
    color: 'bg-red-600 hover:bg-red-700',
    requiresConfirmation: true,
    supportedTypes: ['leaves']
  },
  {
    id: 'activate_users',
    label: 'Activate Users',
    icon: UserPlus,
    description: 'Activate selected user accounts',
    color: 'bg-green-600 hover:bg-green-700',
    requiresConfirmation: true,
    supportedTypes: ['students', 'teachers']
  },
  {
    id: 'deactivate_users',
    label: 'Deactivate Users',
    icon: UserMinus,
    description: 'Deactivate selected user accounts',
    color: 'bg-orange-600 hover:bg-orange-700',
    requiresConfirmation: true,
    supportedTypes: ['students', 'teachers']
  },
  {
    id: 'generate_report',
    label: 'Generate Report',
    icon: FileText,
    description: 'Generate detailed report for selected items',
    color: 'bg-purple-600 hover:bg-purple-700',
    requiresConfirmation: false,
    supportedTypes: ['students', 'teachers', 'leaves']
  }
];

const HodBulkOperations: React.FC<BulkOperationsProps> = ({
  selectedItems,
  onSelectAll,
  onDeselectAll,
  onClose,
  itemType,
  totalItems
}) => {
  const [showConfirmation, setShowConfirmation] = useState<string | null>(null);
  const [notificationText, setNotificationText] = useState('');
  const [showNotificationModal, setShowNotificationModal] = useState(false);
  const [processing, setProcessing] = useState(false);

  const availableActions = BULK_ACTIONS.filter(action =>
    action.supportedTypes.includes(itemType)
  );

  const handleAction = async (actionId: string) => {
    const action = BULK_ACTIONS.find(a => a.id === actionId);
    if (!action) return;

    if (action.requiresConfirmation) {
      setShowConfirmation(actionId);
      return;
    }

    if (actionId === 'send_notification') {
      setShowNotificationModal(true);
      return;
    }

    await executeAction(actionId);
  };

  const executeAction = async (actionId: string, _additionalData?: any) => {
    try {
      setProcessing(true);

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 2000));

      switch (actionId) {
        case 'export':
          toast.success(`Exported ${selectedItems.length} ${itemType} to CSV`);
          break;
        case 'send_notification':
          toast.success(`Notification sent to ${selectedItems.length} ${itemType}`);
          break;
        case 'approve_leaves':
          toast.success(`Approved ${selectedItems.length} leave requests`);
          break;
        case 'reject_leaves':
          toast.success(`Rejected ${selectedItems.length} leave requests`);
          break;
        case 'activate_users':
          toast.success(`Activated ${selectedItems.length} user accounts`);
          break;
        case 'deactivate_users':
          toast.success(`Deactivated ${selectedItems.length} user accounts`);
          break;
        case 'generate_report':
          toast.success(`Generated report for ${selectedItems.length} ${itemType}`);
          break;
        default:
          toast.success('Action completed successfully');
      }

      setShowConfirmation(null);
      setShowNotificationModal(false);
      setNotificationText('');
      onClose();
    } catch (error) {
      toast.error('Failed to execute action');
    } finally {
      setProcessing(false);
    }
  };

  const getItemTypeLabel = () => {
    switch (itemType) {
      case 'students': return 'Students';
      case 'teachers': return 'Teachers';
      case 'leaves': return 'Leave Requests';
      default: return 'Items';
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Bulk Operations</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        <div className="p-4 space-y-6">
          {/* Selection Summary */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <Users className="w-5 h-5 text-blue-600" />
              <h3 className="font-medium text-blue-900">Selection Summary</h3>
            </div>
            <div className="space-y-2 text-sm text-blue-800">
              <p><span className="font-medium">{selectedItems.length}</span> of <span className="font-medium">{totalItems}</span> {getItemTypeLabel().toLowerCase()} selected</p>
              <div className="flex gap-2">
                <button
                  onClick={onSelectAll}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                >
                  <CheckSquare className="w-4 h-4" />
                  Select All
                </button>
                <button
                  onClick={onDeselectAll}
                  className="flex items-center gap-1 text-blue-600 hover:text-blue-700"
                >
                  <Square className="w-4 h-4" />
                  Deselect All
                </button>
              </div>
            </div>
          </div>

          {/* Available Actions */}
          <div>
            <h3 className="font-medium text-gray-900 mb-3">Available Actions</h3>
            <div className="space-y-2">
              {availableActions.map((action) => {
                const Icon = action.icon;
                return (
                  <button
                    key={action.id}
                    onClick={() => handleAction(action.id)}
                    disabled={selectedItems.length === 0 || processing}
                    className={`w-full text-left p-3 rounded-lg border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${selectedItems.length > 0
                        ? 'hover:bg-gray-50 border-gray-200'
                        : 'border-gray-100 bg-gray-50'
                      }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${selectedItems.length > 0 ? action.color : 'bg-gray-400'
                        }`}>
                        <Icon className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{action.label}</h4>
                        <p className="text-sm text-gray-600">{action.description}</p>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Processing Indicator */}
          {processing && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-yellow-600"></div>
                <span className="text-yellow-800">Processing action...</span>
              </div>
            </div>
          )}
        </div>

        {/* Confirmation Modal */}
        {showConfirmation && (
          <div className="absolute inset-0 bg-white">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Confirm Action</h3>
            </div>
            <div className="p-4 space-y-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-6 h-6 text-orange-500 mt-1" />
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">
                    Are you sure you want to {BULK_ACTIONS.find(a => a.id === showConfirmation)?.label.toLowerCase()}?
                  </h4>
                  <p className="text-sm text-gray-600">
                    This action will affect <span className="font-medium">{selectedItems.length}</span> {getItemTypeLabel().toLowerCase()} and cannot be undone.
                  </p>
                </div>
              </div>
              <div className="flex gap-3 pt-4">
                <button
                  onClick={() => executeAction(showConfirmation)}
                  disabled={processing}
                  className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {processing ? 'Processing...' : 'Confirm'}
                </button>
                <button
                  onClick={() => setShowConfirmation(null)}
                  disabled={processing}
                  className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Notification Modal */}
        {showNotificationModal && (
          <div className="absolute inset-0 bg-white">
            <div className="p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">Send Notification</h3>
            </div>
            <div className="p-4 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Message
                </label>
                <textarea
                  value={notificationText}
                  onChange={(e) => setNotificationText(e.target.value)}
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter your notification message..."
                />
              </div>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                <p className="text-sm text-blue-800">
                  This notification will be sent to <span className="font-medium">{selectedItems.length}</span> {getItemTypeLabel().toLowerCase()}.
                </p>
              </div>
              <div className="flex gap-3">
                <button
                  onClick={() => executeAction('send_notification', { message: notificationText })}
                  disabled={!notificationText.trim() || processing}
                  className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  <Send className="w-4 h-4" />
                  {processing ? 'Sending...' : 'Send Notification'}
                </button>
                <button
                  onClick={() => setShowNotificationModal(false)}
                  disabled={processing}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default HodBulkOperations;
