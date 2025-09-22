import { useEffect, useState } from 'react';
import Select from 'react-select';
import {
  useBackend,
  type ManualTrigger,
  type EmployeeIDEntry,
  type EmployeeDetails,
} from '../context/backendContext';
import { useLocation } from 'react-router-dom';

export default function CreateAlertForm() {
  const {
    getAllLoanIds,
    getAllManualTriggers,
    getDescriptionsByManualTrigger,
    getTargetActionByManualTrigger,
    getAllEmployeeIDs,
    getEmployeeDetailsByID,
    createCase,
  } = useBackend();

  const location = useLocation();
  const { loanId: loanIdFromState } = location.state || {};

  const [loanId, setLoanId] = useState<string>(loanIdFromState || '');
  const [triggerType, setTriggerType] = useState<string>(''); // manualTrigger name
  const [triggerID, setTriggerID] = useState<string>(''); // triggerID
  const [targetAction, setTargetAction] = useState<string>('');
  const [completionDeadline, setCompletionDeadline] = useState<string>('');
  const [personResponsible, setPersonResponsible] = useState<string>('');
  const [checkerId, setCheckerId] = useState<string>('');
  const [exceptionType, setExceptionType] = useState<string>('');
  const [currentSeverity, setCurrentSeverity] = useState<string>('');
  const [escalateId, setEscalateId] = useState<string>('');
  const [loanIds, setLoanIds] = useState<string[]>([]);
  const [manualTriggers, setManualTriggers] = useState<ManualTrigger[]>([]);
  const [exceptionDescriptions, setExceptionDescriptions] = useState<string[]>([]);
  const [targetActions, setTargetActions] = useState<string[]>([]);
  const [employeeOptions, setEmployeeOptions] = useState<EmployeeIDEntry[]>([]);

  useEffect(() => {
    (async () => {
      const ids = await getAllLoanIds();
      if (ids) setLoanIds(ids);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const triggers = await getAllManualTriggers();
      if (triggers) setManualTriggers(triggers);
    })();
  }, []);

  useEffect(() => {
    (async () => {
      const employees = await getAllEmployeeIDs();
      if (employees) setEmployeeOptions(employees);
    })();
  }, []);

  useEffect(() => {
    if (personResponsible) {
      (async () => {
        const employeeDetails: EmployeeDetails | null = await getEmployeeDetailsByID(personResponsible);
        if (employeeDetails) {
          setCheckerId(employeeDetails.Checker || '');
          setEscalateId(employeeDetails.EscalateId || '');
        } else {
          setCheckerId('');
          setEscalateId('');
        }
      })();
    } else {
      setCheckerId('');
      setEscalateId('');
    }
  }, [personResponsible]);

  useEffect(() => {
    if (loanIdFromState) {
      setLoanId(loanIdFromState);
    }
  }, [loanIdFromState]);

  const handleTriggerChange = async (selectedOption: any) => {
    const selectedTriggerID = selectedOption?.value || '';
    const selectedManualTrigger = selectedOption?.manualTrigger || '';

    setTriggerID(selectedTriggerID);
    setTriggerType(selectedManualTrigger);

    if (selectedManualTrigger) {
      const descriptions = await getDescriptionsByManualTrigger(selectedManualTrigger);
      setExceptionDescriptions(descriptions);
      const actions = await getTargetActionByManualTrigger(selectedManualTrigger);
      setTargetActions(actions);
    } else {
      setExceptionDescriptions([]);
      setTargetActions([]);
    }

    setExceptionType('');
    setTargetAction('');
  };

  const handleSubmit = async () => {
    const caseData = {
      loanId,
      caseType: triggerType,
      triggerID,
      caseSubType: exceptionType,
      severity: currentSeverity,
      actionToBeTaken: targetAction,
      personResponsible,
      createdAt: completionDeadline,
      checker: checkerId,
      escalateId,
    };

    const result = await createCase(caseData);
    if (result) {
      alert(`Success: ${result.message}`);
      setLoanId('');
      setTriggerType('');
      setTriggerID('');
      setExceptionType('');
      setCurrentSeverity('');
      setTargetAction('');
      setCompletionDeadline('');
      setPersonResponsible('');
      setCheckerId('');
      setEscalateId('');
      setExceptionDescriptions([]);
      setTargetActions([]);
    } else {
      alert('Failed to create case.');
    }
  };

  const loanOptions = loanIds.map(id => ({ value: id, label: id }));
  const triggerOptions = manualTriggers.map(trigger => ({
    value: trigger.triggerID, // used for backend
    label: trigger.manualTrigger, // shown to user
    manualTrigger: trigger.manualTrigger, // stored separately
  }));
  const exceptionOptions = exceptionDescriptions.map(desc => ({ value: desc, label: desc }));
  const targetActionOptions = targetActions.map(action => ({ value: action, label: action }));
  const employeeSelectOptions = employeeOptions.map(emp => ({
    value: emp.EmployeeID,
    label: `${emp.EmployeeID} - ${emp.FirstName} ${emp.LastName}`,
  }));
  const severityOptions = ['Low', 'Medium', 'High', 'Critical'].map(level => ({
    value: level,
    label: level,
  }));

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-10">
      <div className="max-w-7xl mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Create Alert</h1>

        <div className="bg-gray-100 p-4 rounded-md mb-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Primary Information</h3>

          <Select
            value={loanOptions.find(option => option.value === loanId)}
            onChange={(option) => setLoanId(option?.value || '')}
            options={loanOptions}
            isClearable
            placeholder="Select Loan ID"
            className="mb-2"
          />

          <Select
            value={triggerOptions.find(option => option.value === triggerID)}
            onChange={handleTriggerChange}
            options={triggerOptions}
            isClearable
            placeholder="Select Manual Trigger"
          />
        </div>

        {triggerType && (
          <div className="bg-gray-100 p-4 rounded-md mb-4">
            <h3 className="text-sm font-semibold text-gray-700 mb-2">{triggerType}</h3>
            <div className="flex gap-2">
              <Select
                value={exceptionOptions.find(opt => opt.value === exceptionType)}
                onChange={(option) => setExceptionType(option?.value || '')}
                options={exceptionOptions}
                isClearable
                placeholder="Exception Type"
                className="w-1/2"
              />
              <Select
                value={severityOptions.find(opt => opt.value === currentSeverity)}
                onChange={(option) => setCurrentSeverity(option?.value || '')}
                options={severityOptions}
                isClearable
                placeholder="Current Severity"
                className="w-1/2"
              />
            </div>
          </div>
        )}

        <div className="bg-gray-100 p-4 rounded-md mb-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Action & Assignment</h3>
          <div className="flex gap-2">
            <Select
              value={targetActionOptions.find(opt => opt.value === targetAction)}
              onChange={(option) => setTargetAction(option?.value || '')}
              options={targetActionOptions}
              isClearable
              placeholder="Target Action"
              className="w-1/2"
            />
            <input
              type="date"
              value={completionDeadline}
              onChange={(e) => setCompletionDeadline(e.target.value)}
              className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>
        </div>

        <div className="bg-gray-100 p-4 rounded-md mb-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Responsibility Assignment</h3>
          <div className="flex gap-2">
            <Select
              value={employeeSelectOptions.find(opt => opt.value === personResponsible)}
              onChange={(option) => setPersonResponsible(option?.value || '')}
              options={employeeSelectOptions}
              isClearable
              placeholder="Person Responsible"
              className="w-1/3"
            />
            <input
              type="text"
              placeholder="Checker ID"
              value={checkerId}
              onChange={(e) => setCheckerId(e.target.value)}
              className="w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
            <input
              type="text"
              placeholder="Escalate ID"
              value={escalateId}
              onChange={(e) => setEscalateId(e.target.value)}
              className="w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
            />
          </div>
        </div>

        <button
          onClick={handleSubmit}
          className="w-full bg-gray-800 text-white py-2.5 rounded-md font-medium hover:bg-gray-700 transition duration-200"
        >
          CREATE ALERT
        </button>
      </div>
    </div>
  );
}

