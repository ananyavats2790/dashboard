import React, { useEffect, useState } from 'react';
import { useBackend, type LmsData, type DocumentEntry } from '../context/backendContext';
import CheckerRequestModal from '../components/CheckerRequestModal';

export interface ICheckerReq {
  _id: string;
  UniqueId: string;
  caseId: string;
  caseSequenceId: string;
  loanId?: string;
  state?: string;
  branch?: string;
  caseType?: string;
  caseSubType?: string;
  severity?: string;
  actionToBeTaken?: string;
  personResponsible?: string;
  status: 'Pending' | 'Accepted' | 'Declined';
  previousCaseStatus: string;
  requestedCaseStatus: string;
  requestedAt?: Date;
  checkerId?: string;
  declineReason?: string;
  processedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
  
}

const CheckerRequests: React.FC = () => {
  const { getAllCheckerRequests, getLmsDataByLoanId, getCaseDocuments, userInfo, approveCheckerRequest} = useBackend();
  const [checkerRequests, setCheckerRequests] = useState<ICheckerReq[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<ICheckerReq | null>(null);
  const [lmsDataa, setLmsData] = useState<LmsData | null>(null);
  const [documents, setDocuments] = useState<DocumentEntry[] | null>(null);

  // Extract fetch logic to reusable function for refresh
  const fetchCheckerRequests = async () => {
    if (!userInfo?.employeeID) return;
    setLoading(true);
    const data = await getAllCheckerRequests(userInfo.employeeID, userInfo.employeeID);
    if (data) {
      setCheckerRequests(data); // already filtered by backend
    }
    setLoading(false);
  };

  // Load checker requests on mount and when userInfo changes
  useEffect(() => {
    fetchCheckerRequests();
  }, [getAllCheckerRequests, userInfo]);

  const handleCaseClick = async (request: ICheckerReq) => {
    try {
      if (request.loanId) {
        const lmsData = await getLmsDataByLoanId(request.loanId);
        const documents = await getCaseDocuments(request.loanId);
        setDocuments(documents);
        setLmsData(lmsData);
      } else {
        setLmsData(null);
        setDocuments(null);
      }
      setSelectedRequest(request);
    } catch (error) {
      console.error('Error selecting request:', error);
    }
  };

  if (loading) return <p className="p-6">Loading checker requests...</p>;
  // if (checkerRequests.length === 0) return <p className="p-6">No checker requests found.</p>;

  return (
    <div className="p-6 w-full max-w-screen h-[90vh] flex flex-col">
      <div className="w-full max-w-full shadow-lg rounded-lg p-4 bg-white flex-grow overflow-auto">
        <h2 className="text-2xl font-bold mb-4 flex-shrink-0">Checker Requests</h2>
        <div className="overflow-x-auto">
          <table className="min-w-[1200px] w-full bg-white rounded">
            <thead>
              <tr className="bg-gray-200 text-gray-700 text-left sticky top-0">
                <th className="p-3">Origin</th>
                <th className="p-3">Loan ID</th>
                <th className="p-3">Case ID</th>
                <th className="p-3">Trigger Ageing</th>
                <th className="p-3">Created At</th>
                <th className="p-3">Branch</th>
                <th className="p-3">Case Type</th>
                {/* <th className="p-3">Case Sub-type</th> */}
                <th className="p-3">Severity</th>
                {/* <th className="p-3">Action</th> */}
                <th className="p-3">Responsible</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {checkerRequests.length === 0 ? (
                <tr>
                  <td colSpan={12} className="text-center p-6 text-gray-500">
                    No checker requests available.
                  </td>
                </tr>
              ) : (
                checkerRequests.map((item) => (
                  <tr
                    key={item._id}
                    className="border-t hover:bg-gray-100 cursor-pointer"
                    onClick={() => handleCaseClick(item)}
                  >
                    <td className="p-3">{item.caseId ? 'Manual' : 'System'}</td>
                    <td className="p-3">{item.loanId || '-'}</td>
                    <td className="p-3">{item.caseSequenceId}</td>
                    <td className="p-3">
                      {item.createdAt
                        ? Math.floor(
                          (Date.now() - new Date(item.createdAt).getTime()) /
                          (1000 * 60 * 60 * 24)
                        )
                        : '-'}{' '}
                      days
                    </td>
                    <td className="p-3">
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}
                    </td>
                    <td className="p-3">{item.branch || '-'}</td>
                    <td className="p-3">{item.caseType || '-'}</td>
                    {/* <td className="p-3">{item.caseSubType || '-'}</td> */}
                    <td className="p-3">{item.severity || '-'}</td>
                    {/* <td className="p-3">{item.actionToBeTaken || '-'}</td> */}
                    <td className="p-3">{item.personResponsible || '-'}</td>
                    <td className="p-3">{item.status}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal */}
      {selectedRequest && (
        <CheckerRequestModal
          caseData={selectedRequest}
          documents={documents}
          lmsData={lmsDataa}
          approveCheckerRequest={approveCheckerRequest}
          onClose={() => setSelectedRequest(null)}
          refreshCheckerRequests={fetchCheckerRequests}  // <-- passed here
        />
      )}
    </div>
  );
};

export default CheckerRequests;

// import React, { useEffect, useState } from 'react';
// import { useBackend, type LmsData, type DocumentEntry } from '../context/backendContext';
// import CheckerRequestModal from '../components/CheckerRequestModal';

// export interface ICheckerReq {
//   _id: string;
//   UniqueId: string;
//   caseId: string;
//   caseSequenceId: string;
//   loanId?: string;
//   state?: string;
//   branch?: string;
//   caseType?: string;
//   caseSubType?: string;
//   severity?: string;
//   actionToBeTaken?: string;
//   personResponsible?: string;
//   status: 'Pending' | 'Accepted' | 'Declined';
//   previousCaseStatus: string;
//   requestedCaseStatus: string;
//   requestedAt?: Date;
//   checkerId?: string;
//   declineReason?: string;
//   processedAt?: Date;
//   createdAt?: Date;
//   updatedAt?: Date;
// }

// const CheckerRequests: React.FC = () => {
//   const { getAllCheckerRequests, getLmsDataByLoanId, getCaseDocuments,userInfo,approveCheckerRequest } = useBackend();
//   const [checkerRequests, setCheckerRequests] = useState<ICheckerReq[]>([]);
//   const [loading, setLoading] = useState(true);
//   const [selectedRequest, setSelectedRequest] = useState<ICheckerReq | null>(null);
//   const [lmsDataa, setLmsData] = useState<LmsData | null>(null);
//   const [documents, setDocuments] = useState<DocumentEntry[] | null>(null);


//   const handleCaseClick = async (request: ICheckerReq) => {
//     try {
//       if (request.loanId) {
//         const lmsData = await getLmsDataByLoanId(request.loanId);
//         const documents = await getCaseDocuments(request.loanId);
//         setDocuments(documents);
//         setLmsData(lmsData);
//         console.log('Fetched LMS Data:', lmsData);
//         console.log(documents)
//       } else {
//         setLmsData(null); // Clear LMS data if no loanId
//         setDocuments(null)
//       }
//       setSelectedRequest(request); // show modal
//     } catch (error) {
//       console.error('Error selecting request:', error);
//     }
//   };

//   // Log LMS data whenever it changes (for debugging)
//   useEffect(() => {
//     console.log('LMS Data updated:', lmsDataa);
//   }, [lmsDataa]);

// useEffect(() => {
//   const fetchCheckerRequests = async () => {
//     if (!userInfo?.employeeID) return;
//     setLoading(true);

//     const data = await getAllCheckerRequests(userInfo.employeeID, userInfo.employeeID);

//     if (data) {
//       setCheckerRequests(data); // already filtered by backend
//     }

//     setLoading(false);
//   };

//   fetchCheckerRequests();
// }, [getAllCheckerRequests, userInfo]);



//   if (loading) return <p className="p-6">Loading checker requests...</p>;
//   if (checkerRequests.length === 0) return <p className="p-6">No checker requests found.</p>;

//   return (
//     <div className="p-6 w-full max-w-screen h-[100vh] flex flex-col">
//       <div className="w-full max-w-full shadow-lg rounded-lg p-4 bg-white flex-grow overflow-auto">
//         <h2 className="text-2xl font-bold mb-4 flex-shrink-0">Checker Requests</h2>
//         <div className="overflow-x-auto">
//           <table className="min-w-[1200px] w-full bg-white rounded">
//             <thead>
//               <tr className="bg-gray-200 text-gray-700 text-left sticky top-0">
//                 <th className="p-3">Origin</th>
//                 <th className="p-3">Loan ID</th>
//                 <th className="p-3">Case ID</th>
//                 <th className="p-3">Trigger Ageing</th>
//                 <th className="p-3">Created At</th>
//                 <th className="p-3">Branch</th>
//                 <th className="p-3">Case Type</th>
//                 <th className="p-3">Case Sub-type</th>
//                 <th className="p-3">Severity</th>
//                 <th className="p-3">Action</th>
//                 <th className="p-3">Responsible</th>
//                 <th className="p-3">Status</th>
//               </tr>
//             </thead>
//             <tbody>
//               {checkerRequests.map((item) => (
//                 <tr
//                   key={item._id}
//                   className="border-t hover:bg-gray-100 cursor-pointer"
//                   onClick={() => handleCaseClick(item)}
//                 >
//                   <td className="p-3">{item.caseId ? 'Manual' : 'System'}</td>
//                   <td className="p-3">{item.loanId || '-'}</td>
//                   <td className="p-3">{item.caseSequenceId}</td>

//                   <td className="p-3">
//                     {item.createdAt
//                       ? Math.floor(
//                         (Date.now() - new Date(item.createdAt).getTime()) / (1000 * 60 * 60 * 24)
//                       )
//                       : '-'}{' '}
//                     days
//                   </td>
//                   <td className="p-3">{item.createdAt ? new Date(item.createdAt).toLocaleDateString() : '-'}</td>
//                   <td className="p-3">{item.branch || '-'}</td>
//                   <td className="p-3">{item.caseType || '-'}</td>
//                   <td className="p-3">{item.caseSubType || '-'}</td>
//                   <td className="p-3">{item.severity || '-'}</td>
//                   <td className="p-3">{item.actionToBeTaken || '-'}</td>
//                   <td className="p-3">{item.personResponsible || '-'}</td>
//                   <td className="p-3">{item.status}</td>
//                 </tr>
//               ))}
//             </tbody>
//           </table>
//         </div>
//       </div>

//       {/* Modal */}
//       {selectedRequest && (
//         <CheckerRequestModal
//           caseData={selectedRequest}
//           documents={documents}
//           lmsData={lmsDataa}  // Pass LMS data to modal
//           approveCheckerRequest={approveCheckerRequest}
//           onClose={() => setSelectedRequest(null)}
//         />
//       )}
//     </div>
//   );
// };

// export default CheckerRequests;
