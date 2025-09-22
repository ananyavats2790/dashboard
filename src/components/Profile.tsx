import  { useState, useEffect } from 'react';
import { useBackend } from '../context/backendContext';

const Profile = () => {
  const { userInfo } = useBackend(); // Getting user info from context

  const [employee, setEmployee] = useState({
    employeeId: '',
    firstName: '',
    lastName: '',
    department: '',
    designation: '',
  });

  // Sync employee data when userInfo is fetched
  useEffect(() => {
    if (userInfo) {
      setEmployee({
        employeeId: userInfo.employeeID || '',
        firstName: userInfo.firstName || '',
        lastName: userInfo.lastName || '',
        department: userInfo.department || '',
        designation: userInfo.designation || '',
      });
    }
  }, [userInfo]);

  return (
    <div className="max-h-[70vh] overflow-y-auto pr-2">
      <h2 className="text-lg font-semibold text-gray-700 mb-6">User Profile</h2>

      <div className="flex flex-col items-center mb-6">
        <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center text-gray-500 text-3xl mb-4">
          
        </div>
        <button className="bg-gray-800 hover:bg-gray-700 text-white px-4 py-2 rounded-md text-sm font-medium shadow-sm transition duration-200">
          Upload New Photo
        </button>
      </div>

      <form className="space-y-4">
        {['employeeId', 'firstName', 'lastName', 'department', 'designation'].map((field) => (
          <div key={field}>
            <label className="text-sm font-medium text-gray-700 block mb-1 capitalize">
              {field.replace(/([A-Z])/g, ' $1')}
            </label>
            <input
              type="text"
              name={field}
              value={employee[field as keyof typeof employee]}
              readOnly
              className="w-full px-4 py-2 rounded-md border border-gray-300 bg-gray-100 text-gray-700 shadow-sm"
            />
          </div>
        ))}
      </form>
    </div>
  );
};

export default Profile;
