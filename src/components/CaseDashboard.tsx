// components/CaseDashboard.tsx
import React, { useEffect, useState } from "react";
import CaseDetailModal from "./CaseDetailModal";
import { useBackend } from "../context/backendContext";
import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { useNavigate } from "react-router-dom";
import { useCaseDetails } from "../hooks/useCaseDetails";

interface Props {
  view?: "all" | "inbox";
  filter?: Record<string, any>;
}

const CaseDashboard: React.FC<Props> = ({ view = "inbox", filter }) => {
  const {
    getCases,
    createComment,
    getComments,
    deleteComment,
    updateComment,
    changeCaseStatus,
    userInfo,
    escalateCase,
    getAvailableUsers,
    reassignCase,
    requestResolution,
  } = useBackend();

  const navigate = useNavigate();

  const [severityCounts, setSeverityCounts] = useState({
    Critical: 0,
    High: 0,
    Medium: 0,
    Low: 0,
  });
  const [cases, setCases] = useState<any[]>([]);
  const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);

  const fetchCases = async () => {
    const params = { ...(view === "all" ? { view: "all" } : {}), ...filter };
    const result = await getCases(params);
    if (result) {
      setSeverityCounts(result.severityCounts);
      setCases(result.data);
    }
  };

  const { selectedCase, handleCaseClick, handleCloseModal } =
    useCaseDetails(fetchCases);

  useEffect(() => {
    fetchCases();
  }, [view, filter, getCases]);

  const handleContainerClick = (severity: string) => {
    setSelectedSeverity(severity);
  };

  const handleBack = () => {
    setSelectedSeverity(null);
  };

  const handleStatusChange = async (
    uniqueId: string,
    loanId: string,
    triggerID: string,
    customerId: string,
    status: string
  ) => {
    const isSuccess = await changeCaseStatus(uniqueId, status);
    if (isSuccess) {
      navigate("/workingCase", {
        state: {
          loanId,
          uniqueId,
          triggerID,
          customerId,
        },
      });
      await fetchCases();
    } else {
      alert("Failed to update status. Please try again.");
    }
  };

  const filteredCases = selectedSeverity
    ? cases.filter((item) => item.Severity === selectedSeverity)
    : [];

  const severityMeta = [
    {
      title: "Critical",
      description: "Critical cases that need immediate attention.",
      bgClass: "bg-gray-800",
      textClass: "text-white",
    },
    {
      title: "High",
      description: "High priority cases that need to be addressed soon.",
      bgClass: "bg-gray-700",
      textClass: "text-white",
    },
    {
      title: "Medium",
      description: "Medium priority cases to be resolved in due time.",
      bgClass: "bg-gray-500",
      textClass: "text-white",
    },
    {
      title: "Low",
      description: "Low priority cases to be dealt with later.",
      bgClass: "bg-gray-300",
      textClass: "text-gray-800",
    },
  ];

  return (
    <div className="p-6 w-full max-w-screen h-[100vh] flex flex-col">
      <div className="w-full max-w-full shadow-lg rounded-lg p-4 bg-white flex-grow overflow-auto">
        <h2 className="text-2xl font-bold mb-4 flex-shrink-0">Cases</h2>

        {selectedSeverity ? (
          <>
            <button
              onClick={handleBack}
              className="mb-4 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
            >
              ← Back
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
              {severityMeta.map((s) => (
                <div
                  key={s.title}
                  className={`
                    ${s.bgClass} ${s.textClass}
                    p-4 rounded-md shadow-md transform transition duration-200 hover:scale-105 cursor-pointer
                    ${
                      selectedSeverity === s.title
                        ? "scale-105 border-2 border-yellow-300"
                        : ""
                    }
                  `}
                  onClick={() => handleContainerClick(s.title)}
                >
                  <div className="flex justify-between items-center mb-1">
                    <h2 className="font-semibold text-lg">{s.title}</h2>
                    <div className="w-7 h-7 flex items-center justify-center rounded-full bg-white text-gray-800 font-bold shadow-inner text-sm">
                      {severityCounts[s.title as keyof typeof severityCounts]}
                    </div>
                  </div>
                  <p className="text-sm">{s.description}</p>
                </div>
              ))}
            </div>

            <h2 className="text-2xl font-bold mb-4 mt-6">
              {selectedSeverity} Cases
            </h2>

            <div className="overflow-x-auto mb-6">
              <table className="min-w-full bg-white shadow-md border border-gray-300 rounded">
                <thead>
                  <tr className="bg-gray-200 text-gray-700 text-left">
                    <th className="p-3">Origin</th>
                    <th className="p-3">Case ID</th>
                    <th className="p-3">Loan ID</th>
                    <th className="p-3">Trigger Ageing</th>
                    <th className="p-3">Created At</th>
                    <th className="p-3">Branch</th>
                    <th className="p-3">Case Type</th>
                    <th className="p-3">Severity</th>
                    <th className="p-3">Responsible</th>
                    <th className="p-3">Status</th>
                    <th className="p-3">Details</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCases.length === 0 ? (
                    <tr>
                      <td
                        colSpan={12}
                        className="text-center p-6 text-gray-500"
                      >
                        No data available.
                      </td>
                    </tr>
                  ) : (
                    filteredCases.map((item) => (
                      <tr
                        key={item._id}
                        className="border-t hover:bg-gray-100"
                        onClick={() =>
                          handleStatusChange(
                            item.uniqueId,
                            item.LoanID,
                            item.triggerID,
                            item.CustomerID,
                            "Under Investigation"
                          )
                        }
                      >
                        <td className="p-3">{item.origin}</td>
                        <td className="p-3">{item.caseSequenceId}</td>
                        <td className="p-3">{item.LoanID}</td>
                        <td className="p-3">
                          {Math.floor(
                            (Date.now() - new Date(item.createdAt).getTime()) /
                              (1000 * 60 * 60 * 24)
                          )}{" "}
                          days
                        </td>
                        <td className="p-3">
                          {new Date(item.createdAt).toLocaleDateString()}
                        </td>
                        <td className="p-3">{item.Branch}</td>
                        <td className="p-3">{item.CaseType}</td>
                        <td className="p-3">{item.Severity}</td>
                        <td className="p-3">{item.PersonResponsible}</td>
                        <td className="p-3">{item.Status}</td>
                        <td className="p-3 text-center">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCaseClick(
                                item.uniqueId,
                                item.CustomerID,
                                item.LoanID
                              );
                            }}
                            className="text-blue-600 hover:text-blue-800 text-base"
                            title="View details"
                          >
                            <FontAwesomeIcon icon={faInfoCircle} />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </>
        ) : (
          <div className="space-y-6">
            {severityMeta.map((s) => (
              <div
                key={s.title}
                className={`${s.bgClass} ${s.textClass} p-6 rounded-lg shadow-md transform transition duration-500 hover:scale-95 cursor-pointer`}
                onClick={() => handleContainerClick(s.title)}
              >
                <div className="flex justify-between items-center mb-1">
                  <h2 className="font-semibold text-xl">{s.title}</h2>
                  <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-800 font-bold shadow-inner">
                    {severityCounts[s.title as keyof typeof severityCounts]}
                  </div>
                </div>
                <p>{s.description}</p>
              </div>
            ))}
          </div>
        )}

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
            refreshInbox={fetchCases}
            getAvailableUsers={getAvailableUsers}
            reassignCase={reassignCase}
            requestResolution={requestResolution}
          />
        )}
      </div>
    </div>
  );
};

