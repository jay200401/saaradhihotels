import {
  Box, Container, Paper, Typography, LinearProgress, Grid, Chip,
} from '@mui/material';
import EmojiEventsIcon from '@mui/icons-material/EmojiEvents';
import { useQuery } from '@tanstack/react-query';
import { userApi } from '../../api/user';

const TIERS = [
  { name: 'BRONZE', label: 'Bronze', minPoints: 0, maxPoints: 499, color: '#cd7f32' },
  { name: 'SILVER', label: 'Silver', minPoints: 500, maxPoints: 1999, color: '#c0c0c0' },
  { name: 'GOLD', label: 'Gold', minPoints: 2000, maxPoints: 4999, color: '#FFD700' },
  { name: 'PLATINUM', label: 'Platinum', minPoints: 5000, maxPoints: 9999, color: '#e5e4e2' },
];

export default function LoyaltyPage() {
  const { data: user } = useQuery({ queryKey: ['me'], queryFn: userApi.getMe });

  const currentTierIndex = TIERS.findIndex((t) => t.name === user?.loyaltyTier) ?? 0;
  const currentTier = TIERS[currentTierIndex] ?? TIERS[0];
  const nextTier = TIERS[currentTierIndex + 1];
  const progressToNext = nextTier
    ? Math.min(100, (((user?.loyaltyPoints ?? 0) - currentTier.minPoints) / (nextTier.minPoints - currentTier.minPoints)) * 100)
    : 100;

  return (
    <Container maxWidth="sm" sx={{ py: 6 }}>
      <Typography variant="h4" fontWeight={800} color="primary" mb={4}>Loyalty Rewards</Typography>

      <Paper sx={{ p: 4, borderRadius: 3, textAlign: 'center', mb: 4, background: 'linear-gradient(135deg, #6B1315 0%, #450d0f 100%)' }}>
        <EmojiEventsIcon sx={{ fontSize: 64, color: currentTier.color, mb: 1 }} />
        <Typography variant="h3" fontWeight={900} sx={{ color: currentTier.color }}>{currentTier.label}</Typography>
        <Typography variant="h4" fontWeight={800} sx={{ color: '#fff', mt: 0.5 }}>
          {user?.loyaltyPoints ?? 0} pts
        </Typography>
        {nextTier && (
          <Typography variant="caption" sx={{ color: 'rgba(255,255,255,0.7)' }}>
            {nextTier.minPoints - (user?.loyaltyPoints ?? 0)} points to {nextTier.label}
          </Typography>
        )}
      </Paper>

      {nextTier && (
        <Paper sx={{ p: 3, borderRadius: 3, mb: 4 }}>
          <Box display="flex" justifyContent="space-between" mb={1}>
            <Chip label={currentTier.label} size="small" sx={{ bgcolor: currentTier.color, color: '#1a1a1a', fontWeight: 700 }} />
            <Chip label={nextTier.label} size="small" sx={{ bgcolor: nextTier.color, color: '#1a1a1a', fontWeight: 700 }} />
          </Box>
          <LinearProgress variant="determinate" value={progressToNext} sx={{ height: 10, borderRadius: 5, bgcolor: '#f0f0f0', '& .MuiLinearProgress-bar': { bgcolor: currentTier.color } }} />
          <Typography variant="caption" color="text.secondary" display="block" mt={1} textAlign="center">
            {progressToNext.toFixed(0)}% to {nextTier.label}
          </Typography>
        </Paper>
      )}

      <Paper sx={{ p: 3, borderRadius: 3 }}>
        <Typography variant="h6" fontWeight={700} mb={2}>Tier Benefits</Typography>
        <Grid container spacing={2}>
          {TIERS.map((t, i) => (
            <Grid item xs={6} key={t.name}>
              <Box sx={{ p: 2, borderRadius: 2, border: `2px solid ${t.color}`, bgcolor: user?.loyaltyTier === t.name ? `${t.color}22` : 'transparent' }}>
                <Typography fontWeight={700} sx={{ color: t.color }}>{t.label}</Typography>
                <Typography variant="caption" color="text.secondary">{t.minPoints}+ pts</Typography>
              </Box>
            </Grid>
          ))}
        </Grid>
        <Typography variant="body2" color="text.secondary" mt={3}>
          Earn 1 point for every ₹1 spent. Redeem points for discounts on future orders.
        </Typography>
      </Paper>
    </Container>
  );
}
