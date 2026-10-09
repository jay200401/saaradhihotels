import { Box, Button, Container, Grid, Typography, Stack } from '@mui/material';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { menuApi } from '../api/menu';
import { IMAGES, FALLBACK_MAROON } from '../app/images';

const SIGNATURE = [
  { name: 'Hyderabadi Dum Biryani', tag: 'The Signature', price: 349, img: IMAGES.biryani, desc: 'Sealed and slow-cooked for four hours over dum. Long-grain rice, saffron, tender meat.' },
  { name: 'Murgh Makhani', tag: "Chef's Favourite", price: 299, img: IMAGES.butterChicken, desc: 'Tandoor-charred chicken folded into a velvet tomato-butter gravy, finished with cream.' },
  { name: 'Paneer Tikka Masala', tag: 'Veg Classic', price: 249, img: IMAGES.paneer, desc: 'Chargrilled cottage cheese in a smoky onion-tomato masala with roasted bell pepper.' },
];

const TESTIMONIALS = [
  { quote: 'The closest thing to real old-city Hyderabadi biryani I have found. The dum is flawless.', name: 'Arjun Kapoor', title: 'Food Critic', img: IMAGES.dosa },
  { quote: 'We hosted 400 guests in the Grand Ballroom. Faultless service, unforgettable food.', name: 'Meena Reddy', title: 'Bride\'s Mother', img: IMAGES.celebration },
  { quote: 'Two years of Friday dinners and the quality has never once slipped. That is rare.', name: 'Vikram Nair', title: 'Regular Guest', img: IMAGES.thali },
];

/** Image that always sits over a solid fallback colour. */
function Photo({
  src, alt, fallback = FALLBACK_MAROON, sx, overlay,
}: { src: string; alt: string; fallback?: string; sx?: any; overlay?: string }) {
  return (
    <Box sx={{ position: 'relative', bgcolor: fallback, overflow: 'hidden', ...sx }}>
      <Box
        component="img"
        src={src}
        alt={alt}
        loading="lazy"
        sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
      {overlay && <Box sx={{ position: 'absolute', inset: 0, background: overlay }} />}
    </Box>
  );
}