export default CaseDashboard;

// import React, { useEffect, useState } from "react";
// import CaseDetailModal from "./CaseDetailModal";
// import { useBackend } from "../context/backendContext";
// import { faInfoCircle } from "@fortawesome/free-solid-svg-icons";
// import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
// import { useNavigate } from "react-router-dom";
// interface Props {
//   view?: "all" | "inbox";
//   filter?: Record<string, any>;
// }

// const CaseDashboard: React.FC<Props> = ({ view = "inbox", filter }) => {
//   const {
//     getCases,
//     getCaseById,
//     getBorrowerInfo,
//     getLmsDataByLoanId,
//     getCaseDocuments,
//     getComments,
//     createComment,
//     userInfo,
//     deleteComment,
//     updateComment,
//     getCasesByCustomerId,
//     changeCaseStatus,
//     escalateCase,
//     getAvailableUsers,
//     reassignCase,
//     requestResolution,
//   } = useBackend();
//   const navigate = useNavigate();
//   const [severityCounts, setSeverityCounts] = useState({
//     Critical: 0,
//     High: 0,
//     Medium: 0,
//     Low: 0,
//   });
//   const [cases, setCases] = useState<any[]>([]);
//   const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
//   const [selectedCase, setSelectedCase] = useState<any | null>(null);

