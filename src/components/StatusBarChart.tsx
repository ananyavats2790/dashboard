// components/StatusBarChart.tsx
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Palette: purple‑ green‑ yellow‑ orange, etc.
const COLORS = [
  "#8884d8",
  "#82ca9d",
  "#ffc658",
  "#ff8042",
  "#a4de6c",
  "#d0ed57",
];

// 🔢 Hard‑coded data
const data = [
  { status: "Open", count: 120 },
  { status: "In Progress", count: 75 },
  { status: "Closed", count: 200 },
  { status: "On Hold", count: 30 },
  { status: "Rejected", count: 15 },
  { status: "Reopened", count: 10 },
];

interface StatusBarChartProps {
  isModalOpen?: boolean;
}

const StatusBarChart = ({ isModalOpen }: StatusBarChartProps) => (
  <div className="bg-[#ffffff] p-6 rounded-2xl shadow-md h-full w-100%">
    <p className="text-gray-600">Cases Based on Status</p>

    <p>{isModalOpen}</p>

    <ResponsiveContainer width="100%" height="100%">
      <PieChart>
        <Pie
          data={data}
          dataKey="count"
          nameKey="status"
          cx="50%"
          cy="50%"
          outerRadius={isModalOpen? "70%" :70}
          innerRadius={isModalOpen? "40%" :40} // doughnut hole
          label
          height="100%"
        >
          {data.map((_, idx) => (
            <Cell key={`cell-${idx}`} fill={COLORS[idx % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip />
        {/* <Legend /> */}
      </PieChart>
    </ResponsiveContainer>
  </div>
);

export default StatusBarChart;
