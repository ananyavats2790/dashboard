import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { useBackend, type RadarChartData } from "../context/backendContext";

const COLORS = [
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff7f50",
  "#a28fd0",
  "#ffbb28",
  "#00C49F",
  "#d0ed57",
  "#8dd1e1",
  "#e06666",
];

interface RadarChartComponentProps {
  isModalOpen?: boolean;
}

const RadarChartComponent: React.FC<RadarChartComponentProps> = ({
  isModalOpen,
}) => {
  const { getRadarChartDataByCaseType } = useBackend();
  const [data, setData] = useState<RadarChartData[] | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const result = await getRadarChartDataByCaseType();
      setData(result);
    };
    fetchData();
  }, [getRadarChartDataByCaseType]);

  if (!data || data.length === 0) {
    return (
      <div className="text-gray-500 text-center">
        No pie chart data available
      </div>
    );
  }

  return (
    <div className="w-full h-full p-4 bg-white rounded-2xl shadow-md">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="count"
            nameKey="caseType"
            cx="50%"
            cy="50%"
            outerRadius={isModalOpen? "70%" :50}
            fontSize={8}
            // labelLine={false, } // hide connecting lines
            label={({ index }) => `${data[index].caseType.slice(0, 5)}...`}
          >
            {data.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
          // formatter={(value: any, name: any, props: any) => [
          //   `${value}`,
          //   props.payload.caseType,
          // ]}
          // contentStyle={{
          //   padding: 6,
          //   fontSize: 8,
          //   backgroundColor: "rgba(255,255,255,0.96)",
          //   border: "1px solid #e6e6e6",
          // }}
          // itemStyle={{ padding: "2px 6px", fontSize: 8 }}
          // labelStyle={{ fontSize: 10, fontWeight: 600 }}
          // wrapperStyle={{ outline: "none" }}
          />
          {/* <Legend
            layout="horizontal"
            verticalAlign="bottom"
            align="center"
            wrapperStyle={{ fontSize: "12px" }}
          /> */}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default RadarChartComponent;

// import React, { useEffect, useState } from 'react';
// import {
//     Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Tooltip, ResponsiveContainer
// } from 'recharts';
// import { useBackend, type RadarChartData } from '../context/backendContext';
// // import type { RadarChartData } from '@/context/backendContext';

// const RadarChartComponent: React.FC = () => {
//     const { getRadarChartDataByCaseType } = useBackend();
//     const [data, setData] = useState<RadarChartData[] | null>(null);

//     useEffect(() => {
//         const fetchData = async () => {
//             const result = await getRadarChartDataByCaseType();
//             setData(result);
//         };
//         fetchData();
//     }, [getRadarChartDataByCaseType]);

//     if (!data || data.length === 0) {
//         return <div className="text-gray-500 text-center">No radar data available</div>;
//     }

//     return (
//         <div className="w-full h-[400px]">
//             <ResponsiveContainer width="100%" height="100%">
//                 <RadarChart cx="50%" cy="50%" outerRadius="80%" data={data}>
//                     <PolarGrid />
//                     <PolarAngleAxis
//                         dataKey="caseType"
//                         tick={({ payload, cx, cy }) => {
//                             const RADIAN = Math.PI / 180;
//                             const radius = 150; // distance from center (tweak this if needed)
//                             const angle = payload.coordinate * RADIAN;
//                             const xPos = cx + radius * Math.cos(-angle);
//                             const yPos = cy + radius * Math.sin(-angle);

//                             return (
//                                 <text
//                                     x={xPos}
//                                     y={yPos}
//                                     textAnchor="middle"
//                                     fill="#666"
//                                     fontSize={10}
//                                 >
//                                     {payload.value.length > 12 ? `${payload.value.slice(0, 12)}...` : payload.value}
//                                 </text>
//                             );
//                         }}
//                     />

//                     <PolarRadiusAxis angle={30} domain={[0, Math.max(...data.map(d => d.count)) + 1]} />
//                     <Tooltip />
//                     <Radar name="Cases" dataKey="count" stroke="#8884d8" fill="#8884d8" fillOpacity={0.6} />
//                 </RadarChart>
//             </ResponsiveContainer>
//         </div>
//     );
// };

// export default RadarChartComponent;
