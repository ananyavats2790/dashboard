import  { useState } from 'react';
import { useBackend } from '../context/backendContext';

type Severity = 'Low' | 'Medium' | 'High' | 'Critical';

interface ExceptionType {
  description: string;
  details: string;
  severity: Severity;
}

const AddManualTriggerForm = () => {
  const { createManualTrigger } = useBackend();

  const [triggerName, setTriggerName] = useState('');
  const [exceptionTypes, setExceptionTypes] = useState<ExceptionType[]>([
    { description: '', details: '', severity: 'Medium' }
  ]);
  const [targetActions, setTargetActions] = useState(['']);

  const handleAddException = () => {
    setExceptionTypes([...exceptionTypes, { description: '', details: '', severity: 'Medium' }]);
  };

  const handleRemoveException = (index: number) => {
    const updated = [...exceptionTypes];
    updated.splice(index, 1);
    setExceptionTypes(updated);
  };

  const handleAddTargetAction = () => {
    setTargetActions([...targetActions, '']);
  };

  const handleRemoveTargetAction = (index: number) => {
    const updated = [...targetActions];
    updated.splice(index, 1);
    setTargetActions(updated);
  };

  const handleSubmit = async () => {
    const payload = {
      manualTrigger: triggerName,
      caseSubType: exceptionTypes.map((item) => ({
        Description: item.description,
        Details: item.details,
        severity: item.severity,
      })),
      targetAction: targetActions.filter((action) => action.trim() !== ''),
    };

    const result = await createManualTrigger(payload);

    if (result) {
      alert('Manual Trigger Created Successfully!');
      setTriggerName('');
      setExceptionTypes([{ description: '', details: '', severity: 'Medium' }]);
      setTargetActions(['']);
    } else {
      alert('Failed to create manual trigger.');
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 h-[500px] overflow-y-auto">
      <h2 className="text-lg font-semibold text-gray-700 mb-4">Add New Manual Trigger</h2>

      {/* Trigger Name */}
      <label className="block font-medium text-gray-600">Manual Trigger Name</label>
      <input
        type="text"
        placeholder="Enter a descriptive name"
        value={triggerName}
        onChange={(e) => setTriggerName(e.target.value)}
        className="w-full mt-1 mb-4 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
      />

      {/* Exception Types */}
      <div className="space-y-6">
        {exceptionTypes.map((item, index) => (
          <div key={index} className="border-b border-gray-200 pb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">Exception Type {index + 1}</h3>

            <label className="block text-sm text-gray-600">Description</label>
            <input
              type="text"
              value={item.description}
              onChange={(e) => {
                const updated = [...exceptionTypes];
                updated[index].description = e.target.value;
                setExceptionTypes(updated);
              }}
              className="w-full mt-1 mb-3 border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none"
            />

            <label className="block text-sm text-gray-600">Details</label>
            <textarea
              rows={2}
              value={item.details}
              onChange={(e) => {
                const updated = [...exceptionTypes];
                updated[index].details = e.target.value;
                setExceptionTypes(updated);
              }}
              className="w-full mt-1 mb-3 border border-gray-300 rounded-md px-3 py-2 text-sm"
            />

            <label className="block text-sm text-gray-600">Severity</label>
            <select
              value={item.severity}
              onChange={(e) => {
                const updated = [...exceptionTypes];
                updated[index].severity = e.target.value as Severity;
                setExceptionTypes(updated);
              }}
              className="w-full mt-1 mb-2 border border-gray-300 rounded-md px-3 py-2 text-sm"
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>

            {exceptionTypes.length > 1 && (
              <button
                onClick={() => handleRemoveException(index)}
                className="text-sm text-red-500 hover:text-red-700 mt-1"
              >
                Remove Exception
              </button>
            )}
          </div>
        ))}
      </div>

      <button
        onClick={handleAddException}
        className="mt-4 px-4 py-2 bg-gray-800 text-white rounded-md text-sm hover:bg-gray-700"
      >
        + Add Another Exception
      </button>

      {/* Target Actions */}
      <div className="mt-6 space-y-4">
        <h3 className="text-sm font-semibold text-gray-700">Target Actions</h3>
        {targetActions.map((action, index) => (
          <div key={index} className="flex gap-2 items-center">
            <input
              type="text"
              value={action}
              onChange={(e) => {
                const updated = [...targetActions];
                updated[index] = e.target.value;
                setTargetActions(updated);
              }}
              className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
              placeholder={`Action ${index + 1}`}
            />
            {targetActions.length > 1 && (
              <button
                onClick={() => handleRemoveTargetAction(index)}
                className="text-sm text-red-500 hover:text-red-700"
              >
                Remove
              </button>
            )}
          </div>
        ))}

        <button
          onClick={handleAddTargetAction}
          className="px-4 py-2 bg-gray-800 text-white rounded-md text-sm hover:bg-gray-700"
        >
          + Add Another Action
        </button>
      </div>

      {/* Submit Button */}
      <button
        onClick={handleSubmit}
        className="mt-6 w-full px-4 py-2 bg-gray-800 text-white rounded-md text-sm hover:bg-gray-700"
      >
        Add Manual Trigger
      </button>
    </div>
  );
};

export default AddManualTriggerForm;