// import { useEffect, useState } from 'react';
// import Select from 'react-select';
// import {
//   useBackend,
//   type ManualTrigger,
//   type EmployeeIDEntry,
//   type EmployeeDetails,
// } from '../context/backendContext';
// import { useLocation } from 'react-router-dom';

// export default function CreateAlertForm() {
//   const {
//     getAllLoanIds,
//     getAllManualTriggers,
//     getDescriptionsByManualTrigger,
//     getTargetActionByManualTrigger,
//     getAllEmployeeIDs,
//     getEmployeeDetailsByID,
//     createCase,
//   } = useBackend();
//   //automaticaly adding loan id
//   const location = useLocation();
//   const { loanId: loanIdFromState } = location.state || {};

//   // const [loanId, setLoanId] = useState<string>('');
//   //this is done for automatically taking the loanid
//   const [loanId, setLoanId] = useState<string>(loanIdFromState || '');
//   const [triggerType, setTriggerType] = useState<string>('');
//   const [targetAction, setTargetAction] = useState<string>('');
//   const [completionDeadline, setCompletionDeadline] = useState<string>('');
//   const [personResponsible, setPersonResponsible] = useState<string>('');
//   const [checkerId, setCheckerId] = useState<string>('');
//   const [exceptionType, setExceptionType] = useState<string>('');
//   const [currentSeverity, setCurrentSeverity] = useState<string>('');
//   const [escalateId, setEscalateId] = useState<string>('');
//   const [loanIds, setLoanIds] = useState<string[]>([]);
//   const [manualTriggers, setManualTriggers] = useState<ManualTrigger[]>([]);
//   const [exceptionDescriptions, setExceptionDescriptions] = useState<string[]>([]);
//   const [targetActions, setTargetActions] = useState<string[]>([]);
//   const [employeeOptions, setEmployeeOptions] = useState<EmployeeIDEntry[]>([]);

