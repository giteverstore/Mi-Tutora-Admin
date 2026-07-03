import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import { chartColors } from '../../theme/chartColors';
import { palette } from '../../theme/palette';

function RegistrationsChart({ data, xKey }) {
  return (
    <ResponsiveContainer width="100%" height="100%">
      <LineChart data={data} margin={{ top: 4, right: 8, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={palette.divider} />
        <XAxis dataKey={xKey} tickLine={false} axisLine={false} fontSize={12} />
        <YAxis tickLine={false} axisLine={false} fontSize={12} />
        <Tooltip />
        <Legend iconType="circle" wrapperStyle={{ fontSize: 12 }} />
        <Line type="monotone" dataKey="tutors" name="Tutors" stroke={chartColors.tutors} strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="families" name="Families" stroke={chartColors.parents} strokeWidth={2} dot={false} isAnimationActive={false} />
        <Line type="monotone" dataKey="students" name="Students" stroke={chartColors.students} strokeWidth={2} dot={false} isAnimationActive={false} />
      </LineChart>
    </ResponsiveContainer>
  );
}

export default RegistrationsChart;
