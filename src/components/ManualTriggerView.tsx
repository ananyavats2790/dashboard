import  { useState, useEffect } from 'react';
import { useBackend, type ManualTrigger } from '../context/backendContext';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  faTrash,
  faInfoCircle,
  faArrowLeft,
  faArrowRight,
  faTimes
} from '@fortawesome/free-solid-svg-icons';

const ManualTriggerView = () => {
  const { getAllManualTriggers,deleteManualTrigger } = useBackend();
  const [manualTriggers, setManualTriggers] = useState<ManualTrigger[]>([]);
  const [loading, setLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const triggersPerPage = 3;
  const [selectedTrigger, setSelectedTrigger] = useState<ManualTrigger | null>(null);

  const fetchManualTriggers = async () => {
    setLoading(true);
    try {
      const triggers = await getAllManualTriggers();
      setManualTriggers(triggers || []);
      setCurrentPage(1);
    } catch (error) {
      console.error('Failed to fetch manual triggers:', error);
      setManualTriggers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchManualTriggers();
  }, []);

  const indexOfLastTrigger = currentPage * triggersPerPage;
  const indexOfFirstTrigger = indexOfLastTrigger - triggersPerPage;
  const currentTriggers = manualTriggers.slice(indexOfFirstTrigger, indexOfLastTrigger);
  const totalPages = Math.ceil(manualTriggers.length / triggersPerPage);

  const handleNext = () => {
    if (currentPage < totalPages) setCurrentPage(currentPage + 1);
  };

  const handlePrev = () => {
    if (currentPage > 1) setCurrentPage(currentPage - 1);
  };

    const handleDelete = async (triggerId: string) => {
    const confirmed = window.confirm("Are you sure you want to delete this trigger?");
    if (!confirmed) return;

    const success = await deleteManualTrigger(triggerId);
    if (success) {
      alert("Trigger deleted successfully.");
      fetchManualTriggers(); // Refresh list
    } else {
      alert("Failed to delete trigger.");
    }
  };


  return (
    <>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-700">Manual Trigger Records</h2>
        <button
          className="px-4 bg-gray-800 text-white py-2 rounded-md font-medium hover:bg-gray-700 transition duration-200"
          onClick={fetchManualTriggers}
          disabled={loading}
        >
          {loading ? 'Loading...' : 'REFRESH'}
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full border border-gray-200 bg-white rounded-lg shadow-sm">
          <thead className="bg-gray-100 text-gray-600 text-sm">
            <tr>
              <th className="p-3 text-left">Trigger</th>
              <th className="p-3 text-left">Subtype</th>
              <th className="p-3 text-left">Actions</th>
              <th className="p-3 text-center">Details</th>
              <th className="p-3 text-center">Delete</th>
            </tr>
          </thead>
          <tbody>
            {currentTriggers.length > 0 ? (
              currentTriggers.map((trigger, idx) => (
                <tr key={trigger.manualTrigger || idx} className="border-t text-sm text-gray-700">
                  <td className="p-3">{trigger.manualTrigger || `Trigger ${idx + 1}`}</td>
                  <td className="p-3">
                    <div className="flex flex-wrap gap-2">
                      {trigger.caseSubType?.length ? (
                        trigger.caseSubType.map((desc, i) => (
                          <div
                            key={i}
                            className="bg-gray-200 text-gray-700 text-xs px-2 py-1 rounded-md"
                            title={desc.Description}
                          >
                            {desc.Description}
                          </div>
                        ))
                      ) : (
                        <span>Subtype A</span>
                      )}
                    </div>
                  </td>
                  <td className="p-3 space-y-1">
                    {trigger.targetAction?.map((action, i) => (
                      <span
                        key={i}
                        className="inline-block bg-gray-200 text-gray-700 text-xs px-3 py-1 rounded-full mr-2 mb-1"
                      >
                        {action}
                      </span>
                    ))}
                  </td>
                  <td className="p-3 text-center">
                    <button
                      className="text-blue-600 hover:text-blue-800 text-base"
                      onClick={() => setSelectedTrigger(trigger)}
                      title="View details"
                    >
                      <FontAwesomeIcon icon={faInfoCircle} />
                    </button>
                  </td>
                  <td className="p-3 text-center">
                     <button
                      className="text-red-600 hover:text-red-800 text-base"
                      onClick={() => handleDelete(trigger.triggerID)}
                      title="Delete trigger"
                    >
                      <FontAwesomeIcon icon={faTrash} />
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={5} className="text-center p-3 text-gray-500">
                  No manual triggers found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="flex justify-center items-center mt-4 space-x-6 text-gray-700">
        <button
          onClick={handlePrev}
          disabled={currentPage === 1}
          className={`text-xl transition-colors duration-200 ${
            currentPage === 1 ? 'text-gray-400 cursor-not-allowed' : 'text-blue-600 hover:text-blue-800'
          }`}
        >
          <FontAwesomeIcon icon={faArrowLeft} />
        </button>
        <span className="text-base font-semibold">
          Page {currentPage} of {totalPages}
        </span>
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className={`text-xl transition-colors duration-200 ${
            currentPage === totalPages ? 'text-gray-400 cursor-not-allowed' : 'text-blue-600 hover:text-blue-800'
          }`}
        >
          <FontAwesomeIcon icon={faArrowRight} />
        </button>
      </div>

      {/* Modal */}
      {selectedTrigger && (
        <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg p-6 w-[90%] max-w-md relative">
            <button
              className="absolute top-2 right-2 text-gray-600 hover:text-red-600"
              onClick={() => setSelectedTrigger(null)}
              title="Close"
            >
              <FontAwesomeIcon icon={faTimes} />
            </button>
            <h3 className="text-xl font-semibold text-gray-800 mb-4">Trigger Details</h3>
            <p className="mb-2">
              <strong>Created At:</strong>{' '}
              {new Date(selectedTrigger.createdAt).toLocaleString()}
            </p>
            <p>
              <strong>Created By:</strong> {selectedTrigger.createdBy || 'N/A'}
            </p>
          </div>
        </div>
      )}
    </>
  );
};

export default ManualTriggerView;
