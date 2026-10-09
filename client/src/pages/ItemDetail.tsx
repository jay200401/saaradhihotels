import {
  Box, Button, Chip, CircularProgress, Container, Divider, Stack, Typography, Alert, Snackbar, TextField, IconButton,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import RemoveRoundedIcon from '@mui/icons-material/RemoveRounded';
import AccessTimeRoundedIcon from '@mui/icons-material/AccessTimeRounded';
import LocalFireDepartmentRoundedIcon from '@mui/icons-material/LocalFireDepartmentRounded';
import RestaurantRoundedIcon from '@mui/icons-material/RestaurantRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import FormatQuoteRoundedIcon from '@mui/icons-material/FormatQuoteRounded';
import ShoppingCartCheckoutRoundedIcon from '@mui/icons-material/ShoppingCartCheckoutRounded';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { menuApi } from '../api/menu';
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

const TAG_STYLE: Record<string, { bg: string; color: string; label: string }> = {
  VEG: { bg: '#e8f5e9', color: '#2e7d32', label: 'Pure Veg' },
  NON_VEG: { bg: '#fce4ec', color: '#c62828', label: 'Non-Veg' },
  SPICY: { bg: '#fff3e0', color: '#e65100', label: 'Spicy' },
  JAIN: { bg: '#f3e5f5', color: '#6a1b9a', label: 'Jain' },
};

const SPICE_LABELS = ['No Spice', 'Mild', 'Medium', 'Hot'];

export default function ItemDetail() {
  const { itemId } = useParams<{ itemId: string }>();
  const navigate = useNavigate();
  const addItem = useCartStore((s) => s.addItem);
  const updateQuantity = useCartStore((s) => s.updateQuantity);
  const { isWishlisted, toggle } = useWishlist();

  const { data: item, isLoading, isError } = useQuery({
    queryKey: ['item', itemId],
    queryFn: () => menuApi.item(itemId!),
    enabled: !!itemId,
  });

  const [selectedVariant, setSelectedVariant] = useState('');
  const [selectedAddOns, setSelectedAddOns] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [instructions, setInstructions] = useState('');
  const [snack, setSnack] = useState(false);

  // Once this exact variant is in the cart, swap the CTA for cart controls instead of "Add" again.
  const cartQty = useCartStore((s) => s.items.find((i) => i.menuItemId === itemId && i.variantName === (selectedVariant || undefined))?.quantity ?? 0);

  if (isLoading) return <Box display="flex" justifyContent="center" py={12}><CircularProgress sx={{ color: MAROON }} /></Box>;
  if (isError || !item) return <Box py={12} textAlign="center"><Typography>Item not found.</Typography></Box>;

  const variant = item.variants.find((v) => v.name === selectedVariant);
  const addOnsTotal = selectedAddOns.reduce((sum, name) => {
    const ao = item.addOns.find((a) => a.name === name);
    return sum + (ao?.price ?? 0);
  }, 0);
  const unitPrice = item.basePrice + (variant?.priceDelta ?? 0) + addOnsTotal;
  const lineTotal = unitPrice * quantity;
  const photo = item.imageUrl || fallbackFor(item._id);

  const ingredients = item.ingredients ?? [];
  const cookingSteps = item.cookingSteps ?? [];
  const allergens = item.allergens ?? [];
  const customFields = (item.customFields ?? []).filter((f) => f.label && f.value);
  const nutrition = item.nutrition;
  const spice = item.spiceLevel ?? 0;
  const hasNutrition = nutrition && (nutrition.calories || nutrition.protein || nutrition.carbs || nutrition.fat);

  function handleAddToCart() {
    addItem({
      menuItemId: item!._id,
      name: item!.name,
      imageUrl: item!.imageUrl,
      basePrice: item!.basePrice,
      variantName: selectedVariant || undefined,
      variantPriceDelta: variant?.priceDelta,
      addOnNames: selectedAddOns,
      addOnTotal: addOnsTotal,
      specialInstructions: instructions.trim() || undefined,
      quantity,
      unitPrice,
      lineTotal,
    });
    setSnack(true);
  }

  return (
    <Box sx={{ bgcolor: '#FBF8F3', minHeight: '100vh', pb: 8 }}>
      <Container maxWidth="lg" sx={{ pt: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={() => navigate(-1)} sx={{ mb: 2, color: 'text.secondary' }}>
          Back to menu
        </Button>

        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 3, md: 5 } }}>
          {/* Photo */}
          <Box sx={{ position: { md: 'sticky' }, top: { md: 90 }, alignSelf: 'start' }}>
            <Box sx={{ position: 'relative', borderRadius: 5, overflow: 'hidden', bgcolor: FALLBACK_MAROON,
              boxShadow: '0 24px 60px rgba(107,19,21,0.20)', aspectRatio: '4 / 3.4' }}>
              <Box component="img" src={photo} alt={item.name} loading="lazy"
                sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
              <Box sx={{ position: 'absolute', inset: 0, background: 'linear-gradient(to top, rgba(0,0,0,0.35), transparent 40%)' }} />
              {item.isRecommended && (
                <Chip icon={<StarRoundedIcon sx={{ color: '#1a1a1a !important', fontSize: 16 }} />} label="Chef's Signature"
                  sx={{ position: 'absolute', top: 16, left: 16, bgcolor: GOLD, color: '#1a1a1a', fontWeight: 800, letterSpacing: '0.02em' }} />
              )}
              <IconButton
                onClick={() => toggle(item._id)}
                sx={{ position: 'absolute', top: 14, right: 14, bgcolor: 'rgba(255,255,255,0.92)', width: 42, height: 42, '&:hover': { bgcolor: '#fff' } }}
              >
                {isWishlisted(item._id) ? <FavoriteRoundedIcon sx={{ color: '#c62828' }} /> : <FavoriteBorderRoundedIcon sx={{ color: '#555' }} />}
              </IconButton>
              {!item.isAvailable && (
                <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Chip label="Currently Unavailable" sx={{ bgcolor: '#fff', fontWeight: 700 }} />
                </Box>
              )}
            </Box>
          </Box>

          {/* Details + customization */}
          <Box>
            <Stack direction="row" spacing={0.8} mb={1.5} flexWrap="wrap" useFlexGap>
              {item.tags.map((t) => {
                const s = TAG_STYLE[t];
                return s ? (
                  <Box key={t} sx={{ bgcolor: s.bg, color: s.color, fontSize: '0.68rem', fontWeight: 700, letterSpacing: '0.05em', px: 1.3, py: 0.5, borderRadius: 1.5 }}>
                    {s.label}
                  </Box>
                ) : null;
              })}
            </Stack>

            <Typography variant="h3" sx={{ fontSize: { xs: '2rem', md: '2.5rem' }, color: MAROON, mb: 1 }}>
              {item.name}
            </Typography>

            <Stack direction="row" spacing={2.5} alignItems="center" mb={2} flexWrap="wrap" useFlexGap>
              {item.ratingAverage > 0 && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <StarRoundedIcon sx={{ color: GOLD, fontSize: 20 }} />
                  <Typography sx={{ fontWeight: 700 }}>{item.ratingAverage}</Typography>
                  <Typography variant="caption" color="text.secondary">({item.ratingCount})</Typography>
                </Box>
              )}
              {item.preparationTimeMinutes && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                  <AccessTimeRoundedIcon sx={{ fontSize: 17 }} />
                  <Typography variant="body2">~{item.preparationTimeMinutes} min</Typography>
                </Box>
              )}
              {item.serves ? (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, color: 'text.secondary' }}>
                  <PeopleAltRoundedIcon sx={{ fontSize: 17 }} />
                  <Typography variant="body2">Serves {item.serves}</Typography>
                </Box>
              ) : null}
              {spice > 0 && <SpiceMeter level={spice} />}
            </Stack>

            {item.description && (
              <Typography variant="body1" color="text.secondary" sx={{ lineHeight: 1.85, mb: 3 }}>
                {item.description}
              </Typography>
            )}

            {/* Variants */}
            {item.variants.length > 0 && (
              <Box mb={3}>
                <Typography sx={{ fontWeight: 800, mb: 1.25, fontSize: '0.95rem' }}>Choose your portion</Typography>
                <Stack spacing={1}>
                  <VariantRow label="Regular" price={item.basePrice} active={selectedVariant === ''} onClick={() => setSelectedVariant('')} />
                  {item.variants.map((v) => (
                    <VariantRow key={v.name} label={v.name} price={item.basePrice + v.priceDelta}
                      active={selectedVariant === v.name} onClick={() => setSelectedVariant(v.name)} />
                  ))}
                </Stack>
              </Box>
            )}

            {/* Add-ons */}
            {item.addOns.length > 0 && (
              <Box mb={3}>
                <Typography sx={{ fontWeight: 800, mb: 1.25, fontSize: '0.95rem' }}>
                  Enhance it <Box component="span" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.82rem' }}>· optional</Box>
                </Typography>
                <Stack spacing={1}>
                  {item.addOns.map((ao) => {
                    const active = selectedAddOns.includes(ao.name);
                    return (
                      <Box key={ao.name}
                        onClick={() => setSelectedAddOns((prev) => active ? prev.filter((n) => n !== ao.name) : [...prev, ao.name])}
                        sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.4, borderRadius: 2.5,
                          border: '1.5px solid', borderColor: active ? MAROON : 'rgba(0,0,0,0.1)', bgcolor: active ? 'rgba(107,19,21,0.04)' : '#fff',
                          cursor: 'pointer', transition: 'all 0.16s', '&:hover': { borderColor: MAROON } }}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
                          <Box sx={{ width: 20, height: 20, borderRadius: '6px', border: '2px solid', borderColor: active ? MAROON : 'rgba(0,0,0,0.25)',
                            bgcolor: active ? MAROON : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            {active && <CheckRoundedIcon sx={{ fontSize: 14, color: '#fff' }} />}
                          </Box>
                          <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{ao.name}</Typography>
                        </Box>
                        <Typography sx={{ fontWeight: 700, color: MAROON, fontSize: '0.9rem' }}>+₹{ao.price}</Typography>
                      </Box>
                    );
                  })}
                </Stack>
              </Box>
            )}

            {/* Cooking / special instructions */}
            <Box mb={3}>
              <Typography sx={{ fontWeight: 800, mb: 1.25, fontSize: '0.95rem' }}>
                Cooking instructions <Box component="span" sx={{ color: 'text.secondary', fontWeight: 500, fontSize: '0.82rem' }}>· optional</Box>
              </Typography>
              <TextField
                fullWidth multiline rows={2} value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="e.g. Make it less spicy, no onion, extra crispy…"
                inputProps={{ maxLength: 300 }}
                sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2.5, bgcolor: '#fff' } }}
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            {cartQty === 0 ? (
              <>
                {/* Quantity + price + CTA */}
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', border: '1.5px solid rgba(0,0,0,0.12)', borderRadius: 3, overflow: 'hidden' }}>
                    <Box onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      sx={{ px: 1.75, py: 1.25, alignSelf: 'stretch', cursor: 'pointer', display: 'flex', alignItems: 'center', '&:hover': { bgcolor: 'rgba(107,19,21,0.05)' } }}>
                      <RemoveRoundedIcon sx={{ fontSize: 18 }} />
                    </Box>
                    <Typography sx={{ px: 2.5, fontWeight: 800, fontSize: '1.1rem', minWidth: 44, textAlign: 'center' }}>{quantity}</Typography>
                    <Box onClick={() => setQuantity((q) => q + 1)}
                      sx={{ px: 1.75, py: 1.25, alignSelf: 'stretch', cursor: 'pointer', display: 'flex', alignItems: 'center', '&:hover': { bgcolor: 'rgba(107,19,21,0.05)' } }}>
                      <AddRoundedIcon sx={{ fontSize: 18 }} />
                    </Box>
                  </Box>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" color="text.secondary">Total</Typography>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.9rem', color: MAROON, lineHeight: 1 }}>₹{lineTotal}</Typography>
                  </Box>
                </Box>
                <Button variant="contained" size="large" fullWidth startIcon={<AddShoppingCartIcon />}
                  onClick={handleAddToCart} disabled={!item.isAvailable}
                  sx={{ py: 1.6, fontSize: '1rem', fontWeight: 800, borderRadius: 3 }}>
                  Add to Cart · ₹{lineTotal}
                </Button>
              </>
            ) : (
              <>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2.5 }}>
                  <Typography sx={{ fontWeight: 700, fontSize: '0.9rem', color: 'text.secondary' }}>Already in your cart</Typography>
                  <Box sx={{ textAlign: 'right' }}>
                    <Typography variant="caption" color="text.secondary">Total</Typography>
                    <Typography sx={{ fontWeight: 800, fontSize: '1.9rem', color: MAROON, lineHeight: 1 }}>₹{unitPrice * cartQty}</Typography>
                  </Box>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.25 }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', border: '1.5px solid rgba(0,0,0,0.12)', borderRadius: 3, overflow: 'hidden', flexShrink: 0 }}>
                    <Box onClick={() => updateQuantity(item._id, selectedVariant || undefined, cartQty - 1)}
                      sx={{ px: 1.5, py: 1.3, cursor: 'pointer', display: 'flex', '&:hover': { bgcolor: 'rgba(107,19,21,0.05)' } }}>
                      <RemoveRoundedIcon sx={{ fontSize: 18 }} />
                    </Box>
                    <Typography sx={{ px: 2, fontWeight: 800, fontSize: '1rem', minWidth: 36, textAlign: 'center' }}>{cartQty}</Typography>
                    <Box onClick={() => updateQuantity(item._id, selectedVariant || undefined, cartQty + 1)}
                      sx={{ px: 1.5, py: 1.3, cursor: 'pointer', display: 'flex', '&:hover': { bgcolor: 'rgba(107,19,21,0.05)' } }}>
                      <AddRoundedIcon sx={{ fontSize: 18 }} />
                    </Box>
                  </Box>
                  <Button variant="contained" size="large" fullWidth component={Link} to="/cart"
                    startIcon={<ShoppingCartCheckoutRoundedIcon />}
                    sx={{ py: 1.6, fontSize: '1rem', fontWeight: 800, borderRadius: 3 }}>
                    Go to Cart
                  </Button>
                </Box>
              </>
            )}
            <Button variant="text" fullWidth component={Link} to="/menu" sx={{ mt: 1, color: 'text.secondary' }}>
              Continue browsing menu
            </Button>
          </Box>
        </Box>

        {/* ── Rich detail sections ─────────────────────────────────────────── */}
        {(item.chefNote || ingredients.length > 0 || cookingSteps.length > 0 || hasNutrition || allergens.length > 0 || customFields.length > 0) && (
          <Box sx={{ mt: { xs: 5, md: 7 }, display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, gap: { xs: 3, md: 4 } }}>
            {item.chefNote && (
              <SectionCard span>
                <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }}>
                  <FormatQuoteRoundedIcon sx={{ fontSize: 40, color: GOLD, transform: 'rotate(180deg)', flexShrink: 0 }} />
                  <Box>
                    <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontSize: '1.2rem', fontStyle: 'italic', color: MAROON, lineHeight: 1.6 }}>
                      {item.chefNote}
                    </Typography>
                    <Typography variant="caption" sx={{ color: 'text.secondary', fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', mt: 1, display: 'block' }}>
                      — From our kitchen
                    </Typography>
                  </Box>
                </Box>
              </SectionCard>
            )}

            {ingredients.length > 0 && (
              <SectionCard>
                <SectionHeading icon={<RestaurantRoundedIcon />} title="What's inside" />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {ingredients.map((ing) => (
                    <Box key={ing} sx={{ px: 1.5, py: 0.7, borderRadius: 2, bgcolor: 'rgba(107,19,21,0.05)', border: '1px solid rgba(107,19,21,0.1)', fontSize: '0.82rem', fontWeight: 600, color: '#4a2a2a' }}>
                      {ing}
                    </Box>
                  ))}
                </Stack>
              </SectionCard>
            )}

            {cookingSteps.length > 0 && (
              <SectionCard>
                <SectionHeading icon={<LocalFireDepartmentRoundedIcon />} title="How it's made" />
                <Stack spacing={1.5}>
                  {cookingSteps.map((step, i) => (
                    <Box key={i} sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start' }}>
                      <Box sx={{ flexShrink: 0, width: 26, height: 26, borderRadius: '50%', bgcolor: MAROON, color: '#fff', fontSize: '0.78rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        {i + 1}
                      </Box>
                      <Typography variant="body2" sx={{ color: 'text.secondary', lineHeight: 1.6, pt: 0.2 }}>{step}</Typography>
                    </Box>
                  ))}
                </Stack>
              </SectionCard>
            )}

            {hasNutrition && (
              <SectionCard>
                <SectionHeading title="Nutrition" subtitle="per serving" />
                <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 1 }}>
                  <NutriTile label="Calories" value={nutrition!.calories} unit="kcal" />
                  <NutriTile label="Protein" value={nutrition!.protein} unit="g" />
                  <NutriTile label="Carbs" value={nutrition!.carbs} unit="g" />
                  <NutriTile label="Fat" value={nutrition!.fat} unit="g" />
                </Box>
              </SectionCard>
            )}

            {allergens.length > 0 && (
              <SectionCard>
                <SectionHeading icon={<WarningAmberRoundedIcon />} title="Allergens" />
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {allergens.map((a) => (
                    <Box key={a} sx={{ px: 1.5, py: 0.7, borderRadius: 2, bgcolor: '#fff4e5', border: '1px solid #ffcc80', fontSize: '0.82rem', fontWeight: 700, color: '#b45309' }}>
                      {a}
                    </Box>
                  ))}
                </Stack>
              </SectionCard>
            )}

            {customFields.length > 0 && (
              <SectionCard>
                <SectionHeading title="Good to know" />
                <Stack spacing={1.25}>
                  {customFields.map((f) => (
                    <Box key={f.label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, pb: 1, borderBottom: '1px dashed rgba(0,0,0,0.08)' }}>
                      <Typography variant="body2" sx={{ color: 'text.secondary', fontWeight: 600 }}>{f.label}</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: '#1a1a1a', textAlign: 'right' }}>{f.value}</Typography>
                    </Box>
                  ))}
                </Stack>
              </SectionCard>
            )}
          </Box>
        )}
      </Container>

      <Snackbar open={snack} autoHideDuration={2500} onClose={() => setSnack(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}>
        <Alert severity="success" variant="filled" onClose={() => setSnack(false)} sx={{ borderRadius: 2.5, fontWeight: 600 }}>
          {quantity}× {item.name} added to cart
        </Alert>
      </Snackbar>
    </Box>
  );
}

