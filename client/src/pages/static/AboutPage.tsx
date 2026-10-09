import { Box, Container, Grid, Typography, Stack, Button, Avatar } from '@mui/material';
import { Link } from 'react-router-dom';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import LocationOnRoundedIcon from '@mui/icons-material/LocationOnRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import PhoneRoundedIcon from '@mui/icons-material/PhoneRounded';
import EmojiEventsRoundedIcon from '@mui/icons-material/EmojiEventsRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import { IMAGES, FALLBACK_MAROON } from '../../app/images';

const MAROON = '#6B1315';
const GOLD = '#F4C811';

const STATS = [
  { value: '25+', label: 'Years Serving' },
  { value: '200+', label: 'Dishes on the Menu' },
  { value: '1M+', label: 'Guests Hosted' },
  { value: '500+', label: 'Events Catered' },
];

const SPECIALITIES = [
  { name: 'Hyderabadi Dum Biryani', image: IMAGES.biryani, note: 'Aged basmati, sealed and slow-cooked on dum for that unmistakable aroma.' },
  { name: 'Tandoor & Kebabs', image: IMAGES.tandoori, note: 'Clay-oven roasted meats and paneer, marinated overnight in house spice.' },
  { name: 'Andhra Thali', image: IMAGES.thali, note: 'A generous platter of the day — dals, curries, pickles and hot rice.' },
  { name: 'Traditional Sweets', image: IMAGES.dessert, note: 'Gulab jamun, kheer and jalebi made fresh in-house every morning.' },
];

const VALUES = [
  { num: '01', title: 'Authenticity', desc: 'Every recipe has roots — in our family cookbook or the traditional kitchens of Andhra Pradesh. We don\'t reinvent; we preserve and honour.' },
  { num: '02', title: 'Fresh Ingredients', desc: 'Our team visits the Secunderabad wholesale market every morning. We buy only what we need for the day. No frozen, no shortcuts.' },
  { num: '03', title: 'Warm Hospitality', desc: '"Saaradhi" means guide or charioteer. We guide you through a culinary journey — your comfort and delight are the destination.' },
  { num: '04', title: 'Community', desc: 'We employ locally, source locally, and give back locally — from school-meal programs to artisan ingredient partnerships.' },
];

const TEAM = [
  { name: 'Krishnamurthy Rao', role: 'Founder', bio: 'A retired civil engineer who turned his mother\'s Rajahmundry recipes into a Hyderabad institution.' },
  { name: 'Ravi Rao', role: 'Head Chef', bio: 'Second-generation custodian of the kitchen. Guards the four-hour dum biryani like a family heirloom.' },
  { name: 'Priya Rao', role: 'Operations', bio: 'Third generation. Brings the warmth of the family table to every guest, every shift.' },
  { name: 'Anwar Baig', role: 'Master of Tandoor', bio: 'Twenty years at the clay oven. His seekh kebabs have their own loyal following.' },
];

const MILESTONES = [
  { year: '1999', event: 'Saaradhi opens its first outlet in Jubilee Hills with 8 tables and 3 chefs.' },
  { year: '2004', event: 'Expansion to the current location with an 80-cover dining hall. Launch of banquet services.' },
  { year: '2009', event: 'Grand Ballroom inaugurated. First corporate event — a 350-guest gala dinner.' },
  { year: '2015', event: 'Launch of the online ordering platform. Delivery across Hyderabad begins.' },
  { year: '2019', event: 'Celebrated 20 years. Named "Best South Indian Restaurant" by the Hyderabad Food Awards.' },
  { year: '2024', event: 'Crystal Suite opens as a premium, intimate banquet space for 20–120 guests.' },
];

const TESTIMONIALS = [
  { quote: 'The biryani transported me straight to my grandmother\'s kitchen. Nowhere else in the city comes close.', name: 'Sushmita R.', meta: 'Regular since 2011' },
  { quote: 'We hosted our daughter\'s wedding reception here for 400 guests. Flawless food, flawless service.', name: 'Venkat & Latha', meta: 'Grand Ballroom event' },
  { quote: 'Their Andhra thali is my Sunday ritual. Fresh, generous, and always exactly as I remember it.', name: 'Imran K.', meta: 'Weekend regular' },
];

const AWARDS = [
  'Best South Indian · Hyderabad Food Awards 2019',
  'Top 10 Biryani in India · Times Food 2021',
  'Excellence in Hospitality · TripAdvisor 2022',
  'Certified Hygiene Rated Kitchen · FSSAI',
];

