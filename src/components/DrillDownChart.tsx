import React, { useEffect, useState } from "react";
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
import { useBackend } from "../context/backendContext";

const COLORS = ["#F59E0B", "#EF4444", "#10B981", "#3B82F6"];

const DrillDownChart = () => {
  const {
    userInfo,
    getCasesBySeverityForEmployee,
    getCaseTypesBySeverityAndEmployee,
  } = useBackend();
  const [severityData, setSeverityData] = useState<
    { severity: string; count: number }[]
  >([]);
  const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
  const [caseTypeData, setCaseTypeData] = useState<
    { caseType: string; count: number }[]
  >([]);

  const employeeID = userInfo?.employeeID;

  useEffect(() => {
    if (employeeID) {
      getCasesBySeverityForEmployee(employeeID).then(setSeverityData);
    }
  }, [employeeID]);

  const handleBarClick = (data: any) => {
    if (employeeID && data?.severity) {
      setSelectedSeverity(data.severity);
      getCaseTypesBySeverityAndEmployee(employeeID, data.severity).then(
        setCaseTypeData
      );
    }
  };

  return (
    <div className="bg-white p-4 rounded-2xl shadow-md h-full w-100%">
      <p className="text-gray-600">Cases by Severity</p>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={severityData}
          margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
          onClick={({ activePayload }) =>
            handleBarClick(activePayload?.[0]?.payload)
          }
        >
          {/* <CartesianGrid strokeDasharray="3 3" /> */}
          <XAxis dataKey="severity" fontSize={8}/>
          <YAxis fontSize={8}/>
          <Tooltip />
          {/* <Legend /> */}
          <Bar dataKey="count" fill="#6366F1">
            {severityData.map((_, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default DrillDownChart;
