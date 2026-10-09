import { createContext, useCallback, useContext, useMemo, useState, ReactNode } from 'react';
import { Box, IconButton, Slide, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import ErrorRoundedIcon from '@mui/icons-material/ErrorRounded';
import InfoRoundedIcon from '@mui/icons-material/InfoRounded';
import WarningRoundedIcon from '@mui/icons-material/WarningRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

export type ToastSeverity = 'success' | 'error' | 'info' | 'warning';

interface Toast {
  id: number;
  severity: ToastSeverity;
  title?: string;
  message: string;
  duration: number;
}

interface ToastOptions {
  title?: string;
  duration?: number;
}

interface ToastApi {
  push: (severity: ToastSeverity, message: string, options?: ToastOptions) => void;
  success: (message: string, options?: ToastOptions) => void;
  error: (message: string, options?: ToastOptions) => void;
  info: (message: string, options?: ToastOptions) => void;
  warning: (message: string, options?: ToastOptions) => void;
}

const ToastContext = createContext<ToastApi | null>(null);

const TONE: Record<ToastSeverity, { bg: string; icon: ReactNode; title: string }> = {
  success: { bg: '#2E7D46', icon: <CheckCircleRoundedIcon />, title: 'Success' },
  error: { bg: '#C0392B', icon: <ErrorRoundedIcon />, title: 'Something went wrong' },
  info: { bg: '#2C5AA0', icon: <InfoRoundedIcon />, title: 'Heads up' },
  warning: { bg: '#B7791F', icon: <WarningRoundedIcon />, title: 'Please note' },
};

let counter = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const remove = useCallback((id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const push = useCallback(
    (severity: ToastSeverity, message: string, options?: ToastOptions) => {
      const id = ++counter;
      const duration = options?.duration ?? (severity === 'error' ? 6000 : 4000);
      setToasts((prev) => [...prev.slice(-3), { id, severity, message, title: options?.title, duration }]);
      window.setTimeout(() => remove(id), duration);
    },
    [remove],
  );

  const api = useMemo<ToastApi>(
    () => ({
      push,
      success: (m, o) => push('success', m, o),
      error: (m, o) => push('error', m, o),
      info: (m, o) => push('info', m, o),
      warning: (m, o) => push('warning', m, o),
    }),
    [push],
  );

  return (
    <ToastContext.Provider value={api}>
      {children}
      <Box
        sx={{
          position: 'fixed', top: 20, right: 20, zIndex: (t) => t.zIndex.snackbar + 10,
          display: 'flex', flexDirection: 'column', gap: 1.5, width: 390,
          maxWidth: 'calc(100vw - 40px)', pointerEvents: 'none',
        }}
      >
        {toasts.map((toast) => (
          <Slide key={toast.id} direction="left" in mountOnEnter unmountOnExit>
            <Box sx={{ pointerEvents: 'auto' }}>
              <ToastCard toast={toast} onClose={() => remove(toast.id)} />
            </Box>
          </Slide>
        ))}
      </Box>
    </ToastContext.Provider>
  );
}

function ToastCard({ toast, onClose }: { toast: Toast; onClose: () => void }) {
  const tone = TONE[toast.severity];
  return (
    <Box
      sx={{
        position: 'relative', display: 'flex', gap: 1.5, alignItems: 'flex-start',
        bgcolor: tone.bg, color: '#fff', borderRadius: 2.5, pl: 2, pr: 4.5, py: 1.75,
        boxShadow: '0 16px 40px rgba(22,21,19,0.22), 0 2px 6px rgba(22,21,19,0.12)',
        overflow: 'hidden',
      }}
    >
      {/* icon chip */}
      <Box
        sx={{
          mt: 0.15, flexShrink: 0, width: 34, height: 34, borderRadius: '50%',
          bgcolor: 'rgba(255,255,255,0.18)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center',
          '& svg': { fontSize: 20 },
        }}
      >
        {tone.icon}
      </Box>

      {/* text */}
      <Box sx={{ minWidth: 0, py: 0.15 }}>
        <Typography sx={{ fontWeight: 800, fontSize: '0.9rem', color: '#fff', lineHeight: 1.3 }}>
          {toast.title ?? tone.title}
        </Typography>
        <Typography sx={{ fontSize: '0.83rem', color: 'rgba(255,255,255,0.9)', lineHeight: 1.45, mt: 0.2, wordBreak: 'break-word' }}>
          {toast.message}
        </Typography>
      </Box>

      {/* close */}
      <IconButton
        size="small" onClick={onClose}
        sx={{ position: 'absolute', top: 8, right: 8, color: 'rgba(255,255,255,0.75)', '&:hover': { color: '#fff', bgcolor: 'rgba(255,255,255,0.15)' } }}
      >
        <CloseRoundedIcon sx={{ fontSize: 18 }} />
      </IconButton>

      {/* countdown progress */}
      <Box
        sx={{
          position: 'absolute', left: 0, bottom: 0, height: 3, bgcolor: 'rgba(255,255,255,0.55)',
          animation: `toastShrink ${toast.duration}ms linear forwards`,
          '@keyframes toastShrink': { from: { width: '100%' }, to: { width: '0%' } },
        }}
      />
    </Box>
  );
}

export function useToast(): ToastApi {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
