import { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useBackend } from "../context/backendContext";

const severityOrder = ["Low", "Medium", "High", "Critical"];

const SeverityAreaChart = () => {
  const { getSeverityCount } = useBackend();
  const [data, setData] = useState<{ severity: string; count: number }[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const result = await getSeverityCount();

      // Normalize data to include all severities
      const normalized = severityOrder.map((level) => {
        const found = result?.find(
          (d) => d.severity.toLowerCase() === level.toLowerCase()
        );
        return { severity: level, count: found ? found.count : 0 };
      });

      setData(normalized);
    };
    fetchData();
  }, [getSeverityCount]);

  return (
    <div className="bg-white p-4 rounded-2xl shadow-md h-full w-100%">
      <p className="text-gray-600 ">Cases Based on Severity</p>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 0, right: 0, left: 0, bottom: 0 }}>
          {/* <CartesianGrid strokeDasharray="3 3" /> */}
          <XAxis dataKey="severity" fontSize={8} />
          <YAxis fontSize={8} />
          <defs>
            <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#02adbe" stopOpacity={1} />
              <stop offset="100%" stopColor="#ffffff" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <Tooltip />
          <Bar
            dataKey="count"
            fill="url(#barGradient)"
            radius={[4, 4, 0, 0]}
            isAnimationActive={true}
            animationDuration={300}
            animationEasing="linear"
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default SeverityAreaChart;

// // components/SeverityAreaChart.tsx
// import  { useEffect, useState } from 'react';
// import {
//   AreaChart,
//   Area,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
// } from 'recharts';
// import { useBackend } from '../context/backendContext'; // adjust this path as needed

// const SeverityAreaChart = () => {
//   const { getSeverityCount } = useBackend();
//   const [data, setData] = useState<{ severity: string; count: number }[]>([]);

//   useEffect(() => {
//     const fetchData = async () => {
//       const result = await getSeverityCount();
//       setData(result);
//     };
//     fetchData();
//   }, [getSeverityCount]);

//   return (
//     <ResponsiveContainer width="100%" height={300}>
//       <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
//         <defs>
//           <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
//             <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8} />
//             <stop offset="95%" stopColor="#8884d8" stopOpacity={0} />
//           </linearGradient>
//         </defs>
//         <CartesianGrid strokeDasharray="3 3" />
//         <XAxis dataKey="severity" />
//         <YAxis />
//         <Tooltip />
//         <Area
//           type="monotone"
//           dataKey="count"
//           stroke="#8884d8"
//           fillOpacity={1}
//           fill="url(#colorCount)"
//         />
//       </AreaChart>
//     </ResponsiveContainer>
//   );
// };

// export default SeverityAreaChart;