export default function Home() {
  const { data: items = [] } = useQuery({
    queryKey: ['menu-items-recommended'],
    queryFn: () => menuApi.items({ isRecommended: true }),
  });

  const featured = items.length >= 3
    ? items.slice(0, 3).map((it, i) => ({
        name: it.name,
        tag: SIGNATURE[i].tag,
        price: it.basePrice,
        img: it.imageUrl || SIGNATURE[i].img,
        desc: it.description || SIGNATURE[i].desc,
        id: it._id,
      }))
    : SIGNATURE.map((s) => ({ ...s, id: undefined }));

  return (
    <Box>
      {/* ══════════ HERO — full-bleed photograph ══════════ */}
      <Box
        sx={{
          mt: { xs: '-56px', sm: '-64px' },
          minHeight: { xs: '92vh', md: '100vh' },
          position: 'relative',
          display: 'flex',
          alignItems: 'flex-end',
          bgcolor: FALLBACK_MAROON,
        }}
      >
        <Box
          component="img"
          src={IMAGES.heroFeast}
          alt="A table laid with Saaradhi's signature dishes"
          sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
        />
        <Box
          sx={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(180deg, rgba(20,4,5,0.55) 0%, rgba(20,4,5,0.15) 35%, rgba(20,4,5,0.6) 78%, rgba(20,4,5,0.92) 100%)',
          }}
        />
        <Container maxWidth="lg" sx={{ position: 'relative', zIndex: 1, pb: { xs: 8, md: 12 }, pt: { xs: 16, md: 20 } }}>
          <Box sx={{ maxWidth: 680 }}>
            <Typography
              sx={{
                color: '#F4C811',
                fontWeight: 600,
                fontSize: { xs: '0.72rem', md: '0.8rem' },
                letterSpacing: '0.28em',
                textTransform: 'uppercase',
                mb: 3,
              }}
            >
              Jubilee Hills, Hyderabad &middot; Since 1999
            </Typography>
            <Typography
              variant="h1"
              sx={{
                color: '#fff',
                fontSize: { xs: '2.9rem', sm: '3.8rem', md: '5rem' },
                lineHeight: 1.02,
                mb: 3,
                textShadow: '0 2px 40px rgba(0,0,0,0.4)',
              }}
            >
              Andhra soul,<br />
              <Box component="span" sx={{ fontStyle: 'italic', color: '#F4C811' }}>served slow.</Box>
            </Typography>
            <Typography
              sx={{
                color: 'rgba(255,255,255,0.82)',
                fontSize: { xs: '1.02rem', md: '1.2rem' },
                lineHeight: 1.7,
                maxWidth: 520,
                mb: 5,
              }}
            >
              Twenty-five years of dum biryani, hand-ground masalas and the kind of
              hospitality that makes strangers into regulars.
            </Typography>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Button
                component={Link}
                to="/menu"
                variant="contained"
                color="secondary"
                size="large"
                endIcon={<ArrowForwardIcon />}
                sx={{ fontWeight: 700, fontSize: '0.98rem', px: 4, py: 1.5 }}
              >
                Explore the Menu
              </Button>
              <Button
                component={Link}
                to="/reservations/new"
                variant="outlined"
                size="large"
                sx={{
                  color: '#fff',
                  borderColor: 'rgba(255,255,255,0.4)',
                  borderWidth: '1.5px',
                  fontWeight: 600,
                  fontSize: '0.98rem',
                  px: 4,
                  py: 1.5,
                  backdropFilter: 'blur(4px)',
                  '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.12)', borderWidth: '1.5px' },
                }}
              >
                Book a Table
              </Button>
            </Stack>
          </Box>
        </Container>
      </Box>

      {/* ══════════ WELCOME — asymmetric intro ══════════ */}
      <Box sx={{ bgcolor: '#FDFBF7', py: { xs: 8, md: 14 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={{ xs: 5, md: 9 }} alignItems="center">
            <Grid item xs={12} md={6}>
              <Typography sx={{ color: '#6B1315', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', mb: 2.5 }}>
                Welcome to Saaradhi
              </Typography>
              <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.9rem' }, mb: 3, color: '#1C1C1C' }}>
                A family kitchen that grew into Hyderabad&rsquo;s favourite table.
              </Typography>
              <Typography variant="body1" sx={{ color: '#5A5A5A', fontSize: '1.05rem', mb: 2.5 }}>
                It began in 1999 with eight tables and one uncompromising rule &mdash; cook everything
                the way grandmother did. Spices ground by hand each morning. Biryani sealed and left
                to breathe over slow coals. Nothing rushed, nothing frozen.
              </Typography>
              <Typography variant="body1" sx={{ color: '#5A5A5A', fontSize: '1.05rem', mb: 4 }}>
                Three generations later, that rule hasn&rsquo;t changed &mdash; and neither has the queue at the door.
              </Typography>
              <Stack direction="row" spacing={5}>
                {[
                  { v: '25+', l: 'Years serving' },
                  { v: '150+', l: 'Dishes on the menu' },
                  { v: '4.9', l: 'Guest rating' },
                ].map((s) => (
                  <Box key={s.l}>
                    <Typography sx={{ fontFamily: '"Playfair Display", serif', fontWeight: 700, fontSize: { xs: '1.8rem', md: '2.4rem' }, color: '#6B1315', lineHeight: 1 }}>
                      {s.v}
                    </Typography>
                    <Typography sx={{ fontSize: '0.8rem', color: '#999', mt: 0.6 }}>{s.l}</Typography>
                  </Box>
                ))}
              </Stack>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ position: 'relative', pr: { md: 4 }, pb: { md: 4 } }}>
                <Photo
                  src={IMAGES.interior}
                  alt="Inside the Saaradhi dining room"
                  sx={{ height: { xs: 320, md: 480 }, borderRadius: 3, boxShadow: '0 30px 60px rgba(0,0,0,0.18)' }}
                />
                <Box
                  sx={{
                    position: { xs: 'static', md: 'absolute' },
                    bottom: 0,
                    right: 0,
                    mt: { xs: 2, md: 0 },
                    bgcolor: '#6B1315',
                    color: '#fff',
                    px: 4,
                    py: 3,
                    borderRadius: 3,
                    maxWidth: 240,
                    boxShadow: '0 20px 44px rgba(107,19,21,0.35)',
                  }}
                >
                  <Typography sx={{ fontFamily: '"Playfair Display", serif', fontStyle: 'italic', fontSize: '1.05rem', lineHeight: 1.5 }}>
                    &ldquo;Saaradhi means the one who guides the journey.&rdquo;
                  </Typography>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ══════════ SIGNATURE DISHES — editorial, photo-led ══════════ */}
      <Box sx={{ bgcolor: '#fff', py: { xs: 8, md: 13 } }}>
        <Container maxWidth="lg">
          <Grid container spacing={2} alignItems="flex-end" sx={{ mb: { xs: 5, md: 7 } }}>
            <Grid item xs={12} md={8}>
              <Typography sx={{ color: '#6B1315', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', mb: 2 }}>
                From the Pass
              </Typography>
              <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.9rem' }, color: '#1C1C1C' }}>
                Dishes we&rsquo;re known for
              </Typography>
            </Grid>
            <Grid item xs={12} md={4} sx={{ textAlign: { md: 'right' } }}>
              <Button
                component={Link}
                to="/menu"
                endIcon={<ArrowForwardIcon />}
                sx={{ color: '#6B1315', fontWeight: 700, '&:hover': { bgcolor: 'rgba(107,19,21,0.05)' } }}
              >
                See the full menu
              </Button>
            </Grid>
          </Grid>

          <Grid container spacing={4}>
            {featured.map((dish, i) => (
              <Grid item xs={12} md={4} key={dish.name}>
                <Box
                  component={dish.id ? Link : 'div'}
                  {...(dish.id ? { to: `/item/${dish.id}` } : {})}
                  sx={{
                    display: 'block',
                    textDecoration: 'none',
                    '&:hover .dishImg': { transform: 'scale(1.05)' },
                  }}
                >
                  <Box sx={{ position: 'relative', borderRadius: 3, overflow: 'hidden', mb: 2.5 }}>
                    <Photo
                      src={dish.img}
                      alt={dish.name}
                      sx={{ height: { xs: 260, md: 320 } }}
                    />
                    <Box
                      className="dishImg"
                      sx={{
                        position: 'absolute', inset: 0,
                        backgroundImage: `url(${dish.img})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        transition: 'transform 0.6s ease',
                      }}
                    />
                    <Box sx={{ position: 'absolute', top: 16, left: 16, bgcolor: 'rgba(28,28,28,0.82)', backdropFilter: 'blur(6px)', color: '#F4C811', px: 1.6, py: 0.6, borderRadius: 1, fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase' }}>
                      {dish.tag}
                    </Box>
                    <Box sx={{ position: 'absolute', bottom: 16, right: 16, bgcolor: '#F4C811', color: '#1C1C1C', px: 2, py: 0.8, borderRadius: 1.5, fontWeight: 800, fontSize: '1rem' }}>
                      ₹{dish.price}
                    </Box>
                  </Box>
                  <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 1.5, mb: 1 }}>
                    <Typography sx={{ fontFamily: '"Playfair Display", serif', color: 'rgba(107,19,21,0.25)', fontWeight: 800, fontSize: '1.2rem', lineHeight: 1 }}>
                      0{i + 1}
                    </Typography>
                    <Typography variant="h5" sx={{ color: '#1C1C1C', fontSize: '1.2rem', fontWeight: 700 }}>
                      {dish.name}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ color: '#777', lineHeight: 1.75, pl: { xs: 0, md: 4 } }}>
                    {dish.desc}
                  </Typography>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ══════════ EXPERIENCE — three photo tiles ══════════ */}
      <Box sx={{ bgcolor: '#1C1C1C', py: { xs: 8, md: 13 } }}>
        <Container maxWidth="lg">
          <Box sx={{ maxWidth: 620, mb: { xs: 5, md: 7 } }}>
            <Typography sx={{ color: 'rgba(244,200,17,0.9)', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', mb: 2 }}>
              Three ways to enjoy Saaradhi
            </Typography>
            <Typography variant="h2" sx={{ color: '#fff', fontSize: { xs: '2rem', md: '2.9rem' } }}>
              However you like to dine
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {[
              { title: 'Order In', desc: 'Delivery and pickup across Hyderabad. Packed to arrive hot, every time.', img: IMAGES.wood, to: '/menu', cta: 'Order now' },
              { title: 'Dine With Us', desc: 'Reserve a table in our warm, low-lit dining room. No waiting, ever.', img: IMAGES.interiorMoody, to: '/reservations/new', cta: 'Reserve' },
              { title: 'Celebrate', desc: 'Banquet halls for 20 to 600 guests. Weddings, galas, milestones.', img: IMAGES.banquetGrand, to: '/banquet', cta: 'Explore halls' },
            ].map((tile) => (
              <Grid item xs={12} md={4} key={tile.title}>
                <Box
                  component={Link}
                  to={tile.to}
                  sx={{
                    display: 'block',
                    position: 'relative',
                    borderRadius: 3,
                    overflow: 'hidden',
                    height: { xs: 340, md: 440 },
                    textDecoration: 'none',
                    '&:hover img': { transform: 'scale(1.06)' },
                  }}
                >
                  <Box
                    component="img"
                    src={tile.img}
                    alt={tile.title}
                    loading="lazy"
                    sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.7s ease', bgcolor: FALLBACK_MAROON }}
                  />
                  <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, rgba(20,4,5,0.1) 0%, rgba(20,4,5,0.85) 100%)' }} />
                  <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, p: 3.5 }}>
                    <Typography variant="h4" sx={{ color: '#fff', fontSize: '1.6rem', mb: 1 }}>
                      {tile.title}
                    </Typography>
                    <Typography sx={{ color: 'rgba(255,255,255,0.72)', fontSize: '0.9rem', lineHeight: 1.6, mb: 2 }}>
                      {tile.desc}
                    </Typography>
                    <Box sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.8, color: '#F4C811', fontWeight: 700, fontSize: '0.85rem' }}>
                      {tile.cta} <ArrowForwardIcon sx={{ fontSize: '1rem' }} />
                    </Box>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ══════════ TESTIMONIALS ══════════ */}
      <Box sx={{ bgcolor: '#FDFBF7', py: { xs: 8, md: 13 } }}>
        <Container maxWidth="lg">
          <Box sx={{ textAlign: 'center', maxWidth: 560, mx: 'auto', mb: { xs: 5, md: 8 } }}>
            <Typography sx={{ color: '#6B1315', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', mb: 2 }}>
              Loved by Hyderabad
            </Typography>
            <Typography variant="h2" sx={{ fontSize: { xs: '2rem', md: '2.9rem' }, color: '#1C1C1C' }}>
              Don&rsquo;t take our word for it
            </Typography>
          </Box>
          <Grid container spacing={3}>
            {TESTIMONIALS.map((t) => (
              <Grid item xs={12} md={4} key={t.name}>
                <Box
                  sx={{
                    bgcolor: '#fff',
                    borderRadius: 3,
                    p: 4,
                    height: '100%',
                    display: 'flex',
                    flexDirection: 'column',
                    boxShadow: '0 4px 30px rgba(0,0,0,0.06)',
                  }}
                >
                  <Box sx={{ color: '#F4C811', mb: 2 }}>
                    {'★★★★★'.split('').map((_, i) => (
                      <Box component="span" key={i} sx={{ fontSize: '1rem' }}>★</Box>
                    ))}
                  </Box>
                  <Typography sx={{ color: '#3a3a3a', fontFamily: '"Playfair Display", serif', fontStyle: 'italic', fontSize: '1.12rem', lineHeight: 1.65, flex: 1, mb: 3 }}>
                    &ldquo;{t.quote}&rdquo;
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.8 }}>
                    <Photo src={t.img} alt={t.name} fallback="#6B1315" sx={{ width: 46, height: 46, borderRadius: '50%', flexShrink: 0 }} />
                    <Box>
                      <Typography sx={{ fontWeight: 700, color: '#1C1C1C', fontSize: '0.92rem' }}>{t.name}</Typography>
                      <Typography sx={{ fontSize: '0.78rem', color: '#999' }}>{t.title}</Typography>
                    </Box>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        </Container>
      </Box>

      {/* ══════════ BANQUET — split photo feature ══════════ */}
      <Box sx={{ bgcolor: '#6B1315', color: '#fff' }}>
        <Grid container>
          <Grid item xs={12} md={6}>
            <Photo
              src={IMAGES.banquetTable}
              alt="A banquet table set for a celebration at Saaradhi"
              sx={{ height: { xs: 300, md: '100%' }, minHeight: { md: 520 } }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <Box sx={{ px: { xs: 3, md: 8 }, py: { xs: 6, md: 10 }, maxWidth: 560 }}>
              <Typography sx={{ color: 'rgba(244,200,17,0.9)', fontWeight: 700, fontSize: '0.72rem', letterSpacing: '0.24em', textTransform: 'uppercase', mb: 2.5 }}>
                Banquets &amp; Events
              </Typography>
              <Typography variant="h2" sx={{ color: '#fff', fontSize: { xs: '2rem', md: '3rem' }, mb: 3 }}>
                Where the big moments happen
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.78)', fontSize: '1.05rem', lineHeight: 1.8, mb: 4 }}>
                From the 600-seat Grand Ballroom to the intimate Crystal Suite, our halls have
                hosted over 400 weddings, receptions and corporate galas every year since 2005.
                One dedicated coordinator. Fully custom menus. Nothing left to chance.
              </Typography>
              <Stack spacing={1.5} sx={{ mb: 4 }}>
                {['Dedicated event coordinator', 'Bespoke multi-cuisine menus', 'In-house décor & AV team', 'Valet parking for guests'].map((f) => (
                  <Box key={f} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                    <Box sx={{ width: 6, height: 6, bgcolor: '#F4C811', transform: 'rotate(45deg)', flexShrink: 0 }} />
                    <Typography sx={{ color: 'rgba(255,255,255,0.85)', fontSize: '0.95rem' }}>{f}</Typography>
                  </Box>
                ))}
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <Button component={Link} to="/banquet" variant="contained" color="secondary" size="large" sx={{ fontWeight: 700, px: 4 }}>
                  View the Halls
                </Button>
                <Button component={Link} to="/contact" variant="outlined" size="large" sx={{ color: '#fff', borderColor: 'rgba(255,255,255,0.4)', borderWidth: '1.5px', fontWeight: 600, px: 4, '&:hover': { borderColor: '#fff', bgcolor: 'rgba(255,255,255,0.1)', borderWidth: '1.5px' } }}>
                  Enquire
                </Button>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </Box>

      {/* ══════════ CLOSING CTA ══════════ */}
      <Box sx={{ bgcolor: '#F4C811', py: { xs: 8, md: 11 }, textAlign: 'center' }}>
        <Container maxWidth="md">
          <Typography variant="h2" sx={{ color: '#1C1C1C', fontSize: { xs: '2.1rem', md: '3.2rem' }, mb: 2.5 }}>
            Come hungry. Leave happy.
          </Typography>
          <Typography sx={{ color: 'rgba(28,28,28,0.7)', fontSize: '1.1rem', mb: 4.5, maxWidth: 480, mx: 'auto' }}>
            Book a table in under a minute, or start an order for tonight.
            No deposit needed for parties up to eight.
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center">
            <Button component={Link} to="/reservations/new" variant="contained" color="primary" size="large" sx={{ fontWeight: 700, px: 5, py: 1.5 }}>
              Reserve a Table
            </Button>
            <Button component={Link} to="/menu" variant="outlined" size="large" sx={{ color: '#1C1C1C', borderColor: 'rgba(28,28,28,0.35)', borderWidth: '1.5px', fontWeight: 600, px: 5, py: 1.5, '&:hover': { borderColor: '#1C1C1C', bgcolor: 'rgba(28,28,28,0.06)', borderWidth: '1.5px' } }}>
              Order Online
            </Button>
          </Stack>
        </Container>
      </Box>
    </Box>
  );
}
