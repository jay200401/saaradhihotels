import { useEffect, useState } from 'react';
import {
  Alert, Box, Button, Chip, CircularProgress, Container, Grid, Stack, TextField, Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CalendarMonthRoundedIcon from '@mui/icons-material/CalendarMonthRounded';
import GroupsRoundedIcon from '@mui/icons-material/GroupsRounded';
import ChairAltRoundedIcon from '@mui/icons-material/ChairAltRounded';
import ScheduleRoundedIcon from '@mui/icons-material/ScheduleRounded';
import LightModeRoundedIcon from '@mui/icons-material/LightModeRounded';
import DarkModeRoundedIcon from '@mui/icons-material/DarkModeRounded';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import EventSeatRoundedIcon from '@mui/icons-material/EventSeatRounded';
import ChevronLeftRoundedIcon from '@mui/icons-material/ChevronLeftRounded';
import ChevronRightRoundedIcon from '@mui/icons-material/ChevronRightRounded';
import TouchAppRoundedIcon from '@mui/icons-material/TouchAppRounded';
import PersonRoundedIcon from '@mui/icons-material/PersonRounded';
import { useMutation, useQuery } from '@tanstack/react-query';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import dayjs, { Dayjs } from 'dayjs';
import { reservationsApi, FloorTable } from '../api/reservations';
import { useAuthStore } from '../store/auth';
import { IMAGES, FALLBACK_MAROON } from '../app/images';

const MAROON = '#6B1315';
const GOLD = '#F4C811';

const ZONES = [
  { value: 'INDOOR', label: 'Indoor', tagline: 'Sophisticated ambience', image: IMAGES.interior },
  { value: 'OUTDOOR', label: 'Outdoor', tagline: 'Fresh air & views', image: IMAGES.dinnerParty },
  { value: 'TERRACE', label: 'Terrace', tagline: 'Under the stars', image: IMAGES.celebration },
];

const LUNCH_SLOTS = ['12:00', '12:30', '13:00', '13:30', '14:00', '14:30'];
const DINNER_SLOTS = ['19:00', '19:30', '20:00', '20:30', '21:00', '21:30'];

const STATUS_STYLE: Record<FloorTable['status'], { bg: string; border: string; label: string; dot: string }> = {
  FREE: { bg: 'rgba(27,122,75,0.08)', border: 'rgba(27,122,75,0.45)', label: 'Available', dot: '#1B7A4B' },
  HELD: { bg: 'rgba(183,121,31,0.10)', border: 'rgba(183,121,31,0.5)', label: 'On Hold', dot: '#B7791F' },
  RESERVED: { bg: 'rgba(192,57,43,0.09)', border: 'rgba(192,57,43,0.45)', label: 'Reserved', dot: '#C0392B' },
};

export default function NewReservation() {
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const user = useAuthStore((s) => s.user);

  const [date, setDate] = useState(dayjs().format('YYYY-MM-DD'));
  const [partySize, setPartySize] = useState(2);
  const [zone, setZone] = useState('');
  const [time, setTime] = useState('');
  const [notes, setNotes] = useState('');
  const [selectedTableId, setSelectedTableId] = useState('');
  const [guestName, setGuestName] = useState('');
  const [guestPhone, setGuestPhone] = useState('');
  const [confirmedBooking, setConfirmedBooking] = useState<{ date: string; time: string; partySize: number; tableLabel?: string } | null>(null);

  const { data: floor = [], isFetching: floorLoading } = useQuery({
    queryKey: ['floor', date, time, partySize],
    queryFn: () => reservationsApi.floor({ date, time, partySize }),
    enabled: Boolean(date && time),
    staleTime: 10000,
  });

  const visibleTables = zone ? floor.filter((t) => t.zone === zone) : floor;
  const freeFitting = floor.filter((t) => t.status === 'FREE' && t.fitsParty && (!zone || t.zone === zone));
  const zonesInFloor = [...new Set(visibleTables.map((t) => t.zone))];
  const selectedTable = floor.find((t) => t._id === selectedTableId);
  const contactReady = user ? true : Boolean(guestName.trim() && guestPhone.trim().length >= 10);
  const canBook = Boolean(date && time) && freeFitting.length > 0 && contactReady;

  // Whenever the slot inputs change, the previously chosen table may no longer be valid.
  useEffect(() => { setSelectedTableId(''); }, [date, time, partySize, zone]);

  const mutation = useMutation({
    mutationFn: () => reservationsApi.create({
      partySize, date, time, zone: zone || undefined,
      tableId: selectedTableId || undefined, notes: notes || undefined,
      guestName: user ? user.name : guestName.trim(),
      guestPhone: user ? user.phone : guestPhone.trim(),
    }),
    onSuccess: () => {
      if (user) { navigate('/reservations'); return; }
      // Guests have no account to view a list on — show an inline confirmation instead.
      setConfirmedBooking({ date, time, partySize, tableLabel: selectedTable?.label });
    },
  });

  if (confirmedBooking) {
    return (
      <Box sx={{ bgcolor: '#FBF8F3', minHeight: '80vh', display: 'flex', alignItems: 'center', justifyContent: 'center', py: 8 }}>
        <Container maxWidth="xs">
          <Box sx={{ bgcolor: '#fff', borderRadius: 4, p: { xs: 3.5, md: 5 }, textAlign: 'center', boxShadow: '0 20px 60px rgba(107,19,21,0.12)' }}>
            <Box sx={{ width: 64, height: 64, borderRadius: '50%', bgcolor: 'rgba(27,122,75,0.1)', color: '#1B7A4B', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 2.5 }}>
              <CheckCircleRoundedIcon sx={{ fontSize: 34 }} />
            </Box>
            <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: '1.5rem', mb: 1 }}>
              Table Reserved!
            </Typography>
            <Typography color="text.secondary" sx={{ mb: 3, lineHeight: 1.7 }}>
              {dayjs(confirmedBooking.date).format('ddd, DD MMM YYYY')} at {dayjs(`2020-01-01T${confirmedBooking.time}`).format('h:mm A')}
              {' '}for {confirmedBooking.partySize} {confirmedBooking.partySize === 1 ? 'guest' : 'guests'}
              {confirmedBooking.tableLabel ? ` · Table ${confirmedBooking.tableLabel}` : ''}.
              We've noted it under {guestPhone || 'your number'}.
            </Typography>
            <Button component={Link} to="/auth/register" variant="contained" fullWidth sx={{ py: 1.3, fontWeight: 700, mb: 1.25 }}>
              Create an account to manage bookings
            </Button>
            <Button component={Link} to="/" variant="text" fullWidth sx={{ color: 'text.secondary' }}>
              Back to home
            </Button>
          </Box>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#FBF8F3', minHeight: '100vh' }}>
      {/* Hero header */}
      <Box sx={{ position: 'relative', bgcolor: FALLBACK_MAROON, overflow: 'hidden' }}>
        <Box component="img" src={IMAGES.interiorMoody} alt="" loading="lazy"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.55 }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.92) 0%, rgba(107,19,21,0.78) 100%)' }} />
        <Container maxWidth="lg" sx={{ position: 'relative', py: { xs: 6, md: 8 } }}>
          <Typography sx={{ color: GOLD, letterSpacing: '0.28em', fontSize: '0.72rem', fontWeight: 700, mb: 1.5 }}>
            TABLE RESERVATION
          </Typography>
          <Typography variant="h2" sx={{ color: '#fff', fontSize: { xs: '2.2rem', md: '3.2rem' }, mb: 1.5 }}>
            Reserve Your Experience
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.82)', maxWidth: 560, fontSize: '1.02rem' }}>
            Choose your date, party and preferred setting — then watch our live floor open up and lock in the perfect table.
          </Typography>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={4}>
          {/* LEFT: builder */}
          <Grid item xs={12} md={7}>
            <Stack spacing={3}>
              {/* Step 1 — Date */}
              <SectionCard step={1} title="Select Date" icon={<CalendarMonthRoundedIcon />}
                right={<Chip size="small" label={dayjs(date).format('ddd, DD MMM')} sx={{ bgcolor: 'rgba(107,19,21,0.08)', color: MAROON, fontWeight: 700 }} />}>
                <Calendar value={date} onChange={setDate} />
              </SectionCard>

              {/* Step 2 — Guests */}
              <SectionCard step={2} title="How Many Guests?" icon={<GroupsRoundedIcon />}>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => {
                    const active = partySize === n;
                    return (
                      <Box key={n} onClick={() => setPartySize(n)}
                        sx={{
                          width: 52, height: 52, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          cursor: 'pointer', fontWeight: 800, fontSize: '1.05rem', border: '1.5px solid',
                          borderColor: active ? MAROON : 'rgba(0,0,0,0.1)',
                          background: active ? `linear-gradient(160deg, ${MAROON}, #4a0d0e)` : '#fff',
                          color: active ? '#fff' : 'text.primary', transition: 'all 0.18s',
                          boxShadow: active ? '0 8px 18px rgba(107,19,21,0.26)' : 'none',
                          '&:hover': { borderColor: MAROON, transform: 'translateY(-2px)' },
                        }}>
                        {n}
                      </Box>
                    );
                  })}
                </Box>
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
                  Party of 9 or more? Our{' '}
                  <Box component="span" onClick={() => navigate('/banquet')} sx={{ color: MAROON, fontWeight: 700, cursor: 'pointer', textDecoration: 'underline' }}>
                    banquet team
                  </Box>{' '}
                  will craft a private experience for you.
                </Typography>
              </SectionCard>

              {/* Step 3 — Contact details (guests only; logged-in users are auto-identified) */}
              {!user && (
                <SectionCard step={3} title="Your Details" icon={<PersonRoundedIcon />}>
                  <Grid container spacing={1.5}>
                    <Grid item xs={12} sm={6}>
                      <TextField label="Full Name" fullWidth size="small" value={guestName} onChange={(e) => setGuestName(e.target.value)} />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField label="Mobile Number" fullWidth size="small" value={guestPhone} onChange={(e) => setGuestPhone(e.target.value)} inputProps={{ inputMode: 'tel' }} />
                    </Grid>
                  </Grid>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1.5 }}>
                    We'll use these details to confirm your table. Already have an account?{' '}
                    <Box component={Link} to="/auth/login" state={{ from: location }} sx={{ color: MAROON, fontWeight: 700, textDecoration: 'underline' }}>Sign in</Box> to skip this.
                  </Typography>
                </SectionCard>
              )}

              {/* Step 4 — Zone */}
              <SectionCard step={4} title="Preferred Zone" icon={<ChairAltRoundedIcon />} optional>
                <Grid container spacing={1.5}>
                  {ZONES.map((z) => {
                    const active = zone === z.value;
                    return (
                      <Grid item xs={4} key={z.value}>
                        <Box onClick={() => setZone(active ? '' : z.value)}
                          sx={{
                            position: 'relative', borderRadius: 3, overflow: 'hidden', cursor: 'pointer', height: 140,
                            bgcolor: FALLBACK_MAROON, border: '2px solid', borderColor: active ? GOLD : 'transparent',
                            transition: 'all 0.2s', boxShadow: active ? `0 10px 26px rgba(107,19,21,0.3)` : '0 2px 10px rgba(0,0,0,0.1)',
                            '&:hover img': { transform: 'scale(1.08)' },
                          }}>
                          <Box component="img" src={z.image} alt={z.label} loading="lazy"
                            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s', opacity: 0.85 }} />
                          <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.1) 60%)' }} />
                          {active && (
                            <Box sx={{ position: 'absolute', top: 8, right: 8, bgcolor: GOLD, color: '#1a1a1a', borderRadius: '50%', width: 24, height: 24, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                              <CheckCircleRoundedIcon sx={{ fontSize: 18 }} />
                            </Box>
                          )}
                          <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, p: 1.25 }}>
                            <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '0.92rem', lineHeight: 1.2 }}>{z.label}</Typography>
                            <Typography sx={{ color: 'rgba(255,255,255,0.8)', fontSize: '0.66rem' }}>{z.tagline}</Typography>
                          </Box>
                        </Box>
                      </Grid>
                    );
                  })}
                </Grid>
              </SectionCard>

              {/* Live floor map */}
              <SectionCard step={5} title="Pick Your Table" icon={<EventSeatRoundedIcon />}
                right={
                  <Stack direction="row" spacing={1.5}>
                    {(['FREE', 'HELD', 'RESERVED'] as const).map((s) => (
                      <Box key={s} sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                        <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: STATUS_STYLE[s].dot }} />
                        <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary' }}>{STATUS_STYLE[s].label}</Typography>
                      </Box>
                    ))}
                  </Stack>
                }>
                {!time ? (
                  <EmptyHint icon={<ScheduleRoundedIcon />} text="Pick a time slot to see which tables are open." />
                ) : floorLoading ? (
                  <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}><CircularProgress size={26} /></Box>
                ) : (
                  <Stack spacing={2.5}>
                    {zonesInFloor.map((zn) => (
                      <Box key={zn}>
                        <Typography sx={{ fontSize: '0.68rem', letterSpacing: '0.14em', fontWeight: 700, color: 'text.secondary', mb: 1 }}>
                          {zn}
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                          {visibleTables.filter((t) => t.zone === zn).map((t) => {
                            const st = STATUS_STYLE[t.status];
                            const bookable = t.status === 'FREE' && t.fitsParty;
                            const selected = selectedTableId === t._id;
                            return (
                              <Box key={t._id}
                                onClick={() => bookable && setSelectedTableId(selected ? '' : t._id)}
                                sx={{
                                  width: 74, py: 1, borderRadius: 2, textAlign: 'center', border: '1.5px solid',
                                  borderColor: selected ? GOLD : st.border,
                                  bgcolor: selected ? 'rgba(244,200,17,0.16)' : st.bg,
                                  opacity: t.fitsParty ? 1 : 0.45,
                                  position: 'relative',
                                  cursor: bookable ? 'pointer' : 'not-allowed',
                                  transition: 'all 0.15s',
                                  boxShadow: selected
                                    ? `0 0 0 2px ${GOLD} inset, 0 8px 18px rgba(107,19,21,0.20)`
                                    : bookable ? `0 0 0 1.5px ${GOLD} inset` : 'none',
                                  '&:hover': bookable ? { transform: 'translateY(-2px)' } : undefined,
                                }}>
                                <Typography sx={{ fontWeight: 800, fontSize: '0.9rem' }}>{t.label}</Typography>
                                <Typography sx={{ fontSize: '0.62rem', color: 'text.secondary' }}>{t.capacity} seats</Typography>
                                {selected ? (
                                  <Box sx={{ position: 'absolute', top: 4, right: 4, bgcolor: GOLD, color: '#1a1a1a', borderRadius: '50%', width: 16, height: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <CheckCircleRoundedIcon sx={{ fontSize: 13 }} />
                                  </Box>
                                ) : (
                                  <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: st.dot, position: 'absolute', top: 6, right: 6 }} />
                                )}
                              </Box>
                            );
                          })}
                        </Box>
                      </Box>
                    ))}
                    <Box sx={{ display: 'flex', alignItems: 'flex-start', gap: 0.75, color: 'text.secondary' }}>
                      <TouchAppRoundedIcon sx={{ fontSize: 16, mt: 0.2, flexShrink: 0 }} />
                      <Typography variant="caption">
                        Tap a gold-ringed table to reserve that exact spot. Faded tables can't seat your party.
                        Prefer not to choose? Leave it and we'll auto-assign the best fitting table{zone ? ` in ${zone.toLowerCase()}` : ''}.
                      </Typography>
                    </Box>
                  </Stack>
                )}
              </SectionCard>
            </Stack>
          </Grid>

          {/* RIGHT: time + summary */}
          <Grid item xs={12} md={4.5}>
            <Box sx={{ position: isMobile ? 'static' : 'sticky', top: 88 }}>
              <Box sx={{ borderRadius: 4, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 12px 40px rgba(107,19,21,0.10)', bgcolor: '#fff' }}>
                {/* Time */}
                <Box sx={{ p: 3 }}>
                  <SlotGroup icon={<LightModeRoundedIcon sx={{ fontSize: 18 }} />} label="Lunch" slots={LUNCH_SLOTS} time={time} onPick={setTime} />
                  <Box sx={{ mt: 2.5 }}>
                    <SlotGroup icon={<DarkModeRoundedIcon sx={{ fontSize: 18 }} />} label="Dinner" slots={DINNER_SLOTS} time={time} onPick={setTime} />
                  </Box>
                </Box>

                {/* Summary */}
                <Box sx={{ px: 3, pt: 2.5, pb: 3, background: 'linear-gradient(160deg, #2a0508 0%, #6B1315 100%)', color: '#fff' }}>
                  <Typography sx={{ color: GOLD, letterSpacing: '0.2em', fontSize: '0.62rem', fontWeight: 700, mb: 1.5 }}>
                    RESERVATION SUMMARY
                  </Typography>
                  <SummaryRow label="Date" value={dayjs(date).format('ddd, DD MMM YYYY')} />
                  <SummaryRow label="Guests" value={`${partySize} ${partySize === 1 ? 'guest' : 'guests'}`} />
                  <SummaryRow label="Zone" value={zone ? ZONES.find((z) => z.value === zone)!.label : 'No preference'} />
                  <SummaryRow label="Time" value={time ? dayjs(`${date}T${time}`).format('hh:mm A') : '—'} />
                  <SummaryRow label="Table" value={selectedTable ? `${selectedTable.label} · ${selectedTable.capacity} seats` : (time ? 'Auto-assign best' : '—')} />

                  {time && !floorLoading && (
                    <Box sx={{ mt: 1.5, mb: 0.5 }}>
                      {freeFitting.length > 0 ? (
                        <Chip size="small" icon={<CheckCircleRoundedIcon sx={{ fontSize: 15, color: '#fff !important' }} />}
                          label={`${freeFitting.length} table${freeFitting.length > 1 ? 's' : ''} open for your party`}
                          sx={{ bgcolor: 'rgba(27,122,75,0.9)', color: '#fff', fontWeight: 600 }} />
                      ) : (
                        <Chip size="small" label="No tables at this slot — try another time"
                          sx={{ bgcolor: 'rgba(192,57,43,0.9)', color: '#fff', fontWeight: 600 }} />
                      )}
                    </Box>
                  )}

                  <TextField placeholder="Special requests (allergies, celebrations)…" value={notes} onChange={(e) => setNotes(e.target.value)}
                    multiline rows={2} fullWidth size="small"
                    sx={{ mt: 2, '& .MuiOutlinedInput-root': { bgcolor: 'rgba(255,255,255,0.1)', color: '#fff', '& fieldset': { borderColor: 'rgba(255,255,255,0.2)' }, '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.4)' } }, '& textarea::placeholder': { color: 'rgba(255,255,255,0.55)' } }} />

                  {mutation.isError && (
                    <Alert severity="error" sx={{ mt: 2 }}>
                      {(mutation.error as any)?.response?.data?.error?.message ?? 'Could not confirm. Try another slot.'}
                    </Alert>
                  )}

                  <Button fullWidth size="large" onClick={() => mutation.mutate()}
                    disabled={!canBook || mutation.isPending}
                    sx={{ mt: 2.5, py: 1.5, fontWeight: 800, fontSize: '0.95rem', bgcolor: GOLD, color: '#1a1a1a',
                      '&:hover': { bgcolor: '#e0b500' }, '&.Mui-disabled': { bgcolor: 'rgba(255,255,255,0.2)', color: 'rgba(255,255,255,0.5)' } }}>
                    {mutation.isPending ? <CircularProgress size={22} sx={{ color: '#1a1a1a' }} /> : 'Confirm Reservation'}
                  </Button>
                  <Typography sx={{ textAlign: 'center', fontSize: '0.68rem', color: 'rgba(255,255,255,0.6)', mt: 1.25 }}>
                    {!user && !contactReady
                      ? 'Add your name and mobile number above to confirm.'
                      : 'No payment required now · Free cancellation up to 1 hour prior'}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}

