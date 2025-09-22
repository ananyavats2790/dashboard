import React, { useState } from "react";
import {
  useBackend,
  type LmsData,
  type DocumentEntry,
} from "../context/backendContext";

// Reusable component for displaying labeled data
const Detail = ({ label, value }: { label: string; value: any }) => (
  <div className="text-sm mb-3">
    <div className="text-gray-500 font-medium">{label}</div>
    <div className="text-gray-900">{value}</div>
  </div>
);

// Props for the CheckerRequestModal component
interface CheckerRequestModalProps {
  caseData: any;
  lmsData?: LmsData | null;
  documents?: DocumentEntry[] | null;
  approveCheckerRequest: (uniqueId: string) => Promise<boolean>;
  onClose: () => void;
  refreshCheckerRequests?: () => Promise<void>;
}

// Tab labels
const tabs = [
  "Case Details",
  "Borrower Details",
  "Loan Details",
  "Related Documents",
  "Audit Trail",
  "Action Taken",
];

// Main modal component
const CheckerRequestModal: React.FC<CheckerRequestModalProps> = ({
  caseData,
  onClose,
  lmsData,
  documents,
  approveCheckerRequest,
  refreshCheckerRequests,
}) => {
  console.log("🚀 caseData:", caseData); // <-- ADD THIS LINE
  const [activeTab, setActiveTab] = useState(tabs[0]);
  const [isApproving, setIsApproving] = useState(false);
  const [showDeclinePopup, setShowDeclinePopup] = useState(false);

  const { declineCheckerRequest, userInfo, downloadCaseAttachment } =
    useBackend();

  const caseDetails = [
    { label: "Case ID", value: caseData.caseSequenceId || "-" },
    { label: "Loan ID", value: caseData.loanId || "-" },
    { label: "Origin", value: caseData.caseId ? "Manual" : "System" },
    { label: "Branch", value: caseData.branch || "-" },
    { label: "Case Type", value: caseData.caseType || "-" },
    { label: "Case Sub-type", value: caseData.caseSubType || "-" },
    { label: "Severity", value: caseData.severity || "-" },
    { label: "Status", value: caseData.status || "-" },
    {
      label: "Created At",
      value: caseData.createdAt
        ? new Date(caseData.createdAt).toLocaleString()
        : "-",
    },
  ];

  const handleApprove = async () => {
    if (!caseData?.UniqueId) return;
    setIsApproving(true);
    try {
      const success = await approveCheckerRequest(caseData.UniqueId);
      if (success) {
        alert("Checker request approved successfully");
        if (refreshCheckerRequests) await refreshCheckerRequests();
        onClose();
      } else {
        alert("Failed to approve checker request");
      }
    } catch (error) {
      console.error("Approve error:", error);
      alert("An error occurred while approving.");
    } finally {
      setIsApproving(false);
    }
  };

  const handleDeclineSubmit = async (comment: string) => {
    if (!caseData?.UniqueId || !userInfo?.employeeID) return;
    try {
      const success = await declineCheckerRequest(
        caseData.UniqueId,
        comment,
        userInfo.employeeID
      );
      if (success) {
        alert("Checker request declined successfully");
        if (refreshCheckerRequests) await refreshCheckerRequests();
        setShowDeclinePopup(false);
        onClose();
      } else {
        alert("Failed to decline checker request");
      }
    } catch (error) {
      console.error("Decline error:", error);
      alert("An error occurred while declining.");
    }
  };

  return (
    <div className="fixed inset-0 bg-gray-700 bg-opacity-50 flex justify-center items-center z-50 font-sans">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-4/5 max-h-[90vh] overflow-y-auto relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 text-xl font-bold"
        >
          &times;
        </button>

        {/* Tabs */}
        <div className="flex gap-4 mb-6 border-b pb-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                activeTab === tab
                  ? "bg-gray-200 text-blue-600"
                  : "text-gray-600 hover:text-gray-900"
              }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="text-sm text-gray-800 space-y-3">
          {activeTab === "Case Details" && (
            <>
              <div className="grid grid-cols-2 gap-6">
                {caseDetails.map(({ label, value }) => (
                  <Detail key={label} label={label} value={value} />
                ))}
              </div>

              {/* Action Buttons */}
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                  Actions
                </h3>
                <div className="flex gap-4">
                  <button
                    onClick={handleApprove}
                    disabled={isApproving}
                    className={`text-sm px-5 py-2.5 rounded-md shadow text-white ${
                      isApproving
                        ? "bg-gray-400 cursor-not-allowed"
                        : "bg-gray-600 hover:bg-gray-500"
                    }`}
                  >
                    {isApproving ? "Approving..." : "Approve"}
                  </button>
                  <button
                    onClick={() => setShowDeclinePopup(true)}
                    className="bg-gray-600 text-white hover:bg-gray-500 text-sm px-5 py-2.5 rounded-md shadow"
                  >
                    Decline
                  </button>
                </div>
              </div>
            </>
          )}

          {activeTab === "Borrower Details" && (
            <p>Borrower details not present for this case</p>
          )}

          {activeTab === "Loan Details" && (
            <>
              {lmsData ? (
                <div className="grid grid-cols-2 gap-6">
                  <Detail label="Loan ID" value={lmsData.LoanID || "-"} />
                  <Detail
                    label="Application ID"
                    value={lmsData.ApplicationID || "-"}
                  />
                  <Detail
                    label="Product Type"
                    value={lmsData.ProductType || "-"}
                  />
                  <Detail
                    label="Disbursed Amount"
                    value={`₹ ${Number(
                      lmsData.DisbursedAmount
                    ).toLocaleString()}`}
                  />
                  <Detail
                    label="Outstanding Principal"
                    value={`₹ ${Number(
                      lmsData.OutstandingPrincipal
                    ).toLocaleString()}`}
                  />
                  <Detail
                    label="EMI Amount"
                    value={`₹ ${Number(lmsData.EMIAmount).toLocaleString()}`}
                  />
                  <Detail
                    label="Interest Rate"
                    value={
                      lmsData.InterestRate ? `${lmsData.InterestRate}%` : "-"
                    }
                  />
                  <Detail
                    label="Loan Tenure"
                    value={
                      lmsData.LoanTenureMonths
                        ? `${lmsData.LoanTenureMonths} months`
                        : "-"
                    }
                  />
                  <Detail
                    label="Disbursement Date"
                    value={new Date(
                      lmsData.DisbursementDate
                    ).toLocaleDateString()}
                  />
                  <Detail
                    label="Next Due Date"
                    value={new Date(lmsData.NextDueDate).toLocaleDateString()}
                  />
                  <Detail label="NPA Status" value={lmsData.NPAStatus || "-"} />
                  <Detail
                    label="Overdue Amount"
                    value={lmsData.OverdueAmount || "-"}
                  />
                </div>
              ) : (
                <p>No loan details available.</p>
              )}
            </>
          )}

          {activeTab === "Related Documents" && (
            <div className="space-y-6">
              {/* Render standard documents if any */}
              {documents && documents.length > 0 && (
                <div>
                  <h3 className="text-base font-semibold text-gray-800 mb-2">
                    LMS Documents
                  </h3>
                  <div className="space-y-4">
                    {documents.map((doc, index) => (
                      <div
                        key={doc._id || index}
                        className="border border-gray-200 rounded-xl p-4 shadow-sm"
                      >
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <Detail
                            label="Document ID"
                            value={doc.DocumentID || "-"}
                          />
                          <Detail
                            label="Entity Type"
                            value={doc.EntityType || "-"}
                          />
                          <Detail label="Loan ID" value={doc.LoanID || "-"} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Render case attachments if any */}
              {caseData?.attachments && caseData.attachments.length > 0 && (
                <div>
                  <h3 className="text-base font-semibold text-gray-600 mb-2">
                    Case Attachments
                  </h3>
                  <ul className="list-disc list-inside text-sm text-blue-700 space-y-2 pl-4">
                    {caseData.attachments.map((att: any, idx: number) => {
                      // This extracts the saved file name (e.g., file-1234.docx)
                      const savedFileName =
                        att.filePath?.split("\\").pop() ||
                        att.filePath?.split("/").pop();

                      const handleDownload = () => {
                        const link = document.createElement("a");
                        link.href = downloadCaseAttachment(savedFileName);
                        link.setAttribute("download", att.fileName); // original name shown in Save As
                        document.body.appendChild(link);
                        link.click();
                        document.body.removeChild(link);
                      };

                      return (
                        <li key={idx}>
                          <button
                            onClick={handleDownload}
                            className="hover:underline text-blue-600"
                          >
                            {att.fileName}
                          </button>
                          <span className="ml-2 text-xs text-gray-500">
                            Uploaded by {att.uploadedBy || "N/A"} on{" "}
                            {att.uploadedAt
                              ? new Date(att.uploadedAt).toLocaleString()
                              : "-"}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* If no documents and no attachments */}
              {!documents?.length && !caseData?.attachments?.length && (
                <p className="text-gray-600">No related documents found.</p>
              )}
            </div>
          )}

          {activeTab === "Audit Trail" && (
            <ul className="list-disc list-inside text-sm text-gray-800 space-y-2">
              <li>
                <span className="text-gray-500">[{caseData.createdAt}]</span>{" "}
                Case created by system from createForm.
              </li>
              <li>
                <span className="text-gray-500">[8:29:04 PM]</span> Case
                assigned to {caseData.PersonResponsible}.
              </li>
              <li>
                <span className="text-gray-500">[8:59:04 PM]</span> Status
                changed to "Under Investigation". Comment added: "Initial review
                completed."
              </li>
              <li>
                <span className="text-gray-500">[3:31:37 PM]</span> Case
                resolution approved by checker E109.
              </li>
            </ul>
          )}

          {activeTab === "Action Taken" && (
            <div className="space-y-6">
              {caseData?.AllActionsToBeOrTaken?.length > 0 ? (
                caseData.AllActionsToBeOrTaken.map(
                  (action: any, index: number) => (
                    <div
                      key={index}
                      className="border border-gray-200 bg-white p-5 rounded-2xl shadow-sm transition-all"
                    >
                      {/* Action Title */}
                      <div className="mb-4">
                        <h3 className="text-base font-semibold text-gray-800">
                          Action {index + 1}
                        </h3>
                        <p className="text-sm text-gray-600 mt-1">
                          {action?.action || "-"}
                        </p>
                      </div>

                      {/* Comments */}
                      {Array.isArray(action?.comments) &&
                        action.comments.length > 0 && (
                          <div className="mt-4">
                            <h4 className="text-sm font-semibold text-gray-700 mb-2">
                              Comments
                            </h4>
                            <ul className="space-y-3">
                              {action.comments.map(
                                (comment: any, cIdx: number) => (
                                  <li
                                    key={cIdx}
                                    className="border border-gray-100 bg-gray-50 p-3 rounded-lg shadow-sm"
                                  >
                                    <div className="flex items-center justify-between mb-1">
                                      <span className="text-sm text-gray-800 font-medium">
                                        {comment.createdBy || "N/A"}
                                      </span>
                                      <span className="text-xs text-gray-500">
                                        {comment.date
                                          ? new Date(
                                              comment.date
                                            ).toLocaleString()
                                          : ""}
                                      </span>
                                    </div>
                                    <p className="text-sm text-gray-700">
                                      {comment.text || "-"}
                                    </p>
                                  </li>
                                )
                              )}
                            </ul>
                          </div>
                        )}

                      {/* Sub-Actions */}
                      {Array.isArray(action?.subActions) &&
                        action.subActions.length > 0 && (
                          <div className="mt-4">
                            <h4 className="text-sm font-semibold text-gray-700 mb-1">
                              Sub-Actions
                            </h4>
                            <ul className="list-disc list-inside text-sm text-gray-800 pl-2">
                              {action.subActions.map(
                                (sub: string, subIdx: number) => (
                                  <li key={subIdx}>{sub}</li>
                                )
                              )}
                            </ul>
                          </div>
                        )}
                    </div>
                  )
                )
              ) : (
                <p className="text-gray-500">No actions taken.</p>
              )}
            </div>
          )}
        </div>
      </div>

      {showDeclinePopup && (
        <DeclinePopup
          onClose={() => setShowDeclinePopup(false)}
          onSubmit={handleDeclineSubmit}
        />
      )}
    </div>
  );
};

export default CheckerRequestModal;

// Decline confirmation popup
const DeclinePopup: React.FC<{
  onClose: () => void;
  onSubmit: (comment: string) => void;
}> = ({ onClose, onSubmit }) => {
  const [comment, setComment] = useState("");

  return (
    <div className="fixed inset-0 bg-black bg-opacity-40 flex justify-center items-center z-50">
      <div className="bg-white rounded-xl shadow-lg p-6 w-full max-w-md">
        <h2 className="text-lg font-bold mb-4">Decline Request</h2>
        <textarea
          className="w-full border border-gray-300 rounded p-2 mb-4"
          rows={4}
          placeholder="Enter reason for declining..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
        />
        <div className="flex justify-end space-x-2">
          <button
            className="px-4 py-2 rounded bg-gray-200 hover:bg-gray-300"
            onClick={onClose}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded bg-gray-800 text-white hover:bg-gray-700"
            onClick={() => onSubmit(comment)}
            disabled={!comment.trim()}
          >
            Submit
          </button>
        </div>
      </div>
    </div>
  );
};

// import React, { useState } from 'react';
// import { useBackend, type LmsData, type DocumentEntry } from '../context/backendContext';

// // Reusable component for displaying labeled data
// const Detail = ({ label, value }: { label: string; value: any }) => (
//   <div className="text-sm mb-3">
//     <div className="text-gray-500 font-medium">{label}</div>
//     <div className="text-gray-900">{value}</div>
//   </div>
// );

// // Props for the CheckerRequestModal component
// interface CheckerRequestModalProps {
//   caseData: any;
//   lmsData?: LmsData | null;
//   documents?: DocumentEntry[] | null;
//   approveCheckerRequest: (uniqueId: string) => Promise<boolean>;
//   onClose: () => void;
// }

// // Tab labels
// const tabs = [
//   'Case Details',
//   'Borrower Details',
//   'Loan Details',
//   'Related Documents',
//   'Audit Trail',
// ];

// // Main modal component
// const CheckerRequestModal: React.FC<CheckerRequestModalProps> = ({ caseData, onClose, lmsData, documents,approveCheckerRequest }) => {
//   const [activeTab, setActiveTab] = useState(tabs[0]);

//   // Static case details
//   const caseDetails = [
//     { label: 'Case ID', value: caseData.caseSequenceId || '-' },
//     { label: 'Loan ID', value: caseData.loanId || '-' },
//     { label: 'Origin', value: caseData.caseId ? 'Manual' : 'System' },
//     { label: 'Branch', value: caseData.branch || '-' },
//     { label: 'Case Type', value: caseData.caseType || '-' },
//     { label: 'Case Sub-type', value: caseData.caseSubType || '-' },
//     { label: 'Severity', value: caseData.severity || '-' },
//     { label: 'Status', value: caseData.status || '-' },
//     { label: 'Created At', value: caseData.createdAt ? new Date(caseData.createdAt).toLocaleString() : '-' },
//   ];

//   // Placeholder handlers for Approve and Decline
// const handleApprove = async () => {
//   if (!caseData?.UniqueId) return;

//   const success = await approveCheckerRequest(caseData.UniqueId);

//   if (success) {
//     alert('Checker request approved successfully');
//     onClose(); // Close modal
//   } else {
//     alert('Failed to approve checker request');
//   }
// };
//   const handleDecline = () => {
//     console.log('Declined');
//     // TODO: Implement decline logic
//   };

//   return (
//     <div className="fixed inset-0 bg-gray-700 bg-opacity-50 flex justify-center items-center z-50 font-sans">
//       <div className="bg-white p-6 rounded-2xl shadow-2xl w-4/5 max-h-[90vh] overflow-y-auto relative">
//         {/* Close Button */}
//         <button
//           onClick={onClose}
//           className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 text-xl font-bold"
//           aria-label="Close modal"
//         >
//           &times;
//         </button>

//         {/* Tabs */}
//         <div className="flex gap-4 mb-6 border-b pb-2">
//           {tabs.map((tab) => (
//             <button
//               key={tab}
//               className={`px-4 py-2 rounded-lg text-sm font-medium ${activeTab === tab
//                 ? 'bg-gray-200 text-blue-600'
//                 : 'text-gray-600 hover:text-gray-900'
//                 }`}
//               onClick={() => setActiveTab(tab)}
//             >
//               {tab}
//             </button>
//           ))}
//         </div>

//         {/* Tab Content */}
//         <div className="text-sm text-gray-800 space-y-3">
//           {activeTab === 'Case Details' && (
//             <>
//               <div className="grid grid-cols-2 gap-6">
//                 {caseDetails.map(({ label, value }) => (
//                   <Detail key={label} label={label} value={value} />
//                 ))}
//               </div>

//               {/* Action Buttons */}
//               <div className="mt-6">
//                 <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">Actions</h3>
//                 <div className="flex gap-4">
//                   <button
//                     onClick={handleApprove}
//                     className="bg-gray-600 text-white hover:bg-gray-500 text-sm px-5 py-2.5 rounded-md shadow"
//                   >
//                     Approve
//                   </button>
//                   <button
//                     onClick={handleDecline}
//                     className="bg-gray-600 text-white hover:bg-gray-500 text-sm px-5 py-2.5 rounded-md shadow"
//                   >
//                     Decline
//                   </button>
//                 </div>
//               </div>
//             </>
//           )}

//           {activeTab === 'Borrower Details' && (
//             <p>Borrower details not present for this case</p>
//           )}

//           {activeTab === 'Loan Details' && (
//             <>
//               {lmsData ? (
//                 <div className="grid grid-cols-2 gap-6">
//                   <Detail label="Loan ID" value={lmsData.LoanID || '-'} />
//                   <Detail label="Application ID" value={lmsData.ApplicationID || '-'} />
//                   <Detail label="Product Type" value={lmsData.ProductType || '-'} />
//                   <Detail label="Disbursed Amount" value={`₹ ${Number(lmsData.DisbursedAmount).toLocaleString()}`} />
//                   <Detail label="Outstanding Principal" value={`₹ ${Number(lmsData.OutstandingPrincipal).toLocaleString()}`} />
//                   <Detail label="EMI Amount" value={`₹ ${Number(lmsData.EMIAmount).toLocaleString()}`} />
//                   <Detail label="Interest Rate" value={lmsData.InterestRate ? `${lmsData.InterestRate}%` : '-'} />
//                   <Detail label="Loan Tenure" value={lmsData.LoanTenureMonths ? `${lmsData.LoanTenureMonths} months` : '-'} />
//                   <Detail label="Disbursement Date" value={new Date(lmsData.DisbursementDate).toLocaleDateString()} />
//                   <Detail label="Next Due Date" value={new Date(lmsData.NextDueDate).toLocaleDateString()} />
//                   <Detail label="NPA Status" value={lmsData.NPAStatus || '-'} />
//                   <Detail label="Overdue Amount" value={lmsData.OverdueAmount || '-'} />
//                 </div>
//               ) : (
//                 <p>No loan details available.</p>
//               )}
//             </>
//           )}

//           {activeTab === 'Related Documents' && (
//             <div>
//               {documents && documents.length > 0 ? (
//                 <div className="space-y-6">
//                   {documents.map((doc, index) => (
//                     <div key={doc._id || index} className="border border-gray-200 rounded-2xl p-4 shadow-sm">
//                       <h4 className="text-sm font-semibold text-gray-800 mb-4">
//                         Document {index + 1}
//                       </h4>
//                       <div className="grid grid-cols-2 gap-6">
//                         <Detail label="Document ID" value={doc.DocumentID || '-'} />
//                         <Detail label="Entity Type" value={doc.EntityType || '-'} />
//                         <Detail label="Loan ID" value={doc.LoanID || '-'} />
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               ) : (
//                 <p className="text-gray-600">No related documents found.</p>
//               )}

//             </div>
//           )}

//           {activeTab === 'Audit Trail' && (
//           <ul className="list-disc list-inside text-sm text-gray-800 space-y-2">
//             <li><span className="text-gray-500">[{caseData.createdAt}]</span> Case created by system from createForm.</li>
//             <li><span className="text-gray-500">[8:29:04 PM]</span> Case assigned to {caseData.PersonResponsible}.</li>
//             <li><span className="text-gray-500">[8:59:04 PM]</span> Status changed to "Under Investigation". Comment added: "Initial review completed."</li>
//             <li><span className="text-gray-500">[3:31:37 PM]</span> Case resolution approved by checker E109.</li>
//           </ul>
//         )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default CheckerRequestModal;