//   useEffect(() => {
//     (async () => {
//       const ids = await getAllLoanIds();
//       if (ids) setLoanIds(ids);
//     })();
//   }, []);

//   useEffect(() => {
//     (async () => {
//       const triggers = await getAllManualTriggers();
//       if (triggers) setManualTriggers(triggers);
//     })();
//   }, []);

//   useEffect(() => {
//     (async () => {
//       const employees = await getAllEmployeeIDs();
//       if (employees) setEmployeeOptions(employees);
//     })();
//   }, []);

//   useEffect(() => {
//     if (personResponsible) {
//       (async () => {
//         const employeeDetails: EmployeeDetails | null = await getEmployeeDetailsByID(personResponsible);
//         if (employeeDetails) {
//           setCheckerId(employeeDetails.Checker || '');
//           setEscalateId(employeeDetails.EscalateId || '');
//         } else {
//           setCheckerId('');
//           setEscalateId('');
//         }
//       })();
//     } else {
//       setCheckerId('');
//       setEscalateId('');
//     }
//   }, [personResponsible]);
//   useEffect(() => {
//   if (loanIdFromState) {
//     setLoanId(loanIdFromState);
//   }
// }, [loanIdFromState]);

//   const handleTriggerChange = async (selectedOption: any) => {
//     const value = selectedOption?.value || '';
//     setTriggerType(value);
//     if (value) {
//       const descriptions = await getDescriptionsByManualTrigger(value);
//       setExceptionDescriptions(descriptions);
//       const actions = await getTargetActionByManualTrigger(value);
//       setTargetActions(actions);
//     } else {
//       setExceptionDescriptions([]);
//       setTargetActions([]);
//     }
//     setExceptionType('');
//     setTargetAction('');
//   };

//   const handleSubmit = async () => {
//     const caseData = {
//       loanId,
//       caseType: triggerType,
//       caseSubType: exceptionType,
//       severity: currentSeverity,
//       actionToBeTaken: targetAction,
//       personResponsible,
//       createdAt: completionDeadline,
//       checker: checkerId,
//       escalateId,
      
//     };