/* ---------- small presentational helpers ---------- */

function SectionCard({ step, title, icon, right, optional, children }: {
  step: number; title: string; icon: React.ReactNode; right?: React.ReactNode; optional?: boolean; children: React.ReactNode;
}) {
  return (
    <Box sx={{ bgcolor: '#fff', borderRadius: 4, p: { xs: 2.5, md: 3 }, border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 4px 20px rgba(0,0,0,0.04)' }}>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box sx={{ width: 34, height: 34, borderRadius: 2.5, bgcolor: 'rgba(107,19,21,0.08)', color: MAROON, display: 'flex', alignItems: 'center', justifyContent: 'center', '& svg': { fontSize: 19 } }}>
            {icon}
          </Box>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', lineHeight: 1.1 }}>{title}</Typography>
            {optional && <Typography sx={{ fontSize: '0.66rem', color: 'text.secondary' }}>Optional</Typography>}
          </Box>
        </Box>
        {right}
      </Box>
      {children}
    </Box>
  );
}

function SlotGroup({ icon, label, slots, time, onPick }: {
  icon: React.ReactNode; label: string; slots: string[]; time: string; onPick: (t: string) => void;
}) {
  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 1.25, color: MAROON }}>
        {icon}
        <Typography sx={{ fontWeight: 800, fontSize: '0.95rem' }}>{label}</Typography>
      </Box>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 1 }}>
        {slots.map((s) => {
          const active = time === s;
          return (
            <Box key={s} onClick={() => onPick(s)}
              sx={{
                py: 1, textAlign: 'center', borderRadius: 2, cursor: 'pointer', fontWeight: 700, fontSize: '0.85rem',
                border: '1.5px solid', borderColor: active ? MAROON : 'rgba(0,0,0,0.1)',
                background: active ? MAROON : '#fff', color: active ? '#fff' : 'text.primary',
                transition: 'all 0.16s', '&:hover': { borderColor: MAROON, background: active ? MAROON : 'rgba(107,19,21,0.04)' },
              }}>
              {dayjs(`2020-01-01T${s}`).format('h:mm A')}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', py: 0.6, borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
      <Typography sx={{ fontSize: '0.82rem', color: 'rgba(255,255,255,0.65)' }}>{label}</Typography>
      <Typography sx={{ fontSize: '0.85rem', fontWeight: 700 }}>{value}</Typography>
    </Box>
  );
}

function EmptyHint({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <Box sx={{ textAlign: 'center', py: 4, color: 'text.secondary' }}>
      <Box sx={{ '& svg': { fontSize: 34, opacity: 0.35 } }}>{icon}</Box>
      <Typography sx={{ fontSize: '0.86rem', mt: 1 }}>{text}</Typography>
    </Box>
  );
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
const MAX_AHEAD_DAYS = 60;

function Calendar({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const today = dayjs().startOf('day');
  const maxDate = today.add(MAX_AHEAD_DAYS, 'day');
  const selected = dayjs(value);
  const [cursor, setCursor] = useState<Dayjs>(selected.startOf('month'));

  const startWeekday = cursor.startOf('month').day();
  const daysInMonth = cursor.daysInMonth();
  const cells: (Dayjs | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(cursor.date(d));
  while (cells.length % 7 !== 0) cells.push(null);

  const canPrev = cursor.startOf('month').isAfter(today, 'month');
  const canNext = cursor.startOf('month').isBefore(maxDate.startOf('month'));

  return (
    <Box sx={{ maxWidth: 280, mx: 'auto' }}>
      {/* Month nav */}
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
        <NavBtn disabled={!canPrev} onClick={() => canPrev && setCursor(cursor.subtract(1, 'month'))}><ChevronLeftRoundedIcon sx={{ fontSize: 16 }} /></NavBtn>
        <Typography sx={{ fontWeight: 800, fontSize: '0.82rem' }}>{cursor.format('MMMM YYYY')}</Typography>
        <NavBtn disabled={!canNext} onClick={() => canNext && setCursor(cursor.add(1, 'month'))}><ChevronRightRoundedIcon sx={{ fontSize: 16 }} /></NavBtn>
      </Box>

      {/* Weekday header */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', mb: 0.25 }}>
        {WEEKDAYS.map((w, i) => (
          <Typography key={i} sx={{ textAlign: 'center', fontSize: '0.58rem', fontWeight: 700, color: 'text.secondary', py: 0.25 }}>{w}</Typography>
        ))}
      </Box>

      {/* Day grid */}
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: 0.25 }}>
        {cells.map((d, i) => {
          if (!d) return <Box key={i} sx={{ aspectRatio: '1 / 1' }} />;
          const val = d.format('YYYY-MM-DD');
          const isSelected = val === value;
          const isToday = d.isSame(today, 'day');
          const disabled = d.isBefore(today, 'day') || d.isAfter(maxDate, 'day');
          return (
            <Box key={i}
              onClick={() => !disabled && onChange(val)}
              sx={{
                aspectRatio: '1 / 1', maxWidth: 32, maxHeight: 32, mx: 'auto',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: '50%', fontSize: '0.72rem', fontWeight: isSelected ? 800 : 600,
                cursor: disabled ? 'default' : 'pointer',
                color: disabled ? 'rgba(0,0,0,0.22)' : isSelected ? '#fff' : 'text.primary',
                background: isSelected ? `linear-gradient(160deg, ${MAROON}, #4a0d0e)` : 'transparent',
                border: !isSelected && isToday ? `1.5px solid ${MAROON}` : '1.5px solid transparent',
                boxShadow: isSelected ? '0 4px 10px rgba(107,19,21,0.30)' : 'none',
                transition: 'all 0.14s',
                '&:hover': disabled || isSelected ? undefined : { bgcolor: 'rgba(107,19,21,0.07)' },
              }}>
              {d.date()}
            </Box>
          );
        })}
      </Box>
    </Box>
  );
}

function NavBtn({ children, disabled, onClick }: { children: React.ReactNode; disabled?: boolean; onClick: () => void }) {
  return (
    <Box onClick={onClick}
      sx={{
        width: 24, height: 24, borderRadius: 1.5, display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: disabled ? 'default' : 'pointer', color: disabled ? 'rgba(0,0,0,0.2)' : MAROON,
        border: '1px solid', borderColor: disabled ? 'rgba(0,0,0,0.06)' : 'rgba(107,19,21,0.2)',
        '&:hover': disabled ? undefined : { bgcolor: 'rgba(107,19,21,0.06)' },
      }}>
      {children}
    </Box>
  );
}
