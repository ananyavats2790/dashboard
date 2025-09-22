import React, { useState } from 'react';

const SecuritySettings = () => {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [loginAlertsEnabled, setLoginAlertsEnabled] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    alert('Security settings updated!');
  };

  return (
    <div className="max-h-[70vh] overflow-y-auto pr-2">
      <h2 className="text-lg font-semibold text-gray-700 mb-6">Security Settings</h2>

      <form className="space-y-4" onSubmit={handleSubmit}>
        {/* Two-Factor Authentication */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Two-Factor Authentication (2FA)</label>
          <label className="inline-flex items-center pl-1">
            <input
              type="checkbox"
              checked={twoFactorEnabled}
              onChange={() => setTwoFactorEnabled(!twoFactorEnabled)}
              className="form-checkbox text-indigo-600"
            />
            <span className="ml-2 text-gray-800 text-sm">Enable</span>
          </label>
        </div>

        {/* Login Alerts */}
        <div>
          <label className="text-sm font-medium text-gray-700 block mb-1">Login Alerts</label>
          <label className="inline-flex items-center pl-1">
            <input
              type="checkbox"
              checked={loginAlertsEnabled}
              onChange={() => setLoginAlertsEnabled(!loginAlertsEnabled)}
              className="form-checkbox text-indigo-600"
            />
            <span className="ml-2 text-gray-800 text-sm">Enable</span>
          </label>
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition duration-200"
          >
            Save Security Settings
          </button>
        </div>
      </form>
    </div>
  );
};

export default SecuritySettings;