//   const fetchCases = async () => {
//     const params = { ...(view === "all" ? { view: "all" } : {}), ...filter };
//     const result = await getCases(params);
//     if (result) {
//       setSeverityCounts(result.severityCounts);
//       setCases(result.data);
//     }
//   };

//   useEffect(() => {
//     fetchCases();
//   }, [view, filter, getCases]);

//   const handleContainerClick = (severity: string) => {
//     setSelectedSeverity(severity);
//   };

//   const handleBack = () => {
//     setSelectedSeverity(null);
//   };

//   const handleCaseClick = async (
//     caseId: string,
//     customerId: string,
//     loanId: string
//   ) => {
//     try {
//       const detailedCase = await getCaseById(caseId);
//       const borrower = await getBorrowerInfo(customerId);
//       const lmsData = await getLmsDataByLoanId(loanId);
//       const caseDocuments = await getCaseDocuments(loanId);
//       const customerHistory = await getCasesByCustomerId(customerId);

//       const caseWithDetails = {
//         ...detailedCase,
//         borrower,
//         lmsData,
//         documents: caseDocuments,
//         customerHistory,
//       };

//       setSelectedCase(caseWithDetails);
//     } catch (error) {
//       console.error("Error fetching case data:", error);
//     }
//   };

//   const handleCloseModal = () => {
//     setSelectedCase(null);
//   };

//   const handleStatusChange = async (
//     uniqueId: string,
//     loanId: string,
//     triggerID: string,
//     status: string
//   ) => {
//     // alert("enter");

//     const isSuccess = await changeCaseStatus(uniqueId, status);
//     // console.log(isSuccess);

//     if (isSuccess) {
//       navigate("/workingCase", {
//         state: {
//           loanId,
//           uniqueId,
//           triggerID,
//         },
//       });
//       await fetchCases(); // Refresh after navigation
//     } else {
//       alert("Failed to update status. Please try again.");
//     }
//   };

//   // handleCaseOpen
//   // const handleCaseOpen = (
//   //   uniqueId: string,
//   //   loanId: string,
//   //   triggerID: string
//   // ) => {
//   //   navigate("/workingCase", {
//   //     state: {
//   //       loanId: loanId,
//   //       uniqueId: uniqueId,
//   //       triggerID: triggerID,
//   //     },
//   //   });
//   // };

//   const filteredCases = selectedSeverity
//     ? cases.filter((item) => item.Severity === selectedSeverity)
//     : [];

//   const severityMeta = [
//     {
//       title: "Critical",
//       description: "Critical cases that need immediate attention.",
//       bgClass: "bg-gray-800",
//       textClass: "text-white",
//     },
//     {
//       title: "High",
//       description: "High priority cases that need to be addressed soon.",
//       bgClass: "bg-gray-700",
//       textClass: "text-white",
//     },
//     {
//       title: "Medium",
//       description: "Medium priority cases to be resolved in due time.",
//       bgClass: "bg-gray-500",
//       textClass: "text-white",
//     },
//     {
//       title: "Low",
//       description: "Low priority cases to be dealt with later.",
//       bgClass: "bg-gray-300",
//       textClass: "text-gray-800",
//     },
//   ];

//   return (
//     <div className="p-6 w-full max-w-screen h-[100vh] flex flex-col">
//       <div className="w-full max-w-full shadow-lg rounded-lg p-4 bg-white flex-grow overflow-auto">
//         <h2 className="text-2xl font-bold mb-4 flex-shrink-0">Cases</h2>

//         {selectedSeverity ? (
//           <>
//             <button
//               onClick={handleBack}
//               className="mb-4 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
//             >
//               ← Back
//             </button>

//             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
//               {severityMeta.map((s) => (
//                 <div
//                   key={s.title}
//                   className={`
//                     ${s.bgClass} ${s.textClass}
//                     p-4 rounded-md shadow-md transform transition duration-200 hover:scale-105 cursor-pointer
//                     ${
//                       selectedSeverity === s.title
//                         ? "scale-105 border-2 border-yellow-300"
//                         : ""
//                     }
//                   `}
//                   onClick={() => handleContainerClick(s.title)}
//                 >
//                   <div className="flex justify-between items-center mb-1">
//                     <h2 className="font-semibold text-lg">{s.title}</h2>
//                     <div className="w-7 h-7 flex items-center justify-center rounded-full bg-white text-gray-800 font-bold shadow-inner text-sm">
//                       {severityCounts[s.title as keyof typeof severityCounts]}
//                     </div>
//                   </div>
//                   <p className="text-sm">{s.description}</p>
//                 </div>
//               ))}
//             </div>

