import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
// import { useBackend } from '../context/backendContext';

interface AvailableUser {
  employeeID: string;
  firstName: string;
  lastName: string;
  CheckerId: string;
  EscalateId: string;
}
// interface Document {
//   documentName: string;
//   documentUrl: string;
// }
interface CommentEntry {
  _id: string;
  comment: string;
  createdBy: string;
  createdAt: string;
  updatedAt?: string;
  updatedBy?: string;
}

interface CaseDetailModalProps {
  caseData: any;
  showActionButtons?: boolean; //to see action button toggel kind of thing
  onClose: () => void;
  createComment: (
    uniqueId: string,
    comment: string,
    createdBy: string
  ) => Promise<any>;
  getComments: (params: { uniqueId: string }) => Promise<any>;
  userInfo: {
    employeeID: string;
    firstName: string;
    lastName: string;
    department: string;
  } | null;
  deleteComment: (uniqueId: string, commentId: string) => Promise<boolean>;
  updateComment: (
    uniqueId: string,
    commentId: string,
    newComment: string
  ) => Promise<CommentEntry | null>;
  changeCaseStatus: (uniqueId: string, status: string) => Promise<boolean>;
  escalateCase: (uniqueId: string) => Promise<boolean>;
  refreshInbox?: () => Promise<void>;
  getAvailableUsers: () => Promise<AvailableUser[] | null>;
  reassignCase: (
    uniqueId: string,
    employeeID: string,
    Checker: string,
    EscalateId: string
  ) => Promise<boolean>;
  requestResolution: (uniqueId: string, Checker: string) => Promise<boolean>;
}

const tabs = [
  "Case Details",
  "Borrower Details",
  "Loan Details",
  "Related Documents",
  "Audit Trail",
  // 'Comments',
  "Customer History",
];

