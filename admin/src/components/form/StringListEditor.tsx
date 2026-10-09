import { useState } from 'react';
import { Box, Chip, IconButton, TextField, Typography, Button, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';

interface Props {
  label: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  /** 'chips' = compact token input (ingredients, allergens); 'rows' = multiline ordered rows (steps). */
  variant?: 'chips' | 'rows';
  helperText?: string;
}

export default function StringListEditor({ label, values, onChange, placeholder, variant = 'chips', helperText }: Props) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const v = draft.trim();
    if (!v) return;
    onChange([...values, v]);
    setDraft('');
  };
  const removeAt = (i: number) => onChange(values.filter((_, idx) => idx !== i));
  const updateAt = (i: number, v: string) => onChange(values.map((x, idx) => (idx === i ? v : x)));

  return (
    <Box>
      <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mb: 0.75 }}>
        {label}{helperText && <Box component="span" sx={{ fontWeight: 400, ml: 0.5 }}>· {helperText}</Box>}
      </Typography>

      {variant === 'chips' ? (
        <>
          {values.length > 0 && (
            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap sx={{ mb: 1 }}>
              {values.map((v, i) => (
                <Chip key={`${v}-${i}`} label={v} onDelete={() => removeAt(i)} size="small"
                  sx={{ bgcolor: 'rgba(107,19,21,0.06)', fontWeight: 600 }} />
              ))}
            </Stack>
          )}
          <Box sx={{ display: 'flex', gap: 1 }}>
            <TextField
              size="small" fullWidth value={draft} placeholder={placeholder ?? 'Type and press Enter'}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }}
            />
            <Button variant="outlined" onClick={add} startIcon={<AddRoundedIcon />} sx={{ flexShrink: 0 }}>Add</Button>
          </Box>
        </>
      ) : (
        <Stack spacing={1}>
          {values.map((v, i) => (
            <Box key={i} sx={{ display: 'flex', gap: 1, alignItems: 'flex-start' }}>
              <Box sx={{ mt: 1, flexShrink: 0, width: 22, height: 22, borderRadius: '50%', bgcolor: '#6B1315', color: '#fff', fontSize: '0.72rem', fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {i + 1}
              </Box>
              <TextField size="small" fullWidth multiline value={v} onChange={(e) => updateAt(i, e.target.value)} placeholder={placeholder} />
              <IconButton size="small" color="error" onClick={() => removeAt(i)} sx={{ mt: 0.5 }}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
            </Box>
          ))}
          <Button variant="text" onClick={() => onChange([...values, ''])} startIcon={<AddRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
            Add step
          </Button>
        </Stack>
      )}
    </Box>
  );
}
