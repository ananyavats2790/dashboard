import CaseDashboard from '../components/CaseDashboard';

const Inbox: React.FC = () => <CaseDashboard view="inbox" />;
export default Inbox;
// import React, { useEffect, useState } from 'react';
// import { useBackend } from '../context/backendContext';
// import CaseDetailModal from '../components/CaseDetailModal'; // Import the modal component

// const Inbox: React.FC = () => {
//   const { getCases, getCaseById, getBorrowerInfo, getLmsDataByLoanId, getCaseDocuments, getComments, createComment, userInfo, deleteComment, updateComment, getCasesByCustomerId,changeCaseStatus,escalateCase,getAvailableUsers,reassignCase,requestResolution } = useBackend();

//   const [severityCounts, setSeverityCounts] = useState({
//     Critical: 0,
//     High: 0,
//     Medium: 0,
//     Low: 0,
//   });



//   const [cases, setCases] = useState<any[]>([]);
//   const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
//   const [selectedCase, setSelectedCase] = useState<any | null>(null); // Store the selected case for modal

//   useEffect(() => {
//     const fetchSeverityCounts = async () => {
//       const result = await getCases({});
//       if (result) {
//         setSeverityCounts(result.severityCounts);
//         setCases(result.data); // Save all case data
//       }
//     };

//     fetchSeverityCounts();
//   }, [getCases]);

//     //refresh inbox oagge
//     const fetchSeverityCounts = async () => {
//       const result = await getCases({});
//       if (result) {
//         setSeverityCounts(result.severityCounts);
//         setCases(result.data); // Save all case data
//       }
//     };
    
//     useEffect(() => {
//       fetchSeverityCounts();
//     }, [getCases]);
  
    
//   const handleContainerClick = (severity: string) => {
//     setSelectedSeverity(severity);
//   };

//   const handleBack = () => {
//     setSelectedSeverity(null);
//   };

//   const handleCaseClick = async (caseId: string, customerId: string, loanId: string, uniqueId: string) => {
//     try {
//       // Fetch case details, borrower info, LMS data, and documents
//       const detailedCase = await getCaseById(caseId);
//       const borrower = await getBorrowerInfo(customerId);
//       const lmsData = await getLmsDataByLoanId(loanId);
//       const caseDocuments = await getCaseDocuments(loanId);
//       // const comments = await getComments({ uniqueId }); // Use unique here
//       const customerHistory = await getCasesByCustomerId(customerId);


//       // console.log(comments);
//       // Merge all the data into the selected case
//       const caseWithDetails = {
//         ...detailedCase,
//         borrower,
//         lmsData,
//         documents: caseDocuments,
//         // comments,
//         customerHistory,
//       };

//       // Set the selected case with all merged data

//       console.log("customer",customerHistory)
//       setSelectedCase(caseWithDetails);
//     } catch (error) {
//       console.error('Error fetching case data:', error);
//     }
//   };




//   const handleCloseModal = () => {
//     setSelectedCase(null); // Close the modal
//   };

//   const filteredCases = selectedSeverity
//     ? cases.filter((item) => item.Severity === selectedSeverity)
//     : [];

//   const severityMeta = [
//     {
//       title: 'Critical',
//       description: 'Critical cases that need immediate attention.',
//       bgClass: 'bg-gray-800',
//       textClass: 'text-white',
//     },
//     {
//       title: 'High',
//       description: 'High priority cases that need to be addressed soon.',
//       bgClass: 'bg-gray-700',
//       textClass: 'text-white',
//     },
//     {
//       title: 'Medium',
//       description: 'Medium priority cases to be resolved in due time.',
//       bgClass: 'bg-gray-500',
//       textClass: 'text-white',
//     },
//     {
//       title: 'Low',
//       description: 'Low priority cases to be dealt with later.',
//       bgClass: 'bg-gray-300',
//       textClass: 'text-gray-800',
//     },
//   ];

