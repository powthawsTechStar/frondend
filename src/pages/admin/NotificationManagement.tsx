import React, { useState, useEffect } from 'react';
import { 
  Send, 
  Users, 
  Mail, 
  Clock, 
  BarChart3,
  CheckCircle,
  RefreshCw
} from 'lucide-react';
import AdminLayout from '../../components/admin/AdminLayout';
import Button from '../../components/common/Button';
import toast from 'react-hot-toast';

interface EmailStats {
  totalEmailsSent: number;
  emailsSentToday: number;
  emailsSentThisWeek: number;
  emailsSentThisMonth: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
}

interface BulkNotificationForm {
  title: string;
  message: string;
  roles: string[];
  url?: string;
}

const NotificationManagement: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'send' | 'stats' | 'history'>('send');
  const [emailStats, setEmailStats] = useState<EmailStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  
  const [bulkForm, setBulkForm] = useState<BulkNotificationForm>({
    title: '',
    message: '',
    roles: [],
    url: ''
  });

  const [testEmail, setTestEmail] = useState({
    email: '',
    subject: '',
    message: ''
  });

  const availableRoles = [
    { value: 'student', label: 'Students' },
    { value: 'teacher', label: 'Teachers' },
    { value: 'principal', label: 'Principals' },
    { value: 'headmaster', label: 'Headmasters' },
    { value: 'admin', label: 'Administrators' }
  ];

  useEffect(() => {
    if (activeTab === 'stats') {
      fetchEmailStats();
    }
  }, [activeTab]);

  const fetchEmailStats = async () => {
    try {
      setLoading(true);
      const token = localStorage.getItem('auth_token');

      const response = await fetch('/api/v1/notifications/stats', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          setEmailStats(data.data.stats);
        }
      }
    } catch (error) {
      console.error('Error fetching email stats:', error);
      toast.error('Failed to load email statistics');
    } finally {
      setLoading(false);
    }
  };

  const sendBulkNotification = async () => {
    if (!bulkForm.title || !bulkForm.message || bulkForm.roles.length === 0) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setSending(true);
      const token = localStorage.getItem('auth_token');

      const response = await fetch('/api/v1/notifications/bulk', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(bulkForm),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.status === 'success') {
          toast.success(`Notification sent to ${data.data.recipientCount} users`);
          setBulkForm({ title: '', message: '', roles: [], url: '' });
        }
      } else {
        throw new Error('Failed to send notification');
      }
    } catch (error) {
      console.error('Error sending bulk notification:', error);
      toast.error('Failed to send bulk notification');
    } finally {
      setSending(false);
    }
  };

  const sendTestEmail = async () => {
    if (!testEmail.email || !testEmail.subject || !testEmail.message) {
      toast.error('Please fill in all test email fields');
      return;
    }

    try {
      setSending(true);
      const token = localStorage.getItem('auth_token');

      const response = await fetch('/api/v1/notifications/test-email', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(testEmail),
      });

      if (response.ok) {
        toast.success('Test email sent successfully');
        setTestEmail({ email: '', subject: '', message: '' });
      } else {
        throw new Error('Failed to send test email');
      }
    } catch (error) {
      console.error('Error sending test email:', error);
      toast.error('Failed to send test email');
    } finally {
      setSending(false);
    }
  };

  const sendDailyDigest = async () => {
    try {
      setSending(true);
      const token = localStorage.getItem('auth_token');

      const response = await fetch('/api/v1/notifications/daily-digest', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        toast.success('Daily digest sent successfully');
      } else {
        throw new Error('Failed to send daily digest');
      }
    } catch (error) {
      console.error('Error sending daily digest:', error);
      toast.error('Failed to send daily digest');
    } finally {
      setSending(false);
    }
  };

  const handleRoleToggle = (role: string) => {
    setBulkForm(prev => ({
      ...prev,
      roles: prev.roles.includes(role)
        ? prev.roles.filter(r => r !== role)
        : [...prev.roles, role]
    }));
  };

  return (
    <AdminLayout
      title="Notification Management"
      subtitle="Send notifications and manage email communication"
    >
      <div className="space-y-6">

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow">
          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {[
                { id: 'send', label: 'Send Notifications', icon: <Send size={20} /> },
                { id: 'stats', label: 'Email Statistics', icon: <BarChart3 size={20} /> },
                { id: 'history', label: 'History', icon: <Clock size={20} /> }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={`
                    flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm
                    ${activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {/* Send Notifications Tab */}
            {activeTab === 'send' && (
              <div className="space-y-8">
                {/* Bulk Notification */}
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Send Bulk Notification</h3>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Title *
                      </label>
                      <input
                        type="text"
                        value={bulkForm.title}
                        onChange={(e) => setBulkForm(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter notification title"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Message *
                      </label>
                      <textarea
                        value={bulkForm.message}
                        onChange={(e) => setBulkForm(prev => ({ ...prev, message: e.target.value }))}
                        rows={4}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="Enter notification message"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Recipients *
                      </label>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                        {availableRoles.map((role) => (
                          <label key={role.value} className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={bulkForm.roles.includes(role.value)}
                              onChange={() => handleRoleToggle(role.value)}
                              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700">{role.label}</span>
                          </label>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Action URL (Optional)
                      </label>
                      <input
                        type="url"
                        value={bulkForm.url}
                        onChange={(e) => setBulkForm(prev => ({ ...prev, url: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="https://example.com/action"
                      />
                    </div>

                    <Button
                      variant="primary"
                      onClick={sendBulkNotification}
                      loading={sending}
                      disabled={sending}
                      icon={<Send size={16} />}
                    >
                      Send Notification
                    </Button>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="border-t pt-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Button
                      variant="outline"
                      onClick={sendDailyDigest}
                      loading={sending}
                      disabled={sending}
                      icon={<Mail size={16} />}
                      fullWidth
                    >
                      Send Daily Digest
                    </Button>
                    
                    <Button
                      variant="outline"
                      onClick={() => {/* Schedule reminders */}}
                      icon={<Clock size={16} />}
                      fullWidth
                    >
                      Schedule Reminders
                    </Button>
                  </div>
                </div>

                {/* Test Email */}
                <div className="border-t pt-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Test Email</h3>
                  <div className="space-y-4 max-w-md">
                    <input
                      type="email"
                      value={testEmail.email}
                      onChange={(e) => setTestEmail(prev => ({ ...prev, email: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Test email address"
                    />
                    <input
                      type="text"
                      value={testEmail.subject}
                      onChange={(e) => setTestEmail(prev => ({ ...prev, subject: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Test subject"
                    />
                    <textarea
                      value={testEmail.message}
                      onChange={(e) => setTestEmail(prev => ({ ...prev, message: e.target.value }))}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Test message"
                    />
                    <Button
                      variant="outline"
                      onClick={sendTestEmail}
                      loading={sending}
                      disabled={sending}
                      size="sm"
                    >
                      Send Test Email
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {/* Email Statistics Tab */}
            {activeTab === 'stats' && (
              <div>
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-medium text-gray-900">Email Statistics</h3>
                  <Button
                    variant="outline"
                    onClick={fetchEmailStats}
                    loading={loading}
                    icon={<RefreshCw size={16} />}
                    size="sm"
                  >
                    Refresh
                  </Button>
                </div>

                {emailStats && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-center">
                        <Mail className="h-8 w-8 text-blue-500" />
                        <div className="ml-4">
                          <p className="text-sm font-medium text-blue-900">Total Sent</p>
                          <p className="text-2xl font-bold text-blue-900">{emailStats.totalEmailsSent}</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="flex items-center">
                        <CheckCircle className="h-8 w-8 text-green-500" />
                        <div className="ml-4">
                          <p className="text-sm font-medium text-green-900">Delivery Rate</p>
                          <p className="text-2xl font-bold text-green-900">{emailStats.deliveryRate}%</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-yellow-50 p-4 rounded-lg">
                      <div className="flex items-center">
                        <Users className="h-8 w-8 text-yellow-500" />
                        <div className="ml-4">
                          <p className="text-sm font-medium text-yellow-900">Open Rate</p>
                          <p className="text-2xl font-bold text-yellow-900">{emailStats.openRate}%</p>
                        </div>
                      </div>
                    </div>

                    <div className="bg-purple-50 p-4 rounded-lg">
                      <div className="flex items-center">
                        <BarChart3 className="h-8 w-8 text-purple-500" />
                        <div className="ml-4">
                          <p className="text-sm font-medium text-purple-900">Click Rate</p>
                          <p className="text-2xl font-bold text-purple-900">{emailStats.clickRate}%</p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* History Tab */}
            {activeTab === 'history' && (
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-6">Notification History</h3>
                <div className="text-center py-8 text-gray-500">
                  <Clock className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <p>Notification history will be displayed here</p>
                  <p className="text-sm">This feature is coming soon</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default NotificationManagement;