//             <h2 className="text-2xl font-bold mb-4 mt-6">
//               {selectedSeverity} Cases
//             </h2>

//             <div className="overflow-x-auto mb-6">
//               <table className="min-w-full bg-white shadow-md border border-gray-300 rounded">
//                 <thead>
//                   <tr className="bg-gray-200 text-gray-700 text-left">
//                     <th className="p-3">Origin</th>
//                     <th className="p-3">Case ID</th>
//                     <th className="p-3">Loan ID</th>
//                     <th className="p-3">Trigger Ageing</th>
//                     <th className="p-3">Created At</th>
//                     <th className="p-3">Branch</th>
//                     <th className="p-3">Case Type</th>
//                     <th className="p-3">Severity</th>
//                     <th className="p-3">Responsible</th>
//                     <th className="p-3">Status</th>
//                     <th className="p-3">Details</th>
//                   </tr>
//                 </thead>
//                 <tbody>
//                   {filteredCases.length === 0 ? (
//                     <tr>
//                       <td
//                         colSpan={12}
//                         className="text-center p-6 text-gray-500"
//                       >
//                         No data available.
//                       </td>
//                     </tr>
//                   ) : (
//                     filteredCases.map((item) => (
//                       <tr
//                         key={item._id}
//                         className="border-t hover:bg-gray-100"
//                         onClick={() =>
//                           handleStatusChange(
//                             item.uniqueId,
//                             item.LoanID,
//                             item.triggerID,
//                             "Under Investigation"
//                           )
//                         }
//                       >
//                         <td className="p-3">{item.origin}</td>
//                         <td className="p-3">{item.caseSequenceId}</td>
//                         <td className="p-3">{item.LoanID}</td>
//                         <td className="p-3">
//                           {Math.floor(
//                             (Date.now() - new Date(item.createdAt).getTime()) /
//                               (1000 * 60 * 60 * 24)
//                           )}{" "}
//                           days
//                         </td>
//                         <td className="p-3">
//                           {new Date(item.createdAt).toLocaleDateString()}
//                         </td>
//                         <td className="p-3">{item.Branch}</td>
//                         <td className="p-3">{item.CaseType}</td>
//                         <td className="p-3">{item.Severity}</td>
//                         <td className="p-3">{item.PersonResponsible}</td>
//                         <td className="p-3">{item.Status}</td>
//                         <td className="p-3 text-center">
//                           <button
//                             onClick={(e) => {
//                               e.stopPropagation(); //to stop overlap click
//                               handleCaseClick(
//                                 item.uniqueId,
//                                 item.CustomerID,
//                                 item.LoanID
//                               );
//                             }}
//                             className="text-blue-600 hover:text-blue-800 text-base"
//                             title="View details"
//                           >
//                             <FontAwesomeIcon icon={faInfoCircle} />
//                           </button>
//                         </td>
//                       </tr>
//                     ))
//                   )}
//                 </tbody>
//               </table>
//             </div>
//           </>
//         ) : (
//           <div className="space-y-6">
//             {severityMeta.map((s) => (
//               <div
//                 key={s.title}
//                 className={`${s.bgClass} ${s.textClass} p-6 rounded-lg shadow-md transform transition duration-200 hover:scale-105 cursor-pointer`}
//                 onClick={() => handleContainerClick(s.title)}
//               >
//                 <div className="flex justify-between items-center mb-1">
//                   <h2 className="font-semibold text-xl">{s.title}</h2>
//                   <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-800 font-bold shadow-inner">
//                     {severityCounts[s.title as keyof typeof severityCounts]}
//                   </div>
//                 </div>
//                 <p>{s.description}</p>
//               </div>
//             ))}
//           </div>
//         )}

//         {selectedCase && (
//           <CaseDetailModal
//             caseData={selectedCase}
//             onClose={handleCloseModal}
//             createComment={createComment}
//             getComments={getComments}
//             deleteComment={deleteComment}
//             updateComment={updateComment}
//             changeCaseStatus={changeCaseStatus}
//             userInfo={userInfo}
//             escalateCase={escalateCase}
//             refreshInbox={fetchCases}
//             getAvailableUsers={getAvailableUsers}
//             reassignCase={reassignCase}
//             requestResolution={requestResolution}
//           />
//         )}
//       </div>
//     </div>
//   );
// };

// export default CaseDashboard;
