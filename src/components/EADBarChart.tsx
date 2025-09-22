import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';

//  Short name + EAD values (based on your image)
const data = [
  {
    triggerShort: 'Composite Loan Delay',
    ead: 15,
  },
  {
    triggerShort: 'Construction Delay',
    ead: 104.0,
  },
  {
    triggerShort: 'Cash Trigger',
    ead: 197_585_563.61,
  },
  {
    triggerShort: 'Payment Bounce',
    ead: 197_585_563.61,
  },
  {
    triggerShort: 'DPD30+',
    ead: 406_483_122.72,
  },
  {
    triggerShort: 'CERSAI',
    ead: 23_035_861.34,
  },
];

//  Ensure formatter always returns a string
const formatXAxis = (value: number): string =>
  value >= 1_000_000 ? `${(value / 1_000_000).toFixed(1)}M` : value.toString();

const EADBarChart = () => (
  <ResponsiveContainer width="100%" height={400}>
    <BarChart
      layout="vertical"
      data={data}
      margin={{ top: 20, right: 30, left: 120, bottom: 20 }}
    >
      <CartesianGrid strokeDasharray="3 3" />
      <XAxis
        type="number"
        tickFormatter={formatXAxis}
      />
      <YAxis
        type="category"
        dataKey="triggerShort"
        width={160}
        tick={{ fontSize: 12 }}
      />
      <Tooltip
        formatter={(value: number) =>
          value.toLocaleString('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
          })
        }
      />
      <Bar
        dataKey="ead"
        fill="#4F46E5"
        radius={[0, 4, 4, 0]}
      />
    </BarChart>
  </ResponsiveContainer>
);

export default EADBarChart;
