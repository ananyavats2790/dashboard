import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useBackend } from "../context/backendContext";

interface ChartData {
  month: string;
  active: number;
  resolved: number;
}

const ChartBasedonMonthwise = () => {
  const { getActiveVsResolvedCasesByMonth } = useBackend();
  const [data, setData] = useState<ChartData[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      const result = await getActiveVsResolvedCasesByMonth();
      setData(result);
    };

    fetchData();
  }, []);

  return (
    <div className="w-full h-full p-2 bg-white rounded-2xl shadow-md">
      <p className="text-gray-600">Month-wise Active vs Resolved Cases</p>

      <ResponsiveContainer width="100%" height="85%">
        <BarChart
          data={data}
          // margin={{ top: 20, right: 30, left: 20, bottom: 0 }} // increased bottom margin
          barCategoryGap="20%" // space between category groups
        >
          {/* <CartesianGrid strokeDasharray="3 3" /> */}
          <XAxis
            dataKey="month"
            // angle={-35}
            textAnchor="middle"
            interval={0}
            height={10} // add height to fit rotated labels
            tick={{ fontSize: 10 }} // reduce font size
          />
          <YAxis fontSize={10} interval={0} />
          <defs>
            <linearGradient id="barOrangeGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity={1} />
              <stop offset="100%" stopColor="#ffffff" stopOpacity={0.1} />
            </linearGradient>
          </defs>
          <Tooltip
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
          {/* <Legend verticalAlign="top" height={36} /> moved legend to top */}
          <Bar
            dataKey="active"
            stackId="a"
            fill="url(#barOrangeGradient)"
            name="Active Cases"
            barSize={20}
          />
          <Bar
            dataKey="resolved"
            stackId="a"
            fill="#10B981"
            name="Resolved Cases"
            barSize={20}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default ChartBasedonMonthwise;
