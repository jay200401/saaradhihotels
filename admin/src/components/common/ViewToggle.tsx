import { useState } from 'react';
import { ToggleButton, ToggleButtonGroup, Tooltip } from '@mui/material';
import GridViewRoundedIcon from '@mui/icons-material/GridViewRounded';
import TableRowsRoundedIcon from '@mui/icons-material/TableRowsRounded';

export type ViewMode = 'grid' | 'table';

/** Persist the chosen view mode per page in localStorage. */
export function useViewMode(key: string, initial: ViewMode = 'grid'): [ViewMode, (v: ViewMode) => void] {
  const storageKey = `admin-view:${key}`;
  const [mode, setMode] = useState<ViewMode>(() => {
    const saved = typeof window !== 'undefined' ? window.localStorage.getItem(storageKey) : null;
    return saved === 'grid' || saved === 'table' ? saved : initial;
  });
  const update = (v: ViewMode) => {
    setMode(v);
    try { window.localStorage.setItem(storageKey, v); } catch { /* ignore */ }
  };
  return [mode, update];
}

export default function ViewToggle({ value, onChange }: { value: ViewMode; onChange: (v: ViewMode) => void }) {
  return (
    <ToggleButtonGroup
      value={value}
      exclusive
      size="small"
      onChange={(_e, v) => v && onChange(v)}
      sx={{
        '& .MuiToggleButton-root': { px: 1.2, py: 0.6, border: '1px solid rgba(0,0,0,0.12)' },
        '& .Mui-selected': { bgcolor: 'rgba(107,19,21,0.10) !important', color: '#6B1315 !important' },
      }}
    >
      <ToggleButton value="grid">
        <Tooltip title="Grid view"><GridViewRoundedIcon sx={{ fontSize: 18 }} /></Tooltip>
      </ToggleButton>
      <ToggleButton value="table">
        <Tooltip title="Table view"><TableRowsRoundedIcon sx={{ fontSize: 18 }} /></Tooltip>
      </ToggleButton>
    </ToggleButtonGroup>
  );
}