//     const result = await createCase(caseData);
//     if (result) {
//       alert(`Success: ${result.message}`);
//       setLoanId('');
//       setTriggerType('');
//       setExceptionType('');
//       setCurrentSeverity('');
//       setTargetAction('');
//       setCompletionDeadline('');
//       setPersonResponsible('');
//       setCheckerId('');
//       setEscalateId('');
//       setExceptionDescriptions([]);
//       setTargetActions([]);
//     } else {
//       alert('Failed to create case.');
//     }
//   };

//   const loanOptions = loanIds.map(id => ({ value: id, label: id }));
//   const triggerOptions = manualTriggers.map(trigger => ({
//     value: trigger.manualTrigger,
//     label: trigger.manualTrigger,
//   }));
//   const exceptionOptions = exceptionDescriptions.map(desc => ({
//     value: desc,
//     label: desc,
//   }));
//   const targetActionOptions = targetActions.map(action => ({
//     value: action,
//     label: action,
//   }));
//   const employeeSelectOptions = employeeOptions.map(emp => ({
//     value: emp.EmployeeID,
//     label: `${emp.EmployeeID} - ${emp.FirstName} ${emp.LastName}`,
//   }));
//   const severityOptions = ['Low', 'Medium', 'High', 'Critical'].map(level => ({
//     value: level,
//     label: level,
//   }));

//   return (
//     <div className="min-h-screen bg-gray-50 py-6 px-10">
//       <div className="max-w-7xl mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200">
//         <h1 className="text-2xl font-bold text-gray-800 mb-6">Create Alert</h1>

//         {/* Primary Info */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Primary Information</h3>

//           <Select
//             value={loanOptions.find(option => option.value === loanId)}
//             onChange={(option) => setLoanId(option?.value || '')}
//             options={loanOptions}
//             isClearable
//             placeholder="Select Loan ID"
//             className="mb-2"
//           />

//           <Select
//             value={triggerOptions.find(option => option.value === triggerType)}
//             onChange={handleTriggerChange}
//             options={triggerOptions}
//             isClearable
//             placeholder="Select Manual Trigger"
//           />
//         </div>

//         {/* Conditional Dropdowns */}
//         {triggerType && (
//           <div className="bg-gray-100 p-4 rounded-md mb-4">
//             <h3 className="text-sm font-semibold text-gray-700 mb-2">{triggerType}</h3>
//             <div className="flex gap-2">
//               <Select
//                 value={exceptionOptions.find(opt => opt.value === exceptionType)}
//                 onChange={(option) => setExceptionType(option?.value || '')}
//                 options={exceptionOptions}
//                 isClearable
//                 placeholder="Exception Type"
//                 className="w-1/2"
//               />
//               <Select
//                 value={severityOptions.find(opt => opt.value === currentSeverity)}
//                 onChange={(option) => setCurrentSeverity(option?.value || '')}
//                 options={severityOptions}
//                 isClearable
//                 placeholder="Current Severity"
//                 className="w-1/2"
//               />
//             </div>
//           </div>
//         )}

//         {/* Action & Assignment */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Action & Assignment</h3>
//           <div className="flex gap-2">
//             <Select
//               value={targetActionOptions.find(opt => opt.value === targetAction)}
//               onChange={(option) => setTargetAction(option?.value || '')}
//               options={targetActionOptions}
//               isClearable
//               placeholder="Target Action"
//               className="w-1/2"
//             />
//             <input
//               type="date"
//               value={completionDeadline}
//               onChange={(e) => setCompletionDeadline(e.target.value)}
//               className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             />
//           </div>
//         </div>

//         {/* Responsibility Assignment */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Responsibility Assignment</h3>
//           <div className="flex gap-2">
//             <Select
//               value={employeeSelectOptions.find(opt => opt.value === personResponsible)}
//               onChange={(option) => setPersonResponsible(option?.value || '')}
//               options={employeeSelectOptions}
//               isClearable
//               placeholder="Person Responsible"
//               className="w-1/3"
//             />
//             <input
//               type="text"
//               placeholder="Checker ID"
//               value={checkerId}
//               onChange={(e) => setCheckerId(e.target.value)}
//               className="w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             />
//             <input
//               type="text"
//               placeholder="Escalate ID"
//               value={escalateId}
//               onChange={(e) => setEscalateId(e.target.value)}
//               className="w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             />
//           </div>
//         </div>