export default function AboutPage() {
  return (
    <Box sx={{ minHeight: '80vh' }}>
      {/* ── Hero ─────────────────────────────────────────────── */}
      <Box sx={{ bgcolor: FALLBACK_MAROON, pt: { xs: 9, md: 13 }, pb: { xs: 12, md: 16 }, position: 'relative', overflow: 'hidden' }}>
        <Box component="img" src={IMAGES.spiceMarket} alt="" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.88) 0%, rgba(107,19,21,0.82) 100%)' }} />
        <Container maxWidth="lg" sx={{ position: 'relative', textAlign: 'center' }}>
          <Typography sx={{ fontSize: '0.68rem', color: 'rgba(244,200,17,0.85)', fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', mb: 2 }}>
            Est. 1999 · Hyderabad
          </Typography>
          <Typography variant="h2" sx={{ color: '#fff', fontSize: { xs: '2.3rem', md: '3.4rem' }, mb: 2 }}>
            The Saaradhi Story
          </Typography>
          <Box sx={{ width: 56, height: 3, bgcolor: GOLD, borderRadius: 2, mx: 'auto', mb: 3 }} />
          <Typography sx={{ color: 'rgba(255,255,255,0.72)', fontSize: '1.08rem', maxWidth: 620, mx: 'auto', lineHeight: 1.85 }}>
            Twenty-five years of feeding Hyderabad with recipes older than our restaurant — and a
            hospitality that has never changed since the day we opened our doors.
          </Typography>
        </Container>
      </Box>

      {/* ── Stats band (overlaps hero) ───────────────────────── */}
      <Container maxWidth="lg" sx={{ mt: { xs: -7, md: -8 }, position: 'relative', zIndex: 2 }}>
        <Box sx={{ bgcolor: '#fff', borderRadius: 4, boxShadow: '0 20px 60px rgba(107,19,21,0.14)', py: { xs: 3, md: 4 }, px: { xs: 2, md: 4 } }}>
          <Grid container>
            {STATS.map((s, i) => (
              <Grid item xs={6} md={3} key={s.label}
                sx={{ textAlign: 'center', py: 1.5, borderRight: { md: i < STATS.length - 1 ? '1px solid rgba(0,0,0,0.07)' : 'none' } }}>
                <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: { xs: '1.9rem', md: '2.4rem' }, color: MAROON, lineHeight: 1 }}>
                  {s.value}
                </Typography>
                <Typography sx={{ fontSize: '0.78rem', color: '#888', fontWeight: 600, letterSpacing: '0.04em', mt: 0.75 }}>{s.label}</Typography>
              </Grid>
            ))}
          </Grid>
        </Box>
      </Container>

      {/* ── Story ────────────────────────────────────────────── */}
      <Box sx={{ bgcolor: '#fff', py: { xs: 8, md: 12 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 5, md: 10 }} alignItems="center">
            <Grid item xs={12} md={5}>
              <Box sx={{ position: 'relative' }}>
                <Box sx={{ height: { xs: 300, md: 480 }, bgcolor: FALLBACK_MAROON, borderRadius: 3, overflow: 'hidden', boxShadow: '0 28px 72px rgba(107,19,21,0.22)' }}>
                  <Box component="img" src={IMAGES.chefPlating} alt="A Saaradhi chef finishing a dish" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </Box>
                <Box sx={{ position: 'absolute', bottom: -20, left: -16, bgcolor: '#1C1C1C', borderRadius: 3, p: 2.5, boxShadow: '0 12px 36px rgba(0,0,0,0.3)', border: '1px solid rgba(244,200,17,0.15)' }}>
                  <Typography sx={{ fontSize: '0.62rem', color: GOLD, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', mb: 0.5 }}>Hyderabad Food Awards</Typography>
                  <Typography sx={{ fontSize: '0.85rem', color: '#fff', fontWeight: 700 }}>Best South Indian Restaurant 2019</Typography>
                </Box>
              </Box>
            </Grid>
            <Grid item xs={12} md={7}>
              <SectionKicker>Our Story</SectionKicker>
              <Typography variant="h3" sx={{ fontSize: { xs: '1.8rem', md: '2.4rem' }, mb: 3 }}>
                A Kitchen Born from a Grandmother's Recipes
              </Typography>
              <Stack spacing={2.5} sx={{ color: '#5A5A5A', lineHeight: 1.9 }}>
                <Typography variant="body1">
                  In 1999, Chef Krishnamurthy Rao — a retired civil engineer with a lifelong passion for cooking —
                  opened Saaradhi in Jubilee Hills with a simple premise: serve Hyderabad the Andhra food he grew up
                  eating in his mother's kitchen in Rajahmundry.
                </Typography>
                <Typography variant="body1">
                  Those early days were humble. Eight tables, three cooks, a menu of twelve items. But the biryani was
                  dum-cooked for four hours; the sambar used hand-ground masala; the chutneys were made fresh every
                  morning. Word spread quickly through the neighbourhood.
                </Typography>
                <Typography variant="body1">
                  Today, Chef Rao's son Ravi runs the kitchen and his granddaughter Priya oversees operations — but the
                  recipes have not changed. The same handwritten cookbook sits in a glass frame above the kitchen pass.
                  It is the soul of everything we cook.
                </Typography>
              </Stack>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ── Signature specialities ───────────────────────────── */}
      <Box sx={{ bgcolor: '#FBF8F3', py: { xs: 8, md: 11 } }}>
        <Container maxWidth="lg">
          <CenterHeading kicker="What We're Known For" title="Our Signatures" />
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {SPECIALITIES.map((s) => (
              <Grid item xs={12} sm={6} md={3} key={s.name}>
                <Box sx={{ borderRadius: 3, overflow: 'hidden', bgcolor: '#fff', boxShadow: '0 6px 24px rgba(0,0,0,0.06)', height: '100%',
                  transition: 'transform 0.22s', '&:hover': { transform: 'translateY(-5px)' }, '&:hover img': { transform: 'scale(1.06)' } }}>
                  <Box sx={{ height: 170, bgcolor: FALLBACK_MAROON, overflow: 'hidden' }}>
                    <Box component="img" src={s.image} alt={s.name} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.5s' }} />
                  </Box>
                  <Box sx={{ p: 2.5 }}>
                    <Typography sx={{ fontWeight: 800, color: MAROON, fontSize: '1rem', mb: 0.75 }}>{s.name}</Typography>
                    <Typography variant="body2" sx={{ color: '#777', lineHeight: 1.65 }}>{s.note}</Typography>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── Values ───────────────────────────────────────────── */}
      <Box sx={{ bgcolor: '#fff', py: { xs: 8, md: 11 } }}>
        <Container maxWidth="lg">
          <CenterHeading kicker="What We Stand For" title="Our Values" />
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {VALUES.map((v) => (
              <Grid item xs={12} sm={6} key={v.num}>
                <Box sx={{ bgcolor: '#FBF8F3', borderRadius: 3, p: 4, height: '100%', borderLeft: `3px solid ${GOLD}` }}>
                  <Typography sx={{ fontFamily: '"Playfair Display", serif', fontSize: '2.6rem', fontWeight: 900, color: 'rgba(107,19,21,0.10)', lineHeight: 1, mb: 1.5 }}>{v.num}</Typography>
                  <Typography variant="h5" sx={{ color: MAROON, mb: 1.25, fontSize: '1.15rem' }}>{v.title}</Typography>
                  <Typography variant="body2" sx={{ color: '#666', lineHeight: 1.85 }}>{v.desc}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── Meet the team ────────────────────────────────────── */}
      <Box sx={{ bgcolor: '#FBF8F3', py: { xs: 8, md: 11 } }}>
        <Container maxWidth="lg">
          <CenterHeading kicker="The People Behind the Plate" title="Meet the Family" />
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {TEAM.map((m) => (
              <Grid item xs={12} sm={6} md={3} key={m.name}>
                <Box sx={{ bgcolor: '#fff', borderRadius: 3, p: 3.5, textAlign: 'center', height: '100%', boxShadow: '0 4px 20px rgba(0,0,0,0.05)' }}>
                  <Avatar sx={{ width: 76, height: 76, mx: 'auto', mb: 2, bgcolor: MAROON, color: GOLD, fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: '1.6rem' }}>
                    {m.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                  </Avatar>
                  <Typography sx={{ fontWeight: 800, fontSize: '1.02rem' }}>{m.name}</Typography>
                  <Typography sx={{ color: GOLD === '#F4C811' ? '#B7791F' : GOLD, fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', mb: 1.25 }}>{m.role}</Typography>
                  <Typography variant="body2" sx={{ color: '#777', lineHeight: 1.7 }}>{m.bio}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── Timeline ─────────────────────────────────────────── */}
      <Box sx={{ bgcolor: '#1C1C1C', py: { xs: 8, md: 11 } }}>
        <Container maxWidth="lg">
          <CenterHeading kicker="Our Journey" title="25 Years of Milestones" dark />

          <Box sx={{ position: 'relative', mt: { xs: 5, md: 7 } }}>
            {/* Center spine — desktop only */}
            <Box sx={{
              display: { xs: 'none', md: 'block' },
              position: 'absolute', left: '50%', top: 0, bottom: 0, width: '2px',
              bgcolor: 'rgba(244,200,17,0.18)', transform: 'translateX(-50%)',
            }} />
            {/* Left rail — mobile only */}
            <Box sx={{
              display: { xs: 'block', md: 'none' },
              position: 'absolute', left: 7, top: 6, bottom: 6, width: '2px',
              bgcolor: 'rgba(244,200,17,0.18)',
            }} />

            <Stack spacing={{ xs: 4, md: 0 }}>
              {MILESTONES.map((m, i) => {
                const isLeft = i % 2 === 0;
                return (
                  <Box key={m.year} sx={{
                    position: 'relative',
                    display: { xs: 'block', md: 'flex' },
                    justifyContent: isLeft ? 'flex-start' : 'flex-end',
                    pb: { md: i < MILESTONES.length - 1 ? 5 : 0 },
                    pl: { xs: 4, md: 0 },
                  }}>
                    {/* Dot */}
                    <Box sx={{
                      position: 'absolute',
                      left: { xs: 0, md: '50%' },
                      top: { xs: 4, md: 6 },
                      transform: { xs: 'none', md: 'translateX(-50%)' },
                      width: 16, height: 16, borderRadius: '50%', bgcolor: GOLD, zIndex: 2,
                      boxShadow: '0 0 0 5px rgba(244,200,17,0.16), 0 0 0 1px #1C1C1C',
                    }} />

                    {/* Card */}
                    <Box sx={{
                      width: { xs: '100%', md: 'calc(50% - 40px)' },
                      bgcolor: 'rgba(255,255,255,0.04)',
                      border: '1px solid rgba(244,200,17,0.14)',
                      borderRadius: 3,
                      p: { xs: 2.25, md: 2.75 },
                      transition: 'background-color 0.2s, border-color 0.2s',
                      '&:hover': { bgcolor: 'rgba(255,255,255,0.07)', borderColor: 'rgba(244,200,17,0.32)' },
                    }}>
                      <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 800, fontSize: '1.4rem', color: GOLD, lineHeight: 1, mb: 1 }}>
                        {m.year}
                      </Typography>
                      <Typography sx={{ color: 'rgba(255,255,255,0.72)', lineHeight: 1.7, fontSize: '0.92rem' }}>
                        {m.event}
                      </Typography>
                    </Box>
                  </Box>
                );
              })}
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* ── Testimonials ─────────────────────────────────────── */}
      <Box sx={{ bgcolor: '#FBF8F3', py: { xs: 8, md: 11 } }}>
        <Container maxWidth="lg">
          <CenterHeading kicker="From Our Guests" title="Loved for Generations" />
          <Grid container spacing={3} sx={{ mt: 1 }}>
            {TESTIMONIALS.map((t) => (
              <Grid item xs={12} md={4} key={t.name}>
                <Box sx={{ bgcolor: '#fff', borderRadius: 3, p: 3.5, height: '100%', boxShadow: '0 6px 24px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column' }}>
                  <FormatQuoteRoundedIcon sx={{ fontSize: 40, color: GOLD, transform: 'rotate(180deg)' }} />
                  <Typography sx={{ color: '#4a4a4a', lineHeight: 1.8, fontStyle: 'italic', mb: 2.5, flex: 1 }}>{t.quote}</Typography>
                  <Box sx={{ display: 'flex', gap: 0.3, mb: 1 }}>
                    {[...Array(5)].map((_, i) => <StarRoundedIcon key={i} sx={{ fontSize: 17, color: GOLD }} />)}
                  </Box>
                  <Typography sx={{ fontWeight: 800, fontSize: '0.92rem' }}>{t.name}</Typography>
                  <Typography sx={{ color: '#999', fontSize: '0.78rem' }}>{t.meta}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── Awards strip ─────────────────────────────────────── */}
      <Box sx={{ bgcolor: '#fff', py: { xs: 6, md: 8 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={2}>
            {AWARDS.map((a) => (
              <Grid item xs={12} sm={6} md={3} key={a}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 2, borderRadius: 2.5, bgcolor: '#FBF8F3', height: '100%' }}>
                  <EmojiEventsRoundedIcon sx={{ color: GOLD, fontSize: 26, flexShrink: 0 }} />
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: '#555', lineHeight: 1.4 }}>{a}</Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ── Visit us ─────────────────────────────────────────── */}
      <Box sx={{ bgcolor: FALLBACK_MAROON, py: { xs: 8, md: 11 }, position: 'relative', overflow: 'hidden' }}>
        <Box component="img" src={IMAGES.interiorMoody} alt="" loading="lazy" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', opacity: 0.28 }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.9), rgba(107,19,21,0.85))' }} />
        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Grid container spacing={4}>
            <Grid item xs={12} md={7}>
              <CenterHeading kicker="Come Say Hello" title="Visit Saaradhi" dark align="left" />
              <Stack spacing={2.5} sx={{ mt: 3 }}>
                <VisitRow icon={<LocationOnRoundedIcon />} title="Address" lines={['Plot 42, Road No. 12, Jubilee Hills', 'Hyderabad, Telangana 500033']} />
                <VisitRow icon={<AccessTimeRoundedIcon />} title="Hours" lines={['Lunch · 12:00 PM – 3:00 PM daily', 'Dinner · 7:00 PM – 11:00 PM daily']} />
                <VisitRow icon={<PhoneRoundedIcon />} title="Reservations & Enquiries" lines={['+91 40 2354 1999', 'hello@saaradhi.in']} />
              </Stack>
            </Grid>
            <Grid item xs={12} md={5}>
              <Box sx={{ borderRadius: 4, overflow: 'hidden', height: { xs: 240, md: '100%' }, minHeight: 260, bgcolor: '#000', boxShadow: '0 20px 50px rgba(0,0,0,0.4)' }}>
                <Box component="img" src={IMAGES.interior} alt="Saaradhi dining room" loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ── CTA ──────────────────────────────────────────────── */}
      <Box sx={{ bgcolor: GOLD, py: { xs: 7, md: 9 }, textAlign: 'center' }}>
        <Container maxWidth="md">
          <RestaurantRoundedIcon sx={{ fontSize: 40, color: MAROON, mb: 1.5 }} />
          <Typography variant="h3" sx={{ color: '#1C1C1C', fontSize: { xs: '1.8rem', md: '2.4rem' }, mb: 2 }}>Come Experience It Yourself</Typography>
          <Typography sx={{ color: 'rgba(28,28,28,0.7)', fontSize: '1.05rem', mb: 4, maxWidth: 520, mx: 'auto' }}>
            Words don't do the biryani justice. Come in, sit down, and let us cook for you.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button component={Link} to="/menu" variant="contained" color="primary" size="large" sx={{ fontWeight: 700, px: 4, py: 1.4 }}>Order Online</Button>
            <Button component={Link} to="/reservations/new" variant="outlined" size="large"
              sx={{ fontWeight: 600, px: 4, py: 1.4, color: '#1C1C1C', borderColor: 'rgba(28,28,28,0.3)', borderWidth: '1.5px',
                '&:hover': { borderColor: '#1C1C1C', bgcolor: 'rgba(28,28,28,0.05)', borderWidth: '1.5px' } }}>
              Reserve a Table
            </Button>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}

/* ---------- helpers ---------- */

function SectionKicker({ children }: { children: React.ReactNode }) {
  return (
    <Typography sx={{ fontSize: '0.68rem', color: MAROON, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', mb: 2, display: 'block' }}>
      {children}
    </Typography>
  );
}

function CenterHeading({ kicker, title, dark, align = 'center' }: { kicker: string; title: string; dark?: boolean; align?: 'center' | 'left' }) {
  return (
    <Box sx={{ textAlign: align }}>
      <Typography sx={{ fontSize: '0.68rem', color: dark ? 'rgba(244,200,17,0.85)' : MAROON, fontWeight: 700, letterSpacing: '0.22em', textTransform: 'uppercase', mb: 1.5, display: 'block' }}>
        {kicker}
      </Typography>
      <Typography variant="h3" sx={{ color: dark ? '#fff' : 'inherit', fontSize: { xs: '1.8rem', md: '2.4rem' } }}>{title}</Typography>
      <Box sx={{ width: 56, height: 3, bgcolor: GOLD, borderRadius: 2, mt: 2.5, mx: align === 'center' ? 'auto' : 0 }} />
    </Box>
  );
}

function VisitRow({ icon, title, lines }: { icon: React.ReactNode; title: string; lines: string[] }) {
  return (
    <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
      <Box sx={{ flexShrink: 0, width: 44, height: 44, borderRadius: 2.5, bgcolor: 'rgba(244,200,17,0.15)', color: GOLD, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        {icon}
      </Box>
      <Box>
        <Typography sx={{ color: GOLD, fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.1em', textTransform: 'uppercase', mb: 0.5 }}>{title}</Typography>
        {lines.map((l) => <Typography key={l} sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem', lineHeight: 1.6 }}>{l}</Typography>)}
      </Box>
    </Box>
  );
}
