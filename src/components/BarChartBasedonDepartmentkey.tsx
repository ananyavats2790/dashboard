import React, { useEffect, useState } from 'react';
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

const VerticalBarChartByDepartmentKey = () => {
  const { getCaseCountByDepartmentKey, userInfo } = useBackend();
  const [data, setData] = useState<{ caseType: string; count: number }[] | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      if (userInfo?.department) {
        const res = await getCaseCountByDepartmentKey(userInfo.department);
        setData(res);
      }
    };

    fetchData();
  }, [userInfo?.department]);

  if (!data) return <p className="text-center p-4">Loading chart...</p>;

  return (
    <div className="w-full h-[500px]">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          layout="vertical"
          data={data}
          margin={{ top: 20, right: 30, left: 10, bottom: 20 }} 
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis
            type="category"
            dataKey="caseType"
            width={200}
            tick={{ fontSize: 12 }}
          />
          <Tooltip />
          <Legend />
          <Bar dataKey="count" fill="#7C3AED" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
};

export default VerticalBarChartByDepartmentKey;