//         <button
//           onClick={handleSubmit}
//           className="w-full bg-gray-800 text-white py-2.5 rounded-md font-medium hover:bg-gray-700 transition duration-200"
//         >
//           CREATE ALERT
//         </button>
//       </div>
//     </div>
//   );
// }

// // import { useState } from 'react';
// import { useEffect, useState } from 'react';
// import { useBackend, type ManualTrigger, type EmployeeIDEntry, type EmployeeDetails } from '../context/backendContext';

// export default function CreateAlertForm() {

//   const { getAllLoanIds, getAllManualTriggers, getDescriptionsByManualTrigger, getTargetActionByManualTrigger, getAllEmployeeIDs,getEmployeeDetailsByID,createCase } = useBackend();

//   const [loanId, setLoanId] = useState<string>('');
//   const [triggerType, setTriggerType] = useState<string>('');
//   const [targetAction, setTargetAction] = useState<string>('');
//   const [completionDeadline, setCompletionDeadline] = useState<string>('');
//   const [personResponsible, setPersonResponsible] = useState<string>('');
//   const [checkerId, setCheckerId] = useState<string>('');
//   const [exceptionType, setExceptionType] = useState<string>('');
//   const [currentSeverity, setCurrentSeverity] = useState<string>('');
//   const [escalateId, setEscalateId] = useState<string>('');
//   const [loanIds, setLoanIds] = useState<string[]>([]);
//   const [manualTriggers, setManualTriggers] = useState<ManualTrigger[]>([]);
//   const [exceptionDescriptions, setExceptionDescriptions] = useState<string[]>([]);
//   const [targetActions, setTargetActions] = useState<string[]>([]);
//   const [employeeOptions, setEmployeeOptions] = useState<EmployeeIDEntry[]>([]);




//   useEffect(() => {
//     const fetchLoanIds = async () => {
//       const ids = await getAllLoanIds();
//       if (ids) {
//         setLoanIds(ids);
//       }
//     };

//     fetchLoanIds();
//   }, []);
//   useEffect(() => {
//     const fetchManualTrigger = async () => {
//       const triggers = await getAllManualTriggers();
//       if (triggers) {
//         setManualTriggers(triggers);
//         // console.log("Dropdown triggers:", triggers);
//       }
//     };

//     fetchManualTrigger();
//   }, []);
//   useEffect(() => {
//     const fetchEmployees = async () => {
//       const employees = await getAllEmployeeIDs();
//       console.log("Fetched employees:", employees);
//       if (employees) {
//         setEmployeeOptions(employees);
//       }
//     };

//     fetchEmployees();
//   }, []);
// useEffect(() => {
//     if (personResponsible) {
//       (async () => {
//         const employeeDetails: EmployeeDetails | null = await getEmployeeDetailsByID(personResponsible);
//         if (employeeDetails) {
//           // Assuming your employeeDetails have these properties (adjust if needed)
//           setCheckerId(employeeDetails.Checker || '');
//           setEscalateId(employeeDetails.EscalateId || '');
//         } else {
//           setCheckerId('');
//           setEscalateId('');
//         }
//       })();
//     } else {
//       setCheckerId('');
//       setEscalateId('');
//     }
//   }, [personResponsible]);




//   const handleSubmit = async () => {
//   // Prepare data to send to backend (match keys exactly)
//   const caseData = {
//     loanId,
//     caseType: triggerType,
//     caseSubType: exceptionType,
//     severity: currentSeverity,
//     actionToBeTaken: targetAction,
//     personResponsible,
//     createdAt: completionDeadline,
//     checker: checkerId,
//     escalateId,
//   };

//   console.log('Submitting case data:', caseData);

//   const result = await createCase(caseData);

//   if (result) {
//     alert(`Success: ${result.message}`);

