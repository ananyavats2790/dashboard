import  { useState } from 'react';

const NotificationPreferences = () => {
  const [emailEnabled, setEmailEnabled] = useState(true);
  const [frequency, setFrequency] = useState('Immediate');

  return (
    <div className="max-h-[70vh] overflow-y-auto pr-2">
      <h2 className="text-lg font-semibold text-gray-700 mb-6">Notification Preferences</h2>

      <form className="space-y-4">
        {/* Email Notification Toggle */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Email Notifications</label>
          <div className="flex space-x-6 pl-1">
            <label className="inline-flex items-center">
              <input
                type="radio"
                name="email"
                checked={emailEnabled}
                onChange={() => setEmailEnabled(true)}
                className="form-radio text-indigo-600"
              />
              <span className="ml-2 text-gray-800 text-sm">Enable</span>
            </label>

            <label className="inline-flex items-center">
              <input
                type="radio"
                name="email"
                checked={!emailEnabled}
                onChange={() => setEmailEnabled(false)}
                className="form-radio text-indigo-600"
              />
              <span className="ml-2 text-gray-800 text-sm">Disable</span>
            </label>
          </div>
        </div>

        {/* Frequency Dropdown */}
        {emailEnabled && (
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Frequency</label>
            <select
              value={frequency}
              onChange={(e) => setFrequency(e.target.value)}
              className="w-full px-4 py-2 rounded-md border border-gray-300 bg-white text-gray-700 shadow-sm focus:outline-none"
            >
              <option>Immediate</option>
              <option>Hourly</option>
              <option>Daily</option>
            </select>
          </div>
        )}
      </form>
    </div>
  );
};

export default NotificationPreferences;
