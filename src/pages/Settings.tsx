import  { useState } from 'react';
import Profile from '../components/Profile';

import NotificationPreferences from '../components/NotificationPrefernces';
import SecuritySettings from '../components/SecuritySettings';

const Settings = () => {
  const [activeTab, setActiveTab] = useState('profile');

  const tabs = [
    'Profile',
    'Notification Preferences',
    'Security',
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-10">
      <div className="max-w-7xl mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">User Profile & Settings</h1>

        {/* Tabs */}
        <div className="flex space-x-4 border-b border-gray-300 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab.toLowerCase())}
              className={`pb-2 text-sm font-semibold ml-2 ${
                activeTab === tab.toLowerCase()
                  ? 'border-b-2 border-blue-600 text-blue-600'
                  : 'text-gray-600 hover:text-blue-600'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {activeTab === 'profile' && <Profile />}
        {activeTab === 'notification preferences' && <NotificationPreferences />}
        {activeTab === 'security' && <SecuritySettings />}
      </div>
    </div>
  );
};

export default Settings;
