// import React, { useEffect, useState } from "react";
// import { useBackend } from "../context/backendContext";
// import {
//   ResponsiveContainer,
//   BarChart,
//   Bar,
//   XAxis,
//   YAxis,
//   CartesianGrid,
//   Tooltip,
//   Legend,
//   Cell,
// } from "recharts";

// const COLORS = [
//   "#8B5CF6",
//   "#A78BFA",
//   "#C4B5FD",
//   "#DDD6FE",
//   "#E0E7FF",
//   "#93C5FD",
//   "#60A5FA",
// ];

// const ChartByState = () => {
//   const {
//     getCaseCountByState,
//     getCaseCountByBranch,
//     getCaseCountBySeverityInBranch,
//     getCaseCountByCaseTypeInBranchAndSeverity,
//     getRootCauseCountByCaseType,
//   } = useBackend();

//   const [view, setView] = useState<
//     "state" | "branch" | "severity" | "casetype"
//   >("state");
//   const [selectedState, setSelectedState] = useState<string | null>(null);
//   const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
//   const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
//   const [chartData, setChartData] = useState<any[]>([]);

//   useEffect(() => {
//     const loadInitialData = async () => {
//       const result = await getCaseCountByState();
//       if (result) {
//         setChartData(result);
//         setView("state");
//         setSelectedState(null);
//         setSelectedBranch(null);
//         setSelectedSeverity(null);
//       }
//     };
//     loadInitialData();
//   }, [getCaseCountByState]);

//   const handleBarClick = async (data: any) => {
//     if (view === "state") {
//       const state = data.state;
//       const result = await getCaseCountByBranch(state);
//       if (result) {
//         setChartData(result);
//         setView("branch");
//         setSelectedState(state);
//       }
//     } else if (view === "branch" && selectedState) {
//       const branch = data.branch;
//       const result = await getCaseCountBySeverityInBranch(branch);
//       if (result) {
//         setChartData(result);
//         setView("severity");
//         setSelectedBranch(branch);
//       }
//     } else if (view === "severity" && selectedBranch) {
//       const severity = data.severity;
//       const result = await getCaseCountByCaseTypeInBranchAndSeverity(
//         selectedBranch,
//         severity
//       );
//       if (result) {
//         setChartData(result);
//         setView("casetype");
//         setSelectedSeverity(severity);
//       }
//     }
//   };

//   const handleBack = async () => {
//     if (view === "casetype" && selectedBranch) {
//       const result = await getCaseCountBySeverityInBranch(selectedBranch);
//       if (result) {
//         setChartData(result);
//         setView("severity");
//         setSelectedSeverity(null);
//       }
//     } else if (view === "severity" && selectedState) {
//       const result = await getCaseCountByBranch(selectedState);
//       if (result) {
//         setChartData(result);
//         setView("branch");
//         setSelectedBranch(null);
//       }
//     } else if (view === "branch") {
//       const result = await getCaseCountByState();
//       if (result) {
//         setChartData(result);
//         setView("state");
//         setSelectedState(null);
//       }
//     }
//   };

//   const getDataKey = () => {
//     if (view === "state") return "state";
//     if (view === "branch") return "branch";
//     if (view === "severity") return "severity";
//     return "caseType";
//   };

//   return (
//     <>
//       {(view === "branch" || view === "severity" || view === "casetype") && (
//         <div className="flex justify-end mb-2">
//           <button
//             onClick={handleBack}
//             className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm"
//           >
//             ← Back
//           </button>
//         </div>
//       )}

//       <ResponsiveContainer width="100%" height={400}>
//         <BarChart
//           data={chartData}
//           margin={{ top: 15, right: 30, left: 20, bottom: 40 }}
//           onClick={(e: any) => {
//             if (e?.activePayload?.[0]) {
//               handleBarClick(e.activePayload[0].payload);
//             }
//           }}
//         >
//           <CartesianGrid strokeDasharray="3 3" />
//           <XAxis
//             dataKey={getDataKey()}
//             angle={-30}
//             textAnchor="end"
//             interval={0}
//             height={90}
//           />
//           <YAxis />
//           <Tooltip />
//           <Legend />
//           <Bar dataKey="count" fill="#8B5CF6">
//             {chartData.map((_, index) => (
//               <Cell
//                 key={`cell-${index}`}
//                 fill={COLORS[index % COLORS.length]}
//               />
//             ))}
//           </Bar>
//         </BarChart>
//       </ResponsiveContainer>
//     </>
//   );
// };

// export default ChartByState;
import React, { useEffect, useState } from "react";
import { useBackend } from "../context/backendContext";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  Cell,
} from "recharts";

const COLORS = [
  "#8B5CF6",
  "#A78BFA",
  "#C4B5FD",
  "#DDD6FE",
  "#E0E7FF",
  "#93C5FD",
  "#60A5FA",
];

