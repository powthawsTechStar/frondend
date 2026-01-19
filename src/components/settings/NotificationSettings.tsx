import React, { useState, useEffect } from 'react';
import { Bell, Mail, Clock, AlertCircle, CheckCircle, Settings } from 'lucide-react';
import Button from '../common/Button';
import toast from 'react-hot-toast';

interface NotificationSettings {
  emailNotifications: boolean;
  leaveApproval: boolean;
  leaveRejection: boolean;
  leaveReminders: boolean;
  dailyDigest: boolean;
  systemUpdates: boolean;
}

interface NotificationSettingsProps {
  onClose?: () => void;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({ onClose }) => {
  const [settings, setSettings] = useState<NotificationSettings>({
    emailNotifications: true,
    leaveApproval: true,
    leaveRejection: true,
    leaveReminders: true,
    dailyDigest: false,
    systemUpdates: true,
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Fetch current settings
  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');

      const response = await fetch('/api/v1/notifications/settings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success' && data.data?.settings) {
          setSettings(data.data.settings);
        }
      }
    } catch (error) {
      console.error('Error fetching notification settings:', error);
      toast.error('Failed to load notification settings');
    } finally {
      setLoading(false);
    }
  };

  const handleSettingChange = (key: keyof NotificationSettings, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      const token = localStorage.getItem('auth_token');

      const response = await fetch('/api/v1/notifications/settings', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          toast.success('Notification settings updated successfully');
          if (onClose) onClose();
        }
      } else {
        throw new Error('Failed to update settings');
      }
    } catch (error) {
      console.error('Error saving notification settings:', error);
      toast.error('Failed to update notification settings');
    } finally {
      setSaving(false);
    }
  };

  const settingsConfig = [
    {
      key: 'emailNotifications' as keyof NotificationSettings,
      title: 'Email Notifications',
      description: 'Receive all notifications via email',
      icon: <Mail className="h-5 w-5" />,
      color: 'text-blue-500',
    },
    {
      key: 'leaveApproval' as keyof NotificationSettings,
      title: 'Leave Approval Notifications',
      description: 'Get notified when your leave is approved',
      icon: <CheckCircle className="h-5 w-5" />,
      color: 'text-green-500',
    },
    {
      key: 'leaveRejection' as keyof NotificationSettings,
      title: 'Leave Rejection Notifications',
      description: 'Get notified when your leave is rejected',
      icon: <AlertCircle className="h-5 w-5" />,
      color: 'text-red-500',
    },
    {
      key: 'leaveReminders' as keyof NotificationSettings,
      title: 'Leave Reminders',
      description: 'Receive reminders about upcoming leaves',
      icon: <Clock className="h-5 w-5" />,
      color: 'text-yellow-500',
    },
    {
      key: 'dailyDigest' as keyof NotificationSettings,
      title: 'Daily Digest',
      description: 'Receive daily summary of activities',
      icon: <Bell className="h-5 w-5" />,
      color: 'text-purple-500',
    },
    {
      key: 'systemUpdates' as keyof NotificationSettings,
      title: 'System Updates',
      description: 'Get notified about system maintenance and updates',
      icon: <Settings className="h-5 w-5" />,
      color: 'text-gray-500',
    },
  ];

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-lg">
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Notification Settings</h2>
            <p className="text-sm text-gray-600 mt-1">
              Manage how you receive notifications from the system
            </p>
          </div>
          {onClose && (
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              ✕
            </button>
          )}
        </div>
      </div>

      <div className="p-6 space-y-6">
        {settingsConfig.map((config) => (
          <div key={config.key} className="flex items-start space-x-4">
            <div className={`${config.color} mt-1`}>
              {config.icon}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium text-gray-900">
                    {config.title}
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {config.description}
                  </p>
                </div>
                
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    className="sr-only peer"
                    checked={settings[config.key]}
                    onChange={(e) => handleSettingChange(config.key, e.target.checked)}
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                </label>
              </div>
            </div>
          </div>
        ))}

        {/* Master toggle for email notifications */}
        {!settings.emailNotifications && (
          <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertCircle className="h-5 w-5 text-yellow-400 mr-2" />
              <p className="text-sm text-yellow-800">
                Email notifications are disabled. You won't receive any email alerts even if individual settings are enabled.
              </p>
            </div>
          </div>
        )}

        {/* Save button */}
        <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200">
          {onClose && (
            <Button
              variant="outline"
              onClick={onClose}
              disabled={saving}
            >
              Cancel
            </Button>
          )}
          
          <Button
            variant="primary"
            onClick={saveSettings}
            loading={saving}
            disabled={saving}
          >
            Save Settings
          </Button>
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
