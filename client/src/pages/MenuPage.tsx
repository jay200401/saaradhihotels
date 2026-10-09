import {
  Box, Button, CircularProgress, Container, Grid, IconButton,
  InputAdornment, TextField, Typography, Stack,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { menuApi, MenuItem } from '../api/menu';
import { useCartStore } from '../store/cart';
import { useWishlist } from '../hooks/useWishlist';
import { IMAGES, FALLBACK_MAROON } from '../app/images';

const MAROON = '#6B1315';
const GOLD = '#F4C811';

const FOOD_FALLBACKS = [
  IMAGES.biryani, IMAGES.butterChicken, IMAGES.paneer, IMAGES.thali,
  IMAGES.tandoori, IMAGES.dosa, IMAGES.dessert, IMAGES.drinks,
];

function fallbackFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return FOOD_FALLBACKS[h % FOOD_FALLBACKS.length];
}

const VEG_COLORS: Record<string, { bg: string; color: string; label: string }> = {
  VEG: { bg: '#e8f5e9', color: '#2e7d32', label: 'Veg' },
  NON_VEG: { bg: '#fce4ec', color: '#c62828', label: 'Non-Veg' },
  SPICY: { bg: '#fff3e0', color: '#e65100', label: 'Spicy' },
  JAIN: { bg: '#f3e5f5', color: '#6a1b9a', label: 'Jain' },
};

function DishTag({ tag }: { tag: string }) {
  const config = VEG_COLORS[tag];
  if (!config) return null;
  return (
    <Box sx={{ display: 'inline-flex', alignItems: 'center', bgcolor: config.bg, color: config.color,
      fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.06em', px: 1.2, py: 0.4, borderRadius: 1, border: `1px solid ${config.color}20` }}>
      {config.label}
    </Box>
  );
}

/** Small square veg / non-veg indicator (Indian-menu convention). */
function VegDot({ tags }: { tags: string[] }) {
  const isNonVeg = tags.includes('NON_VEG');
  const color = isNonVeg ? '#c62828' : '#2e7d32';
  return (
    <Box sx={{ width: 18, height: 18, border: `2px solid ${color}`, borderRadius: '3px', display: 'flex', alignItems: 'center', justifyContent: 'center', bgcolor: '#fff' }}>
      <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: color }} />
    </Box>
  );
}

