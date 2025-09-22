import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  useBackend,
  type ActionWithDepartment,
} from "../context/backendContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import Select from "react-select";
import { useCaseDetails } from "../hooks/useCaseDetails";
import CaseDetailModal from "../components/CaseDetailModal";
import { MapPin } from "lucide-react";
import { faMapMarkerAlt } from "@fortawesome/free-solid-svg-icons";

interface RecommendedActionOption {
  label: string;
  value: string;
}

const WorkingCase = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { loanId, uniqueId, triggerID, customerId } = location.state || {};

  const {
    getCaseById,
    toggleWatchlist,
    userInfo,
    getActionsFromNextBest123,
    addflowchartActionToCase,
    getCommentsTextFromNextBest123,
    addCommentToCaseAction,
    getSubActionsFromNextBest,
    createActionInCase,
    createComment,
    updateComment,
    deleteComment,
    addCommentToAction,
    requestResolution,
    updateCasePersonResponsibleFromNext,
    deleteActionComment,
    //////for modal not using
    getComments,
    changeCaseStatus,
    escalateCase,
    getAvailableUsers,
    reassignCase,
    /////for uploading file
    uploadCaseAttachment,
  } = useBackend();
  //disable unable button
  const [disabledButton, setDisabledButton] = useState<string | null>(null);
  const [caseData, setCaseData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [watchlistLoading, setWatchlistLoading] = useState(false);
  //for subaction dropdown
  const [selectedCommentsMap, setSelectedCommentsMap] = useState<{
    [key: string]: string;
  }>({});

  const [recommendedOptions, setRecommendedOptions] = useState<
    RecommendedActionOption[]
  >([]);
  const [selectedRecommendedAction, setSelectedRecommendedAction] =
    useState<RecommendedActionOption | null>(null);

  const [showAddActionInput, setShowAddActionInput] = useState(false);
  const [newActionText, setNewActionText] = useState("");

  const [actionComments, setActionComments] = useState<{
    [key: string]: string[];
  }>({});
  const [subActionsMap, setSubActionsMap] = useState<{
    [key: string]: string[];
  }>({});
  // New for case comments
  const [newCaseComment, setNewCaseComment] = useState("");
  const [isEditingCaseComment, setIsEditingCaseComment] = useState(false);
  const [editingCaseComment, setEditingCaseComment] = useState<any>(null);
  //manual comment add in cases
  const [activeCommentActionId, setActiveCommentActionId] = useState<
    string | null
  >(null);
  const [newCommentText, setNewCommentText] = useState("");
  //loadr to check no double request sent
  const [isSendingToChecker, setIsSendingToChecker] = useState(false);
  //loader to send to next conderner person
  const [isSendingToNextPerson, setIsSendingToNextPerson] = useState(false);

  //for modal
  const { selectedCase, handleCaseClick, handleCloseModal } = useCaseDetails(
    async () => {}
  );
  //for uplodaing file
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [address, setAddress] = useState<string | number>("");
  // helper to parse numbers safely
  const parseNumber = (value: any): number => {
    if (typeof value === "number") return value;
    if (typeof value === "string") return parseFloat(value);
    if (value && typeof value === "object" && "$numberDecimal" in value) {
      return parseFloat(value.$numberDecimal);
    }
    return NaN;
  };
  // reverse geocoding function
  const getAddressFromCoords = async (lat: number, lng: number) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}`
      );
      const data = await response.json();
      return data.display_name || "Unknown location";
    } catch (error) {
      console.error("Error fetching address:", error);
      return "Unknown location";
    }
  };

  
  useEffect(() => {
    const fetchCase = async () => {
      if (!uniqueId) return;
      setLoading(true);
      const data = await getCaseById(uniqueId);
      setCaseData(data);
      if (data?.lat && data?.lng) {
          console.log(data.lat,data.lng)
          console.log(parseNumber(data.lat))
          const addr = await getAddressFromCoords(
          parseNumber(data.lat),
          parseNumber(data.lng)
        );
        setAddress(addr);
        } else {
        setAddress("Unknown location");
      }

      setLoading(false);
    };
    fetchCase();
  }, [uniqueId]);
  useEffect(() => {
    const fetchRecommendedActions = async () => {
      if (!loanId || !uniqueId || !triggerID || !userInfo?.department) return;

      const actions: ActionWithDepartment[] | null =
        await getActionsFromNextBest123(loanId, uniqueId, triggerID);

      // console.log("All Actions from Backend:", actions);
      // console.log(" User Department:", userInfo.department);

      if (actions && Array.isArray(actions)) {
        const filtered = actions.filter(
          (a) => !a.Department || a.Department === userInfo.department
        );

        // console.log(" Filtered Actions for this Department:", filtered);

        setRecommendedOptions(
          filtered.map((a) => ({
            label: a.action,
            value: a.action,
          }))
        );
      }
    };

    fetchRecommendedActions();
  }, [loanId, uniqueId, triggerID, userInfo?.department]);

  // useEffect(() => {
  //   const fetchRecommendedActions = async () => {
  //     if (!loanId || !uniqueId || !triggerID) return;
  //     const actions = await getActionsFromNextBest123(
  //       loanId,
  //       uniqueId,
  //       triggerID
  //     );
  //     if (actions) {
  //       setRecommendedOptions(
  //         actions.map((a: string) => ({ label: a, value: a }))
  //       );
  //     }
  //   };
  //   fetchRecommendedActions();
  // }, [loanId, uniqueId, triggerID]);
  //to show and hide contact buttons
  const [nextBestActions, setNextBestActions] = useState<
    ActionWithDepartment[]
  >([]);

  useEffect(() => {
    const fetchActions = async () => {
      if (!loanId || !uniqueId || !triggerID) return;
      const data = await getActionsFromNextBest123(loanId, uniqueId, triggerID);
      if (data) setNextBestActions(data); // store for department matching
    };
    fetchActions();
  }, [loanId, uniqueId, triggerID]);
  const handleToggleWatchlist = async () => {
    if (!uniqueId) return;
    setWatchlistLoading(true);
    const result = await toggleWatchlist(uniqueId);
    if (result?.success) {
      setCaseData((prev: any) => ({ ...prev, watchlist: result.watchlist }));
      alert(
        result.watchlist ? "Added to watchlist!" : "Removed from watchlist!"
      );
    } else {
      alert("Failed to update watchlist.");
    }
    setWatchlistLoading(false);
  };

  const handleBack = () => navigate(-1);

  const handelAddTrigger = () => {
    navigate("/createAlert", { state: { loanId } });
  };

  const handleSubmitAction = async () => {
    const actionToSubmit = newActionText.trim();
    if (
      !actionToSubmit ||
      !loanId ||
      !uniqueId ||
      !triggerID ||
      !userInfo?.employeeID
    ) {
      alert("Missing data or empty action.");
      return;
    }

    const success = await addflowchartActionToCase(
      loanId,
      uniqueId,
      triggerID,
      actionToSubmit,
      userInfo.employeeID
    );

    if (success) {
      alert("Action submitted successfully!");
      setNewActionText("");
      setSelectedRecommendedAction(null);
      setShowAddActionInput(false);
      const updatedCase = await getCaseById(uniqueId);
      setCaseData(updatedCase);
    } else {
      alert("Failed to submit action.");
    }
  };

  const handleRecommendedActionSelect = async (
    selected: RecommendedActionOption | null
  ) => {
    setSelectedRecommendedAction(selected);
    if (
      !selected ||
      !loanId ||
      !uniqueId ||
      !triggerID ||
      !userInfo?.employeeID
    )
      return;

    const success = await addflowchartActionToCase(
      loanId,
      uniqueId,
      triggerID,
      selected.value,
      userInfo.employeeID
    );

    if (success) {
      alert("Action submitted!");
      setSelectedRecommendedAction(null);
      const updatedCase = await getCaseById(uniqueId);
      setCaseData(updatedCase);
    } else {
      alert("Failed to submit.");
    }
  };

  const handleFetchComments = async (actionText: string, condition: string) => {
    if (!loanId || !uniqueId || !triggerID) return;
    const key = `${actionText}-${condition}`;
    if (actionComments[key]) return;
    const comments = await getCommentsTextFromNextBest123(
      loanId,
      uniqueId,
      triggerID,
      actionText,
      condition
    );
    if (comments) {
      setActionComments((prev) => ({ ...prev, [key]: comments }));
    }
  };

  const handleCommentSelect = async (
    comment: string,
    actionText: string,
    condition: string,
    actionMongoId: string
  ) => {
    if (!loanId || !uniqueId || !triggerID || !userInfo?.employeeID) return;

    const result = await addCommentToCaseAction(
      loanId,
      uniqueId,
      triggerID,
      actionText,
      condition,
      actionMongoId,
      comment,
      userInfo.employeeID
    );

    if (result?.success) {
      const updatedCase = await getCaseById(uniqueId);
      setCaseData(updatedCase);
      alert("Action added successfully!");
    } else {
      alert("Failed to Add Remarks.");
    }

    // Track selected comment
    const key = `${actionText}-${condition}`;
    setSelectedCommentsMap((prev) => ({ ...prev, [key]: comment }));

    // Fetch SubActions
    const subActions = await getSubActionsFromNextBest(
      loanId,
      uniqueId,
      triggerID,
      actionText,
      condition,
      comment
    );
    if (subActions) {
      const subKey = `${actionText}-${condition}-${comment}`;
      setSubActionsMap((prev) => ({ ...prev, [subKey]: subActions }));
    }
  };

  const handleSubActionSelect = async (
    subAction: string,
    actionText: string,
    condition: string,
    comment: string
  ) => {
    if (!loanId || !uniqueId || !triggerID || !userInfo?.employeeID) return;

    const success = await createActionInCase(
      loanId,
      uniqueId,
      triggerID,
      actionText,
      condition,
      comment,
      subAction,
      userInfo.employeeID
    );

    if (success) {
      alert(`SubAction "${subAction}" added as a new action.`);
      const updatedCase = await getCaseById(uniqueId);
      setCaseData(updatedCase);
    } else {
      alert("Failed to submit subaction.");
    }
  };
  //case comments
  // Case comment handlers
  const handleAddCaseComment = async () => {
    if (!newCaseComment.trim() || !userInfo) return;
    try {
      await createComment(uniqueId, newCaseComment.trim(), userInfo.employeeID);
      const data = await getCaseById(uniqueId);
      setCaseData(data);
      setNewCaseComment("");
    } catch (err) {
      console.error("Error adding comment:", err);
    }
  };

  const handleEditCaseComment = (comment: any) => {
    setEditingCaseComment(comment);
    setNewCaseComment(comment.comment);
    setIsEditingCaseComment(true);
  };

  const handleSaveCaseCommentEdit = async () => {
    if (!newCaseComment.trim() || !editingCaseComment) return;
    try {
      await updateComment(
        uniqueId,
        editingCaseComment._id,
        newCaseComment.trim()
      );
      const data = await getCaseById(uniqueId);
      setCaseData(data);
      setIsEditingCaseComment(false);
      setEditingCaseComment(null);
      setNewCaseComment("");
    } catch (err) {
      console.error("Error updating comment:", err);
    }
  };

  const handleDeleteCaseComment = async (commentId: string) => {
    if (!window.confirm("Are you sure you want to delete this comment?"))
      return;
    try {
      const success = await deleteComment(uniqueId, commentId);
      if (success) {
        const data = await getCaseById(uniqueId);
        setCaseData(data);
      }
    } catch (err) {
      console.error("Error deleting comment:", err);
    }
  };
  //manually addcomment to action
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
  //delete comment from under action
  const handleDeleteActionComment = async (
    actionId: string,
    commentId: string
  ) => {
    if (!window.confirm("Are you sure you want to remove this action comment?"))
      return;
    if (!loanId || !uniqueId || !triggerID) return;

    const success = await deleteActionComment(
      loanId,
      uniqueId,
      triggerID,
      actionId,
      commentId
    );

    if (success) {
      const updated = await getCaseById(uniqueId);
      setCaseData(updated);
    } else {
      alert("Failed to delete comment.");
    }
  };

  //for uploading file
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleUploadAttachment = async () => {
    if (!selectedFile || !uniqueId || !userInfo?.employeeID) {
      alert("Missing file or user info.");
      return;
    }

    const uploaded = await uploadCaseAttachment(
      uniqueId,
      selectedFile,
      userInfo.employeeID
    );

    if (uploaded) {
      alert("File uploaded successfully!");
      const updated = await getCaseById(uniqueId);
      setCaseData(updated);
      setSelectedFile(null);
    } else {
      alert("File upload failed.");
    }
  };


  const handleTagLocation = async (caseID: string,) => {
  if (!navigator.geolocation) {
    alert("Geolocation is not supported by your browser");
    return;
  }
  console.log(caseID)

  navigator.geolocation.getCurrentPosition(
    async (position) => {
      const lat = position.coords.latitude;
      const lng = position.coords.longitude;
      const timestamp = new Date().toISOString(); // current UTC timestamp
      const updatedBy = userInfo?.firstName
      console.log(updatedBy)

      try {
        const res = await fetch(`http://localhost:8080/api/updateLocation/${caseID}`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            lat,
            lng,
            timestamp,
            updatedBy
          }),
        });

        if (!res.ok) {
          throw new Error("Failed to tag location");
        }

        alert("📍 Location tagged successfully!");
      } catch (err) {
        console.error(err);
        alert("❌ Error tagging location");
      }
    },
    (error) => {
      console.error(error);
      alert("❌ Failed to retrieve location");
    }
  );
};


  if (loading)
    return <p className="text-center mt-10 text-gray-500">Loading...</p>;
  if (!caseData)
    return (
      <p className="text-center mt-10 text-red-500">No case data found.</p>
    );
  // const getAddressFromCoords = async (lat: number, lng: number) => {
  //   try {
  //     const res = await fetch(
  //       `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`
  //     );
  //     const data = await res.json();
  //     return data.display_name || "Unknown location";
  //   } catch {
  //     return "Unknown location";
  //   }
  // };
  // const parseNumber = (value: any): number => {
  //   if (typeof value === "number") return value;
  //   if (typeof value === "string") return parseFloat(value);
  //   if (value && typeof value === "object" && "$numberDecimal" in value) {
  //     return parseFloat(value.$numberDecimal);
  //   }
  //   return NaN;
  // };
  // console.log(getAddressFromCoords(parseNumber(caseData.lat),parseNumber(caseData.lat)))
  return (
    <div className="min-h-screen bg-gray-100 py-8 px-12">
      <div className="max-w-6xl mx-auto bg-white p-8 rounded-2xl shadow-lg border border-gray-200 h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center mb-8 border-b pb-4">
          <button
            onClick={handleBack}
            className="text-gray-600 hover:text-black p-2 mr-4 rounded-full hover:bg-gray-200 transition"
          >
            <FontAwesomeIcon icon={faArrowLeft} />
          </button>
          <h1 className="text-3xl font-semibold text-gray-800">Case Details</h1>
          <button
            onClick={() => handleCaseClick(uniqueId, customerId, loanId)}
            className="text-blue-600 hover:text-blue-800 text-base ml-3 mt-2"
            title="View case details"
          >
            <FontAwesomeIcon icon={faInfoCircle} />
          </button>
        </div>

        {/* Watchlist and Trigger */}
        <div className="flex space-x-4 mb-6">
          <button
            onClick={handelAddTrigger}
            className="px-3 py-1 text-sm border border-red-500 text-red-600 rounded hover:bg-red-100"
          >
            + Add Trigger
          </button>
          <button
            onClick={handleToggleWatchlist}
            disabled={watchlistLoading}
            className={`px-3 py-1 text-sm border rounded ${
              caseData?.watchlist
                ? "border-red-500 text-red-600"
                : "border-gray-500 text-gray-600"
            } ${watchlistLoading ? "opacity-50" : "hover:bg-gray-100"}`}
          >
            {watchlistLoading
              ? "Updating..."
              : caseData?.watchlist
              ? "Remove from Watchlist"
              : "Add to Watchlist"}
          </button>
          <button
          className="flex items-center gap-2 px-4 py-2 text-sm font-medium border border-blue-500 text-blue-600 rounded-lg hover:bg-blue-50 hover:shadow transition"
          onClick={() => handleTagLocation(caseData.caseSequenceId)}
          >
          <MapPin className="w-4 h-4" />
          Tag Location
        </button>
        </div>

        {/* Case Info */}
        <div className="grid grid-cols-2 gap-x-8 gap-y-4 text-gray-700 mb-8">
          <p>
            <span className="font-semibold">Trigger name: </span>Cash payments for processing fees or EMIs instead of through electronic channel
          </p>
          <p>
            <span className="font-semibold">Loan ID:</span> {loanId}
          </p>
          <p>
            <span className="font-semibold">Unique ID:</span> {uniqueId}
          </p>
          <p>
            <span className="font-semibold">State:</span> {caseData.State}
          </p>
          <p>
            <span className="font-semibold">Branch:</span> {caseData.Branch}
          </p>
          <p>
            <span className="font-semibold">Severity:</span> {caseData.Severity}
          </p>
          <p>
            <span className="font-semibold">Status:</span> {caseData.Status}
          </p>
          <p>
            <span className="font-semibold">Checker:</span> {caseData.Checker}
          </p>
          <p>
            <span className="font-semibold">DPD bucket:</span> Nill
          </p>
          <p>
            <span className="font-semibold">EscalateId:</span>{" "}
            {caseData.EscalateId}
          </p>
          <p>
            <span className="font-semibold">Number of cash payments in last 12 months:</span> 6
          </p>
          <p>
            <span className="font-semibold">MOB:</span> 6
          </p>
          <div className="mt-6 border rounded-xl shadow-md p-4 bg-white hover:shadow-lg transition-shadow">
            <h2 className="text-lg font-bold mb-3 text-gray-700 border-b pb-2">
              Field visit details
            </h2>

            <p className="mb-2">
              <span className="font-semibold text-gray-600">Address:</span>{" "}
              <span className="text-gray-800">{address}</span>
            </p>

            <p className="flex items-center gap-2">
              <span className="font-semibold text-gray-600">Location:</span>{" "}
              {(() => {
                const lat = parseNumber(caseData?.lat);
                const lng = parseNumber(caseData?.lng);

                if (Number.isFinite(lat) && Number.isFinite(lng)) {
                  return (
                    <a
                      href={`https://www.google.com/maps?q=${lat},${lng}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-500 underline flex items-center gap-1"
                    >
                      <FontAwesomeIcon icon={faMapMarkerAlt} className="text-red-500" />
                      {lat.toFixed(6)}, {lng.toFixed(6)}
                    </a>
                  );
                }
                return <span className="text-gray-500">Unknown</span>;
              })()}
            </p>
            <p className="mb-2">
              <span className="font-semibold text-gray-600">Timestamp:</span>{" "}
              <span className="text-gray-800">{caseData.GeoTagTimestamp}</span>
            </p>
            <p className="mb-2">
              <span className="font-semibold text-gray-600">Updated By:</span>{" "}
              <span className="text-gray-800">{caseData.LocationUpdatedBy}</span>
            </p>
        </div>
        </div>
        {/* Case Comments Section with Edit/Delete */}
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
                  {isEditingCaseComment &&
                  editingCaseComment?._id === comment._id ? (
                    <div>
                      <textarea
                        value={newCaseComment}
                        onChange={(e) => setNewCaseComment(e.target.value)}
                        className="w-full p-2 border rounded mb-2"
                      />
                      <div className="flex space-x-2">
                        <button
                          onClick={handleSaveCaseCommentEdit}
                          className="bg-blue-100 text-blue-700 px-3 py-1 rounded hover:bg-blue-300"
                        >
                          Save
                        </button>
                        <button
                          onClick={() => {
                            setIsEditingCaseComment(false);
                            setEditingCaseComment(null);
                            setNewCaseComment("");
                          }}
                          className="bg-gray-300 text-gray-700 px-3 py-1 rounded hover:bg-gray-400"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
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
                      <div className="flex space-x-4 text-sm mt-2">
                        <button
                          onClick={() => handleEditCaseComment(comment)}
                          className="text-blue-600 hover:underline"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteCaseComment(comment._id)}
                          className="text-red-600 hover:underline"
                        >
                          Delete
                        </button>
                      </div>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}

          {/* Add New Comment */}
          <div className="mt-4">
            <textarea
              value={newCaseComment}
              onChange={(e) => setNewCaseComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full p-2 border rounded mb-2"
            />
            {!isEditingCaseComment && (
              <button
                onClick={handleAddCaseComment}
                className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-900"
              >
                + Add Remarks
              </button>
            )}
          </div>
        </div>
        {/* Actions */}
        {/* Actions Section */}
        <div>
          <div className="flex justify-between items-center mb-4 border-b-[1px] border-gray-300 px-2">
            <h2 className="text-2xl font-bold text-gray-700 capitalize">
              Actions to be Taken by you
            </h2>
            <div className="flex space-x-3 p-4">
              {/* <div className="w-64"> */}
              {/* <Select
                  placeholder="Recommended Action"
                  options={recommendedOptions}
                  value={selectedRecommendedAction}
                  onChange={handleRecommendedActionSelect}
                  className="text-sm"
                /> */}
              {/* </div> */}
              <button
                onClick={() => setShowAddActionInput((prev) => !prev)}
                className="px-4 py-2 bg-green-100 text-green-700 rounded hover:bg-green-300"
              >
                {showAddActionInput ? "Cancel" : "+ Add New Action"}
              </button>
            </div>
          </div>

          {showAddActionInput && (
            <div className="mb-6 p-4 bg-gray-50 border rounded">
              <textarea
                value={newActionText}
                onChange={(e) => setNewActionText(e.target.value)}
                placeholder="Enter action text..."
                className="w-full p-2 border rounded mb-2"
              />
              <button
                onClick={handleSubmitAction}
                className="px-4 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-400"
              >
                Submit Action
              </button>
            </div>
          )}

          {caseData.AllActionsToBeOrTaken &&
          caseData.AllActionsToBeOrTaken.length > 0 ? (
            caseData.AllActionsToBeOrTaken.map(
              (actionItem: any, index: number) => {
                const actionText = actionItem.action;
                const mongoId = actionItem._id;
                const contactKey = `${actionText}-Customer Contacted`;
                const notAvailableKey = `${actionText}-Customer Not Available`;

                return (
                  <div
                    key={index}
                    className="border border-gray-300 rounded-xl p-5 bg-white shadow-sm mb-5"
                  >
                    <div className="flex justify-between items-center mb-3">
                      <p className="text-lg font-semibold text-gray-800">
                        Action: {actionText}
                      </p>
                      <span className="text-sm text-gray-500">
                        Created At:{" "}
                        {new Date(actionItem.createdAt).toLocaleString()}
                      </span>
                    </div>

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

                                {comment.createdBy === userInfo?.employeeID && (
                                  <button
                                    onClick={() =>
                                      handleDeleteActionComment(
                                        actionItem._id,
                                        comment._id
                                      )
                                    }
                                    className="text-red-600 hover:underline text-xs mt-1"
                                  >
                                    Undo
                                  </button>
                                )}
                              </li>
                            )
                          )}
                        </ul>
                      )}
                    </div>

                    {/* Add Remarks Button */}
                    <div className="mt-auto mb-3">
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
                              Submit Remark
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
                          className="mt-2 px-3 py-1 text-sm bg-blue-100 text-blue-700 rounded hover:bg-blue-300 transition"
                        >
                          + Add Remark
                        </button>
                      )}
                    </div>
                    {/* here using this code you can not hide buttons contacted not avaibale to next person */}
                    {/* 
  {/(contact|visit)/i.test(actionText) && (
    <div className="flex flex-col gap-2 mb-3">
      <div className="flex gap-4">
        <button
          onClick={() => {
            handleFetchComments(
              actionText,
              "Customer Contacted"
            );
            setDisabledButton("Customer Contacted");
          }}
          disabled={
            disabledButton !== null &&
            disabledButton !== "Customer Contacted"
          }
          className={`px-3 py-1 rounded 
            ${
              disabledButton === "Customer Not Available"
                ? "bg-green-100 text-green-800 opacity-50 cursor-not-allowed"
                : "bg-green-100 text-green-800 hover:bg-green-200"
            }`}
        >
          Customer Contacted
        </button>

        <button
          onClick={() => {
            handleFetchComments(
              actionText,
              "Customer Not Available"
            );
            setDisabledButton("Customer Not Available");
          }}
          disabled={
            disabledButton !== null &&
            disabledButton !== "Customer Not Available"
          }
          className={`px-3 py-1 rounded 
            ${
              disabledButton === "Customer Contacted"
                ? "bg-yellow-100 text-yellow-800 opacity-50 cursor-not-allowed"
                : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
            }`}
        >
          Customer Not Available
        </button>
      </div>
*/}
                    {/* Reset Button */}
                    {/*   {disabledButton && (
        <button
          onClick={() => {
            setDisabledButton(null);
            setActionComments({});
            setSelectedCommentsMap({});
            setSubActionsMap({});
          }}
          className="w-fit mt-2 px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
        >
          Reset
        </button>
      )}
    </div>
  )}
*/}
                    {/* here using this code you can hide buttons contacted not avaibale to next person based on department*/}
                    {/* this is Imediately invoked function */}
                    {(() => {
                      const matchingAction = nextBestActions.find(
                        (a) => a.action === actionItem?.action
                      );

                      const isMatchingText = /(contact|visit)/i.test(
                        actionItem?.action
                      );
                      const isSameDepartment =
                        matchingAction?.Department?.trim().toLowerCase() ===
                        userInfo?.department?.trim().toLowerCase();

                      return isMatchingText && isSameDepartment;
                    })() && (
                      <div className="flex flex-col gap-2 mb-3">
                        <div className="flex gap-4">
                          <button
                            onClick={() => {
                              handleFetchComments(
                                actionText,
                                "Customer Contacted"
                              );
                              setDisabledButton("Customer Contacted");
                            }}
                            disabled={
                              disabledButton !== null &&
                              disabledButton !== "Customer Contacted"
                            }
                            className={`px-3 py-1 rounded 
          ${
            disabledButton === "Customer Not Available"
              ? "bg-green-100 text-green-800 opacity-50 cursor-not-allowed"
              : "bg-green-100 text-green-800 hover:bg-green-200"
          }`}
                          >
                            Customer Contacted
                          </button>

                          <button
                            onClick={() => {
                              handleFetchComments(
                                actionText,
                                "Customer Not Available"
                              );
                              setDisabledButton("Customer Not Available");
                            }}
                            disabled={
                              disabledButton !== null &&
                              disabledButton !== "Customer Not Available"
                            }
                            className={`px-3 py-1 rounded 
          ${
            disabledButton === "Customer Contacted"
              ? "bg-yellow-100 text-yellow-800 opacity-50 cursor-not-allowed"
              : "bg-yellow-100 text-yellow-800 hover:bg-yellow-200"
          }`}
                          >
                            Customer Not Available
                          </button>
                        </div>

                        {/* Reset Button */}
                        {disabledButton && (
                          <button
                            onClick={() => {
                              setDisabledButton(null);
                              setActionComments({});
                              setSelectedCommentsMap({});
                              setSubActionsMap({});
                            }}
                            className="w-fit mt-2 px-3 py-1 bg-gray-200 text-gray-800 rounded hover:bg-gray-300"
                          >
                            Reset
                          </button>
                        )}
                      </div>
                    )}

                    {[contactKey, notAvailableKey].map((key) => {
                      const condition = key.includes("Not")
                        ? "Customer Not Available"
                        : "Customer Contacted";
                      const commentList = actionComments[key];
                      const selectedComment =
                        selectedCommentsMap[`${actionText}-${condition}`];
                      const subKey = `${actionText}-${condition}-${selectedComment}`;

                      return (
                        commentList && (
                          <div key={key} className="mb-4">
                            <label className="text-sm font-medium text-gray-600 mb-1 block">
                              {/* Comments ({condition}): */}
                              Select a reason for the customer’s cash payment
                              from the dropdown menu.
                            </label>
                            <Select
                              options={commentList.map((c) => ({
                                label: c,
                                value: c,
                              }))}
                              onChange={(selected) =>
                                handleCommentSelect(
                                  selected?.value || "",
                                  actionText,
                                  condition,
                                  mongoId
                                )
                              }
                            />

                            {subActionsMap[subKey]?.length > 0 && (
                              <div className="mt-3">
                                <label className="text-sm font-medium text-gray-600 mb-1 block">
                                  Sub-Actions:
                                </label>
                                <Select
                                  placeholder="Select a SubAction"
                                  options={subActionsMap[subKey].map((sub) => ({
                                    label: sub,
                                    value: sub,
                                  }))}
                                  onChange={(selected) => {
                                    if (selected) {
                                      handleSubActionSelect(
                                        selected.value,
                                        actionText,
                                        condition,
                                        selectedComment
                                      );
                                    }
                                  }}
                                />
                              </div>
                            )}
                          </div>
                        )
                      );
                    })}
                  </div>
                );
              }
            )
          ) : (
            <p className="text-gray-500 italic mt-4">No actions available.</p>
          )}
        </div>
        {/* case Management Buttons */}
        <div className="mt-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6 w-full">
          {/* Left Side - File Upload + Attachments */}
          <div className="flex-1 space-y-4">
            {/* Upload Section */}
            <div className="flex items-center gap-4 flex-wrap md:flex-nowrap">
              <input
                type="file"
                onChange={handleFileChange}
                className="border border-gray-300 rounded px-3 py-2 text-sm w-60 file:mr-4"
              />
              <button
                onClick={handleUploadAttachment}
                disabled={!selectedFile}
                className="bg-gray-200 text-gray-800 px-5 py-2 rounded hover:bg-gray-400 shadow-sm"
              >
                Attach File
              </button>

              {/* Move all buttons here in one line */}
              <div className="flex gap-4 ml-auto">
                <button className="bg-gray-200 text-gray-800 px-5 py-2 rounded hover:bg-gray-400 shadow-sm">
                  Ask to Re-Assign
                </button>

                <button
                  className={`px-5 py-2 rounded shadow-sm ${
                    isSendingToNextPerson
                      ? "bg-gray-400 text-gray-800"
                      : "bg-gray-200 text-gray-800 hover:bg-gray-400"
                  }`}
                  disabled={isSendingToNextPerson}
                  onClick={async () => {
                    if (
                      !caseData?.PersonResponsible ||
                      !triggerID ||
                      !uniqueId
                    ) {
                      alert("Missing required fields");
                      return;
                    }

                    setIsSendingToNextPerson(true);
                    const success = await updateCasePersonResponsibleFromNext(
                      caseData.PersonResponsible,
                      triggerID,
                      uniqueId
                    );
                    if (success) {
                      alert("Case updated to next person successfully");
                      const updated = await getCaseById(uniqueId);
                      setCaseData(updated);
                    } else {
                      alert("Failed to update case to next person");
                    }
                    setIsSendingToNextPerson(false);
                  }}
                >
                  {isSendingToNextPerson ? "Sending..." : "Send to Next Person"}
                </button>

                <button
                  disabled={isSendingToChecker}
                  onClick={async () => {
                    if (!uniqueId || !caseData?.Checker) {
                      alert("Missing UniqueId or Checker.");
                      return;
                    }

                    setIsSendingToChecker(true);
                    const success = await requestResolution(
                      uniqueId,
                      caseData.Checker
                    );
                    if (success) {
                      alert("Resolution request sent to Checker.");
                      const updated = await getCaseById(uniqueId);
                      setCaseData(updated);
                    } else {
                      alert("Failed to send resolution request.");
                    }
                    setIsSendingToChecker(false);
                  }}
                  className={`${
                    isSendingToChecker
                      ? "bg-gray-400"
                      : "bg-gray-200 hover:bg-gray-400"
                  } text-gray-800 px-5 py-2 rounded shadow-sm`}
                >
                  {isSendingToChecker ? "Sending..." : "Send to Checker"}
                </button>
              </div>
            </div>

            {/* Attachment List */}
            {caseData.attachments?.length > 0 && (
              <div>
                <h3 className="text-md font-semibold mb-2">Attachments:</h3>
                <ul className="list-disc pl-5 space-y-1 text-sm text-blue-700">
                  {caseData.attachments.map((att: any, idx: number) => (
                    <li key={idx}>
                      <a
                        href={`/${att.filePath}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:underline"
                      >
                        {att.fileName}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        {selectedCase && (
          <CaseDetailModal
            caseData={selectedCase}
            onClose={handleCloseModal}
            createComment={createComment}
            getComments={getComments}
            deleteComment={deleteComment}
            updateComment={updateComment}
            changeCaseStatus={changeCaseStatus}
            userInfo={userInfo}
            escalateCase={escalateCase}
            // refreshInbox={() => {}} // optional, can pass dummy or real refetch logic
            getAvailableUsers={getAvailableUsers}
            reassignCase={reassignCase}
            requestResolution={requestResolution}
          />
        )}
      </div>
    </div>
  );
};

export default WorkingCase;
