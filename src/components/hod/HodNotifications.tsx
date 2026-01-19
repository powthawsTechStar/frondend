import React, { useState, useEffect } from 'react';
import {
  Bell,
  X,
  CheckCircle,
  AlertCircle,
  Info,
  Clock,
  Users,
  Calendar
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-hot-toast';

interface Notification {
  _id: string;
  title: string;
  message: string;
  type: 'hod_assigned' | 'student_enrollment_alert' | 'leave_approval_required' | 'department_announcement';
  category: string;
  priority: 'low' | 'medium' | 'high';
  isRead: boolean;
  createdAt: string;
  actions?: Array<{
    id: string;
    label: string;
    url: string;
    style: 'primary' | 'secondary';
  }>;
}

interface HodNotificationsProps {
  isOpen: boolean;
  onClose: () => void;
}

const HodNotifications: React.FC<HodNotificationsProps> = ({ isOpen, onClose }) => {
  useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      // This would be replaced with actual API call
      // const response = await apiClient.get('/hod/notifications');
      // setNotifications(response.data.data);

      // Mock data for demonstration
      const mockNotifications: Notification[] = [
        {
          _id: '1',
          title: 'New Student Enrollment',
          message: '3 new students have enrolled in your department.',
          type: 'student_enrollment_alert',
          category: 'hod_management',
          priority: 'low',
          isRead: false,
          createdAt: new Date().toISOString(),
          actions: [{
            id: 'view_students',
            label: 'View Students',
            url: '/hod/students',
            style: 'primary'
          }]
        },
        {
          _id: '2',
          title: 'Leave Approval Required',
          message: '5 leave requests are pending your approval.',
          type: 'leave_approval_required',
          category: 'leave_management',
          priority: 'high',
          isRead: false,
          createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          actions: [{
            id: 'view_leaves',
            label: 'Review Leaves',
            url: '/hod/leaves',
            style: 'primary'
          }]
        }
      ];

      setNotifications(mockNotifications);
    } catch (error) {
      console.error('Error fetching notifications:', error);
      toast.error('Failed to load notifications');
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      // API call to mark as read
      // await apiClient.patch(`/hod/notifications/${notificationId}/read`);

      setNotifications(prev =>
        prev.map(notif =>
          notif._id === notificationId
            ? { ...notif, isRead: true }
            : notif
        )
      );
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const getNotificationIcon = (type: string, priority: string) => {
    switch (type) {
      case 'student_enrollment_alert':
        return <Users className="w-5 h-5 text-blue-500" />;
      case 'leave_approval_required':
        return <Calendar className="w-5 h-5 text-orange-500" />;
      case 'hod_assigned':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      default:
        return priority === 'high'
          ? <AlertCircle className="w-5 h-5 text-red-500" />
          : <Info className="w-5 h-5 text-blue-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50';
      case 'medium': return 'border-l-yellow-500 bg-yellow-50';
      case 'low': return 'border-l-blue-500 bg-blue-50';
      default: return 'border-l-gray-500 bg-gray-50';
    }
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));

    if (diffInMinutes < 60) {
      return `${diffInMinutes}m ago`;
    } else if (diffInMinutes < 1440) {
      return `${Math.floor(diffInMinutes / 60)}h ago`;
    } else {
      return `${Math.floor(diffInMinutes / 1440)}d ago`;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black bg-opacity-50" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl">
        <div className="flex items-center justify-between p-4 border-b">
          <h2 className="text-lg font-semibold text-gray-900">Notifications</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex items-center justify-center h-32">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : notifications.length > 0 ? (
            <div className="space-y-1">
              {notifications.map((notification) => (
                <div
                  key={notification._id}
                  className={`p-4 border-l-4 ${getPriorityColor(notification.priority)} ${!notification.isRead ? 'bg-opacity-100' : 'bg-opacity-50'
                    } hover:bg-opacity-75 transition-colors cursor-pointer`}
                  onClick={() => markAsRead(notification._id)}
                >
                  <div className="flex items-start gap-3">
                    {getNotificationIcon(notification.type, notification.priority)}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <h4 className={`text-sm font-medium ${!notification.isRead ? 'text-gray-900' : 'text-gray-600'
                          }`}>
                          {notification.title}
                        </h4>
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3 text-gray-400" />
                          <span className="text-xs text-gray-500">
                            {formatTimeAgo(notification.createdAt)}
                          </span>
                        </div>
                      </div>
                      <p className={`text-sm mt-1 ${!notification.isRead ? 'text-gray-700' : 'text-gray-500'
                        }`}>
                        {notification.message}
                      </p>
                      {notification.actions && notification.actions.length > 0 && (
                        <div className="mt-3 flex gap-2">
                          {notification.actions.map((action) => (
                            <button
                              key={action.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                window.location.href = action.url;
                              }}
                              className={`px-3 py-1 text-xs rounded-md ${action.style === 'primary'
                                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                } transition-colors`}
                            >
                              {action.label}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                    {!notification.isRead && (
                      <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-32 text-gray-500">
              <Bell className="w-8 h-8 mb-2" />
              <p className="text-sm">No notifications</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default HodNotifications;
