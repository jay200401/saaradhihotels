import { Box, Button, IconButton, TextField, Typography, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import TuneRoundedIcon from '@mui/icons-material/TuneRounded';

export interface CustomField {
  label: string;
  value: string;
}

interface Props {
  fields: CustomField[];
  onChange: (fields: CustomField[]) => void;
  title?: string;
}

/**
 * Lets admins attach arbitrary label/value fields to any entity.
 * Reused on every management form so staff can capture attributes we did not model.
 */
export default function CustomFieldsEditor({ fields, onChange, title = 'Custom fields' }: Props) {
  const update = (i: number, patch: Partial<CustomField>) => onChange(fields.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));
  const removeAt = (i: number) => onChange(fields.filter((_, idx) => idx !== i));

  return (
    <Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mb: 0.75 }}>
        <TuneRoundedIcon sx={{ fontSize: 17, color: 'text.secondary' }} />
        <Typography sx={{ fontSize: '0.8rem', fontWeight: 700, color: 'text.secondary' }}>{title}</Typography>
        <Box component="span" sx={{ fontSize: '0.72rem', color: 'text.disabled' }}>· add any extra info</Box>
      </Box>
      <Stack spacing={1}>
        {fields.map((f, i) => (
          <Box key={i} sx={{ display: 'flex', gap: 1 }}>
            <TextField size="small" sx={{ width: '40%' }} placeholder="Label (e.g. Origin)" value={f.label}
              onChange={(e) => update(i, { label: e.target.value })} />
            <TextField size="small" sx={{ flex: 1 }} placeholder="Value (e.g. Punjab)" value={f.value}
              onChange={(e) => update(i, { value: e.target.value })} />
            <IconButton size="small" color="error" onClick={() => removeAt(i)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
          </Box>
        ))}
        <Button variant="outlined" size="small" onClick={() => onChange([...fields, { label: '', value: '' }])} startIcon={<AddRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          Add field
        </Button>
      </Stack>
    </Box>
  );
}