function SectionCard({ children, span }: { children: React.ReactNode; span?: boolean }) {
  return (
    <Box sx={{ gridColumn: span ? { md: '1 / -1' } : 'auto', bgcolor: '#fff', borderRadius: 4, p: { xs: 2.5, md: 3.5 },
      border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 8px 30px rgba(107,19,21,0.06)' }}>
      {children}
    </Box>
  );
}

function SectionHeading({ icon, title, subtitle }: { icon?: React.ReactNode; title: string; subtitle?: string }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
      {icon && <Box sx={{ color: MAROON, display: 'flex', '& svg': { fontSize: 20 } }}>{icon}</Box>}
      <Typography sx={{ fontWeight: 800, fontSize: '1.05rem', color: '#1a1a1a' }}>{title}</Typography>
      {subtitle && <Typography variant="caption" sx={{ color: 'text.secondary', ml: 0.5 }}>· {subtitle}</Typography>}
    </Box>
  );
}

function NutriTile({ label, value, unit }: { label: string; value?: number; unit: string }) {
  return (
    <Box sx={{ textAlign: 'center', py: 1.5, borderRadius: 2.5, bgcolor: 'rgba(107,19,21,0.04)' }}>
      <Typography sx={{ fontWeight: 800, fontSize: '1.15rem', color: MAROON, lineHeight: 1.1 }}>
        {value ?? '—'}
      </Typography>
      <Typography sx={{ fontSize: '0.6rem', color: 'text.secondary', fontWeight: 600 }}>{unit}</Typography>
      <Typography sx={{ fontSize: '0.68rem', color: 'text.secondary', fontWeight: 700, letterSpacing: '0.04em', mt: 0.3 }}>{label}</Typography>
    </Box>
  );
}

function SpiceMeter({ level }: { level: number }) {
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.3 }}>
      {[1, 2, 3].map((n) => (
        <LocalFireDepartmentRoundedIcon key={n} sx={{ fontSize: 16, color: n <= level ? '#e65100' : 'rgba(0,0,0,0.15)' }} />
      ))}
      <Typography variant="caption" sx={{ color: '#e65100', fontWeight: 700, ml: 0.4 }}>{SPICE_LABELS[level]}</Typography>
    </Box>
  );
}

function VariantRow({ label, price, active, onClick }: { label: string; price: number; active: boolean; onClick: () => void }) {
  return (
    <Box onClick={onClick}
      sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', px: 2, py: 1.4, borderRadius: 2.5,
        border: '1.5px solid', borderColor: active ? MAROON : 'rgba(0,0,0,0.1)', bgcolor: active ? 'rgba(107,19,21,0.04)' : '#fff',
        cursor: 'pointer', transition: 'all 0.16s', '&:hover': { borderColor: MAROON } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25 }}>
        <Box sx={{ width: 18, height: 18, borderRadius: '50%', border: '2px solid', borderColor: active ? MAROON : 'rgba(0,0,0,0.25)',
          display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {active && <Box sx={{ width: 9, height: 9, borderRadius: '50%', bgcolor: MAROON }} />}
        </Box>
        <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>{label}</Typography>
      </Box>
      <Typography sx={{ fontWeight: 700, fontSize: '0.9rem' }}>₹{price}</Typography>
    </Box>
  );
}