//   return (
//     <div className="p-6">
//       {selectedSeverity ? (
//         <>
//           <button
//             onClick={handleBack}
//             className="mb-4 px-4 py-2 bg-gray-700 text-white rounded hover:bg-gray-600"
//           >
//             ← Back
//           </button>
//           <h3 className="text-xl font-semibold mb-3">Other Severity Levels</h3>
//           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
//             {severityMeta
//               .filter((s) => s.title !== selectedSeverity)
//               .map((s) => (
//                 <div
//                   key={s.title}
//                   className={`${s.bgClass} ${s.textClass} p-6 rounded-lg shadow-md transform transition duration-200 hover:scale-105 cursor-pointer`}
//                   onClick={() => handleContainerClick(s.title)}
//                 >
//                   <div className="flex justify-between items-center mb-1">
//                     <h2 className="font-semibold text-xl">{s.title}</h2>
//                     <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-800 font-bold shadow-inner">
//                       {severityCounts[s.title as keyof typeof severityCounts]}
//                     </div>
//                   </div>
//                   <p>{s.description}</p>
//                 </div>
//               ))}
//           </div>
//           <h2 className="text-2xl font-bold mb-4 mt-6">{selectedSeverity} Cases</h2>
//           <div className="overflow-x-auto mb-6">
//             <table className="min-w-full bg-white shadow-md rounded">
//               <thead>
//                 <tr className="bg-gray-200 text-gray-700 text-left">
//                   <th className="p-3">Origin</th>
//                   <th className="p-3">Case ID</th>
//                   <th className="p-3">Loan ID</th>
//                   <th className="p-3">Trigger Ageing</th>
//                   <th className="p-3">Created At</th>
//                   <th className="p-3">Branch</th>
//                   <th className="p-3">Case Type</th>
//                   <th className="p-3">Case Sub-type</th>
//                   <th className="p-3">Severity</th>
//                   <th className="p-3">Action</th>
//                   <th className="p-3">Responsible</th>
//                   <th className="p-3">Status</th>
//                 </tr>
//               </thead>
//               <tbody>
//                 {filteredCases.map((item) => (
//                   <tr
//                     key={item._id}
//                     className="border-t hover:bg-gray-100 cursor-pointer"
//                     onClick={() => handleCaseClick(item.uniqueId, item.CustomerID, item.LoanID, item.uniqueId)}// Trigger case click
//                   >
//                     <td className="p-3">{item.origin}</td>
//                     <td className="p-3">{item.caseSequenceId}</td>
//                     <td className="p-3">{item.LoanID}</td>
//                     <td className="p-3">{Math.floor((new Date().getTime() - new Date(item.createdAt).getTime()) / (1000 * 60 * 60 * 24))} days</td>
//                     <td className="p-3">{new Date(item.createdAt).toLocaleDateString()}</td>
//                     <td className="p-3">{item.Branch}</td>
//                     <td className="p-3">{item.CaseType}</td>
//                     <td className="p-3">{item.CaseSubType}</td>
//                     <td className="p-3">{item.Severity}</td>
//                     <td className="p-3">{item.ActionToBeTaken}</td>
//                     <td className="p-3">{item.PersonResponsible}</td>
//                     <td className="p-3">{item.Status}</td>
//                   </tr>
//                 ))}
//               </tbody>
//             </table>
//           </div>
//         </>
//       ) : (
//         <div className="space-y-6">
//           {severityMeta.map((s) => (
//             <div
//               key={s.title}
//               className={`${s.bgClass} ${s.textClass} p-6 rounded-lg shadow-md transform transition duration-200 hover:scale-105 cursor-pointer`}
//               onClick={() => handleContainerClick(s.title)}
//             >
//               <div className="flex justify-between items-center mb-1">
//                 <h2 className="font-semibold text-xl">{s.title}</h2>
//                 <div className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-gray-800 font-bold shadow-inner">
//                   {severityCounts[s.title as keyof typeof severityCounts]}
//                 </div>
//               </div>
//               <p>{s.description}</p>
//             </div>
//           ))}
//         </div>
//       )}

//       {/* Show the modal if a case is selected */}
//       {/* {selectedCase && (
//         <CaseDetailModal caseData={selectedCase} onClose={handleCloseModal} createComment={createComment}
//         userInfo={userInfo}/>
//       )} */}
//       {selectedCase && (
//         <CaseDetailModal
//           caseData={selectedCase}
//           getAvailableUsers={getAvailableUsers}
//           onClose={handleCloseModal}
//           createComment={createComment}
//           getComments={getComments}
//           deleteComment={deleteComment}
//           updateComment={updateComment}
//           changeCaseStatus={changeCaseStatus}
//           userInfo={userInfo}
//           escalateCase={escalateCase}
//           refreshInbox={fetchSeverityCounts}
//           reassignCase={reassignCase}
//           requestResolution={requestResolution}
//         />
//       )}
//     </div>
//   );
// };

// export default Inbox;
