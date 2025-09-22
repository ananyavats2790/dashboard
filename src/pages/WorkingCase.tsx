import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useBackend } from "../context/backendContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
import Select from "react-select";

interface RecommendedActionOption {
  label: string;
  value: string;
}
const WorkingCase = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { loanId, uniqueId, triggerID } = location.state || {};

  const {
    getCaseById,
    addActionToCase,
    userInfo,
    addCommentToAction,
    getActionsByLoanIdUniqueIdAndTriggerId,
    toggleWatchlist,
  } = useBackend();

  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showAddActionInput, setShowAddActionInput] = useState(false);
  const [newActionText, setNewActionText] = useState("");
  const [activeCommentActionId, setActiveCommentActionId] = useState<
    string | null
  >(null);
  const [newCommentText, setNewCommentText] = useState("");
  const [recommendedOptions, setRecommendedOptions] = useState<
    RecommendedActionOption[]
  >([]);
  const [watchlistLoading, setWatchlistLoading] = useState(false);

  useEffect(() => {
    const fetchCase = async () => {
      if (!uniqueId) return;
      setLoading(true);
      const data = await getCaseById(uniqueId);
      setCaseData(data);
      setLoading(false);
    };

    fetchCase();
  }, [uniqueId]);

  useEffect(() => {
    const fetchRecommendedActions = async () => {
      if (!loanId || !uniqueId || !triggerID) return;
      const actions = await getActionsByLoanIdUniqueIdAndTriggerId(
        loanId,
        uniqueId,
        triggerID
      );
      const options =
        actions?.map((act: string) => ({ label: act, value: act })) || [];
      setRecommendedOptions(options);
    };

    fetchRecommendedActions();
  }, [loanId, uniqueId, triggerID]);

  const handleAddActionSubmit = async () => {
    if (!newActionText.trim()) return;
    const success = await addActionToCase(
      loanId,
      uniqueId,
      triggerID,
      newActionText.trim(),
      "createdBy"
    );
    if (success) {
      const data = await getCaseById(uniqueId);
      setCaseData(data);
      setNewActionText("");
      setShowAddActionInput(false);
    }
  };

  const handleAddComment = async (actionId: string) => {
    if (!newCommentText.trim()) return;
    const result = await addCommentToAction(
      loanId,
      uniqueId,
      actionId,
      newCommentText.trim(),
      userInfo?.employeeID || "Unknown"
    );
    if (result) {
      const data = await getCaseById(uniqueId);
      setCaseData(data);
      setNewCommentText("");
      setActiveCommentActionId(null);
    }
  };

  const handleRecommendedSelect = async (
    selected: RecommendedActionOption | null
  ) => {
    if (!selected || !selected.value) return;
    const success = await addActionToCase(loanId, uniqueId, triggerID,selected.value,"createdBy");
    if (success) {
      const data = await getCaseById(uniqueId);
      setCaseData(data);
    }
  };

  const handleToggleWatchlist = async () => {
    if (!uniqueId) return;

    setWatchlistLoading(true);
    const result = await toggleWatchlist(uniqueId);

    if (result && result.success) {
      // Update the local case data to reflect the change
      setCaseData((prev: any) => ({
        ...prev,
        watchlist: result.watchlist,
      }));

      const message = result.watchlist
        ? "Case added to watchlist successfully!"
        : "Case removed from watchlist successfully!";
      alert(message);
    } else {
      alert("Failed to update watchlist status.");
    }
    setWatchlistLoading(false);
  };
  const handleBack = () => {
    navigate(-1); // To navigate to the previous page in history
  };

  const handelAddTrigger = async () => {
    navigate("/createAlert", {
      state: {
        loanId: loanId,
      },
    });
  };

  if (loading)
    return (
      <p className="text-center text-gray-600 mt-10">Loading case data...</p>
    );
  if (!caseData)
    return (
      <p className="text-center text-red-600 mt-10">No case data found.</p>
    );

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-12">
      <div className="max-w-6xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-200 h-[90vh] overflow-y-auto">
        <div className="flex items-center mb-8 border-b pb-4">
          <button
            onClick={handleBack}
            className="text-gray-600 hover:text-gray-900 text-xl mr-4 p-2 rounded-full hover:bg-gray-200 transition"
            title="Go Back"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
          <h1 className="text-3xl font-semibold text-gray-800">Case Details</h1>
        </div>
        <div className="flex space-x-4 mb-6">
          <button
            onClick={handelAddTrigger}
            className="px-3 py-1 text-sm border border-red-500 text-red-600 rounded hover:bg-red-100 transition"
          >
            + Add Trigger
          </button>
          <button
            onClick={handleToggleWatchlist}
            disabled={watchlistLoading}
            className={`px-3 py-1 text-sm border rounded transition ${
              caseData?.watchlist
                ? "border-red-500 text-red-600 hover:bg-red-100"
                : "border-gray-500 text-gray-600 hover:bg-gray-100"
            } ${watchlistLoading ? "opacity-50 cursor-not-allowed" : ""}`}
          >
            {watchlistLoading
              ? "Updating..."
              : caseData?.watchlist
              ? "Remove from Watchlist"
              : "Add to Watchlist"}
          </button>
          <button
            className="px-3 py-1 text-sm border border-red-500 text-red-600 rounded hover:bg-red-100 transition"
          >
            + Geotag
          </button>
        </div>

        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-gray-700 mb-8">
          <p>
            <span className="font-semibold text-gray-900">Loan ID:</span>{" "}
            {loanId}
          </p>
          <p>
            <span className="font-semibold text-gray-900">Unique ID:</span>{" "}
            {uniqueId}
          </p>
          <p>
            <span className="font-semibold text-gray-900">State:</span>{" "}
            {caseData.State}
          </p>
          <p>
            <span className="font-semibold text-gray-900">Branch:</span>{" "}
            {caseData.Branch}
          </p>
          <p>
            <span className="font-semibold text-gray-900">Severity:</span>{" "}
            {caseData.Severity}
          </p>
          <p>
            <span className="font-semibold text-gray-900">Status:</span>{" "}
            {caseData.Status}
          </p>
          <p>
            <span className="font-semibold text-gray-900">Checker:</span>{" "}
            {caseData.Checker}
          </p>
          <p>
            <span className="font-semibold text-gray-900">EscalateId:</span>{" "}
            {caseData.EscalateId}
          </p>
        </div>

        {/* CASE COMMENTS */}
        <div className="mb-10">
          <h2 className="text-xl font-semibold text-gray-700 mb-4">
            Case Comments
          </h2>
          {caseData.comments?.length === 0 ? (
            <p className="text-gray-500 italic">No comments found.</p>
          ) : (
            <ul className="space-y-2">
              {caseData.comments.map((comment: any, index: number) => (
                <li
                  key={index}
                  className="pl-3 border-l-4 border-gray-500 bg-gray-50 py-2 px-3 rounded-sm"
                >
                  <div className="flex justify-between mb-0.5">
                    <span className="font-medium text-gray-800 text-sm">
                      {comment.createdBy}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(comment.createdAt).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700 mt-1">
                    {comment.comment}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Actions */}
        <div>
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-gray-700">Actions</h2>
            <div className="flex space-x-3">
              <div className="w-64">
                <Select
                  placeholder="Recommended Action"
                  options={recommendedOptions}
                  onChange={handleRecommendedSelect}
                  className="text-sm"
                  styles={{
                    menu: (provided) => ({
                      ...provided,
                      maxHeight: 150,
                      overflowY: "auto",
                    }),
                    menuPortal: (base) => ({ ...base, zIndex: 9999 }),
                  }}
                  menuPortalTarget={document.body}
                  menuPosition="fixed"
                />
              </div>
              <button
                onClick={() => setShowAddActionInput((prev) => !prev)}
                className="px-4 py-2 bg-green-100 text-green-700 rounded hover:bg-green-300 transition"
              >
                {showAddActionInput ? "Cancel" : "+ Add New Action"}
              </button>
            </div>
          </div>

          {/* Add Action Manually */}
          {showAddActionInput && (
            <div className="mb-6 p-4 bg-gray-50 border rounded">
              <textarea
                value={newActionText}
                onChange={(e) => setNewActionText(e.target.value)}
                placeholder="Enter action text..."
                className="w-full p-2 border rounded mb-2"
              />
              <button
                onClick={handleAddActionSubmit}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-400 transition"
              >
                Submit Action
              </button>
            </div>
          )}

          {caseData.AllActionsToBeOrTaken?.length === 0 ? (
            <p className="text-gray-500 italic">No actions found.</p>
          ) : (
            <div className="space-y-5">
              {caseData.AllActionsToBeOrTaken.map(
                (actionItem: any, index: number) => (
                  <div
                    key={index}
                    className="border border-gray-300 rounded-xl p-5 bg-white shadow-sm flex flex-col justify-between"
                  >
                    {/* Action Header */}
                    <div className="flex justify-between items-center mb-3">
                      <p className="text-lg font-semibold text-gray-800">
                        Action: {actionItem.action}
                      </p>
                      <span className="text-sm text-gray-500">
                        Created At:{" "}
                        {new Date(actionItem.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {/* Comments */}
                    <div className="mb-4">
                      <h3 className="font-medium text-gray-700 mb-2">
                        Comments:
                      </h3>
                      {actionItem.comments?.length === 0 ? (
                        <p className="text-gray-500 italic">
                          No comments on this action.
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {actionItem.comments.map(
                            (comment: any, i: number) => (
                              <li
                                key={i}
                                className="pl-3 border-l-4 border-gray-500 bg-gray-50 py-2 px-3 rounded-sm"
                              >
                                <div className="flex justify-between mb-0.5">
                                  <span className="font-medium text-gray-800 text-sm">
                                    {comment.createdBy || "Unknown"}
                                  </span>
                                  <span className="text-xs text-gray-500">
                                    {new Date(comment.date).toLocaleString()}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700 mt-1">
                                  {comment.text}
                                </p>
                              </li>
                            )
                          )}
                        </ul>
                      )}
                    </div>

                    {/* Add Comment Button */}
                    <div className="mt-auto">
                      {activeCommentActionId === actionItem._id ? (
                        <div className="mt-2 space-y-2">
                          <textarea
                            value={newCommentText}
                            onChange={(e) => setNewCommentText(e.target.value)}
                            placeholder="Enter comment..."
                            className="w-full p-2 border rounded"
                          />
                          <div className="flex space-x-2">
                            <button
                              onClick={() => handleAddComment(actionItem._id)}
                              className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-400 transition"
                            >
                              Submit Comment
                            </button>
                            <button
                              onClick={() => {
                                setNewCommentText("");
                                setActiveCommentActionId(null);
                              }}
                              className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() =>
                            setActiveCommentActionId(actionItem._id)
                          }
                          className="mt-2 px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-300 transition"
                        >
                          + Add Comment
                        </button>
                      )}
                    </div>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default WorkingCase;

// import { useEffect, useState } from "react";
// import { useLocation, useNavigate } from "react-router-dom";
// import { useBackend } from "../context/backendContext";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";
// import Select from "react-select";

// interface RecommendedActionOption {
//   label: string;
//   value: string;
// }

// const WorkingCase = () => {
//   const location = useLocation();
//   const navigate = useNavigate();
//   const { loanId, uniqueId, triggerID } = location.state || {};

//   const {
//     getCaseById,
//     addActionToCase,
//     userInfo,
//     addCommentToAction,
//     getActionsByLoanIdUniqueIdAndTriggerId,
//     toggleWatchlist,
//     createComment,
//     updateComment,
//     deleteComment,
//     executeScenarioAndSyncWithCase,
//     getAllActionsAndScenarios,
//   } = useBackend();

//   const [caseData, setCaseData] = useState<any>(null);
//   const [loading, setLoading] = useState(true);
//   const [recommendedOptions, setRecommendedOptions] = useState<
//     RecommendedActionOption[]
//   >([]);
//   const [showAddActionInput, setShowAddActionInput] = useState(false);
//   const [newActionText, setNewActionText] = useState("");
//   const [activeCommentActionId, setActiveCommentActionId] = useState<
//     string | null
//   >(null);
//   const [newCommentText, setNewCommentText] = useState("");
//   const [watchlistLoading, setWatchlistLoading] = useState(false);
//   const [newCaseComment, setNewCaseComment] = useState("");
//   const [isEditingCaseComment, setIsEditingCaseComment] = useState(false);
//   const [editingCaseComment, setEditingCaseComment] = useState<any>(null);

//   useEffect(() => {
//     const fetchCase = async () => {
//       if (!uniqueId) return;
//       setLoading(true);
//       const data = await getCaseById(uniqueId);
//       setCaseData(data);
//       setLoading(false);
//     };
//     fetchCase();
//   }, [uniqueId]);

//   useEffect(() => {
//     const fetchRecommendedActions = async () => {
//       if (!loanId || !uniqueId || !triggerID) return;

//       const actions = await getActionsByLoanIdUniqueIdAndTriggerId(
//         loanId,
//         uniqueId,
//         triggerID
//       );
//       if (!actions) return;

//       const existingActions =
//         caseData?.AllActionsToBeOrTaken?.map((a: any) => a.action) || [];
//       const filteredActions = actions.filter(
//         (act: string) => !existingActions.includes(act)
//       );
//       setRecommendedOptions(
//         filteredActions.map((val: string) => ({ label: val, value: val }))
//       );
//     };

//     fetchRecommendedActions();
//   }, [loanId, uniqueId, triggerID, caseData?.AllActionsToBeOrTaken]);

//   const handleRecommendedSelect = async (
//     selected: RecommendedActionOption | null
//   ) => {
//     if (!selected || !selected.value || !userInfo) return;
//     const result = await executeScenarioAndSyncWithCase(
//       loanId,
//       uniqueId,
//       triggerID,
//       selected.value,
//       userInfo.employeeID
//     );
//     if (result) {
//       const data = await getCaseById(uniqueId);
//       setCaseData(data);
//     }
//   };

//   const handleAddActionSubmit = async () => {
//     if (!newActionText.trim()) return;
//     const success = await addActionToCase(
//       loanId,
//       uniqueId,
//       newActionText.trim()
//     );
//     if (success) {
//       const data = await getCaseById(uniqueId);
//       setCaseData(data);
//       setNewActionText("");
//       setShowAddActionInput(false);
//     }
//   };

//   const handleAddComment = async (actionId: string) => {
//     if (!newCommentText.trim()) return;
//     const result = await addCommentToAction(
//       loanId,
//       uniqueId,
//       actionId,
//       newCommentText.trim(),
//       userInfo?.employeeID || "Unknown"
//     );
//     if (result) {
//       const data = await getCaseById(uniqueId);
//       setCaseData(data);
//       setNewCommentText("");
//       setActiveCommentActionId(null);
//     }
//   };

//   const handleToggleWatchlist = async () => {
//     if (!uniqueId) return;
//     setWatchlistLoading(true);
//     const result = await toggleWatchlist(uniqueId);
//     if (result && result.success) {
//       setCaseData((prev: any) => ({
//         ...prev,
//         watchlist: result.watchlist,
//       }));
//       alert(
//         result.watchlist
//           ? "Case added to watchlist!"
//           : "Case removed from watchlist!"
//       );
//     } else {
//       alert("Failed to update watchlist.");
//     }
//     setWatchlistLoading(false);
//   };

//   const handleBack = () => navigate(-1);

//   const handelAddTrigger = () => {
//     navigate("/createAlert", { state: { loanId } });
//   };

//   const handleAddCaseComment = async () => {
//     if (!newCaseComment.trim() || !userInfo) return;
//     try {
//       await createComment(uniqueId, newCaseComment.trim(), userInfo.employeeID);
//       const data = await getCaseById(uniqueId);
//       setCaseData(data);
//       setNewCaseComment("");
//     } catch (err) {
//       console.error("Error adding comment:", err);
//     }
//   };

//   const handleEditCaseComment = (comment: any) => {
//     setEditingCaseComment(comment);
//     setNewCaseComment(comment.comment);
//     setIsEditingCaseComment(true);
//   };

//   const handleSaveCaseCommentEdit = async () => {
//     if (!newCaseComment.trim() || !editingCaseComment) return;
//     try {
//       await updateComment(
//         uniqueId,
//         editingCaseComment._id,
//         newCaseComment.trim()
//       );
//       const data = await getCaseById(uniqueId);
//       setCaseData(data);
//       setIsEditingCaseComment(false);
//       setEditingCaseComment(null);
//       setNewCaseComment("");
//     } catch (err) {
//       console.error("Error updating comment:", err);
//     }
//   };

//   const handleDeleteCaseComment = async (commentId: string) => {
//     if (!window.confirm("Are you sure you want to delete this comment?"))
//       return;
//     try {
//       const success = await deleteComment(uniqueId, commentId);
//       if (success) {
//         const data = await getCaseById(uniqueId);
//         setCaseData(data);
//       }
//     } catch (err) {
//       console.error("Error deleting comment:", err);
//     }
//   };

//   if (loading)
//     return (
//       <p className="text-center text-gray-600 mt-10">Loading case data...</p>
//     );
//   if (!caseData)
//     return (
//       <p className="text-center text-red-600 mt-10">No case data found.</p>
//     );

//   return (
//     <div className="min-h-screen bg-gray-100 py-8 px-12">
//       <div className="max-w-6xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-200 h-[90vh] overflow-y-auto">
//         <div className="flex items-center mb-8 border-b pb-4">
//           <button
//             onClick={handleBack}
//             className="text-gray-600 hover:text-gray-900 text-xl mr-4 p-2 rounded-full hover:bg-gray-200 transition"
//           >
//             <FontAwesomeIcon icon={faArrowLeft} />
//           </button>
//           <h1 className="text-3xl font-semibold text-gray-800">Case Details</h1>
//         </div>

//         <div className="flex space-x-4 mb-6">
//           <button
//             onClick={handelAddTrigger}
//             className="px-3 py-1 text-sm border border-red-500 text-red-600 rounded hover:bg-red-100 transition"
//           >
//             + Add Trigger
//           </button>
//           <button
//             onClick={handleToggleWatchlist}
//             disabled={watchlistLoading}
//             className={`px-3 py-1 text-sm border rounded transition ${
//               caseData?.watchlist
//                 ? "border-red-500 text-red-600 hover:bg-red-100"
//                 : "border-gray-500 text-gray-600 hover:bg-gray-100"
//             } ${watchlistLoading ? "opacity-50 cursor-not-allowed" : ""}`}
//           >
//             {watchlistLoading
//               ? "Updating..."
//               : caseData?.watchlist
//               ? "Remove from Watchlist"
//               : "Add to Watchlist"}
//           </button>
//         </div>

//         {/* Case Metadata */}
//         <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-gray-700 mb-8">
//           <p>
//             <span className="font-semibold text-gray-900">Loan ID:</span>{" "}
//             {loanId}
//           </p>
//           <p>
//             <span className="font-semibold text-gray-900">Unique ID:</span>{" "}
//             {uniqueId}
//           </p>
//           <p>
//             <span className="font-semibold text-gray-900">State:</span>{" "}
//             {caseData.State}
//           </p>
//           <p>
//             <span className="font-semibold text-gray-900">Branch:</span>{" "}
//             {caseData.Branch}
//           </p>
//           <p>
//             <span className="font-semibold text-gray-900">Severity:</span>{" "}
//             {caseData.Severity}
//           </p>
//           <p>
//             <span className="font-semibold text-gray-900">Status:</span>{" "}
//             {caseData.Status}
//           </p>
//           <p>
//             <span className="font-semibold text-gray-900">Checker:</span>{" "}
//             {caseData.Checker}
//           </p>
//           <p>
//             <span className="font-semibold text-gray-900">EscalateId:</span>{" "}
//             {caseData.EscalateId}
//           </p>
//         </div>

//         {/* Case Comments Section with Edit/Delete */}
//         <div className="mb-10">
//           <h2 className="text-xl font-semibold text-gray-700 mb-4">
//             Case Comments
//           </h2>
//           {caseData.comments?.length === 0 ? (
//             <p className="text-gray-500 italic">No comments found.</p>
//           ) : (
//             <ul className="space-y-2">
//               {caseData.comments.map((comment: any, index: number) => (
//                 <li
//                   key={index}
//                   className="pl-3 border-l-4 border-gray-500 bg-gray-50 py-2 px-3 rounded-sm"
//                 >
//                   {isEditingCaseComment &&
//                   editingCaseComment?._id === comment._id ? (
//                     <div>
//                       <textarea
//                         value={newCaseComment}
//                         onChange={(e) => setNewCaseComment(e.target.value)}
//                         className="w-full p-2 border rounded mb-2"
//                       />
//                       <div className="flex space-x-2">
//                         <button
//                           onClick={handleSaveCaseCommentEdit}
//                           className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-300"
//                         >
//                           Save
//                         </button>
//                         <button
//                           onClick={() => {
//                             setIsEditingCaseComment(false);
//                             setEditingCaseComment(null);
//                             setNewCaseComment("");
//                           }}
//                           className="bg-gray-300 text-gray-700 px-3 py-1 rounded hover:bg-gray-400"
//                         >
//                           Cancel
//                         </button>
//                       </div>
//                     </div>
//                   ) : (
//                     <>
//                       <div className="flex justify-between mb-0.5">
//                         <span className="font-medium text-gray-800 text-sm">
//                           {comment.createdBy}
//                         </span>
//                         <span className="text-xs text-gray-500">
//                           {new Date(comment.createdAt).toLocaleString()}
//                         </span>
//                       </div>
//                       <p className="text-sm text-gray-700 mt-1">
//                         {comment.comment}
//                       </p>
//                       <div className="flex space-x-4 text-sm mt-2">
//                         <button
//                           onClick={() => handleEditCaseComment(comment)}
//                           className="text-blue-600 hover:underline"
//                         >
//                           Edit
//                         </button>
//                         <button
//                           onClick={() => handleDeleteCaseComment(comment._id)}
//                           className="text-red-600 hover:underline"
//                         >
//                           Delete
//                         </button>
//                       </div>
//                     </>
//                   )}
//                 </li>
//               ))}
//             </ul>
//           )}

//           {/* Add New Comment */}
//           <div className="mt-4">
//             <textarea
//               value={newCaseComment}
//               onChange={(e) => setNewCaseComment(e.target.value)}
//               placeholder="Add a comment..."
//               className="w-full p-2 border rounded mb-2"
//             />
//             {!isEditingCaseComment && (
//               <button
//                 onClick={handleAddCaseComment}
//                 className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900"
//               >
//                 + Add Comment
//               </button>
//             )}
//           </div>
//         </div>

//         {/* Actions */}
//         <div>
//           <div className="flex justify-between items-center mb-4">
//             <h2 className="text-xl font-semibold text-gray-700">Actions</h2>
//             <div className="flex space-x-3">
//               <div className="w-64">
//                 <Select
//                   placeholder="Recommended Action"
//                   options={recommendedOptions}
//                   onChange={handleRecommendedSelect}
//                   className="text-sm"
//                   styles={{
//                     menu: (provided) => ({
//                       ...provided,
//                       maxHeight: 150,
//                       overflowY: "auto",
//                     }),
//                     menuPortal: (base) => ({ ...base, zIndex: 9999 }),
//                   }}
//                   menuPortalTarget={document.body}
//                   menuPosition="fixed"
//                 />
//               </div>
//               <button
//                 onClick={() => setShowAddActionInput((prev) => !prev)}
//                 className="px-4 py-2 bg-green-100 text-green-700 rounded hover:bg-green-300 transition"
//               >
//                 {showAddActionInput ? "Cancel" : "+ Add New Action"}
//               </button>
//             </div>
//           </div>

//           {/* Add Action Manually */}
//           {showAddActionInput && (
//             <div className="mb-6 p-4 bg-gray-50 border rounded">
//               <textarea
//                 value={newActionText}
//                 onChange={(e) => setNewActionText(e.target.value)}
//                 placeholder="Enter action text..."
//                 className="w-full p-2 border rounded mb-2"
//               />
//               <button
//                 onClick={handleAddActionSubmit}
//                 className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-400 transition"
//               >
//                 Submit Action
//               </button>
//             </div>
//           )}

//           {caseData.AllActionsToBeOrTaken?.length === 0 ? (
//             <p className="text-gray-500 italic">No actions found.</p>
//           ) : (
//             <div className="space-y-5">
//               {caseData.AllActionsToBeOrTaken.map(
//                 (actionItem: any, index: number) => (
//                   <div
//                     key={index}
//                     className="border border-gray-300 rounded-xl p-5 bg-white shadow-sm flex flex-col justify-between"
//                   >
//                     {/* Action Header */}
//                     <div className="flex justify-between items-center mb-3">
//                       <p className="text-lg font-semibold text-gray-800">
//                         Action: {actionItem.action}
//                       </p>
//                       <span className="text-sm text-gray-500">
//                         Created At:{" "}
//                         {new Date(actionItem.createdAt).toLocaleString()}
//                       </span>
//                     </div>

//                     {/* Comments */}
//                     <div className="mb-4">
//                       <h3 className="font-medium text-gray-700 mb-2">
//                         Comments:
//                       </h3>
//                       {actionItem.comments?.length === 0 ? (
//                         <p className="text-gray-500 italic">
//                           No comments on this action.
//                         </p>
//                       ) : (
//                         <ul className="space-y-2">
//                           {actionItem.comments.map(
//                             (comment: any, i: number) => (
//                               <li
//                                 key={i}
//                                 className="pl-3 border-l-4 border-gray-500 bg-gray-50 py-2 px-3 rounded-sm"
//                               >
//                                 <div className="flex justify-between mb-0.5">
//                                   <span className="font-medium text-gray-800 text-sm">
//                                     {comment.createdBy || "Unknown"}
//                                   </span>
//                                   <span className="text-xs text-gray-500">
//                                     {new Date(comment.date).toLocaleString()}
//                                   </span>
//                                 </div>
//                                 <p className="text-sm text-gray-700 mt-1">
//                                   {comment.text}
//                                 </p>
//                               </li>
//                             )
//                           )}
//                         </ul>
//                       )}
//                     </div>

//                     {/* Add Comment Button */}
//                     <div className="mt-auto">
//                       {activeCommentActionId === actionItem._id ? (
//                         <div className="mt-2 space-y-2">
//                           <textarea
//                             value={newCommentText}
//                             onChange={(e) => setNewCommentText(e.target.value)}
//                             placeholder="Enter comment..."
//                             className="w-full p-2 border rounded"
//                           />
//                           <div className="flex space-x-2">
//                             <button
//                               onClick={() => handleAddComment(actionItem._id)}
//                               className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-400 transition"
//                             >
//                               Submit Comment
//                             </button>
//                             <button
//                               onClick={() => {
//                                 setNewCommentText("");
//                                 setActiveCommentActionId(null);
//                               }}
//                               className="px-4 py-2 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition"
//                             >
//                               Cancel
//                             </button>
//                           </div>
//                         </div>
//                       ) : (
//                         <button
//                           onClick={() =>
//                             setActiveCommentActionId(actionItem._id)
//                           }
//                           className="mt-2 px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-300 transition"
//                         >
//                           + Add Comment
//                         </button>
//                       )}
//                     </div>
//                     {/*  Status Buttons */}
//                     <div className="flex gap-3 mt-4 justify-end">
//                       <button
//                         onClick={() =>
//                           handleActionStatusUpdate(actionItem._id, "Successful")
//                         }
//                         className="px-3 py-1 text-sm bg-gray-800 text-white rounded hover:bg-gray-900"
//                       >
//                         Successful
//                       </button>
//                       <button
//                         onClick={() =>
//                           handleActionStatusUpdate(
//                             actionItem._id,
//                             "Unsuccessful"
//                           )
//                         }
//                         className="px-3 py-1 text-sm bg-gray-800 text-white rounded hover:bg-gray-900"
//                       >
//                         Unsuccessful
//                       </button>
//                       <button
//                         onClick={() =>
//                           handleActionStatusUpdate(actionItem._id, "On Hold")
//                         }
//                         className="px-3 py-1 text-sm bg-gray-800 text-white rounded hover:bg-gray-900"
//                       >
//                         On Hold
//                       </button>
//                     </div>
//                   </div>
//                 )
//               )}
//             </div>
//           )}
//         </div>
//       </div>
//     </div>
//   );
// };

// export default WorkingCase;
