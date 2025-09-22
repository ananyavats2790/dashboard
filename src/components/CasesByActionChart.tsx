// src/components/CasesByActionChart.tsx

import { useEffect, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import { useBackend } from '../context/backendContext';

const CasesByActionChart = () => {
  const { getCaseCountByActionableTrigger, userInfo } = useBackend();
  const [data, setData] = useState<{ triggerName: string; count: number }[] | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (userInfo?.department) {
        const res = await getCaseCountByActionableTrigger(userInfo.department);
        
        setData(
          res
            ? res.map((item: { caseType: string; count: number }) => ({
                triggerName: item.caseType,
                count: item.count,
              }))
            : []
        );
      }
    };

    fetchData();
  }, [userInfo?.department, getCaseCountByActionableTrigger]);

  if (!data) {
    return <p className="text-center p-4">Loading chart...</p>;
  }

  if (data.length === 0) {
    return <p className="text-center p-4">No actionable triggers found for your department.</p>;
  }

  return (
    <div className="w-full h-[300px] bg-white">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 20, right: 30, left: 10, bottom: 20 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" allowDecimals={false} />
          <YAxis
            type="category"
            dataKey="triggerName" 
            width={200} 
            tick={{ fontSize: 12 }}
            interval={0}
          />
          <Tooltip
            cursor={{ fill: 'rgba(230, 230, 250, 0.5)' }}
            formatter={(value, name, props) => [`${value} cases`, `Trigger: ${props.payload.triggerName}`]}
          />
          <Legend />
          <Bar dataKey="count" name="Case Count" fill="#10B981" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default CasesByActionChart;
