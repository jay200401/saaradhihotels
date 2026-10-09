import { Box, Button, IconButton, TextField, Typography, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';

export interface PriceRow {
  name: string;
  amount: number;
}

interface Props {
  label: string;
  rows: PriceRow[];
  onChange: (rows: PriceRow[]) => void;
  amountLabel?: string;
  namePlaceholder?: string;
  allowNegative?: boolean;
  helperText?: string;
}

/**
 * Editor for name + price rows — used for menu portions (variants, delta may be
 * negative) and add-ons (price >= 0). The parent maps these to its own field name.
 */
export default function PriceRowEditor({
  label, rows, onChange, amountLabel = '₹', namePlaceholder = 'Name', allowNegative = false, helperText,
}: Props) {
  const update = (i: number, patch: Partial<PriceRow>) => onChange(rows.map((r, idx) => (idx === i ? { ...r, ...patch } : r)));
  const removeAt = (i: number) => onChange(rows.filter((_, idx) => idx !== i));

  return (
    <Box>
      <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mb: 0.75 }}>
        {label}{helperText && <Box component="span" sx={{ fontWeight: 400, ml: 0.5 }}>· {helperText}</Box>}
      </Typography>
      <Stack spacing={1}>
        {rows.map((row, i) => (
          <Box key={i} sx={{ display: 'flex', gap: 1 }}>
            <TextField size="small" sx={{ flex: 1 }} placeholder={namePlaceholder} value={row.name}
              onChange={(e) => update(i, { name: e.target.value })} />
            <TextField
              size="small" type="number" sx={{ width: 130 }} label={amountLabel}
              value={Number.isFinite(row.amount) ? row.amount : ''}
              onChange={(e) => update(i, { amount: e.target.value === '' ? 0 : Number(e.target.value) })}
              inputProps={{ min: allowNegative ? undefined : 0 }}
            />
            <IconButton size="small" color="error" onClick={() => removeAt(i)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
          </Box>
        ))}
        <Button variant="text" onClick={() => onChange([...rows, { name: '', amount: 0 }])} startIcon={<AddRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          Add row
        </Button>
      </Stack>
    </Box>
  );
}
