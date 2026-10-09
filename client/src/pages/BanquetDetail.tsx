import {
  Box, Button, Chip, CircularProgress, Container, Divider, Grid, List, ListItem, ListItemIcon,
  ListItemText, Stack, Typography, Paper, Accordion, AccordionSummary, AccordionDetails,
} from '@mui/material';
import PeopleIcon from '@mui/icons-material/People';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CelebrationIcon from '@mui/icons-material/Celebration';
import ExpandMoreRoundedIcon from '@mui/icons-material/ExpandMoreRounded';
import EventAvailableRoundedIcon from '@mui/icons-material/EventAvailableRounded';
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded';
import CelebrationRoundedIcon from '@mui/icons-material/CelebrationRounded';
import LocalFloristRoundedIcon from '@mui/icons-material/LocalFloristRounded';
import { useQuery } from '@tanstack/react-query';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { banquetApi } from '../api/banquet';
import { IMAGES, FALLBACK_MAROON } from '../app/images';

const MAROON = '#6B1315';
const GOLD = '#F4C811';

const HALL_FALLBACKS = [IMAGES.banquetGrand, IMAGES.banquetTable, IMAGES.celebration, IMAGES.interiorMoody, IMAGES.dinnerParty];

const PROCESS_STEPS = [
  { icon: <EventAvailableRoundedIcon />, title: 'Check availability', desc: 'Pick your date and preferred time slot for your guest count.' },
  { icon: <RestaurantMenuRoundedIcon />, title: 'Choose a package', desc: 'Select a per-head menu package or ask us to customise one.' },
  { icon: <LocalFloristRoundedIcon />, title: 'Add the extras', desc: 'Décor, DJ, cake and more — tailor the day to your celebration.' },
  { icon: <CelebrationRoundedIcon />, title: 'Confirm with advance', desc: 'Pay a small advance to lock in the hall — we handle the rest.' },
];

const EVENT_TYPES = ['Weddings', 'Receptions', 'Birthdays', 'Corporate Events', 'Anniversaries', 'Engagements'];

const FAQS = [
  { q: 'How far in advance should I book?', a: 'We recommend booking 4-6 weeks ahead for weekends and festival dates, though we can often accommodate shorter notice for weekdays.' },
  { q: 'Can I bring my own decorator or DJ?', a: 'Yes — outside vendors are welcome. Our in-house décor and AV teams are also available if you prefer a single point of contact.' },
  { q: 'Is the advance refundable?', a: 'Advances are adjusted against your final bill. Refund eligibility depends on how close to the event date you need to cancel — see the cancellation policy below.' },
  { q: 'Can I customise the menu package?', a: 'Absolutely. Every package is a starting point — our banquet chef can swap dishes or build a fully custom menu for your guest count and budget.' },
];

