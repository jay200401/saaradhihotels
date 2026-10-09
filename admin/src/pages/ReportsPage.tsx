import {
  Box, Card, CardContent, CircularProgress, Grid, Paper, Tab, Tabs, Typography, Stack,
} from '@mui/material';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { reportsAdminApiCalls } from '../api';

export default function ReportsPage() {
  const [tab, setTab] = useState(0);

  const { data: revenue = [], isLoading: revLoading } = useQuery({
    queryKey: ['admin-revenue'],
    queryFn: () => reportsAdminApiCalls.revenue(),
  });

  const { data: topItems = [], isLoading: itemsLoading } = useQuery({
    queryKey: ['admin-top-items'],
    queryFn: () => reportsAdminApiCalls.topItems({ limit: 8 }),
  });

  const { data: noShow, isLoading: noShowLoading } = useQuery({
    queryKey: ['admin-no-show'],
    queryFn: () => reportsAdminApiCalls.noShowRate(),
  });

  const { data: banquetRevenue = [], isLoading: banquetRevLoading } = useQuery({
    queryKey: ['admin-banquet-revenue'],
    queryFn: () => reportsAdminApiCalls.banquetRevenue(),
  });

  const COLORS = ['#6B1315', '#F4C811', '#1565c0', '#2e7d32', '#f57c00', '#c62828', '#7b1fa2', '#00695c'];

  return (
    <Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', mb: 3 }}>Revenue, top dishes, reservation health and banquet performance.</Typography>
      <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ mb: 4 }}>
        <Tab label="Revenue" />
        <Tab label="Top Items" />
        <Tab label="Reservations" />
        <Tab label="Banquet Revenue" />
      </Tabs>

      {tab === 0 && (
        <Box>
          <Typography variant="h6" fontWeight={700} mb={3}>Revenue (Last 30 Days)</Typography>
          {revLoading ? <CircularProgress /> : (
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={revenue as any[]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${v}`} />
                  <Tooltip formatter={(v: any) => [`₹${v}`, 'Revenue']} />
                  <Line type="monotone" dataKey="revenue" stroke="#6B1315" strokeWidth={2} dot={{ fill: '#6B1315', r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </Paper>
          )}
        </Box>
      )}

      {tab === 1 && (
        <Box>
          <Typography variant="h6" fontWeight={700} mb={3}>Top Selling Dishes</Typography>
          {itemsLoading ? <CircularProgress /> : (
            <Grid container spacing={3}>
              <Grid item xs={12} md={7}>
                <Paper sx={{ p: 3, borderRadius: 3 }}>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={topItems as any[]}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip />
                      <Bar dataKey="quantitySold" fill="#6B1315" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>
              <Grid item xs={12} md={5}>
                <Paper sx={{ p: 3, borderRadius: 3, height: '100%' }}>
                  <Typography fontWeight={700} mb={2}>Revenue by Item</Typography>
                  <ResponsiveContainer width="100%" height={260}>
                    <PieChart>
                      <Pie data={topItems as any[]} dataKey="revenue" nameKey="name" cx="50%" cy="50%" innerRadius={50} outerRadius={100} paddingAngle={3}>
                        {(topItems as any[]).map((_: any, i: number) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                      </Pie>
                      <Tooltip formatter={(v: any) => `₹${v}`} />
                    </PieChart>
                  </ResponsiveContainer>
                </Paper>
              </Grid>
            </Grid>
          )}
        </Box>
      )}

      {tab === 2 && (
        <Box>
          <Typography variant="h6" fontWeight={700} mb={3}>No-Show Rate</Typography>
          {noShowLoading ? <CircularProgress /> : noShow && (
            <Grid container spacing={3}>
              {[
                { label: 'Total (completed + no-show)', value: noShow.total },
                { label: 'No-shows', value: noShow.noShows },
                { label: 'No-show rate', value: `${noShow.noShowRate}%` },
              ].map((item) => (
                <Grid item xs={12} sm={4} key={item.label}>
                  <Card><CardContent>
                    <Typography variant="body2" color="text.secondary">{item.label}</Typography>
                    <Typography variant="h4" fontWeight={800} color="primary">{item.value}</Typography>
                  </CardContent></Card>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {tab === 3 && (
        <Box>
          <Typography variant="h6" fontWeight={700} mb={3}>Banquet Revenue by Month</Typography>
          {banquetRevLoading ? <CircularProgress /> : (
            <Paper sx={{ p: 3, borderRadius: 3 }}>
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={banquetRevenue as any[]}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="_id" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} tickFormatter={(v) => `₹${(v / 1000).toFixed(0)}K`} />
                  <Tooltip formatter={(v: any) => [`₹${v.toLocaleString('en-IN')}`, 'Revenue']} />
                  <Bar dataKey="revenue" fill="#F4C811" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Paper>
          )}
        </Box>
      )}
    </Box>
  );
}
