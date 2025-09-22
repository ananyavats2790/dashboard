import React, { useState, useEffect, useCallback } from "react";
import { useBackend } from "../context/backendContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faTrash } from "@fortawesome/free-solid-svg-icons";
import CaseDetailModal from "../components/CaseDetailModal";

interface WatchlistCase {
  _id: string;
  uniqueId: string;
  caseSequenceId: string;
  LoanID: string;
  CustomerID: string;
  Severity: string;
}

const Watchlist: React.FC = () => {
  // Destructuring all functions needed for the modal from the context
  const {
    getCases,
    toggleWatchlist,
    getCaseById,
    getBorrowerInfo,
    getLmsDataByLoanId,
    getCaseDocuments,
    getCasesByCustomerId,
    getComments,
    createComment,
    userInfo,
    deleteComment,
    updateComment,
    changeCaseStatus,
    escalateCase,
    getAvailableUsers,
    reassignCase,
    requestResolution,
  } = useBackend();

  const [cases, setCases] = useState<WatchlistCase[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCaseDetails, setSelectedCaseDetails] = useState<any | null>(
    null
  );

  const fetchWatchlistCases = useCallback(async () => {
    setLoading(true);
    const result = await getCases({ watchlist: "true" });
    setCases(
      (result?.data || []).map((item: any) => ({
        _id: item._id,
        uniqueId: item.uniqueId,
        caseSequenceId: item.caseSequenceId,
        LoanID: item.LoanID,
        CustomerID: item.CustomerID,
        Severity: item.Severity,
      }))
    );
    setLoading(false);
  }, [getCases]);

  useEffect(() => {
    fetchWatchlistCases();
  }, [fetchWatchlistCases]);

  const handleRemoveFromWatchlist = async (
    e: React.MouseEvent,
    uniqueId: string
  ) => {
    e.stopPropagation();
    if (
      window.confirm(
        "Are you sure you want to remove this case from the watchlist?"
      )
    ) {
      await toggleWatchlist(uniqueId);
      fetchWatchlistCases();
    }
  };

  const handleShowDetails = async (caseItem: WatchlistCase) => {
    try {
      const detailedCase = await getCaseById(caseItem.uniqueId);
      const borrower = await getBorrowerInfo(caseItem.CustomerID);
      const lmsData = await getLmsDataByLoanId(caseItem.LoanID);
      const caseDocuments = await getCaseDocuments(caseItem.LoanID);
      const customerHistory = await getCasesByCustomerId(caseItem.CustomerID);

      const fullCaseDetails = {
        ...detailedCase,
        borrower,
        lmsData,
        documents: caseDocuments,
        customerHistory,
      };

      setSelectedCaseDetails(fullCaseDetails); // This triggers the modal to open
    } catch (error) {
      console.error("Error fetching full case details:", error);
      alert("Could not load case details.");
    }
  };

  const handleCloseModal = () => {
    setSelectedCaseDetails(null);
  };

  return (
    <div className="p-6 md:p-8 w-full bg-slate-100">
      <div className="w-full max-w-full bg-white rounded-lg shadow-md border border-slate-200">
        <div className="p-6 border-b border-slate-200">
          <h2 className="text-xl font-bold text-slate-800">Watchlist Cases</h2>
        </div>

        {/* Loading overlay */}
        {/* {isModalLoading && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <FontAwesomeIcon icon={faSpinner} spin size="3x" className="text-white" />
          </div>
        )} */}

        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-slate-50">
              <tr>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                >
                  Case ID
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                >
                  Loan ID
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                >
                  Customer ID
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider"
                >
                  Severity
                </th>
                <th
                  scope="col"
                  className="px-6 py-4 text-center text-xs font-semibold text-slate-500 uppercase tracking-wider"
                >
                  Remove
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-slate-500">
                    Loading...
                  </td>
                </tr>
              ) : cases.length > 0 ? (
                cases.map((caseItem) => (
                  <tr
                    key={caseItem._id}
                    className="text-sm text-slate-700 hover:bg-slate-100 cursor-pointer transition-colors duration-150"
                    onClick={() => handleShowDetails(caseItem)} // --- UPDATED: Calls the new details handler ---
                  >
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-slate-500">
                      {caseItem.caseSequenceId}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-slate-500">
                      {caseItem.LoanID}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-mono text-slate-500">
                      {caseItem.CustomerID}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap font-medium text-slate-800">
                      {caseItem.Severity}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-center">
                      <button
                        className="text-slate-400 hover:text-red-500 transition-colors duration-150"
                        onClick={(e) =>
                          handleRemoveFromWatchlist(e, caseItem.uniqueId)
                        }
                        title="Remove from Watchlist"
                      >
                        <FontAwesomeIcon icon={faTrash} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="text-center p-8 text-slate-500">
                    No cases on your watchlist.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
      {selectedCaseDetails && (
        <CaseDetailModal
          caseData={selectedCaseDetails}
          showActionButtons={true} //to show or hide action buttons
          onClose={handleCloseModal}
          createComment={createComment}
          getComments={getComments}
          deleteComment={deleteComment}
          updateComment={updateComment}
          changeCaseStatus={changeCaseStatus}
          userInfo={userInfo}
          escalateCase={escalateCase}
          refreshInbox={fetchWatchlistCases}
          getAvailableUsers={getAvailableUsers}
          reassignCase={reassignCase}
          requestResolution={requestResolution}
        />
      )}
    </div>
  );
};

export default Watchlist;
