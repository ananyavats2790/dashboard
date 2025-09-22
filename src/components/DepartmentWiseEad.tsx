// import { useBackend } from "../context/backendContext";
// import {
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   ResponsiveContainer,
// } from "recharts";

// const EADBarChart = () => {
//   const { userInfo } = useBackend();

//   // All data
//   const allData = [
//     { triggerShort: "Composite Loan Delay", ead: 15 },
//     { triggerShort: "Construction Delay", ead: 104.0 },
//     { triggerShort: "Cash Trigger", ead: 197_585_563.61 },
//     { triggerShort: "Payment Bounce", ead: 197_585_563.61 },
//     { triggerShort: "DPD30+", ead: 406_483_122.72 },
//     { triggerShort: "CERSAI", ead: 23_035_861.34 },
//   ];

//   // Filter data based on department
//   const filteredData =
//     userInfo?.department === "Operations"
//       ? allData.filter(
//           (item) =>
//             item.triggerShort === "CERSAI" ||
//             item.triggerShort === "Cash Trigger"
//         )
//       : userInfo?.department === "Credit"
//       ? allData.filter(
//           (item) =>
//             item.triggerShort !== "CERSAI" &&
//             item.triggerShort !== "Cash Trigger"
//         )
//       : [];

//   const formatXAxis = (value: number): string =>
//     value >= 1_000_000
//       ? `${(value / 1_000_000).toFixed(1)}M`
//       : value.toString();

//   return (
//     <div className="w-full h-full bg-red">
//       <ResponsiveContainer
//         width="100%"
//         height="100%"
//         style={{
//           // backgroundColor: "#02adbe",
//           borderRadius: "16px",
//           padding: "4px",
//         }}
//       >
//         <BarChart
//           layout="horizontal"
//           data={filteredData}
//           margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
//         >
//           {/* <CartesianGrid strokeDasharray="3 3" /> */}
//           <YAxis type="number" tickFormatter={formatXAxis} />
//           <XAxis
//             type="category"
//             dataKey="triggerShort"
//             // width={100}
//             tick={{ fontSize: 10 }}
//           />
//           <Tooltip
//             formatter={(value: number) =>
//               value.toLocaleString("en-IN", {
//                 style: "currency",
//                 currency: "INR",
//                 maximumFractionDigits: 2,
//               })
//             }
//           />
//           <Bar dataKey="ead" fill="#4F46E5" radius={[0, 4, 4, 0]} />
//         </BarChart>
//       </ResponsiveContainer>
//     </div>
//   );
// };

// export default EADBarChart;

import { useBackend } from "../context/backendContext";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const EADBarChart = () => {
  const { userInfo } = useBackend();

  // All data
  const allData = [
    { triggerShort: "Composite Loan Delay", ead: 100_000_000.78 },
    { triggerShort: "Construction Delay", ead: 250_585_563.0 },
    { triggerShort: "Cash Trigger", ead: 197_000_999.61 },
    { triggerShort: "Payment Bounce", ead: 197_585_563.61 },
    { triggerShort: "DPD30+", ead: 406_483_122.72 },
    { triggerShort: "CERSAI", ead: 23_035_861.34 },
  ];

  // Filter data based on department
  const filteredData =
    userInfo?.department === "Operations"
      ? allData.filter(
          (item) =>
            item.triggerShort === "CERSAI" ||
            item.triggerShort === "Cash Trigger"
        )
      : userInfo?.department === "Credit"
      ? allData.filter(
          (item) =>
            item.triggerShort !== "CERSAI" &&
            item.triggerShort !== "Cash Trigger"
        )
      : [];

  const formatYAxis = (value: number): string =>
    value >= 1_000_000
      ? `${(value / 1_000_000).toFixed(1)}M`
      : value.toString();

  return (
    <div className="w-full h-full bg-white p-6 rounded-2xl shadow-md">
      <p className="text-gray-600 text-lg font-medium">
        Case Type Department
      </p>
      <ResponsiveContainer
        width="100%"
        height="100%"
        style={{
          // borderRadius: "8px",
          padding: "4px",
        }}
      >
        <AreaChart
          data={allData}
          margin={{ top: 10, right: 0, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="colorCount" x1="0" y1="0" x2="0" y2="1">
              <stop offset="20%" stopColor="#02adbe" stopOpacity={0.9} />
              <stop offset="80%" stopColor="#ffffff" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            type="category"
            dataKey="triggerShort"
            tick={{ fontSize: 10 }}
          />
          <YAxis type="number" tickFormatter={formatYAxis} fontSize='8px'/>
          <Tooltip
            formatter={(value: number) =>
              value.toLocaleString("en-IN", {
                style: "currency",
                currency: "INR",
                maximumFractionDigits: 2,
              })
            }
          />
          <Area
            type="monotone"
            dataKey="ead"
            stroke="#02adbe"
            fill="url(#colorCount)"
            fillOpacity={0.3}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default EADBarChart;
