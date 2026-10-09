import { createContext, useCallback, useContext, useRef, useState, ReactNode } from 'react';
import {
  Box, Button, Dialog, DialogActions, DialogContent, Typography, Fade, IconButton,
} from '@mui/material';
import WarningAmberRoundedIcon from '@mui/icons-material/WarningAmberRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import HelpOutlineRoundedIcon from '@mui/icons-material/HelpOutlineRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

type ConfirmTone = 'danger' | 'warning' | 'default';

export interface ConfirmOptions {
  title: string;
  message?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  tone?: ConfirmTone;
}

type ConfirmFn = (options: ConfirmOptions) => Promise<boolean>;

const ConfirmContext = createContext<ConfirmFn | null>(null);

const TONE_STYLES: Record<ConfirmTone, { color: string; bg: string; icon: ReactNode; btnColor: 'error' | 'warning' | 'primary' }> = {
  danger: { color: '#C0392B', bg: 'rgba(192,57,43,0.10)', icon: <DeleteOutlineRoundedIcon />, btnColor: 'error' },
  warning: { color: '#B7791F', bg: 'rgba(183,121,31,0.12)', icon: <WarningAmberRoundedIcon />, btnColor: 'warning' },
  default: { color: '#6B1315', bg: 'rgba(107,19,21,0.10)', icon: <HelpOutlineRoundedIcon />, btnColor: 'primary' },
};

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const resolver = useRef<(value: boolean) => void>();

  const confirm = useCallback<ConfirmFn>((opts) => {
    setOptions(opts);
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const close = useCallback((result: boolean) => {
    setOpen(false);
    resolver.current?.(result);
  }, []);

  const tone = TONE_STYLES[options?.tone ?? 'default'];

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Dialog
        open={open}
        onClose={() => close(false)}
        maxWidth="xs"
        fullWidth
        TransitionComponent={Fade}
        PaperProps={{ sx: { borderRadius: 2, p: 1, overflow: 'visible', position: 'relative' } }}
      >
        <IconButton
          aria-label="Close"
          onClick={() => close(false)}
          sx={{ position: 'absolute', top: 10, right: 10, zIndex: 2, color: 'rgba(0,0,0,0.45)', width: 34, height: 34, '&:hover': { bgcolor: 'rgba(0,0,0,0.06)' } }}
        >
          <CloseRoundedIcon sx={{ fontSize: 20 }} />
        </IconButton>
        <DialogContent sx={{ pt: 4, pb: 2, textAlign: 'center' }}>
          <Box
            sx={{
              width: 64, height: 64, borderRadius: '50%', mx: 'auto', mb: 2.5,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              bgcolor: tone.bg, color: tone.color, '& svg': { fontSize: 32 },
            }}
          >
            {tone.icon}
          </Box>
          <Typography variant="h6" fontWeight={800} mb={1}>
            {options?.title}
          </Typography>
          {options?.message && (
            <Typography variant="body2" color="text.secondary" sx={{ lineHeight: 1.6, px: 1 }}>
              {options.message}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3, gap: 1.25 }}>
          <Button fullWidth variant="outlined" onClick={() => close(false)} sx={{ py: 1 }}>
            {options?.cancelText ?? 'Cancel'}
          </Button>
          <Button
            fullWidth
            variant="contained"
            color={tone.btnColor}
            onClick={() => close(true)}
            sx={{ py: 1 }}
            autoFocus
          >
            {options?.confirmText ?? 'Confirm'}
          </Button>
        </DialogActions>
      </Dialog>
    </ConfirmContext.Provider>
  );
}

export function useConfirm(): ConfirmFn {
  const ctx = useContext(ConfirmContext);
  if (!ctx) throw new Error('useConfirm must be used within ConfirmProvider');
  return ctx;
}
