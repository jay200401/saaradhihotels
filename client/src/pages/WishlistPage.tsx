import { Box, Button, Container, Grid, IconButton, Typography } from '@mui/material';
import FavoriteRoundedIcon from '@mui/icons-material/FavoriteRounded';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import RestaurantMenuIcon from '@mui/icons-material/RestaurantMenu';
import { Link } from 'react-router-dom';
import { useWishlist } from '../hooks/useWishlist';
import { useCartStore } from '../store/cart';
import { IMAGES, FALLBACK_MAROON } from '../app/images';

const MAROON = '#6B1315';

const FOOD_FALLBACKS = [
  IMAGES.biryani, IMAGES.butterChicken, IMAGES.paneer, IMAGES.thali,
  IMAGES.tandoori, IMAGES.dosa, IMAGES.dessert, IMAGES.drinks,
];
function fallbackFor(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return FOOD_FALLBACKS[h % FOOD_FALLBACKS.length];
}

export default function WishlistPage() {
  const { items, remove } = useWishlist();
  const addItem = useCartStore((s) => s.addItem);

  return (
    <Box sx={{ bgcolor: '#FBF8F3', minHeight: '80vh', py: { xs: 4, md: 6 } }}>
      <Container maxWidth="lg">
        <Box sx={{ mb: 4 }}>
          <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, letterSpacing: '0.2em', textTransform: 'uppercase', color: MAROON, mb: 1 }}>
            {items.length} item{items.length !== 1 ? 's' : ''} saved
          </Typography>
          <Typography sx={{ fontFamily: '"Playfair Display", Georgia, serif', fontWeight: 700, fontSize: { xs: '1.8rem', md: '2.2rem' } }}>
            Your Wishlist
          </Typography>
        </Box>

        {!items.length ? (
          <Box sx={{ textAlign: 'center', py: 10 }}>
            <FavoriteRoundedIcon sx={{ fontSize: 56, color: 'rgba(107,19,21,0.15)', mb: 2 }} />
            <Typography variant="h6" color="text.secondary" mb={1}>Your wishlist is empty</Typography>
            <Typography variant="body2" color="text.secondary" mb={3}>Tap the heart on any dish to save it here for later.</Typography>
            <Button component={Link} to="/menu" variant="contained" startIcon={<RestaurantMenuIcon />} sx={{ fontWeight: 700 }}>Browse Menu</Button>
          </Box>
        ) : (
          <Grid container spacing={2.5}>
            {items.map((item) => (
              <Grid item xs={12} sm={6} lg={4} key={item._id}>
                <Box sx={{ bgcolor: '#fff', borderRadius: 3, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.06)', boxShadow: '0 2px 12px rgba(0,0,0,0.05)', height: '100%', display: 'flex', flexDirection: 'column' }}>
                  <Box component={Link} to={`/item/${item._id}`} sx={{ display: 'block', height: 160, bgcolor: FALLBACK_MAROON, position: 'relative' }}>
                    <Box component="img" src={item.imageUrl || fallbackFor(item._id)} alt={item.name} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                    <IconButton
                      onClick={(e) => { e.preventDefault(); remove(item._id); }}
                      sx={{ position: 'absolute', top: 8, right: 8, bgcolor: 'rgba(255,255,255,0.9)', width: 32, height: 32, '&:hover': { bgcolor: '#fff', color: '#c62828' } }}
                    >
                      <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Box>
                  <Box sx={{ p: 2.25, flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <Typography component={Link} to={`/item/${item._id}`} fontWeight={700} sx={{ color: '#1C1C1C', textDecoration: 'none', mb: 0.5, '&:hover': { color: MAROON } }}>
                      {item.name}
                    </Typography>
                    <Typography sx={{ fontWeight: 800, color: MAROON, fontSize: '1.05rem', mt: 'auto', mb: 1.5 }}>₹{item.basePrice}</Typography>
                    <Button
                      variant="contained" size="small" fullWidth disabled={!item.isAvailable}
                      startIcon={<AddShoppingCartIcon sx={{ fontSize: '0.9rem !important' }} />}
                      onClick={() => addItem({ menuItemId: item._id, name: item.name, imageUrl: item.imageUrl, basePrice: item.basePrice, addOnNames: [], addOnTotal: 0, quantity: 1, unitPrice: item.basePrice, lineTotal: item.basePrice })}
                      sx={{ borderRadius: 2 }}
                    >
                      {item.isAvailable ? 'Add to Cart' : 'Sold out'}
                    </Button>
                  </Box>
                </Box>
              </Grid>
            ))}
          </Grid>
        )}
      </Container>
    </Box>
  );
}