//     // Reset all fields to initial empty values
//     setLoanId('');
//     setTriggerType('');
//     setExceptionType('');
//     setCurrentSeverity('');
//     setTargetAction('');
//     setCompletionDeadline('');
//     setPersonResponsible('');
//     setCheckerId('');
//     setEscalateId('');
//     setExceptionDescriptions([]);  // Clear dependent dropdowns
//     setTargetActions([]);
//   } else {
//     alert('Failed to create case.');
//   }
// };

//   return (
//       <div className="min-h-screen bg-gray-50 py-6 px-10">
//       <div className="max-w-7xl mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200">
//         <h1 className="text-2xl font-bold text-gray-800 mb-6">Create Alert</h1>

//         {/* Primary Information */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Primary Information</h3>

//           <select
//             value={loanId}
//             onChange={(e) => setLoanId(e.target.value)}
//             className="w-full mb-2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//           >
//             <option value="">Select Loan ID</option>
//             {loanIds.map((id) => (
//               <option key={id} value={id}>
//                 {id}
//               </option>
//             ))}
//           </select>

//           <select
//             value={triggerType}
//             onChange={async (e) => {
//               const selectedTrigger = e.target.value;
//               setTriggerType(selectedTrigger);

//               if (selectedTrigger) {
//                 const descriptions = await getDescriptionsByManualTrigger(selectedTrigger);
//                 setExceptionDescriptions(descriptions);

//                 const actions = await getTargetActionByManualTrigger(selectedTrigger);
//                 setTargetActions(actions);
//               } else {
//                 setExceptionDescriptions([]);
//                 setTargetActions([]);
//               }

//               // Reset selected dependent values when trigger changes
//               setExceptionType('');
//               setTargetAction('');
//             }}
//             className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//           >
//             <option value="">Select Manual Trigger</option>
//             {manualTriggers.map((trigger) => (
//               <option key={trigger.manualTrigger || trigger.triggerID} value={trigger.manualTrigger}>
//                 {trigger.manualTrigger}
//               </option>
//             ))}
//           </select>
//         </div>

//         {/* Conditional Dropdowns */}
//         {triggerType && (
//           <div className="bg-gray-100 p-4 rounded-md mb-4">
//             <h3 className="text-sm font-semibold text-gray-700 mb-2">{triggerType}</h3>
//             <div className="flex gap-2">
//               <select
//                 value={exceptionType}
//                 onChange={(e) => setExceptionType(e.target.value)}
//                 className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//               >
//                 <option value="">Exception Type</option>
//                 {exceptionDescriptions.map((desc) => (
//                   <option key={desc} value={desc}>
//                     {desc}
//                   </option>
//                 ))}
//               </select>

//               <select
//                 value={currentSeverity}
//                 onChange={(e) => setCurrentSeverity(e.target.value)}
//                 className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//               >
//                 <option value="">Current Severity</option>
//                 <option value="Low">Low</option>
//                 <option value="Medium">Medium</option>
//                 <option value="High">High</option>
//                 <option value="Critical">Critical</option>
//               </select>
//             </div>
//           </div>
//         )}

//         {/* Action & Assignment */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Action & Assignment</h3>
//           <div className="flex gap-2">
//             <select
//               value={targetAction}
//               onChange={(e) => setTargetAction(e.target.value)}
//               className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             >
//               <option value="">Target Action</option>
//               {targetActions.map((action) => (
//                 <option key={action} value={action}>
//                   {action}
//                 </option>
//               ))}
//             </select>

//             <input
//               type="date"
//               value={completionDeadline}
//               onChange={(e) => setCompletionDeadline(e.target.value)}
//               className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//               placeholder="dd-mm-yyyy"
//             />
//           </div>
//         </div>

//         {/* Responsibility Assignment */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Responsibility Assignment</h3>
//           <div className="flex gap-2">
//              <select
//               value={personResponsible}
//               onChange={(e) => setPersonResponsible(e.target.value)}
//               className="w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             >
//               <option value="">Person Responsible</option>
//               {employeeOptions.map((emp) => (
//                 <option key={emp.EmployeeID} value={emp.EmployeeID}>
//                   {emp.EmployeeID} - {emp.FirstName} {emp.LastName}
//                 </option>
//               ))}
//             </select>

