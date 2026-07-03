import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';
import { chartColors } from '../../theme/chartColors';
import { palette } from '../../theme/palette';
import { formatCurrency } from '../../utils/format';

function RevenueTrendChart({ data }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <AreaChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
        <defs>
          <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor={chartColors.revenue} stopOpacity={0.35} />
            <stop offset="95%" stopColor={chartColors.revenue} stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.divider} />
        <XAxis dataKey="month" tickLine={false} axisLine={false} fontSize={12} />
        <YAxis tickLine={false} axisLine={false} fontSize={12} tickFormatter={(value) => `$${value / 1000}k`} />
        <Tooltip formatter={(value) => formatCurrency(value)} />
        <Area
          type="monotone"
          dataKey="revenue"
          name="Revenue"
          stroke={chartColors.revenue}
          strokeWidth={2}
          fill="url(#revenueFill)"
          isAnimationActive={false}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

export default RevenueTrendChart;
