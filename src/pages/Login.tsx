//changable db login
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useBackend } from '../context/backendContext';
import logo from '../assets/logo.png';
import frontPageImage from '../assets/frontpage.jpg';
import Select from 'react-select'; // 
const projectOptions = [
  { value: 'housing', label: 'Housing Finance' },
  { value: 'working', label: 'Working Capital' },
];

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [selectedProject, setSelectedProject] = useState(projectOptions[0]); // react-select stores object
  const [error, setError] = useState('');
  const { login } = useBackend();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const success = await login(email, password, selectedProject.value); // pass value
    if (success) {
      navigate('/dashboard');
    } else {
      setError('Invalid login credentials. Please try again.');
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <div className="w-1/2 bg-gray-700 flex items-center justify-center">
        <img src={frontPageImage} alt="Front Page Illustration" className="object-cover max-h-screen w-full" />
      </div>

      <div className="w-1/2 flex flex-col justify-center items-center p-8">
        <div className="text-center">
          <img src={logo} alt="Expergo Logo" className="h-60 mx-auto mb-2" />
        </div>

        <h2 className="text-2xl font-semibold mb-2 text-gray-700">Welcome Back</h2>
        <p className="text-gray-500 mb-6">Enter your credentials to access the dashboard</p>

        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          {error && <p className="text-red-500 mb-4">{error}</p>}
          <div className="mb-4">
            <input
              placeholder="Email *"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              required
            />
          </div>
          <div className="mb-6">
            <input
              type="password"
              placeholder="Password *"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
              required
            />
          </div>

          {/* Project Selector with react-select */}
          <div className="mb-6">
            <Select
              options={projectOptions}
              value={selectedProject}
              onChange={(option) => setSelectedProject(option!)} // option can be null, use !
              className="text-gray-800"
            />
          </div>

          <button type="submit" className="w-full bg-gray-800 text-white py-2 rounded-md hover:bg-gray-700 transition">
            SIGN IN
          </button>
        </form>
      </div>
    </div>
  );
};

export default Login;

//normal login
// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom'; // If you're using React Router
// import { useBackend } from '../context/backendContext';
// import logo from '../assets/logo.png';
// import frontPageImage from '../assets/frontpage.jpg';


// const Login = () => {
//   const [email, setEmail] = useState('');
//   const [password, setPassword] = useState('');
//   const [error, setError] = useState('');
//   const { login } = useBackend();
//   const navigate = useNavigate();

//   const handleSubmit = async (e: React.FormEvent) => {
//     e.preventDefault();
//     setError('');

//     const success = await login(email, password);
//     if (success) {
//       navigate('/dashboard'); // Change this path to your actual dashboard route
//     } else {
//       setError('Invalid login credentials. Please try again.');
//     }
//   };

//   return (
//     <div className="flex min-h-screen bg-gray-50">
//       {/* Left side with image illustration placeholder */}
//       <div className="w-1/2 bg-gray-700 flex items-center justify-center">
//         <img
//           src={frontPageImage}
//           alt="Front Page Illustration"
//           className="object-cover max-h-screen w-full"
//         />
//       </div>

//       {/* Right side with login form */}
//       <div className="w-1/2 flex flex-col justify-center items-center p-8">
//         <div className="stext-center">
//           <img src={logo} alt="Expergo Logo" className="h-60 mx-auto mb-2" />
//         </div>

//         <h2 className="text-2xl font-semibold mb-2 text-gray-700">Welcome Back</h2>
//         <p className="text-gray-500 mb-6">
//           Enter your credentials to access the dashboard
//         </p>

//         <form onSubmit={handleSubmit} className="w-full max-w-sm">
//           {error && <p className="text-red-500 mb-4">{error}</p>}
//           <div className="mb-4">
//             <input
//               //   type="email"
//               placeholder="Email *"
//               value={email}
//               onChange={(e) => setEmail(e.target.value)}
//               className="w-full border border-gray-300 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
//               required
//             />
//           </div>
//           <div className="mb-6">
//             <input
//               type="password"
//               placeholder="Password *"
//               value={password}
//               onChange={(e) => setPassword(e.target.value)}
//               className="w-full border border-gray-300 px-4 py-2 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-800"
//               required
//             />
//           </div>
//           <button
//             type="submit"
//             className="w-full bg-gray-800 text-white py-2 rounded-md hover:bg-gray-700 transition"
//           >
//             SIGN IN
//           </button>
//         </form>
//       </div>
//     </div>
//   );
// };

// export default Login;
