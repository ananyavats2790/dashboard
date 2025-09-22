import  { useState } from 'react';
import ManualTriggerView from '../components/ManualTriggerView';
import AddManualTriggerForm from '../components/AddManualTriggerForm';
import SystemTriggerManagement from '../components/SystemTriggerManagement';
import EditChecker from '../components/EditCkecker';
import EditEscalateId from '../components/EditEsclateId';

const Studio = () => {
  const [activeTab, setActiveTab] = useState('view manual triggers');

  const tabs = [
    'View Manual Triggers',
    'Add Manual Triggers',
    'System Triggers',
    'Edit Checker',
    'Edit Escalate'
  ];

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-10">
      <div className="max-w-7xl mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Trigger Management</h1>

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

        {activeTab === 'view manual triggers' && <ManualTriggerView />}
        {activeTab === 'add manual triggers' && <AddManualTriggerForm/>}
        {activeTab === 'system triggers' && <SystemTriggerManagement/>}
        {activeTab === 'edit checker' && <EditChecker/>}
        {activeTab === 'edit escalate' && <EditEscalateId/>}
      </div>
    </div>
  );
};

export default Studio;