export default function BanquetDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();

  const { data: hall, isLoading, isError } = useQuery({
    queryKey: ['banquet-hall', slug],
    queryFn: () => banquetApi.hall(slug!),
    enabled: !!slug,
  });

  const { data: packages = [] } = useQuery({
    queryKey: ['banquet-packages', slug],
    queryFn: () => banquetApi.packages(slug),
    enabled: !!slug,
  });

  if (isLoading) return <Box display="flex" justifyContent="center" py={10}><CircularProgress sx={{ color: MAROON }} /></Box>;
  if (isError || !hall) return <Box py={10} textAlign="center"><Typography>Hall not found.</Typography></Box>;

  const gallery = hall.images.length ? hall.images : [HALL_FALLBACKS[0]];

  return (
    <Box sx={{ bgcolor: '#FBF8F3' }}>
      {/* Hero */}
      {hall.images[0] ? (
        <Box sx={{ height: { xs: 300, md: 460 }, backgroundImage: `url(${hall.images[0]})`, backgroundSize: 'cover', backgroundPosition: 'center', position: 'relative' }}>
          <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0.15) 40%, rgba(42,5,8,0.75) 100%)' }} />
          <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ position: 'absolute', top: 16, left: 16, color: '#fff', bgcolor: 'rgba(0,0,0,0.35)', '&:hover': { bgcolor: 'rgba(0,0,0,0.55)' } }}>
            Back
          </Button>
          <Container maxWidth="lg" sx={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)', pb: 4 }}>
            <Typography sx={{ color: GOLD, letterSpacing: '0.24em', fontSize: '0.68rem', fontWeight: 700, mb: 1 }}>BANQUET &amp; EVENTS</Typography>
            <Typography variant="h3" sx={{ color: '#fff', fontSize: { xs: '1.8rem', md: '2.6rem' } }}>{hall.name}</Typography>
          </Container>
        </Box>
      ) : (
        <Box sx={{ height: 200, bgcolor: MAROON, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <CelebrationIcon sx={{ fontSize: 80, color: GOLD, opacity: 0.6 }} />
        </Box>
      )}

      {/* Gallery strip */}
      {gallery.length > 1 && (
        <Container maxWidth="lg" sx={{ pt: 3 }}>
          <Box sx={{ display: 'flex', gap: 1.5, overflowX: 'auto', pb: 1 }}>
            {gallery.map((img, i) => (
              <Box key={i} sx={{ flexShrink: 0, width: 160, height: 100, borderRadius: 2, overflow: 'hidden', bgcolor: FALLBACK_MAROON }}>
                <Box component="img" src={img} alt={`${hall.name} ${i + 1}`} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </Box>
            ))}
          </Box>
        </Container>
      )}

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={5}>
          <Grid item xs={12} md={8}>
            <Stack direction="row" spacing={2} mb={3} flexWrap="wrap" useFlexGap>
              <Chip icon={<PeopleIcon />} label={`${hall.capacityMin}–${hall.capacityMax} guests`} />
              <Chip label={`₹${hall.perHeadPrice}/person`} color="secondary" />
              {hall.venueType && <Chip label={hall.venueType} variant="outlined" />}
              {hall.floorAreaSqft && <Chip label={`${hall.floorAreaSqft.toLocaleString('en-IN')} sqft`} variant="outlined" />}
              {hall.parkingCapacity && <Chip label={`Parking for ${hall.parkingCapacity} cars`} variant="outlined" />}
            </Stack>
            {hall.description && (
              <Typography variant="body1" color="text.secondary" lineHeight={1.9} mb={4}>{hall.description}</Typography>
            )}

            {/* Suited for */}
            <Typography variant="h6" fontWeight={700} mb={1.5}>Perfect For</Typography>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap mb={4}>
              {(hall.suitedFor?.length ? hall.suitedFor : EVENT_TYPES).map((e) => (
                <Chip key={e} label={e} variant="outlined" sx={{ borderColor: 'rgba(107,19,21,0.25)', color: MAROON, fontWeight: 600 }} />
              ))}
            </Stack>

            {/* Amenities */}
            {hall.amenities && hall.amenities.length > 0 && (
              <Box mb={4}>
                <Typography variant="h6" fontWeight={700} mb={1.5}>Amenities</Typography>
                <Grid container spacing={1}>
                  {hall.amenities.map((a) => (
                    <Grid item xs={12} sm={6} key={a}>
                      <Box display="flex" alignItems="center" gap={1}>
                        <CheckCircleIcon sx={{ fontSize: 17, color: '#2e7d32' }} />
                        <Typography variant="body2">{a}</Typography>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            )}

            {/* Time slots */}
            {hall.availableTimeSlots.length > 0 && (
              <>
                <Typography variant="h6" fontWeight={700} mb={2}>Available Time Slots</Typography>
                <Grid container spacing={2} mb={4}>
                  {hall.availableTimeSlots.map((slot) => (
                    <Grid item xs={12} sm={6} key={slot.label}>
                      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2 }}>
                        <Stack direction="row" spacing={1} alignItems="center">
                          <AccessTimeIcon color="primary" />
                          <Box>
                            <Typography variant="subtitle2" fontWeight={700}>{slot.label}</Typography>
                            <Typography variant="caption" color="text.secondary">{slot.startTime} – {slot.endTime}</Typography>
                          </Box>
                        </Stack>
                      </Paper>
                    </Grid>
                  ))}
                </Grid>
              </>
            )}

            {/* Packages */}
            {packages.length > 0 && (
              <Box mb={4}>
                <Typography variant="h6" fontWeight={700} mb={2}>Menu Packages</Typography>
                <Stack spacing={2}>
                  {packages.map((p) => (
                    <Paper key={p._id} sx={{ p: 2.5, borderRadius: 2, border: '1px solid rgba(0,0,0,0.07)' }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={p.description ? 1 : 0}>
                        <Typography fontWeight={700}>{p.name}</Typography>
                        <Typography fontWeight={800} color="primary" sx={{ whiteSpace: 'nowrap' }}>₹{p.perHeadPrice}/head</Typography>
                      </Box>
                      {p.description && <Typography variant="body2" color="text.secondary" mb={p.includedItems.length ? 1.5 : 0}>{p.description}</Typography>}
                      {p.includedItems.length > 0 && (
                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                          {p.includedItems.map((item) => (
                            <Box key={item} sx={{ px: 1.2, py: 0.4, borderRadius: 1.5, bgcolor: 'rgba(107,19,21,0.05)', fontSize: '0.75rem', fontWeight: 600, color: '#4a2a2a' }}>{item}</Box>
                          ))}
                        </Stack>
                      )}
                    </Paper>
                  ))}
                </Stack>
              </Box>
            )}

            {/* Process */}
            <Typography variant="h6" fontWeight={700} mb={2}>How Booking Works</Typography>
            <Grid container spacing={2} mb={4}>
              {PROCESS_STEPS.map((s, i) => (
                <Grid item xs={12} sm={6} key={s.title}>
                  <Box sx={{ display: 'flex', gap: 1.5, p: 2, borderRadius: 2, bgcolor: '#fff', border: '1px solid rgba(0,0,0,0.06)', height: '100%' }}>
                    <Box sx={{ width: 38, height: 38, borderRadius: '50%', bgcolor: 'rgba(107,19,21,0.08)', color: MAROON, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                      {s.icon}
                    </Box>
                    <Box>
                      <Typography fontWeight={700} fontSize="0.92rem">{i + 1}. {s.title}</Typography>
                      <Typography variant="body2" color="text.secondary" fontSize="0.83rem">{s.desc}</Typography>
                    </Box>
                  </Box>
                </Grid>
              ))}
            </Grid>

            {/* FAQ */}
            <Typography variant="h6" fontWeight={700} mb={2}>Frequently Asked Questions</Typography>
            <Box mb={4}>
              {FAQS.map((f) => (
                <Accordion key={f.q} disableGutters elevation={0} sx={{ border: '1px solid rgba(0,0,0,0.08)', mb: 1, '&:before': { display: 'none' }, borderRadius: 2, overflow: 'hidden' }}>
                  <AccordionSummary expandIcon={<ExpandMoreRoundedIcon />}>
                    <Typography fontWeight={600} fontSize="0.92rem">{f.q}</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Typography variant="body2" color="text.secondary">{f.a}</Typography>
                  </AccordionDetails>
                </Accordion>
              ))}
            </Box>

            {hall.policies.cancellationPolicy && (
              <Box>
                <Typography variant="h6" fontWeight={700} mb={1}>Cancellation Policy</Typography>
                <Typography variant="body2" color="text.secondary">{hall.policies.cancellationPolicy}</Typography>
              </Box>
            )}
          </Grid>

          <Grid item xs={12} md={4}>
            <Paper sx={{ p: 3, borderRadius: 3, position: 'sticky', top: 90 }} elevation={3}>
              <Typography variant="h5" fontWeight={800} color="primary" mb={2}>Pricing Overview</Typography>
              <Divider sx={{ mb: 2 }} />
              <List dense disablePadding>
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  <ListItemText primary="Base Hall Charge" />
                  <Typography fontWeight={700}>₹{hall.basePrice.toLocaleString('en-IN')}</Typography>
                </ListItem>
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  <ListItemText primary="Per Head (menu)" />
                  <Typography fontWeight={700}>₹{hall.perHeadPrice}</Typography>
                </ListItem>
                <ListItem disablePadding sx={{ mb: 0.5 }}>
                  <ListItemText primary="Advance required" />
                  <Typography fontWeight={700} color="primary">{hall.policies.advancePercentageRequired}%</Typography>
                </ListItem>
                {hall.securityDepositAmount ? (
                  <ListItem disablePadding sx={{ mb: 1 }}>
                    <ListItemText primary="Security deposit" />
                    <Typography fontWeight={700}>₹{hall.securityDepositAmount.toLocaleString('en-IN')}</Typography>
                  </ListItem>
                ) : null}
              </List>
              {(hall.alcoholPolicy || hall.noiseCutoffTime || hall.inHouseCateringOnly !== undefined) && (
                <>
                  <Divider sx={{ mb: 1.5 }} />
                  <Stack spacing={0.5} sx={{ mb: 2 }}>
                    {hall.alcoholPolicy && (
                      <Typography variant="caption" color="text.secondary">Alcohol: {hall.alcoholPolicy.replace(/_/g, ' ').toLowerCase()}</Typography>
                    )}
                    {hall.inHouseCateringOnly !== undefined && (
                      <Typography variant="caption" color="text.secondary">Catering: {hall.inHouseCateringOnly ? 'In-house only' : 'Outside catering allowed'}</Typography>
                    )}
                    {hall.noiseCutoffTime && (
                      <Typography variant="caption" color="text.secondary">Music cutoff: {hall.noiseCutoffTime}</Typography>
                    )}
                  </Stack>
                </>
              )}
              <Divider sx={{ mb: 2 }} />
              <List dense disablePadding sx={{ mb: 3 }}>
                {['Complimentary setup assistance', 'Dedicated event coordinator', 'Customisable menu packages', hall.decorIncluded ? 'Basic décor included' : 'In-house décor team available'].map((feature) => (
                  <ListItem key={feature} disablePadding sx={{ mb: 0.5 }}>
                    <ListItemIcon sx={{ minWidth: 28 }}><CheckCircleIcon color="success" fontSize="small" /></ListItemIcon>
                    <ListItemText primary={feature} primaryTypographyProps={{ variant: 'body2' }} />
                  </ListItem>
                ))}
              </List>
              <Button component={Link} to={`/banquet/book/${hall.slug}`} variant="contained" color="primary" size="large" fullWidth sx={{ py: 1.5, fontWeight: 700 }}>
                Book This Hall
              </Button>
              <Button component={Link} to="/contact" variant="outlined" color="primary" fullWidth sx={{ mt: 1.5 }}>
                Enquire Now
              </Button>
            </Paper>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
