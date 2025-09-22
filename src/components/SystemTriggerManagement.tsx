import  { useState, useEffect } from 'react';
import { useBackend, type SystemTriggerSwitchData } from '../context/backendContext';  // Import the shared type

const SystemTriggerManagement = () => {
    const { getAllEwsTriggers,toggleSystemTrigger } = useBackend();

    const [triggers, setTriggers] = useState<SystemTriggerSwitchData[]>([]);
    const [enabledStates, setEnabledStates] = useState<boolean[]>([]);
    

    useEffect(() => {
        const fetchTriggers = async () => {
            const data = await getAllEwsTriggers();
            if (data) {
                setTriggers(data);
                // Initialize enabled states based on 'switch' value ('on' = true, 'off' = false)
                const initialStates = data.map(trigger => trigger.switch === 'on');
                setEnabledStates(initialStates);
            }
        };
        fetchTriggers();
    }, [getAllEwsTriggers]);

   const handleToggle = async (index: number) => {
    const trigger = triggers[index];
    const updatedTrigger = await toggleSystemTrigger(trigger.triggerId);

    if (updatedTrigger) {
        // Instead of manually updating, re-fetch all triggers
        const refreshed = await getAllEwsTriggers();
        if (refreshed) {
            setTriggers(refreshed);
            setEnabledStates(refreshed.map(trigger => trigger.switch === 'on'));
        }
    }
};



    return (
        <div className="w-full h-full flex flex-col">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-lg font-semibold text-gray-700">System Trigger Management</h2>
                <span className="text-sm text-gray-500">Total Triggers: {triggers.length}</span>
            </div>

            <div className="overflow-y-auto border border-gray-200 rounded-lg h-[420px]">
                <table className="min-w-full bg-white">
                    <thead className="bg-gray-100 text-gray-600 text-sm sticky top-0 z-10">
                        <tr>
                            <th className="p-3 text-left">Trigger Name</th>
                            <th className="p-3 text-right">Enabled</th>
                        </tr>
                    </thead>
                    <tbody>
                        {triggers.map((trigger, index) => (
                            <tr key={trigger.triggerId} className="border-t text-sm text-gray-700 hover:bg-gray-50">
                                <td className="p-3">{trigger.ewsTrigger}</td>
                                <td className="p-3 text-right">
                                    <label className="inline-flex relative items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={enabledStates[index]}
                                            onChange={() => handleToggle(index)}
                                            className="sr-only peer"
                                        />
                                        <div
                                            className="w-11 h-6 bg-gray-300 rounded-full peer-focus:outline-none relative transition-colors 
                                                    peer-checked:bg-black 
                                                      after:content-[''] after:absolute after:top-[2px] after:left-[2px] 
                                                      after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5 
                                                      after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"
                                        />
                                    </label>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SystemTriggerManagement;

// import React, { useState } from 'react';

// const triggers = [
//   "reKYC (low risk- 10 years, medium - 8 years, high- 2 years) (6 months)",
//   "Cash payments for processing fees or EMIs where electronic payments are standard",
//   "Frequent bouncing of NACH/PDC in the past year, with cash payments for EMIs",
//   "Other loans sourced by the same agent becoming NPAs or fraudulent",
//   "Increasing trend of NPAs or frauds in the loan-sanctioning branch",
//   "Topping up inspite of being in DPD 1+ (Evergreening)",
//   "Lack of construction progress in composite loans after 18 months",
//   "Delays in creating or modifying charges with CERSAI/ cKYC",
//   "Unusual delays in submitting post-disbursement documents (BT Docs/ Under construction- Sale Deed)",
//   "Delays or irregularities in property construction progress",
//   "Multiple loans sanctioned to family members in quick succession",
//   "Consistent DPD 30+ (twice in past 6 months)",
// ];

// const SystemTriggerManagement = () => {
//   const [enabledStates, setEnabledStates] = useState<boolean[]>(Array(triggers.length).fill(false));

//   const handleToggle = (index: number) => {
//     const updated = [...enabledStates];
//     updated[index] = !updated[index];
//     setEnabledStates(updated);
//   };

//   return (
//     <div className="max-w-5xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-sm">
//       <div className="flex justify-between items-center mb-4">
//         <h2 className="text-lg font-semibold text-gray-700">System Trigger Management</h2>
//         <span className="text-sm text-gray-500">Total Triggers: {triggers.length}</span>
//       </div>

//       <div className="overflow-x-auto">
//         <table className="min-w-full border border-gray-200 bg-white rounded-lg">
//           <thead className="bg-gray-100 text-gray-600 text-sm">
//             <tr>
//               <th className="p-3 text-left">Trigger Name</th>
//               <th className="p-3 text-right">Enabled</th>
//             </tr>
//           </thead>
//           <tbody>
//             {triggers.map((trigger, index) => (
//               <tr key={index} className="border-t text-sm text-gray-700 hover:bg-gray-50">
//                 <td className="p-3">{trigger}</td>
//                <td className="p-3 text-right">
//   <label className="inline-flex relative items-center cursor-pointer">
//     <input
//       type="checkbox"
//       checked={enabledStates[index]}
//       onChange={() => handleToggle(index)}
//       className="sr-only peer"
//     />
//     <div
//       className="w-11 h-6 bg-gray-300 rounded-full peer-focus:outline-none relative transition-colors
//       peer-checked:bg-black
//       after:content-[''] after:absolute after:top-[2px] after:left-[2px]
//       after:bg-white after:border after:border-gray-300 after:rounded-full after:h-5 after:w-5
//       after:transition-all peer-checked:after:translate-x-full peer-checked:after:border-white"
//     />
//   </label>
// </td>

//               </tr>
//             ))}
//           </tbody>
//         </table>
//       </div>
//     </div>
//   );
// };

// export default SystemTriggerManagement;
