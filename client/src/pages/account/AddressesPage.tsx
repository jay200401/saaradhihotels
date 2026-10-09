import {
  Alert, Box, Button, CircularProgress, Container, IconButton, Paper, Stack, Tooltip, Typography,
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import AddIcon from '@mui/icons-material/Add';
import StarRoundedIcon from '@mui/icons-material/StarRounded';
import StarOutlineRoundedIcon from '@mui/icons-material/StarOutlineRounded';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { userApi } from '../../api/user';
import AddressForm, { AddressFormData } from '../../components/address/AddressForm';

export default function AddressesPage() {
  const qc = useQueryClient();
  const [adding, setAdding] = useState(false);

  const { data: addresses = [], isLoading } = useQuery({ queryKey: ['addresses'], queryFn: userApi.getAddresses });

  const addMutation = useMutation({
    mutationFn: (data: AddressFormData) => userApi.addAddress(data),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['addresses'] }); setAdding(false); },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => userApi.deleteAddress(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  });

  const defaultMutation = useMutation({
    mutationFn: (id: string) => userApi.setDefaultAddress(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['addresses'] }),
  });

  const sorted = [...addresses].sort((a, b) => (b.isDefault ? 1 : 0) - (a.isDefault ? 1 : 0));

  return (
    <Container maxWidth="md" sx={{ py: 6 }}>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={4}>
        <Typography variant="h4" fontWeight={800} color="primary">My Addresses</Typography>
        {!adding && <Button startIcon={<AddIcon />} variant="contained" onClick={() => setAdding(true)}>Add Address</Button>}
      </Box>

      {isLoading ? (
        <Box display="flex" justifyContent="center" py={4}><CircularProgress /></Box>
      ) : !sorted.length && !adding ? (
        <Alert severity="info">No saved addresses. Add one for faster checkout.</Alert>
      ) : (
        <Stack spacing={2} mb={4}>
          {sorted.map((addr) => (
            <Paper key={addr._id} sx={{ p: 2.5, borderRadius: 2, border: addr.isDefault ? '1.5px solid #6B1315' : undefined }}>
              <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                <Box display="flex" gap={1.25}>
                  <Tooltip title={addr.isDefault ? 'Primary address' : 'Set as primary'}>
                    <IconButton size="small" onClick={() => !addr.isDefault && defaultMutation.mutate(addr._id)} sx={{ mt: -0.5 }}>
                      {addr.isDefault ? <StarRoundedIcon sx={{ color: '#F4C811' }} /> : <StarOutlineRoundedIcon sx={{ color: 'rgba(0,0,0,0.25)' }} />}
                    </IconButton>
                  </Tooltip>
                  <Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography fontWeight={700}>{addr.label}</Typography>
                      {addr.isDefault && (
                        <Box sx={{ px: 1, py: 0.2, borderRadius: 1, bgcolor: 'rgba(107,19,21,0.08)', color: '#6B1315', fontSize: '0.65rem', fontWeight: 800, letterSpacing: '0.05em' }}>
                          PRIMARY
                        </Box>
                      )}
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      {addr.line1}{addr.line2 ? `, ${addr.line2}` : ''}, {addr.city}, {addr.state} – {addr.pincode}
                    </Typography>
                  </Box>
                </Box>
                <IconButton color="error" size="small" onClick={() => deleteMutation.mutate(addr._id)}>
                  <DeleteIcon />
                </IconButton>
              </Box>
            </Paper>
          ))}
        </Stack>
      )}

      {adding && (
        <Paper sx={{ p: 4, borderRadius: 3 }}>
          <Typography variant="h6" fontWeight={700} mb={3}>New Address</Typography>
          <AddressForm
            initial={{ isDefault: !addresses.length }}
            saving={addMutation.isPending}
            onSave={(data) => addMutation.mutate(data)}
            onCancel={() => setAdding(false)}
          />
        </Paper>
      )}
    </Container>
  );
}
