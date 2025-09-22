import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Vibrant indigo-violet shades
const COLORS = ["#4F46E5", "#6366F1", "#818CF8", "#A5B4FC"];

// 🧩 Hardcoded data
const data = [
  { label: "0-30 Days", value: 40 },
  { label: "31-60 Days", value: 25 },
  { label: "61-90 Days", value: 20 },
  { label: "90+ Days", value: 15 },
];

interface CaseAgePieChartProps {
  isModalOpen?: boolean;
}

const CaseAgePieChart = ({ isModalOpen }: CaseAgePieChartProps) => {
  return (
    <div className="bg-white p-4 rounded-2xl shadow-md h-full w-100%">
      <p className="text-gray-600">Cases Based on Age</p>
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="label"
            cx="50%"
            cy="50%"
            outerRadius={isModalOpen?"70%" :50}
            innerRadius={isModalOpen?"30%" :30} // for doughnut
            label
            fontSize={8}
          >
            {data.map((_entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={COLORS[index % COLORS.length]}
              />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: any, name: any, props: any) => [
              `${value}`,
              name,
            ]}
            contentStyle={{
              padding: 6,
              fontSize: 8,
              backgroundColor: "rgba(255,255,255,0.96)",
              border: "1px solid #e6e6e6",
            }}
            itemStyle={{ padding: "2px 6px", fontSize: 12 }}
            labelStyle={{ fontSize: 8, fontWeight: 600 }}
            wrapperStyle={{ outline: "none" }}
          />
          {isModalOpen && <Legend />}
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CaseAgePieChart;