const CaseDetailModal: React.FC<CaseDetailModalProps> = ({
  caseData,
  onClose,
  userInfo,
  createComment,
  getComments,
  deleteComment,
  updateComment,
  changeCaseStatus,
  escalateCase,
  refreshInbox,
  getAvailableUsers,
  reassignCase,
  requestResolution,
  showActionButtons,
  
}) => {
  // const { addActionToCase } = useBackend();
  const borrower = caseData.borrower;
  const documents = caseData.documents;
  const [activeTab, setActiveTab] = useState("Case Details");
  const [newComment, setNewComment] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [editingComment, setEditingComment] = useState<any>(null);
  const [comments, setComments] = useState(caseData.comments || []);
  // const [status, setStatus] = useState(caseData?.Status);
  const [status] = useState(caseData?.Status);
  const [availableUsers, setAvailableUsers] = useState<AvailableUser[]>([]);
  const [showReassignDropdown, setShowReassignDropdown] = useState(false);
  const [selectedUser, setSelectedUser] = useState<string>("");

  // const [comments, setComments] = useState(caseData.comments || []);
  // useEffect(() => {
  //   setComments(caseData.comments || []);
  // }, [caseData.comments])

  const handleAddComment = async () => {
    if (!newComment.trim()) return;
    if (!userInfo) return alert("User info missing");

    try {
      await createComment(caseData.uniqueId, newComment, userInfo.employeeID);

      const updatedComments = await getComments({
        uniqueId: caseData.uniqueId,
      });
      setComments(updatedComments);
      setNewComment("");
    } catch (err) {
      console.error("Error creating comment:", err);
    }
  };

  const handleEditComment = (comment: any) => {
    setEditingComment(comment);
    setNewComment(comment.comment);
    setIsEditing(true);
  };

  const handleSaveEdit = async () => {
    if (newComment && editingComment) {
      try {
        const updatedComment = await updateComment(
          caseData.uniqueId,
          editingComment._id,
          newComment
        );
        if (updatedComment) {
          const updatedComments = await getComments({
            uniqueId: caseData.uniqueId,
          });
          setComments(updatedComments);
          setIsEditing(false);
          setEditingComment(null);
          setNewComment("");
        }
      } catch (err) {
        console.error("Error updating comment:", err);
      }
    }
  };

  const handleDeleteComment = async (comment: CommentEntry) => {
    if (!caseData?.uniqueId) return;

    const confirmDelete = window.confirm(
      "Are you sure you want to delete this comment?"
    );
    if (!confirmDelete) return;

    try {
      const success = await deleteComment(caseData.uniqueId, comment._id); // assuming _id is the comment ID
      if (success) {
        setComments((prev: any[]) => prev.filter((c) => c._id !== comment._id));
      } else {
        alert("Failed to delete comment. Please try again.");
      }
    } catch (error) {
      console.error("Error deleting comment:", error);
      alert("An error occurred while deleting the comment.");
    }
  };

  const navigate = useNavigate();
  const handleStatusChange = async (status: string) => {
    if (!caseData?.uniqueId) return;

    const isSuccess = await changeCaseStatus(caseData.uniqueId, status);

    if (isSuccess) {
      // await refreshInbox?.();
      navigate("/workingCase", {
        state: {
          loanId: caseData.LoanID,
          uniqueId: caseData.uniqueId,
          triggerID: caseData.triggerID,
        },
      });
      await refreshInbox?.();
    } else {
      alert("Failed to update status. Please try again.");
    }
  };

  const handleEscalate = async () => {
    if (!caseData?.uniqueId) return;

    const confirm = window.confirm(
      "Are you sure you want to escalate this case?"
    );
    if (!confirm) return;

    try {
      const success = await escalateCase(caseData.uniqueId);
      if (success) {
        alert(
          "Case escalated successfully! and Email sent to the person responsible."
        );
        await refreshInbox?.(); // Refresh Inbox with updated data
        onClose(); // Close the modal
      } else {
        alert("Failed to escalate the case. Please try again.");
      }
    } catch (err) {
      console.error("Escalation error:", err);
      alert("An error occurred while escalating the case.");
    }
  };

  const handleReassignClick = async () => {
    setShowReassignDropdown((prev) => !prev);
    if (!availableUsers.length) {
      const users = await getAvailableUsers();
      if (users) setAvailableUsers(users);
    }
  };

  const handleRequestResolution = async () => {
    if (!caseData?.uniqueId || !caseData?.Checker) {
      alert("Missing case ID or Checker ID.");
      return;
    }

    const confirmRequest = window.confirm(
      "Are you sure you want to request resolution?"
    );
    if (!confirmRequest) return;

    try {
      const success = await requestResolution(
        caseData.uniqueId,
        caseData.Checker
      );
      if (success) {
        alert("Resolution request sent successfully!");
        await refreshInbox?.();
        onClose();
      } else {
        alert("Failed to request resolution. Please try again.");
      }
    } catch (error) {
      console.error("Request resolution error:", error);
      alert("An error occurred while requesting resolution.");
    }
  };

  //Addaction and comment

  return (
    <div className="fixed inset-0 bg-gray-700 bg-opacity-50 flex justify-center items-center z-50 font-sans">
      <div className="bg-white p-6 rounded-2xl shadow-2xl w-4/5 max-h-[90vh] overflow-y-auto relative">
        {/* Close button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-600 hover:text-gray-800 text-xl font-bold"
        >
          &times;
        </button>

        {/* Tab Buttons */}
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

        {/* Content Based on Active Tab */}
        {activeTab === "Case Details" && (
          <>
            <div className="grid grid-cols-2 gap-6">
              <Detail label="Case ID" value={caseData.caseSequenceId} />
              <Detail label="Loan ID" value={caseData.LoanID} />
              <Detail label="Origin" value={caseData.origin} />
              <Detail label="Branch" value={caseData.Branch} />
              <Detail label="Case Type" value={caseData.CaseType} />
              <Detail label="Case Sub-Type" value={caseData.CaseSubType} />
              <Detail label="Severity" value={caseData.Severity} />
              <Detail label="Status" value={caseData.Status} />
              <Detail label="State" value={caseData.State} />
              <Detail
                label="Action To Be Taken"
                value={caseData.ActionToBeTaken}
              />
              <Detail
                label="Person Responsible"
                value={caseData.PersonResponsible}
              />
              <Detail label="Checker ID" value={caseData.Checker} />
              <Detail
                label="Escalate ID"
                value={caseData.EscalateId || "N/A"}
              />
              <Detail
                label="Created At"
                value={new Date(caseData.createdAt).toLocaleString()}
              />
            </div>
            {/* Investigations Buttons Section */}
            {/* Investigations Buttons Section */}
            {showActionButtons && (
              <div className="mt-6">
                <h3 className="text-lg font-semibold mb-4 text-gray-800 border-b pb-2">
                  Actions
                </h3>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => handleStatusChange("Under Investigation")}
                    className="bg-gray-600 text-white hover:bg-gray-500 text-sm px-5 py-2.5 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    {status === "Under Investigation"
                      ? "Continue Case"
                      : "Under Investigation"}
                  </button>

                  <button
                    onClick={() => handleEscalate()}
                    className="bg-gray-600 text-white hover:bg-gray-500 text-sm px-5 py-2.5 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    Escalate Case
                  </button>
                  <button
                    onClick={handleRequestResolution}
                    className="bg-gray-600 text-white hover:bg-gray-500 text-sm px-5 py-2.5 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    Request Resolution
                  </button>
                  <button
                    onClick={handleReassignClick}
                    className="bg-gray-600 text-white hover:bg-gray-500 text-sm px-5 py-2.5 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    Re-Assign
                  </button>
                  {showReassignDropdown && (
                    <div className="fixed inset-0 bg-black bg-opacity-40 z-50 flex items-center justify-center">
                      <div className="bg-white rounded-2xl shadow-xl w-[350px] p-6 relative">
                        <button
                          onClick={() => setShowReassignDropdown(false)}
                          className="absolute top-3 right-3 text-gray-500 hover:text-gray-800 text-xl font-bold"
                        >
                          &times;
                        </button>

                        <h2 className="text-lg font-semibold text-gray-800 mb-4">
                          Assign to User
                        </h2>

                        <select
                          value={selectedUser}
                          onChange={(e) => setSelectedUser(e.target.value)}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-300"
                        >
                          <option value="">Select User</option>
                          {availableUsers.map((user) => (
                            <option
                              key={user.employeeID}
                              value={user.employeeID}
                            >
                              {user.firstName} {user.lastName}
                            </option>
                          ))}
                        </select>

                        <button
                          onClick={() => {
                            if (selectedUser) {
                              const user = availableUsers.find(
                                (u) => u.employeeID === selectedUser
                              );
                              if (!user) {
                                alert("Selected user not found.");
                                return;
                              }

                              reassignCase(
                                caseData.uniqueId,
                                user.employeeID,
                                user.CheckerId,
                                user.EscalateId
                              )
                                .then((success) => {
                                  if (success) {
                                    alert("Case reassigned successfully.");
                                    setShowReassignDropdown(false);
                                    refreshInbox?.(); // optional: refresh inbox if needed
                                    onClose(); // optional: close modal if needed
                                  } else {
                                    alert("Failed to reassign case.");
                                  }
                                })
                                .catch((err) => {
                                  console.error("Reassignment error:", err);
                                  alert("An error occurred while reassigning.");
                                });
                            } else {
                              alert("Please select a user.");
                            }
                          }}
                          className="mt-5 w-full bg-gray-700 hover:bg-gray-600 text-white text-sm py-2 rounded-md shadow"
                        >
                          Assign
                        </button>
                      </div>
                    </div>
                  )}

                  <button
                    onClick={() => handleStatusChange("Attach File")}
                    className="bg-gray-600 text-white hover:bg-gray-500 text-sm px-5 py-2.5 rounded-md border border-gray-300 shadow-sm focus:outline-none focus:ring-2 focus:ring-gray-300"
                  >
                    Attach File
                  </button>
                </div>
              </div>
            )}
          </>
        )}

        {activeTab === "Borrower Details" && borrower && (
          <div className="grid grid-cols-2 gap-6">
            <Detail label="Name" value={borrower.name} />
            <Detail label="Contact" value={borrower.contact} />
            <Detail label="Email" value={borrower.email} />
            <Detail label="Address" value={borrower.address} />
            <Detail label="City" value={borrower.city} />
            <Detail label="State" value={borrower.state} />
            <Detail label="Pincode" value={borrower.pincode} />
            <Detail
              label="Date of Birth"
              value={new Date(borrower.dateOfBirth).toLocaleDateString()}
            />
            <Detail label="Aadhaar" value={borrower.aadhaar} />
            <Detail label="PAN" value={borrower.pan} />
            <Detail label="Occupation" value={borrower.occupation} />
            <Detail
              label="Annual Income"
              value={`₹ ${Number(borrower.annualIncome).toLocaleString()}`}
            />
          </div>
        )}

        {activeTab === "Loan Details" && caseData.lmsData && (
          <>
            <div className="grid grid-cols-2 gap-6">
              <Detail label="Loan ID" value={caseData.lmsData.LoanID} />
              <Detail
                label="Application ID"
                value={caseData.lmsData.ApplicationID}
              />
              <Detail
                label="Product Type"
                value={caseData.lmsData.ProductType}
              />
              <Detail
                label="Disbursed Amount"
                value={`₹ ${Number(
                  caseData.lmsData.DisbursedAmount
                ).toLocaleString()}`}
              />
              <Detail
                label="Outstanding Principal"
                value={`₹ ${Number(
                  caseData.lmsData.OutstandingPrincipal
                ).toLocaleString()}`}
              />
              <Detail
                label="EMI Amount"
                value={`₹ ${Number(
                  caseData.lmsData.EMIAmount
                ).toLocaleString()}`}
              />
              <Detail
                label="Interest Rate"
                value={`${caseData.lmsData.InterestRate}%`}
              />
              <Detail
                label="Loan Tenure"
                value={`${caseData.lmsData.LoanTenureMonths} months`}
              />
              <Detail
                label="Disbursement Date"
                value={new Date(
                  caseData.lmsData.DisbursementDate
                ).toLocaleDateString()}
              />
              <Detail
                label="Next Due Date"
                value={new Date(
                  caseData.lmsData.NextDueDate
                ).toLocaleDateString()}
              />
              <Detail label="NPA Status" value={caseData.lmsData.NPAStatus} />
              <Detail
                label="Overdue Amount"
                value={caseData.lmsData.OverdueAmount}
              />
            </div>
          </>
        )}

        {activeTab === "Related Documents" &&
          documents &&
          documents.length > 0 && (
            <div className="grid grid-cols-2 gap-6">
              <Detail label="DocumentID" value={documents[0].DocumentID} />
              <Detail label="EntityType" value={documents[0].EntityType} />
              <Detail label="LoanID" value={documents[0].LoanID} />
            </div>
          )}

        {activeTab === "Audit Trail" && (
          <ul className="list-disc list-inside text-sm text-gray-800 space-y-2">
            <li>
              <span className="text-gray-500">[{caseData.createdAt}]</span> Case
              created by system from createForm.
            </li>
            <li>
              <span className="text-gray-500">[8:29:04 PM]</span> Case assigned
              to {caseData.PersonResponsible}.
            </li>
            <li>
              <span className="text-gray-500">[8:59:04 PM]</span> Status changed
              to "Under Investigation". Comment added: "Initial review
              completed."
            </li>
            <li>
              <span className="text-gray-500">[3:31:37 PM]</span> Case
              resolution approved by checker E109.
            </li>
          </ul>
        )}

        {/* Content Based on Active Tab */}

        {activeTab === "Comments" && (
          <div className="space-y-4">
            {comments.length > 0 ? (
              comments.map((comment: any, index: number) =>
                comment && comment.comment ? ( // Check if comment is defined and has a 'comment' property
                  <div
                    key={index}
                    className="bg-gray-100 p-4 rounded-lg shadow-sm mb-2"
                  >
                    {/* Check if the current comment is being edited */}
                    {isEditing && editingComment?._id === comment._id ? (
                      <div className="flex flex-col">
                        <textarea
                          value={newComment}
                          onChange={(e) => setNewComment(e.target.value)}
                          className="w-full p-3 border rounded-md bg-gray-100 text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 shadow-sm border-gray-400"
                          rows={4}
                        />
                        <div className="flex justify-between mt-2">
                          <button
                            onClick={handleSaveEdit}
                            className="bg-gray-600 text-white py-2 px-6 rounded-md transition-colors duration-200 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                          >
                            Save Edit
                          </button>
                          <button
                            onClick={() => {
                              setIsEditing(false);
                              setEditingComment(null);
                              setNewComment("");
                            }}
                            className="bg-red-600 text-white py-2 px-6 rounded-md transition-colors duration-200 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-red-500"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm text-gray-800">
                          {comment.comment}
                        </p>
                        <div className="mt-1 text-xs text-gray-500 flex justify-between">
                          <span>By: {comment.createdBy || "Unknown"}</span>
                          <span>
                            {new Date(comment.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <div className="mt-2 flex justify-between">
                          <button
                            onClick={() => handleEditComment(comment)}
                            className="text-blue-600"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteComment(comment)}
                            className="text-red-600"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ) : null // Skip rendering if comment is invalid
              )
            ) : (
              <p className="text-gray-500">
                No comments available for this case.
              </p>
            )}

            {/* Comment Input (for adding new comments) */}
            <div className="mt-4">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                className="w-full p-3 border rounded-md bg-gray-100 text-gray-700 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-gray-400 shadow-sm border-gray-400"
                rows={4}
                placeholder="Add a comment"
              />
              <div className="flex justify-between mt-2">
                {isEditing ? (
                  <button
                    onClick={handleSaveEdit}
                    className="bg-gray-600 text-white py-2 px-6 rounded-md transition-colors duration-200 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Save Edit
                  </button>
                ) : (
                  <button
                    onClick={handleAddComment}
                    className="bg-gray-600 text-white py-2 px-6 rounded-md transition-colors duration-200 hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-500"
                  >
                    Add Comment
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === "Customer History" && (
          <div className="space-y-3">
            <h3 className="text-lg font-semibold mb-2  text-gray-700">
              Customer Case History
            </h3>
            {caseData.customerHistory && caseData.customerHistory.length > 0 ? (
              <table className="min-w-full bg-white border border-gray-300 rounded text-sm">
                <thead className="bg-gray-200 text-gray-700">
                  <tr>
                    <th className="p-2 border">Case ID</th>
                    <th className="p-2 border">Loan ID</th>
                    <th className="p-2 border">Branch</th>
                    <th className="p-2 border">Case Type</th>
                    <th className="p-2 border">Severity</th>
                    <th className="p-2 border">Status</th>
                    <th className="p-2 border">Created At</th>
                    <th className="p-2 border">Resolver</th>
                  </tr>
                </thead>
                <tbody>
                  {caseData.customerHistory.map(
                    (historyCase: any, index: number) => (
                      <tr key={index} className="border-t">
                        <td className="p-2 border">
                          {historyCase.caseSequenceId || "-"}
                        </td>
                        <td className="p-2 border">
                          {historyCase.LoanID || "-"}
                        </td>
                        <td className="p-2 border">
                          {historyCase.Branch || "-"}
                        </td>
                        <td className="p-2 border">
                          {historyCase.CaseType || "-"}
                        </td>
                        <td className="p-2 border">
                          {historyCase.Severity || "-"}
                        </td>
                        <td className="p-2 border">
                          {historyCase.Status || "-"}
                        </td>

                        <td className="p-2 border">
                          {new Date(historyCase.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-2 border">
                          {historyCase.PersonResponsible || "-"}
                        </td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            ) : (
              <p>No previous cases found for this customer.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const Detail = ({ label, value }: { label: string; value: any }) => (
  <div className="text-sm">
    <div className="text-gray-500 font-medium">{label}</div>
    <div className="text-gray-900">{value}</div>
  </div>
);

export default CaseDetailModal;