const ChartByState: React.FC = () => {
  const {
    getCaseCountByState,
    getCaseCountByBranch,
    getCaseCountBySeverityInBranch,
    getCaseCountByCaseTypeInBranchAndSeverity,
    getRootCauseCountByCaseType,
  } = useBackend();

  const [view, setView] = useState<
    "state" | "branch" | "severity" | "casetype" | "rootcause"
  >("state");

  const [selectedState, setSelectedState] = useState<string | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<string | null>(null);
  const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
  const [selectedCaseType, setSelectedCaseType] = useState<string | null>(null);
  const [chartData, setChartData] = useState<any[]>([]);

  // Load Initial Data
  useEffect(() => {
    const loadData = async () => {
      const result = await getCaseCountByState();
      if (result) {
        setChartData(result);
        setView("state");
        setSelectedState(null);
        setSelectedBranch(null);
        setSelectedSeverity(null);
        setSelectedCaseType(null);
      }
    };
    loadData();
  }, [getCaseCountByState]);

  // Handle drill-down
  const handleBarClick = async (data: any) => {
    if (view === "state") {
      const state = data.state;
      const result = await getCaseCountByBranch(state);
      if (result) {
        setChartData(result);
        setView("branch");
        setSelectedState(state);
      }
    } else if (view === "branch" && selectedState) {
      const branch = data.branch;
      const result = await getCaseCountBySeverityInBranch(branch);
      if (result) {
        setChartData(result);
        setView("severity");
        setSelectedBranch(branch);
      }
    } else if (view === "severity" && selectedBranch) {
      const severity = data.severity;
      const result = await getCaseCountByCaseTypeInBranchAndSeverity(
        selectedBranch,
        severity
      );
      if (result) {
        setChartData(result);
        setView("casetype");
        setSelectedSeverity(severity);
      }
    } else if (view === "casetype" && selectedBranch && data.caseType) {
      const caseType = data.caseType;
      const result = await getRootCauseCountByCaseType(
        selectedBranch,
        caseType
      );
      if (result) {
        setChartData(result);
        setView("rootcause");
        setSelectedCaseType(caseType);
      }
    }
  };

  // Handle Back Button
  const handleBack = async () => {
    if (view === "rootcause" && selectedBranch && selectedSeverity) {
      const result = await getCaseCountByCaseTypeInBranchAndSeverity(
        selectedBranch,
        selectedSeverity
      );
      setChartData(result || []);
      setView("casetype");
      setSelectedCaseType(null);
    } else if (view === "casetype" && selectedBranch) {
      const result = await getCaseCountBySeverityInBranch(selectedBranch);
      setChartData(result || []);
      setView("severity");
      setSelectedSeverity(null);
    } else if (view === "severity" && selectedState) {
      const result = await getCaseCountByBranch(selectedState);
      setChartData(result || []);
      setView("branch");
      setSelectedBranch(null);
    } else if (view === "branch") {
      const result = await getCaseCountByState();
      setChartData(result || []);
      setView("state");
      setSelectedState(null);
    }
  };

  // Dynamic axis key
  const getDataKey = () => {
    if (view === "state") return "state";
    if (view === "branch") return "branch";
    if (view === "severity") return "severity";
    if (view === "casetype") return "caseType";
    return "rootCauseName";
  };

  return (
    <>
      {/* {view !== "state" && (
        <div className="flex justify-end mb-2">
          <button
            onClick={handleBack}
            className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm"
          >
            ← Back
          </button>
        </div>
      )} */}

      <div className="bg-white p-4 rounded-2xl shadow-md h-full w-100%">
        <div className="flex justify-between items-center">
          <p className="text-gray-600">Drilldown Chart</p>
          {view !== "state" && (
            <button
              onClick={() => handleBack()}
              className="px-3 py-1 bg-gray-200 hover:bg-gray-300 rounded text-sm"
            >
              ← Back
            </button>
          )}
        </div>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
            onClick={(e: any) => {
              if (e?.activePayload?.[0]) {
                handleBarClick(e.activePayload[0].payload);
              }
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey={getDataKey()}
              angle={0}
              textAnchor="middle"
              interval={0}
              // height={90}
              fontSize={8}
            />
            <YAxis fontSize={8} />
            <Tooltip
              // formatter={(value, name, props) => {
              //   if (view === "rootcause") {
              //     return [`${value}`, `Issue: ${props.payload.issue}`];
              //   }
              //   return [value, "Count"];
              // }}

              contentStyle={{
                padding: 6,
                fontSize: 12,
                backgroundColor: "rgba(255,255,255,0.96)",
                border: "1px solid #e6e6e6",
              }}
              itemStyle={{ padding: "2px 6px", fontSize: 11 }}
              labelStyle={{ fontSize: 10, fontWeight: 600 }}
              wrapperStyle={{ outline: "none" }}
            />
            {/* <Legend /> */}
            <Bar dataKey="count" fill="#8B5CF6">
              {chartData.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </>
  );
};

export default ChartByState;
