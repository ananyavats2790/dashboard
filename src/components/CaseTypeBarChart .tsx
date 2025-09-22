import React, { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from 'recharts';
// import { useBackend, type RadarChartData } from '../context/backendContext';

// Replace this with real RadarChartData[] type if needed
type DummyRadarChartData = {
  caseType: string;
  count: number;
};

const BAR_COLOR = '#8884d8';

const CaseTypeBarChart: React.FC = () => {
  // const { getRadarChartDataByCaseType } = useBackend();
  const [data, setData] = useState<DummyRadarChartData[] | null>(null);

  useEffect(() => {
    // Dummy data example
    const dummy = [
      { caseType: 'Construction delay > 18 months', count: 105 },
      { caseType: 'Disbursement without milestone', count: 75 },
      { caseType: 'Delay in legal clearance', count: 58 },
    ];
    setData(dummy);

    // If using backend:
    // const fetchData = async () => {
    //   const result = await getRadarChartDataByCaseType();
    //   setData(result);
    // };
    // fetchData();
  }, []);

  if (!data || data.length === 0) {
    return <div className="text-gray-500 text-center">No data available</div>;
  }

  const sorted = [...data].sort((a, b) => b.count - a.count);

  return (
    <div className="w-full h-[400px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={sorted}
          margin={{ top: 20, right: 30, left: 120, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <YAxis
            type="category"
            dataKey="caseType"
            width={220}
            tickFormatter={(value: string) =>
              value.length > 30 ? `${value.slice(0, 27)}…` : value
            }
            tick={{ fontSize: 12 }}
          />
          <XAxis type="number" />
          <Tooltip />
          <Bar dataKey="count" fill={BAR_COLOR} radius={[0, 4, 4, 0]}>
            {sorted.map((_d, idx) => (
              <Cell key={idx} fillOpacity={0.9 - idx * 0.05} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CaseTypeBarChart;
