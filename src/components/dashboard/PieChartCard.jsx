import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import Stack from '@mui/material/Stack';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

function PieChartCard({ title, subtitle, data, colors, height = 240, valueFormatter = (value) => `${value}%` }) {
  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <Card
      elevation={0}
      sx={{
        height: '100%',
        transition: 'box-shadow 0.2s ease',
        '&:hover': { boxShadow: 4 },
      }}
    >
      <CardContent>
        <Stack spacing={0.5} sx={{ mb: 2 }}>
          <Typography variant="subtitle1" fontWeight={700}>
            {title}
          </Typography>
          {subtitle && (
            <Typography variant="body2" color="text.secondary">
              {subtitle}
            </Typography>
          )}
        </Stack>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={3} sx={{ alignItems: 'center' }}>
          <Box sx={{ width: '100%', maxWidth: 220, height, flexShrink: 0 }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="60%"
                  outerRadius="100%"
                  paddingAngle={2}
                  isAnimationActive={false}
                >
                  {data.map((entry, index) => (
                    <Cell key={entry.name} fill={colors[index % colors.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => valueFormatter(value)} />
              </PieChart>
            </ResponsiveContainer>
          </Box>
          <Stack spacing={1.5} sx={{ width: '100%' }}>
            {data.map((entry, index) => (
              <Stack key={entry.name} direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
                <Stack direction="row" spacing={1} sx={{ alignItems: 'center' }}>
                  <Box
                    sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      bgcolor: colors[index % colors.length],
                    }}
                  />
                  <Typography variant="body2">{entry.name}</Typography>
                </Stack>
                <Typography variant="body2" fontWeight={700}>
                  {((entry.value / total) * 100).toFixed(0)}%
                </Typography>
              </Stack>
            ))}
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
}

export default PieChartCard;
