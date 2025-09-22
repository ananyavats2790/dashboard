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

interface CibilDropChartProps {
  isModalOpen?: boolean;
}

const CibilClassificationChart = ({ isModalOpen }: CibilDropChartProps) => {
  const cibilData = [
    { Customer_ID: 1, Month_1: 800, Month_2: 780, Month_3: 760, Month_4: 750 },
    { Customer_ID: 2, Month_1: 790, Month_2: 785, Month_3: 770, Month_4: 760 },
    { Customer_ID: 3, Month_1: 810, Month_2: 805, Month_3: 800, Month_4: 795 },
    { Customer_ID: 4, Month_1: 820, Month_2: 810, Month_3: 800, Month_4: 780 },
    { Customer_ID: 5, Month_1: 750, Month_2: 740, Month_3: 730, Month_4: 690 },
  ];

  // ----------------------------
  // Classification logic
  // ----------------------------
  const classifyDrop = (baseline: number, lastScore: number) => {
    const netDrop = baseline - lastScore;
    if (netDrop < 30) return "No / Negligible Drop";
    if (netDrop <= 40) return "Mild Drop";
    if (netDrop <= 60) return "Significant Drop";
    return "Critical Drop";
  };

  // Attach classification
  const enrichedData = cibilData.map((row) => {
    const classification = classifyDrop(row.Month_1, row.Month_4);
    return { ...row, Classification: classification };
  });

  // ----------------------------
  // Pie chart data
  // ----------------------------
  const classificationCounts: Record<string, number> = {};
  enrichedData.forEach((row) => {
    classificationCounts[row.Classification] =
      (classificationCounts[row.Classification] || 0) + 1;
  });

  const pieData = Object.entries(classificationCounts).map(([name, value]) => ({
    name,
    value,
  }));

  const COLORS = ["#02adbe", "#ff7f0e", "#2ca02c", "#d62728"];

  // ----------------------------
  // Drill-down state
  // ----------------------------
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // ----------------------------
  // Line chart data for drill-down
  // ----------------------------
  let lineChartData: { Month: string; [key: string]: number | string }[] = [];
  if (selectedCategory) {
    const filtered = enrichedData.filter(
      (row) => row.Classification === selectedCategory
    );

    const months = ["Month 1", "Month 2", "Month 3", "Month 4"];
    lineChartData = months.map((monthKey, idx) => {
      const row: { Month: string } & { [key: string]: number | string } = { Month: monthKey };
      filtered.forEach((borrower) => {
        const monthKey = `Month_${idx + 1}` as 'Month_1' | 'Month_2' | 'Month_3' | 'Month_4';
        row[`Borrower ${borrower.Customer_ID}`] = borrower[monthKey];
      });
      return row;
    });
  }

  return (
    <div className="w-full h-full bg-white p-6 rounded-2xl shadow-md">
      {!selectedCategory ? (
        <>
          <p className="text-gray-600 text-lg font-medium mb-4">
             CIBIL Drop 
          </p>
          <ResponsiveContainer width="100%" height="100%">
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
                {pieData.map((_, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={COLORS[index % COLORS.length]}
                  />
                ))}
              </Pie>
              <Tooltip />
              {isModalOpen && <Legend />}
            </PieChart>
          </ResponsiveContainer>
        </>
      ) : (
        <>
          <div className="flex justify-between items-center mb-4">
            <p className="text-gray-600 text-lg font-medium">
              Borrower Score Trends – {selectedCategory}
            </p>
            <button
              className="px-3 py-1 bg-gray-200 rounded hover:bg-gray-300"
              onClick={() => setSelectedCategory(null)}
            >
              ← Back
            </button>
          </div>
          <ResponsiveContainer width="100%" height="90%">
            <LineChart
              data={lineChartData}
              margin={{ top: 20, right: 20, left: 0, bottom: 0 }}
            >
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
                      stroke={COLORS[idx % COLORS.length]}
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

export default CibilClassificationChart;
