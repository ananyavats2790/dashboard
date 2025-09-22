import React, { useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
} from "recharts";

// 🔹 Full Borrower Dataset
export const borrowers = [
  {
    id: 1,
    name: "Ravi Kumar",
    income: 50000,
    loans: [
      { type: "Personal Loan", emi: 12000, amount: 300000, active: true, lender: "HDFC", closureReason: "" },
      { type: "Credit Card", emi: 5000, amount: 80000, active: true, lender: "SBI", closureReason: "" },
    ],
  },
  {
    id: 2,
    name: "Ananya Sharma",
    income: 60000,
    loans: [
      { type: "Personal Loan", emi: 10000, amount: 200000, active: true, lender: "ICICI", closureReason: "Refinance" },
      { type: "Personal Loan", emi: 9000, amount: 150000, active: true, lender: "Axis", closureReason: "" },
    ],
  },
  {
    id: 3,
    name: "Rahul Mehta",
    income: 40000,
    loans: [
      { type: "Micro Loan", emi: 3000, amount: 20000, active: true, lender: "NBFC1", closureReason: "" },
      { type: "Micro Loan", emi: 2500, amount: 15000, active: true, lender: "NBFC2", closureReason: "" },
      { type: "Micro Loan", emi: 2000, amount: 10000, active: true, lender: "NBFC3", closureReason: "" },
    ],
  },
  {
    id: 4,
    name: "Priya Singh",
    income: 80000,
    loans: [
      { type: "Home Loan", emi: 35000, amount: 2500000, active: true, lender: "HDFC", closureReason: "" },
      { type: "Car Loan", emi: 15000, amount: 600000, active: true, lender: "ICICI", closureReason: "" },
    ],
  },
  {
    id: 5,
    name: "Amit Verma",
    income: 30000,
    loans: [
      { type: "Credit Card", emi: 7000, amount: 90000, active: true, lender: "SBI", closureReason: "" },
      { type: "Credit Card", emi: 6000, amount: 85000, active: true, lender: "Axis", closureReason: "" },
      { type: "Personal Loan", emi: 8000, amount: 120000, active: true, lender: "ICICI", closureReason: "" },
    ],
  },
  {
    id: 6,
    name: "Sneha Reddy",
    income: 45000,
    loans: [
      { type: "Personal Loan", emi: 12000, amount: 180000, active: true, lender: "Kotak", closureReason: "Refinance" },
      { type: "Personal Loan", emi: 11000, amount: 150000, active: true, lender: "HDFC", closureReason: "" },
    ],
  },
  {
    id: 7,
    name: "Vikas Gupta",
    income: 70000,
    loans: [
      { type: "Home Loan", emi: 30000, amount: 1800000, active: true, lender: "Axis", closureReason: "" },
      { type: "Car Loan", emi: 10000, amount: 500000, active: true, lender: "SBI", closureReason: "" },
      { type: "Personal Loan", emi: 9000, amount: 200000, active: true, lender: "ICICI", closureReason: "" },
    ],
  },
  {
    id: 8,
    name: "Karan Patel",
    income: 35000,
    loans: [
      { type: "Micro Loan", emi: 4000, amount: 25000, active: true, lender: "NBFC1", closureReason: "" },
      { type: "Micro Loan", emi: 3500, amount: 20000, active: true, lender: "NBFC2", closureReason: "" },
      { type: "Micro Loan", emi: 3000, amount: 15000, active: true, lender: "NBFC3", closureReason: "" },
      { type: "Micro Loan", emi: 2500, amount: 12000, active: true, lender: "NBFC4", closureReason: "" },
    ],
  },
  {
    id: 9,
    name: "Neha Agarwal",
    income: 90000,
    loans: [
      { type: "Home Loan", emi: 40000, amount: 2800000, active: true, lender: "HDFC", closureReason: "" },
      { type: "Car Loan", emi: 15000, amount: 700000, active: true, lender: "ICICI", closureReason: "" },
    ],
  },
  {
    id: 10,
    name: "Arjun Yadav",
    income: 25000,
    loans: [
      { type: "Personal Loan", emi: 12000, amount: 150000, active: true, lender: "Kotak", closureReason: "" },
      { type: "Credit Card", emi: 6000, amount: 80000, active: true, lender: "SBI", closureReason: "" },
      { type: "Micro Loan", emi: 4000, amount: 30000, active: true, lender: "NBFC1", closureReason: "" },
    ],
  },
];

interface ChartProps {
  title: string;
  classifier: (b: typeof borrowers[0]) => string;
  valueSelector: (b: typeof borrowers[0]) => number[];
  colors?: string[];
}

const TriggerChart: React.FC<ChartProps> = ({
  title,
  classifier,
  valueSelector,
  colors = ["#02adbe", "#ff7f0e", "#d62728", "#2ca02c"],
}) => {
  const enriched = borrowers.map((b) => ({
    ...b,
    Classification: classifier(b),
  }));

  const counts: Record<string, number> = {};
  enriched.forEach((b) => {
    counts[b.Classification] = (counts[b.Classification] || 0) + 1;
  });
  const pieData = Object.entries(counts).map(([name, value]) => ({ name, value }));

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  let lineChartData: { Month: string; [key: string]: number | string }[] = [];
  if (selectedCategory) {
    const filtered = enriched.filter((b) => b.Classification === selectedCategory);
    const months = ["Month 1", "Month 2", "Month 3", "Month 4"];
    lineChartData = months.map((month, idx) => {
      const row: { Month: string; [key: string]: number | string } = { Month: month };
      filtered.forEach((b) => {
        const values = valueSelector(b);
        row[b.name] = values[idx] || 0;
      });
      return row;
    });
  }

  return (
    <div className="w-full h-[400px] bg-white p-6 rounded-2xl shadow-md">
      {!selectedCategory ? (
        <>
          <p className="text-gray-600 text-lg font-medium mb-4">{title}</p>
          <ResponsiveContainer width="100%" height="85%">
            <PieChart>
              <Pie
                data={pieData}
                dataKey="value"
                nameKey="name"
                cx="50%"
                cy="50%"
                outerRadius="60%"
                label
                onClick={(data) => setSelectedCategory(data.name)}
              >
                {pieData.map((_, idx) => (
                  <Cell key={idx} fill={colors[idx % colors.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </>
      ) : (
        <>
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-600 text-lg font-medium">
              Trends – {selectedCategory}
            </p>
            <button
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
              onClick={() => setSelectedCategory(null)}
            >
              ← Back
            </button>
          </div>
          <ResponsiveContainer width="100%" height="75%">
            <LineChart data={lineChartData}>
              <XAxis dataKey="Month" />
              <YAxis />
              <Tooltip />
              <Legend />
              {lineChartData.length > 0 &&
                Object.keys(lineChartData[0])
                  .filter((k) => k !== "Month")
                  .map((key, idx) => (
                    <Line
                      key={key}
                      type="monotone"
                      dataKey={key}
                      stroke={colors[idx % colors.length]}
                      dot
                    />
                  ))}
            </LineChart>
          </ResponsiveContainer>
        </>
      )}
    </div>
  );
};

export default TriggerChart;
