import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X, ChevronsLeft, ChevronsRight } from "lucide-react";
import { useBackend } from "../context/backendContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faTachometerAlt,
  faEnvelope,
  faExclamationTriangle,
  faUpload,
  faCogs,
  faFileAlt,
  faSignOutAlt,
  faBell,
  faUserShield,
  faFlask,
  faInbox,
  faClipboardList,
  faMapMarkerAlt
} from "@fortawesome/free-solid-svg-icons";
// import Select from 'react-select';

const Sidebar: React.FC = () => {
  const { userInfo, evaluateAndCreateSystemTriggers, logout } = useBackend();
  const [isOpen, setIsOpen] = useState(false); // mobile
  const [isCollapsed, setIsCollapsed] = useState(false); // desktop
  const [showLoader, setShowLoader] = useState(false);
  const [progress, setProgress] = useState(0);

  const menuItems = [
    { name: "Dashboard", href: "dashboard", icon: faTachometerAlt },
    { name: "Watchlist", href: "watchlist", icon: faClipboardList },
    ...(userInfo?.tier === 1 || userInfo?.tier === 0
      ? [{ name: "All Cases", href: "all-cases", icon: faUserShield }]
      : []),
    { name: "Your task queue", href: "inbox", icon: faInbox },
    { name: "Checker Requests", href: "checker-request", icon: faEnvelope },
    {
      name: "System Trigger Alerts",
      href: "system-trigger-alert",
      icon: faBell,
    },
    {
      name: "Manual Alert Creation",
      href: "createAlert",
      icon: faExclamationTriangle,
    },
    { name: "Generate Trigger", href: "generate-trigger", icon: faUpload },
    { name: "Reports", href: "reports", icon: faFileAlt },
    ...(userInfo?.tier === 0
      ? [{ name: "Studio", href: "studio", icon: faFlask }]
      : []),
    {
      name: "Live Locations", href: "live-location", icon: faMapMarkerAlt
    },
    { name: "Settings", href: "settings", icon: faCogs },
    { name: "Upload Data", href: "upload-data", icon: faUpload },

    { name: "Logout", onClick: logout, icon: faSignOutAlt },
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (showLoader) {
      setProgress(0);
      interval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 100) {
            clearInterval(interval);
            setTimeout(() => setShowLoader(false), 800);
            return 100;
          }
          return prev + 2;
        });
      }, 50);
    }

    return () => clearInterval(interval);
  }, [showLoader]);

  const handleSystemTrigger = async () => {
    try {
      setShowLoader(true);
      await evaluateAndCreateSystemTriggers();
    } catch (error) {
      console.error("System trigger error:", error);
      setShowLoader(false);
    }
  };

  return (
    <>
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-gray-800 text-white p-4 flex justify-between items-center">
        <h1 className="text-xl font-bold">ExperGo EarlySafe</h1>
        <button onClick={() => setIsOpen(!isOpen)}>
          {isOpen ? <X size={28} /> : <Menu size={28} />}
        </button>
      </div>

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 min-h-screen bg-[#02adbe] text-white p-4 transform ${
          isOpen ? "translate-x-0" : "-translate-x-full"
        } transition-transform duration-300 ease-in-out md:translate-x-0 md:relative md:block ${
          isCollapsed ? "w-20" : "w-80"
        }`}
      >
        {/* Collapse Toggle (Desktop) */}
        <div className="hidden md:flex justify-end mb-4">
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className="text-white hover:text-gray-400"
          >
            {isCollapsed ? (
              <ChevronsRight size={20} />
            ) : (
              <ChevronsLeft size={20} />
            )}
          </button>
        </div>

        {/* Logo or Title */}
        {!isCollapsed && (
          <h1 className="text-2xl font-bold mb-6 hidden md:block">
            ExperGo EarlySafe
          </h1>
        )}

        {/* User Info */}
        {userInfo && !isCollapsed && (
          <div className="mb-6 p-4 bg-[#02adbe] rounded-md">
            <h2 className="text-lg font-semibold">
              {userInfo.firstName} {userInfo.lastName}
            </h2>
            <p className="text-sm">{userInfo.department}</p>
            {/* <Select
      className="mt-2 text-black"
      options={[
        { value: 'housing-finance', label: 'Housing Loan' },
        { value: 'business-loan', label: 'Business Loan' },
        { value: 'working-capital', label: 'Working Capital' },
      ]}
      placeholder="Select Loan Type"
      onChange={(selected) => {
        console.log('Selected loan type:', selected?.value);
        // Optional: Save selected loan type in state or context
      }}
    /> */}
          </div>
        )}

        {/* Menu */}
        <nav className="flex-grow">
          <ul className="space-y-3">
            {menuItems.map((item) => (
              <li key={item.name}>
                {item.onClick ? (
                  <button
                    onClick={() => {
                      item.onClick?.();
                      setIsOpen(false);
                    }}
                    className="w-full flex items-center gap-3 text-left px-4 py-2 rounded-md hover:bg-gray-700"
                  >
                    <FontAwesomeIcon icon={item.icon} size="lg" />
                    {!isCollapsed && <span>{item.name}</span>}
                  </button>
                ) : item.name === "System Trigger Alerts" ? (
                  <button
                    onClick={() => {
                      setIsOpen(false);
                      handleSystemTrigger();
                    }}
                    className="w-full flex items-center gap-3 text-left px-4 py-2 rounded-md hover:bg-gray-700"
                  >
                    <FontAwesomeIcon icon={item.icon} size="lg" />
                    {!isCollapsed && <span>{item.name}</span>}
                  </button>
                ) : (
                  <Link
                    to={`/${item.href}`}
                    className="flex items-center gap-3 px-4 py-2 rounded-md hover:bg-gray-700"
                    onClick={() => setIsOpen(false)}
                  >
                    <FontAwesomeIcon icon={item.icon} size="lg" />
                    {!isCollapsed && <span>{item.name}</span>}
                  </Link>
                )}
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Loader Modal */}
      {showLoader && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
          <div className="bg-white rounded-xl shadow-lg p-6 w-80 text-center">
            <h2 className="text-xl font-semibold mb-4">
              Triggering System Alert...
            </h2>
            <div className="w-full bg-gray-200 rounded-full h-4 mb-3 overflow-hidden">
              <div
                className="bg-gray-800 h-4 rounded-full transition-all duration-200 ease-in-out"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm text-gray-600">{progress}% complete</p>
          </div>
        </div>
      )}
    </>
  );
};

export default Sidebar;

// import React, { useEffect, useState } from 'react';
// import Cookies from 'js-cookie';
// import axios from 'axios';
// import { Link } from 'react-router-dom';
// import { Menu, X } from 'lucide-react';
// import { useBackend } from '../context/backendContext';

// const Sidebar: React.FC = () => {
//   const { userInfo, evaluateAndCreateSystemTriggers, logout } = useBackend();
//   const [isOpen, setIsOpen] = useState(false);
//   const [showLoader, setShowLoader] = useState(false);
//   const [progress, setProgress] = useState(0);

//   const menuItems = [
//     { name: 'Dashboard', href: 'dashboard' },
//     ...(userInfo?.tier === 1 ? [{ name: 'All Cases', href: 'all-cases' }] : []),
//     { name: 'Inbox', href: 'inbox' },
//     { name: 'Manual Alert Creation', href: 'createAlert' },
//       ...(userInfo?.tier === 1 ? [{ name: 'Studio', href: 'studio' }]:[]),
//     { name: 'Reports', href: 'reports' },
//     { name: 'Upload Data', href: 'upload-data' },
//     { name: 'Checker Requests', href: 'checker-request' },
//     { name: 'Settings', href: 'settings' },
//     { name: 'System Trigger Alerts', href: 'system-trigger-alert' },
//     { name: 'Logout', onClick: logout },
//   ];

//   useEffect(() => {
//     let interval: NodeJS.Timeout;

//     if (showLoader) {
//       setProgress(0);
//       interval = setInterval(() => {
//         setProgress((prev) => {
//           if (prev >= 100) {
//             clearInterval(interval);
//             setTimeout(() => setShowLoader(false), 800);
//             return 100;
//           }
//           return prev + 2;
//         });
//       }, 50);
//     }

//     return () => clearInterval(interval);
//   }, [showLoader]);

//   const handleSystemTrigger = async () => {
//     try {
//       setShowLoader(true);
//       await evaluateAndCreateSystemTriggers(); // Call from context
//     } catch (error) {
//       console.error('System trigger error:', error);
//       setShowLoader(false);
//     }
//   };

//   return (
//     <>
//       {/* Mobile top bar */}
//       <div className="md:hidden bg-gray-800 text-white p-4 flex justify-between items-center">
//         <h1 className="text-xl font-bold">ExperGo EarlySafe</h1>
//         <button onClick={() => setIsOpen(!isOpen)}>
//           {isOpen ? <X size={28} /> : <Menu size={28} />}
//         </button>
//       </div>

//       {/* Sidebar */}
//       <div
//         className={`fixed top-0 left-0 h-full w-90 bg-gray-800 text-white p-4 transform ${
//           isOpen ? 'translate-x-0' : '-translate-x-full'
//         } transition-transform duration-300 ease-in-out md:translate-x-0 md:relative md:block`}
//       >
//         <h1 className="text-2xl font-bold mb-8 hidden md:block">ExperGo EarlySafe</h1>

//         {userInfo && (
//           <div className="mb-8 p-4 bg-gray-700 rounded-md">
//             <h2 className="text-xl font-semibold">
//               {userInfo.firstName} {userInfo.lastName}
//             </h2>
//             <p className="text-sm">{userInfo.designation}</p>
//           </div>
//         )}

//         <nav className="flex-grow">
//           <ul className="space-y-4">
//             {menuItems.map((item) => (
//   <li key={item.name}>
//     {item.onClick ? (
//       <button
//         onClick={() => {
//           item.onClick?.(); // call logout
//           setIsOpen(false);
//         }}
//         className="w-full text-left px-4 py-2 rounded-md hover:bg-gray-700"
//       >
//         {item.name}
//       </button>
//     ) : item.name === 'System Trigger Alerts' ? (
//       <button
//         onClick={() => {
//           setIsOpen(false);
//           handleSystemTrigger();
//         }}
//         className="w-full text-left px-4 py-2 rounded-md hover:bg-gray-700"
//       >
//         {item.name}
//       </button>
//     ) : (
//       <Link
//         to={`/${item.href}`}
//         className="block px-4 py-2 rounded-md hover:bg-gray-700"
//         onClick={() => setIsOpen(false)}
//       >
//         {item.name}
//       </Link>
//     )}
//   </li>
// ))}

//           </ul>
//         </nav>
//       </div>

//       {/* Centered Loader Modal */}
//       {showLoader && (
//         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
//           <div className="bg-white rounded-xl shadow-lg p-6 w-80 text-center">
//             <h2 className="text-xl font-semibold mb-4">Triggering System Alert...</h2>
//             <div className="w-full bg-gray-200 rounded-full h-4 mb-3 overflow-hidden">
//               <div
//                 className="bg-gray-800 h-4 rounded-full transition-all duration-200 ease-in-out"
//                 style={{ width: `${progress}%` }}
//               />
//             </div>
//             <p className="text-sm text-gray-600">{progress}% complete</p>
//           </div>
//         </div>
//       )}
//     </>
//   );
// };

// export default Sidebar;

// import React, { useEffect, useState } from 'react';
// import Cookies from 'js-cookie';
// import axios from 'axios';
// import { Link } from 'react-router-dom';
// import { Menu, X } from 'lucide-react'; // Icons
// import { useBackend } from '../context/backendContext';

// const Sidebar: React.FC = () => {
//   const { userInfo } = useBackend();
//   // const [userInfo, setUserInfo] = useState<{ firstName: string; lastName: string; department: string } | null>(null);
//   const [isOpen, setIsOpen] = useState(false); // Sidebar toggle state

//   const menuItems = [
//     { name: 'Dashboard', href: 'dashboard' },
//     // { name: 'All Cases', href: 'all-cases' },

//   ...(userInfo?.tier === 1 ? [{ name: 'All Cases', href: 'all-cases' }] : []),
//     { name: 'Inbox', href: 'inbox' },
//     { name: 'Manual Alert Creation', href: 'createAlert' },
//     { name: 'Studio', href: 'studio' },
//     { name: 'Reports', href: 'reports' },
//     { name: 'Upload Data', href: 'upload-data' },
//     { name: 'Checker Requests', href: 'checker-request' },
//     { name: 'Settings', href: 'settings' },
//     { name: 'System Trigger Alerts', href: 'system-trigger-alert' },
//     { name: 'Logout', href: 'logout' },
//   ];

//   return (
//     <>
//       {/* Toggle button for mobile */}
//       <div className="md:hidden bg-gray-800 text-white p-4 flex justify-between items-center">
//         <h1 className="text-xl font-bold">Expergo EarlySafe</h1>
//         <button onClick={() => setIsOpen(!isOpen)}>
//           {isOpen ? <X size={28} /> : <Menu size={28} />}
//         </button>
//       </div>

//       {/* Sidebar */}
//       <div
//         className={`fixed top-0 left-0 h-full w-64  bg-gray-800 text-white p-4 transform ${
//           isOpen ? 'translate-x-0' : '-translate-x-full'
//         } transition-transform duration-300 ease-in-out md:translate-x-0 md:relative md:block`}
//       >
//         <h1 className="text-2xl font-bold mb-8 hidden md:block">Expergo EarlySafe</h1>

//         {userInfo && (
//           <div className="mb-8 p-4 bg-gray-700 rounded-md">
//             <h2 className="text-xl font-semibold">{userInfo.firstName} {userInfo.lastName}</h2>
//             <p className="text-sm">{userInfo.designation}</p>
//           </div>
//         )}

//         <nav className="flex-grow">
//           <ul className="space-y-4">
//             {menuItems.map((item) => (
//               <li key={item.name}>
//                 <Link
//                   to={`/${item.href}`}
//                   className="block px-4 py-2 rounded-md hover:bg-gray-700"
//                   onClick={() => setIsOpen(false)} // Close on click
//                 >
//                   {item.name}
//                 </Link>
//               </li>
//             ))}
//           </ul>
//         </nav>
//       </div>
//     </>
//   );
// };

// export default Sidebar;
