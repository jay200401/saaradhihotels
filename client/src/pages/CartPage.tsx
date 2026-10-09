import {
  Box, Button, Container, Divider, Grid, IconButton, Stack, Typography, Tooltip,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import AddIcon from '@mui/icons-material/Add';
import RemoveIcon from '@mui/icons-material/Remove';
import ShoppingBagOutlinedIcon from '@mui/icons-material/ShoppingBagOutlined';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import FavoriteBorderRoundedIcon from '@mui/icons-material/FavoriteBorderRounded';
import LockRoundedIcon from '@mui/icons-material/LockRounded';
import LocalShippingRoundedIcon from '@mui/icons-material/LocalShippingRounded';
import { Link, useNavigate } from 'react-router-dom';
import { useCartStore, useCartSubTotal, CartItem } from '../store/cart';
import { useWishlist } from '../hooks/useWishlist';

const MAROON = '#6B1315';

export default function CartPage() {
  const { items, removeItem, updateQuantity } = useCartStore();
  const subTotal = useCartSubTotal();
  const navigate = useNavigate();
  const { add: addToWishlist } = useWishlist();

  function moveToWishlist(item: CartItem) {
    addToWishlist(item.menuItemId);
    removeItem(item.menuItemId, item.variantName);
  }

  if (!items.length) {
    return (
      <Box sx={{ minHeight: '70vh', display: 'flex', alignItems: 'center', justifyContent: 'center', py: 10, bgcolor: '#FDFBF7' }}>
        <Box sx={{ textAlign: 'center', maxWidth: 380, px: 3 }}>
          <Box sx={{ width: 100, height: 100, borderRadius: '50%', bgcolor: 'rgba(107,19,21,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', mx: 'auto', mb: 3 }}>
            <ShoppingBagOutlinedIcon sx={{ fontSize: 44, color: 'rgba(107,19,21,0.25)' }} />
          </Box>
          <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: '1.5rem', color: '#1C1C1C', mb: 1 }}>
            Your cart is empty
          </Typography>
          <Typography sx={{ color: '#888', lineHeight: 1.7, mb: 4, fontSize: '0.95rem' }}>
            Add some delicious dishes from our menu and we'll have them delivered fresh to you.
          </Typography>
          <Button component={Link} to="/menu" variant="contained" color="primary" size="large" startIcon={<RestaurantMenuIcon />} sx={{ fontWeight: 700, px: 4, py: 1.3 }}>
            Browse Menu
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Box sx={{ bgcolor: '#FDFBF7', minHeight: '80vh', py: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: MAROON, mb: 1 }}>
            {items.length} item{items.length !== 1 ? 's' : ''} in your bag
          </Typography>
          <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: { xs: '1.8rem', md: '2.2rem' }, color: '#1C1C1C' }}>
            Your Cart
          </Typography>
        </Box>

        <Grid container spacing={4}>
          {/* Items List */}
          <Grid item xs={12} md={7}>
            <Stack spacing={1.5}>
              {items.map((item, idx) => (
                <Box key={idx}
                  sx={{ bgcolor: '#fff', borderRadius: 3, p: 2.5, border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 10px rgba(0,0,0,0.04)', display: 'flex', gap: 2.5, alignItems: 'flex-start' }}>
                  {/* Image — click through to item detail */}
                  <Box component={Link} to={`/item/${item.menuItemId}`}
                    sx={{ width: 76, height: 76, borderRadius: 2.5, background: 'linear-gradient(135deg, #FFF8F0 0%, #fce8d5 100%)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, overflow: 'hidden' }}>
                    {item.imageUrl ? (
                      <Box component="img" src={item.imageUrl} alt={item.name} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    ) : (
                      <RestaurantMenuIcon sx={{ color: 'rgba(107,19,21,0.2)', fontSize: 28 }} />
                    )}
                  </Box>

                  {/* Info */}
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Typography component={Link} to={`/item/${item.menuItemId}`}
                      sx={{ fontWeight: 700, fontSize: '0.95rem', color: '#1C1C1C', mb: 0.4, lineHeight: 1.3, textDecoration: 'none', display: 'block', '&:hover': { color: MAROON } }}>
                      {item.name}
                    </Typography>
                    {item.variantName && <Typography sx={{ fontSize: '0.78rem', color: '#888', mb: 0.3 }}>{item.variantName}</Typography>}
                    {item.addOnNames.length > 0 && <Typography sx={{ fontSize: '0.76rem', color: '#aaa', mb: 0.5 }}>+ {item.addOnNames.join(', ')}</Typography>}
                    {item.specialInstructions && <Typography sx={{ fontSize: '0.74rem', color: '#b45309', fontStyle: 'italic', mb: 0.5 }}>“{item.specialInstructions}”</Typography>}
                    <Typography sx={{ fontSize: '0.85rem', color: MAROON, fontWeight: 700 }}>₹{item.unitPrice} each</Typography>
                  </Box>

                  {/* Controls */}
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 1.25, flexShrink: 0 }}>
                    <Typography sx={{ fontWeight: 800, fontSize: '1rem', color: '#1C1C1C' }}>₹{item.lineTotal}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center' }}>
                      <IconButton size="small" onClick={() => updateQuantity(item.menuItemId, item.variantName, item.quantity - 1)}
                        sx={{ width: 28, height: 28, borderRadius: 1, border: '1px solid rgba(0,0,0,0.12)', '&:hover': { bgcolor: 'rgba(107,19,21,0.06)', borderColor: MAROON } }}>
                        <RemoveIcon sx={{ fontSize: '0.85rem' }} />
                      </IconButton>
                      <Typography sx={{ px: 1.5, fontWeight: 700, fontSize: '0.9rem', minWidth: 28, textAlign: 'center' }}>{item.quantity}</Typography>
                      <IconButton size="small" onClick={() => updateQuantity(item.menuItemId, item.variantName, item.quantity + 1)}
                        sx={{ width: 28, height: 28, borderRadius: 1, border: '1px solid rgba(0,0,0,0.12)', '&:hover': { bgcolor: 'rgba(107,19,21,0.06)', borderColor: MAROON } }}>
                        <AddIcon sx={{ fontSize: '0.85rem' }} />
                      </IconButton>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 0.25 }}>
                      <Tooltip title="Save for later">
                        <IconButton size="small" onClick={() => moveToWishlist(item)}
                          sx={{ color: '#aaa', '&:hover': { color: MAROON, bgcolor: 'rgba(107,19,21,0.06)' }, borderRadius: 1 }}>
                          <FavoriteBorderRoundedIcon sx={{ fontSize: '1.05rem' }} />
                        </IconButton>
                      </Tooltip>
                      <Tooltip title="Remove">
                        <IconButton size="small" onClick={() => removeItem(item.menuItemId, item.variantName)}
                          sx={{ color: '#aaa', '&:hover': { color: '#c62828', bgcolor: 'rgba(198,40,40,0.06)' }, borderRadius: 1 }}>
                          <DeleteOutlineIcon sx={{ fontSize: '1.1rem' }} />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Stack>

            <Button component={Link} to="/menu" sx={{ mt: 2.5, color: MAROON, fontWeight: 600, '&:hover': { bgcolor: 'rgba(107,19,21,0.04)' } }}>
              + Add more items
            </Button>
          </Grid>

          {/* Summary */}
          <Grid item xs={12} md={5}>
            <Box sx={{ bgcolor: '#fff', borderRadius: 3, p: 3.5, border: '1px solid rgba(0,0,0,0.07)', boxShadow: '0 4px 24px rgba(0,0,0,0.07)', position: { md: 'sticky' }, top: { md: 88 } }}>
              <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: '1.2rem', color: '#1C1C1C', mb: 3 }}>
                Order Summary
              </Typography>

              <Stack spacing={1.5} mb={2.5}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography sx={{ color: '#888', fontSize: '0.9rem' }}>Subtotal ({items.length} item{items.length !== 1 ? 's' : ''})</Typography>
                  <Typography sx={{ fontWeight: 600, fontSize: '0.9rem' }}>₹{subTotal}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography sx={{ color: '#888', fontSize: '0.9rem' }}>Delivery fee</Typography>
                  <Typography sx={{ fontSize: '0.85rem', color: '#4caf50', fontWeight: 600 }}>Calculated at checkout</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography sx={{ color: '#888', fontSize: '0.9rem' }}>GST &amp; charges</Typography>
                  <Typography sx={{ fontSize: '0.85rem', color: '#888' }}>Calculated at checkout</Typography>
                </Box>
              </Stack>

              <Divider sx={{ my: 2.5 }} />

              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 3 }}>
                <Typography sx={{ fontWeight: 700, fontSize: '1.05rem' }}>Estimated Total</Typography>
                <Typography sx={{ fontWeight: 800, fontSize: '1.2rem', color: MAROON }}>₹{subTotal}+</Typography>
              </Box>

              <Button variant="contained" color="primary" fullWidth size="large" onClick={() => navigate('/checkout')}
                sx={{ py: 1.5, fontWeight: 700, fontSize: '0.95rem', borderRadius: 2, mb: 1.5 }}>
                Proceed to Checkout
              </Button>
              <Button component={Link} to="/menu" fullWidth sx={{ color: '#888', fontWeight: 500, fontSize: '0.85rem', '&:hover': { color: MAROON, bgcolor: 'transparent' } }}>
                Continue Shopping
              </Button>

              <Divider sx={{ my: 2.5 }} />
              <Stack spacing={1}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#999' }}>
                  <LockRoundedIcon sx={{ fontSize: 15 }} />
                  <Typography variant="caption">Secure checkout</Typography>
                </Box>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#999' }}>
                  <LocalShippingRoundedIcon sx={{ fontSize: 15 }} />
                  <Typography variant="caption">Fresh, hot delivery across Hyderabad</Typography>
                </Box>
              </Stack>
            </Box>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
}
