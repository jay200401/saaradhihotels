import { Box, Card, CardContent, CircularProgress, Grid, Typography, Stack, Divider } from '@mui/material';
import ReceiptLongOutlinedIcon from '@mui/icons-material/ReceiptLongOutlined';
import PaymentsOutlinedIcon from '@mui/icons-material/PaymentsOutlined';
import TrendingUpOutlinedIcon from '@mui/icons-material/TrendingUpOutlined';
import GroupOutlinedIcon from '@mui/icons-material/GroupOutlined';
import EventSeatOutlinedIcon from '@mui/icons-material/EventSeatOutlined';
import CelebrationOutlinedIcon from '@mui/icons-material/CelebrationOutlined';
import RestaurantMenuOutlinedIcon from '@mui/icons-material/RestaurantMenuOutlined';
import ShowChartOutlinedIcon from '@mui/icons-material/ShowChartOutlined';
import { useQuery } from '@tanstack/react-query';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, AreaChart, Area,
} from 'recharts';
import { reportsAdminApiCalls } from '../api';
import dayjs from 'dayjs';

const STATUS_META: Record<string, { label: string; color: string }> = {
  PLACED: { label: 'Placed', color: '#2C5AA0' },
  ACCEPTED: { label: 'Accepted', color: '#6B1315' },
  IN_KITCHEN: { label: 'In Kitchen', color: '#B7791F' },
  READY: { label: 'Ready', color: '#1B7A4B' },
  OUT_FOR_DELIVERY: { label: 'Out for Delivery', color: '#E67E22' },
  COMPLETED: { label: 'Completed', color: '#1B7A4B' },
  CANCELLED: { label: 'Cancelled', color: '#C0392B' },
};

const CHART_COLORS = ['#6B1315', '#F4C811', '#1565c0', '#2e7d32', '#f57c00', '#c62828', '#7b1fa2', '#00695c'];

function KpiCard({ label, value, icon, tint }: { label: string; value: string; icon: React.ReactNode; tint: string }) {
  return (
    <Card sx={{ height: '100%' }}>
      <CardContent sx={{ p: 2.5 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
          <Typography sx={{ fontSize: '0.8rem', color: '#8A8681', fontWeight: 600 }}>{label}</Typography>
          <Box sx={{ width: 38, height: 38, borderRadius: 2, bgcolor: `${tint}14`, color: tint, display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: '1.25rem' } }}>
            {icon}
          </Box>
        </Box>
        <Typography sx={{ fontSize: '1.9rem', fontWeight: 800, letterSpacing: '-0.02em', lineHeight: 1, color: '#161513' }}>{value}</Typography>
        <Typography sx={{ fontSize: '0.75rem', color: '#B0ABA4', mt: 1 }}>{dayjs().format('ddd, DD MMM')}</Typography>
      </CardContent>
    </Card>
  );
}

function PanelHeader({ title, icon }: { title: string; icon: React.ReactNode }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.2, mb: 2.5 }}>
      <Box sx={{ color: '#6B1315', display: 'flex', '& svg': { fontSize: '1.15rem' } }}>{icon}</Box>
      <Typography sx={{ fontWeight: 700, fontSize: '0.98rem' }}>{title}</Typography>
    </Box>
  );
}