function DishCard({ item }: { item: MenuItem }) {
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const qty = useCartStore((s) => s.items.find((i) => i.menuItemId === item._id && !i.variantName)?.quantity ?? 0);
  const { isWishlisted, toggle } = useWishlist();
  const wishlisted = isWishlisted(item._id);

  const hasChoices = item.variants.length > 0 || item.addOns.length > 0;
  const spice = item.spiceLevel ?? 0;

  function add() {
    addItem({
      menuItemId: item._id, name: item.name, imageUrl: item.imageUrl, basePrice: item.basePrice,
      addOnNames: [], addOnTotal: 0, quantity: 1, unitPrice: item.basePrice, lineTotal: item.basePrice,
    });
  }

  return (
    <Box sx={{ bgcolor: '#fff', borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)',
      boxShadow: '0 2px 12px rgba(0,0,0,0.05)', height: '100%', display: 'flex', flexDirection: 'column',
      transition: 'transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease',
      '&:hover': { transform: 'translateY(-5px)', boxShadow: '0 12px 36px rgba(107,19,21,0.1)', borderColor: 'rgba(107,19,21,0.15)' } }}>
      {/* Image */}
      <Box component={Link} to={`/item/${item._id}`}
        sx={{ display: 'block', height: 185, bgcolor: FALLBACK_MAROON, overflow: 'hidden', position: 'relative', '&:hover img': { transform: 'scale(1.06)' } }}>
        <Box component="img" src={item.imageUrl || fallbackFor(item._id)} alt={item.name} loading="lazy"
          sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', transition: 'transform 0.5s ease' }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.25), transparent 45%)' }} />
        {item.isRecommended && (
          <Box sx={{ position: 'absolute', top: 10, left: 10, display: 'flex', alignItems: 'center', gap: 0.4, bgcolor: GOLD, color: '#1a1a1a',
            fontSize: '0.62rem', fontWeight: 800, letterSpacing: '0.04em', px: 1, py: 0.4, borderRadius: 1.5 }}>
            <StarRoundedIcon sx={{ fontSize: 13 }} /> SIGNATURE
          </Box>
        )}
        <IconButton
          onClick={(e) => { e.preventDefault(); toggle(item._id); }}
          sx={{ position: 'absolute', top: 8, right: 8, width: 32, height: 32, bgcolor: 'rgba(255,255,255,0.92)', '&:hover': { bgcolor: '#fff' } }}
        >
          {wishlisted ? <FavoriteRoundedIcon sx={{ fontSize: 17, color: '#c62828' }} /> : <FavoriteBorderRoundedIcon sx={{ fontSize: 17, color: '#666' }} />}
        </IconButton>
        {!item.isAvailable && (
          <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.5)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Box sx={{ bgcolor: '#fff', px: 1.5, py: 0.5, borderRadius: 1.5, fontSize: '0.75rem', fontWeight: 700 }}>Sold out</Box>
          </Box>
        )}
      </Box>

      {/* Content */}
      <Box sx={{ p: 2.5, flex: 1, display: 'flex', flexDirection: 'column' }}>
        <Stack direction="row" spacing={0.7} mb={1} flexWrap="wrap" useFlexGap>
          {item.tags.filter((t) => t !== 'NON_VEG' && t !== 'VEG').slice(0, 2).map((tag) => <DishTag key={tag} tag={tag} />)}
        </Stack>

        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.6 }}>
          <VegDot tags={item.tags} />
          <Typography component={Link} to={`/item/${item._id}`} variant="subtitle1" fontWeight={700}
            sx={{ color: '#1C1C1C', textDecoration: 'none', fontSize: '1rem', lineHeight: 1.3, '&:hover': { color: MAROON } }}>
            {item.name}
          </Typography>
        </Box>

        {/* Meta row */}
        <Stack direction="row" spacing={1.5} sx={{ mb: 1, color: 'text.secondary', flexWrap: 'wrap' }} useFlexGap>
          {item.preparationTimeMinutes ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><AccessTimeRoundedIcon sx={{ fontSize: 14 }} /><Typography variant="caption">{item.preparationTimeMinutes} min</Typography></Box>
          ) : null}
          {item.serves ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}><PeopleAltRoundedIcon sx={{ fontSize: 14 }} /><Typography variant="caption">Serves {item.serves}</Typography></Box>
          ) : null}
          {spice > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.1 }}>
              {[1, 2, 3].map((n) => <LocalFireDepartmentRoundedIcon key={n} sx={{ fontSize: 13, color: n <= spice ? '#e65100' : 'rgba(0,0,0,0.13)' }} />)}
            </Box>
          )}
        </Stack>

        {item.description && (
          <Typography variant="caption" sx={{ color: '#888', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden', lineHeight: 1.6, mb: 1 }}>
            {item.description}
          </Typography>
        )}

        {/* Price + rating */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 'auto', pt: 1.5, borderTop: '1px solid rgba(0,0,0,0.06)' }}>
          <Box>
            <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: MAROON, lineHeight: 1 }}>₹{item.basePrice}</Typography>
            {hasChoices && <Typography sx={{ fontSize: '0.66rem', color: '#aaa' }}>from · customisable</Typography>}
          </Box>
          {item.ratingAverage > 0 && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
              <StarRoundedIcon sx={{ color: GOLD, fontSize: 16 }} />
              <Typography sx={{ fontSize: '0.8rem', color: '#666', fontWeight: 700 }}>{item.ratingAverage}</Typography>
              <Typography sx={{ fontSize: '0.72rem', color: '#aaa' }}>({item.ratingCount})</Typography>
            </Box>
          )}
        </Box>

        {/* Actions */}
        <Box sx={{ display: 'flex', gap: 1, mt: 1.75 }}>
          <Button component={Link} to={`/item/${item._id}`} variant="outlined" size="small"
            sx={{
              flex: 1, height: 38, minWidth: 0, fontSize: '0.74rem', fontWeight: 700, whiteSpace: 'nowrap',
              borderRadius: 2, borderColor: 'rgba(107,19,21,0.3)', color: MAROON,
              '&:hover': { borderColor: MAROON, bgcolor: 'rgba(107,19,21,0.04)' },
            }}>
            View details
          </Button>

          {qty === 0 ? (
            <Button variant="contained" size="small" onClick={add} disabled={!item.isAvailable}
              startIcon={<AddShoppingCartIcon sx={{ fontSize: '0.85rem !important' }} />}
              sx={{ flex: 1, height: 38, minWidth: 0, fontSize: '0.74rem', fontWeight: 700, whiteSpace: 'nowrap', borderRadius: 2 }}>
              Add
            </Button>
          ) : (
            <Box sx={{ flex: 1, height: 38, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              bgcolor: MAROON, borderRadius: 2, overflow: 'hidden' }}>
              <Box onClick={() => updateQuantity(item._id, undefined, qty - 1)}
                sx={{ flex: 1, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' } }}>
                <RemoveRoundedIcon sx={{ fontSize: 16 }} />
              </Box>
              <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: '#fff', px: 1 }}>{qty}</Typography>
              <Box onClick={() => updateQuantity(item._id, undefined, qty + 1)}
                sx={{ flex: 1, height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', color: '#fff', '&:hover': { bgcolor: 'rgba(255,255,255,0.12)' } }}>
                <AddRoundedIcon sx={{ fontSize: 16 }} />
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

export default function MenuPage() {
  const { categorySlug } = useParams<{ categorySlug?: string }>();
  const [activeSlug, setActiveSlug] = useState(categorySlug ?? '');
  const [search, setSearch] = useState('');
  const [vegFilter, setVegFilter] = useState<boolean | undefined>(undefined);

  const { data: categories = [] } = useQuery({ queryKey: ['categories'], queryFn: menuApi.categories });
  const { data: items = [], isLoading } = useQuery({
    queryKey: ['items', activeSlug, search, vegFilter],
    queryFn: () => menuApi.items({ categorySlug: activeSlug || undefined, search: search || undefined, isVeg: vegFilter }),
    staleTime: 30000,
  });

  const activeCategory = categories.find((c) => c.slug === activeSlug);

  return (
    <Box sx={{ minHeight: '80vh', bgcolor: '#FBF8F3' }}>
      {/* Page Header */}
      <Box sx={{ bgcolor: FALLBACK_MAROON, color: '#fff', py: { xs: 7, md: 10 }, position: 'relative', overflow: 'hidden' }}>
        <Box component="img" src={IMAGES.tandoori} alt="" sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }} />
        <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(160deg, rgba(42,5,8,0.88) 0%, rgba(107,19,21,0.8) 100%)' }} />
        <Container maxWidth="lg" sx={{ position: 'relative' }}>
          <Typography sx={{ fontSize: '0.68rem', color: 'rgba(244,200,17,0.85)', fontWeight: 700, letterSpacing: '0.24em', textTransform: 'uppercase', mb: 1.5 }}>
            Saaradhi Restaurant
          </Typography>
          <Typography variant="h2" sx={{ color: '#fff', fontSize: { xs: '2.2rem', md: '3rem' }, mb: 1 }}>
            {activeCategory ? activeCategory.name : 'Our Menu'}
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.6)', fontSize: '1rem' }}>
            Crafted with authentic recipes and the freshest local ingredients.
          </Typography>
        </Container>
      </Box>

      {/* Category quick-scroller */}
      <Box sx={{ borderBottom: '1px solid rgba(0,0,0,0.06)', bgcolor: '#fff', position: 'sticky', top: { xs: 56, sm: 64 }, zIndex: 5 }}>
        <Container maxWidth="lg">
          <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', py: 1.5, '&::-webkit-scrollbar': { display: 'none' } }}>
            {[{ name: 'All Dishes', slug: '' }, ...categories].map((c) => {
              const active = activeSlug === c.slug;
              return (
                <Box key={c.slug || 'all'} onClick={() => setActiveSlug(c.slug)}
                  sx={{ flexShrink: 0, px: 2, py: 0.8, borderRadius: 5, cursor: 'pointer', fontSize: '0.84rem', fontWeight: 700,
                    border: '1.5px solid', borderColor: active ? MAROON : 'rgba(0,0,0,0.12)',
                    bgcolor: active ? MAROON : 'transparent', color: active ? '#fff' : 'text.secondary', transition: 'all 0.16s',
                    '&:hover': { borderColor: MAROON, color: active ? '#fff' : MAROON } }}>
                  {c.name}
                </Box>
              );
            })}
          </Box>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ py: { xs: 4, md: 6 } }}>
        <Grid container spacing={{ xs: 0, md: 4 }}>
          {/* Sidebar */}
          <Grid item xs={12} md={3}>
            <Box sx={{ position: { md: 'sticky' }, top: { md: 130 }, pb: { xs: 3, md: 4 } }}>
              <TextField value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search dishes..." fullWidth size="small" sx={{ mb: 3, bgcolor: '#fff', borderRadius: 1 }}
                InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: '1.1rem', color: 'text.secondary' }} /></InputAdornment> }} />

              <Box sx={{ mb: 3.5 }}>
                <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(0,0,0,0.35)', mb: 1.5 }}>Dietary</Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {[{ label: 'All', value: undefined }, { label: 'Veg Only', value: true }, { label: 'Non-Veg', value: false }].map((opt) => (
                    <Box key={opt.label} onClick={() => setVegFilter(opt.value)}
                      sx={{ px: 2, py: 0.8, borderRadius: 2, fontSize: '0.82rem', fontWeight: 600, cursor: 'pointer', border: '1.5px solid', transition: 'all 0.18s',
                        borderColor: vegFilter === opt.value ? MAROON : 'rgba(0,0,0,0.12)', bgcolor: vegFilter === opt.value ? MAROON : '#fff',
                        color: vegFilter === opt.value ? '#fff' : 'text.secondary', '&:hover': { borderColor: MAROON, color: vegFilter === opt.value ? '#fff' : MAROON } }}>
                      {opt.label}
                    </Box>
                  ))}
                </Stack>
              </Box>

              <Box sx={{ display: { xs: 'none', md: 'block' } }}>
                <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.18em', textTransform: 'uppercase', color: 'rgba(0,0,0,0.35)', mb: 1.5 }}>Category</Typography>
                <Stack spacing={0.5}>
                  {[{ name: 'All Dishes', slug: '' }, ...categories].map((c) => {
                    const active = activeSlug === c.slug;
                    return (
                      <Box key={c.slug || 'all'} onClick={() => setActiveSlug(c.slug)}
                        sx={{ px: 2.5, py: 1.1, borderRadius: 2, cursor: 'pointer', fontSize: '0.9rem', fontWeight: active ? 700 : 500,
                          color: active ? MAROON : 'text.secondary', bgcolor: active ? 'rgba(107,19,21,0.06)' : 'transparent',
                          borderLeft: active ? `3px solid ${MAROON}` : '3px solid transparent', transition: 'all 0.18s',
                          '&:hover': { bgcolor: 'rgba(107,19,21,0.04)', color: MAROON } }}>
                        {c.name}
                      </Box>
                    );
                  })}
                </Stack>
              </Box>
            </Box>
          </Grid>

          {/* Main Content */}
          <Grid item xs={12} md={9}>
            {!isLoading && (
              <Box sx={{ mb: 3, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1 }}>
                <Typography sx={{ color: 'text.secondary', fontSize: '0.88rem' }}>
                  {items.length > 0 ? `Showing ${items.length} dish${items.length > 1 ? 'es' : ''}` : 'No dishes found'}
                  {activeCategory ? ` in ${activeCategory.name}` : ''}
                  {search ? ` for "${search}"` : ''}
                </Typography>
              </Box>
            )}

            {isLoading ? (
              <Box display="flex" justifyContent="center" alignItems="center" py={10}><CircularProgress sx={{ color: MAROON }} /></Box>
            ) : !items.length ? (
              <Box sx={{ textAlign: 'center', py: 10, px: 3 }}>
                <RestaurantMenuIcon sx={{ fontSize: 56, color: 'rgba(107,19,21,0.15)', mb: 2 }} />
                <Typography variant="h6" sx={{ color: 'text.secondary', mb: 1 }}>No dishes found</Typography>
                <Typography variant="body2" color="text.secondary">Try changing your search or category filter.</Typography>
                <Button onClick={() => { setSearch(''); setVegFilter(undefined); setActiveSlug(''); }} variant="outlined" color="primary" sx={{ mt: 3 }}>Clear Filters</Button>
              </Box>
            ) : (
              <Grid container spacing={2.5}>
                {items.map((item: MenuItem) => (
                  <Grid item xs={12} sm={6} lg={4} key={item._id}>
                    <DishCard item={item} />
                  </Grid>
                ))}
              </Grid>
            )}
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
