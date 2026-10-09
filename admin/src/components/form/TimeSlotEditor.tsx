import { Box, Button, IconButton, TextField, Typography, Stack } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';

export interface TimeSlot {
  label: string;
  startTime: string;
  endTime: string;
}

interface Props {
  slots: TimeSlot[];
  onChange: (slots: TimeSlot[]) => void;
}

export default function TimeSlotEditor({ slots, onChange }: Props) {
  const update = (i: number, patch: Partial<TimeSlot>) => onChange(slots.map((s, idx) => (idx === i ? { ...s, ...patch } : s)));
  const removeAt = (i: number) => onChange(slots.filter((_, idx) => idx !== i));

  return (
    <Box>
      <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mb: 0.75 }}>Available time slots</Typography>
      <Stack spacing={1}>
        {slots.map((slot, i) => (
          <Box key={i} sx={{ display: 'flex', gap: 1 }}>
            <TextField size="small" sx={{ flex: 1.4 }} placeholder="Label (e.g. Evening)" value={slot.label}
              onChange={(e) => update(i, { label: e.target.value })} />
            <TextField size="small" type="time" sx={{ flex: 1 }} value={slot.startTime}
              onChange={(e) => update(i, { startTime: e.target.value })} InputLabelProps={{ shrink: true }} />
            <TextField size="small" type="time" sx={{ flex: 1 }} value={slot.endTime}
              onChange={(e) => update(i, { endTime: e.target.value })} InputLabelProps={{ shrink: true }} />
            <IconButton size="small" color="error" onClick={() => removeAt(i)}><DeleteOutlineRoundedIcon fontSize="small" /></IconButton>
          </Box>
        ))}
        <Button variant="text" onClick={() => onChange([...slots, { label: '', startTime: '', endTime: '' }])} startIcon={<AddRoundedIcon />} sx={{ alignSelf: 'flex-start' }}>
          Add time slot
        </Button>
      </Stack>
    </Box>
  );
}