//             <input
//               type="text"
//               placeholder="Checker ID"
//               value={checkerId}
//               onChange={(e) => setCheckerId(e.target.value)}
//               className="w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             />

//             <input
//               type="text"
//               placeholder="Escalate ID"
//               value={escalateId}
//               onChange={(e) => setEscalateId(e.target.value)}
//               className="w-1/3 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             />
//           </div>
//         </div>

//         <button
//           onClick={handleSubmit}
//           className="w-full bg-gray-800 text-white py-2.5 rounded-md font-medium hover:bg-gray-700 transition duration-200"
//         >
//           CREATE ALERT
//         </button>
//       </div>
//     </div>
//   );
// }

// import { useState } from 'react';

// export default function CreateAlertForm() {
//   const [loanId, setLoanId] = useState('');
//   const [triggerType, setTriggerType] = useState('');
//   const [targetAction, setTargetAction] = useState('');
//   const [completionDeadline, setCompletionDeadline] = useState('');
//   const [personResponsible, setPersonResponsible] = useState('');
//   const [checkerId, setCheckerId] = useState('');

//   const handleSubmit = () => {
//     const alertData = {
//       loanId,
//       triggerType,
//       targetAction,
//       completionDeadline,
//       personResponsible,
//       checkerId,
//     };
//     console.log('Submitting alert:', alertData);
//     // Connect this to your backend API
//   };

//   return (
//     <div className="min-h-screen flex items-center justify-center bg-gray-50">
//       <div className="w-[600px] p-8 bg-white rounded-xl shadow-md border border-gray-200">
//         <h2 className="text-2xl font-semibold text-gray-800 mb-4 border-b pb-2">Create Alert</h2>

//         {/* Primary Information */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Primary Information</h3>
//           <select
//             value={loanId}
//             onChange={(e) => setLoanId(e.target.value)}
//             className="w-full mb-2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//           >
//             <option value="">Loan ID</option>
//             <option value="123">123</option>
//             <option value="456">456</option>
//           </select>

//           <select
//             value={triggerType}
//             onChange={(e) => setTriggerType(e.target.value)}
//             className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//           >
//             <option value="">Manual Trigger</option>
//             <option value="manual">Manual</option>
//             <option value="auto">Automatic</option>
//           </select>
//         </div>

//         {/* Action & Assignment */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Action & Assignment</h3>
//           <div className="flex gap-2">
//             <select
//               value={targetAction}
//               onChange={(e) => setTargetAction(e.target.value)}
//               className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             >
//               <option value="">Target Action</option>
//               <option value="call">Call</option>
//               <option value="visit">Visit</option>
//             </select>

//             <input
//               type="date"
//               value={completionDeadline}
//               onChange={(e) => setCompletionDeadline(e.target.value)}
//               className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//               placeholder="dd-mm-yyyy"
//             />
//           </div>
//         </div>

//         {/* Responsibility Assignment */}
//         <div className="bg-gray-100 p-4 rounded-md mb-4">
//           <h3 className="text-sm font-semibold text-gray-700 mb-2">Responsibility Assignment</h3>
//           <div className="flex gap-2">
//             <select
//               value={personResponsible}
//               onChange={(e) => setPersonResponsible(e.target.value)}
//               className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             >
//               <option value="">Person Responsible</option>
//               <option value="employee1">Employee 1</option>
//               <option value="employee2">Employee 2</option>
//             </select>

//             <input
//               type="text"
//               value={checkerId}
//               onChange={(e) => setCheckerId(e.target.value)}
//               placeholder="Checker ID"
//               className="w-1/2 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-400"
//             />
//           </div>
//         </div>

//         <button
//           onClick={handleSubmit}
//           className="w-full bg-gray-800 text-white py-2.5 rounded-md font-medium hover:bg-gray-700 transition duration-200"
//         >
//           CREATE ALERT
//         </button>
//       </div>
//     </div>
//   );
// }