export default function Dashboard() {
  const { data, isLoading } = useQuery({ queryKey: ['admin-dashboard'], queryFn: reportsAdminApiCalls.dashboard });
  const { data: revenue = [] } = useQuery({ queryKey: ['admin-revenue-mini'], queryFn: () => reportsAdminApiCalls.revenue() });
  const { data: topItems = [] } = useQuery({ queryKey: ['admin-top-items-mini'], queryFn: () => reportsAdminApiCalls.topItems({ limit: 6 }) });

  if (isLoading) {
    return <Box display="flex" justifyContent="center" pt={10}><CircularProgress sx={{ color: '#6B1315' }} /></Box>;
  }

  const kpis = data?.kpis ?? {};
  const ordersByStatus: Record<string, number> = data?.ordersByStatus ?? {};
  const upcomingReservations = data?.upcomingReservations ?? [];
  const todaysBanquets = data?.todaysBanquetEvents ?? [];

  const pieData = Object.entries(ordersByStatus).map(([status, count]) => ({
    name: STATUS_META[status]?.label ?? status,
    value: Number(count),
    color: STATUS_META[status]?.color ?? '#8A8681',
  }));
  const totalOrders = pieData.reduce((s, d) => s + d.value, 0);

  const revenueData = (revenue as any[]).map((r) => ({ day: dayjs(r._id).format('DD MMM'), revenue: r.revenue }));
  const topData = (topItems as any[]).map((t) => ({ name: t.name, qty: t.quantitySold }));

  return (
    <Box>
      {/* Greeting */}
      <Box sx={{ mb: 3.5 }}>
        <Typography sx={{ fontSize: '1.35rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
          Good {dayjs().hour() < 12 ? 'morning' : dayjs().hour() < 17 ? 'afternoon' : 'evening'} 👋
        </Typography>
        <Typography sx={{ color: '#8A8681', fontSize: '0.9rem', mt: 0.3 }}>
          Here's what's happening at Saaradhi today — {dayjs().format('dddd, DD MMMM YYYY')}.
        </Typography>
      </Box>

      {/* KPIs */}
      <Grid container spacing={2.5} mb={3.5}>
        <Grid item xs={6} md={3}><KpiCard label="Orders Today" value={String(kpis.totalOrdersToday ?? 0)} icon={<ReceiptLongOutlinedIcon />} tint="#6B1315" /></Grid>
        <Grid item xs={6} md={3}><KpiCard label="Revenue Today" value={`₹${(kpis.revenueToday ?? 0).toLocaleString('en-IN')}`} icon={<PaymentsOutlinedIcon />} tint="#1B7A4B" /></Grid>
        <Grid item xs={6} md={3}><KpiCard label="Avg Order Value" value={`₹${(kpis.avgOrderValue ?? 0).toLocaleString('en-IN')}`} icon={<TrendingUpOutlinedIcon />} tint="#2C5AA0" /></Grid>
        <Grid item xs={6} md={3}><KpiCard label="Covers Today" value={String(kpis.coversToday ?? 0)} icon={<GroupOutlinedIcon />} tint="#B7791F" /></Grid>
      </Grid>

      {/* Charts row 1 — revenue area + orders donut */}
      <Grid container spacing={2.5} mb={2.5}>
        <Grid item xs={12} md={8}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <PanelHeader title="Revenue — Last 30 Days" icon={<ShowChartOutlinedIcon />} />
              {!revenueData.length ? (
                <EmptyChart text="No revenue data yet." />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <AreaChart data={revenueData} margin={{ left: -12, right: 8, top: 4 }}>
                    <defs>
                      <linearGradient id="revFill" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#6B1315" stopOpacity={0.28} />
                        <stop offset="100%" stopColor="#6B1315" stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" />
                    <XAxis dataKey="day" tick={{ fontSize: 11, fill: '#8A8681' }} interval="preserveStartEnd" minTickGap={24} />
                    <YAxis tick={{ fontSize: 11, fill: '#8A8681' }} tickFormatter={(v) => `₹${v >= 1000 ? `${(v / 1000).toFixed(0)}k` : v}`} width={52} />
                    <Tooltip formatter={(v: any) => [`₹${Number(v).toLocaleString('en-IN')}`, 'Revenue']} />
                    <Area type="monotone" dataKey="revenue" stroke="#6B1315" strokeWidth={2.5} fill="url(#revFill)" />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <PanelHeader title="Orders by Status" icon={<ReceiptLongOutlinedIcon />} />
              {!pieData.length ? (
                <EmptyChart text="No orders today yet." />
              ) : (
                <Box sx={{ position: 'relative' }}>
                  <ResponsiveContainer width="100%" height={230}>
                    <PieChart>
                      <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={58} outerRadius={88} paddingAngle={2} stroke="none">
                        {pieData.map((d, i) => <Cell key={i} fill={d.color} />)}
                      </Pie>
                      <Tooltip formatter={(v: any, n: any) => [v, n]} />
                    </PieChart>
                  </ResponsiveContainer>
                  <Box sx={{ position: 'absolute', top: '42%', left: 0, right: 0, transform: 'translateY(-50%)', textAlign: 'center', pointerEvents: 'none' }}>
                    <Typography sx={{ fontSize: '1.7rem', fontWeight: 800, lineHeight: 1 }}>{totalOrders}</Typography>
                    <Typography sx={{ fontSize: '0.7rem', color: '#8A8681' }}>orders</Typography>
                  </Box>
                  <Stack spacing={0.6} sx={{ mt: 1 }}>
                    {pieData.map((d) => (
                      <Box key={d.name} sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.8 }}>
                          <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: d.color }} />
                          <Typography sx={{ fontSize: '0.78rem', color: '#3C3936' }}>{d.name}</Typography>
                        </Box>
                        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700 }}>{d.value}</Typography>
                      </Box>
                    ))}
                  </Stack>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Charts row 2 — top dishes bar + reservations + banquets */}
      <Grid container spacing={2.5}>
        <Grid item xs={12} md={5}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <PanelHeader title="Top Selling Dishes" icon={<RestaurantMenuOutlinedIcon />} />
              {!topData.length ? (
                <EmptyChart text="No sales data yet." />
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={topData} layout="vertical" margin={{ left: 8, right: 16 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(0,0,0,0.06)" horizontal={false} />
                    <XAxis type="number" tick={{ fontSize: 11, fill: '#8A8681' }} />
                    <YAxis type="category" dataKey="name" tick={{ fontSize: 11, fill: '#3C3936' }} width={110} />
                    <Tooltip formatter={(v: any) => [v, 'Sold']} cursor={{ fill: 'rgba(107,19,21,0.05)' }} />
                    <Bar dataKey="qty" radius={[0, 5, 5, 0]} barSize={16}>
                      {topData.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <PanelHeader title="Today's Reservations" icon={<EventSeatOutlinedIcon />} />
              {!upcomingReservations.length ? (
                <Typography sx={{ color: '#B0ABA4', fontSize: '0.88rem', py: 2 }}>No reservations today.</Typography>
              ) : (
                <Stack spacing={0}>
                  {upcomingReservations.slice(0, 6).map((r: any, i: number) => (
                    <Box key={r._id}>
                      {i > 0 && <Divider sx={{ my: 1.3 }} />}
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <Box>
                          <Typography sx={{ fontSize: '0.88rem', fontWeight: 700 }}>{dayjs(r.startTime).format('hh:mm A')}</Typography>
                          <Typography sx={{ fontSize: '0.76rem', color: '#8A8681' }}>{r.partySize} guests</Typography>
                        </Box>
                        <Box sx={{ px: 1.2, py: 0.4, borderRadius: 1.5, bgcolor: 'rgba(22,21,19,0.05)', fontSize: '0.7rem', fontWeight: 700, color: '#5C5854', textTransform: 'capitalize' }}>
                          {String(r.status).toLowerCase()}
                        </Box>
                      </Box>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={3}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ p: 3 }}>
              <PanelHeader title="Banquet Events" icon={<CelebrationOutlinedIcon />} />
              {!todaysBanquets.length ? (
                <Typography sx={{ color: '#B0ABA4', fontSize: '0.88rem', py: 2 }}>No events today.</Typography>
              ) : (
                <Stack spacing={1.8}>
                  {todaysBanquets.map((b: any) => (
                    <Box key={b._id} sx={{ p: 1.6, borderRadius: 2, bgcolor: 'rgba(107,19,21,0.04)', border: '1px solid rgba(107,19,21,0.08)' }}>
                      <Typography sx={{ fontSize: '0.84rem', fontWeight: 700, color: '#161513' }}>{b.packageName}</Typography>
                      <Typography sx={{ fontSize: '0.74rem', color: '#8A8681', mt: 0.3 }}>{b.timeSlotLabel} · {b.guestCount} guests</Typography>
                    </Box>
                  ))}
                </Stack>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
}

function EmptyChart({ text }: { text: string }) {
  return <Box sx={{ height: 230, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#B0ABA4', fontSize: '0.88rem' }}>{text}</Box>;
}
