import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { palette } from '../../theme/palette';

function MetricBarChart({ data, xKey, yKey, color, valueFormatter = (value) => value }) {
  const crowded = data.length > 6;

  return (
    <ResponsiveContainer width="100%" height="100%">
      <BarChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: crowded ? 16 : 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.divider} />
        <XAxis
          dataKey={xKey}
          tickLine={false}
          axisLine={false}
          fontSize={12}
          interval={0}
          angle={crowded ? -30 : 0}
          textAnchor={crowded ? 'end' : 'middle'}
          height={crowded ? 50 : 30}
        />
        <YAxis tickLine={false} axisLine={false} fontSize={12} />
        <Tooltip formatter={(value) => valueFormatter(value)} />
        <Bar dataKey={yKey} fill={color} radius={[4, 4, 0, 0]} isAnimationActive={false} />
      </BarChart>
    </ResponsiveContainer>
  );
}

export default MetricBarChart;
