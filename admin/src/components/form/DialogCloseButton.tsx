import { IconButton } from '@mui/material';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

/**
 * Standard close (X) button pinned to the top-right corner of any Dialog.
 * Render as a direct child of <Dialog> so it floats over the Paper.
 */
export default function DialogCloseButton({ onClose }: { onClose: () => void }) {
  return (
    <IconButton
      aria-label="Close"
      onClick={onClose}
      sx={{
        position: 'absolute',
        top: 10,
        right: 10,
        zIndex: 2,
        color: 'rgba(0,0,0,0.5)',
        bgcolor: 'rgba(0,0,0,0.04)',
        width: 34,
        height: 34,
        '&:hover': { bgcolor: 'rgba(192,57,43,0.12)', color: '#C0392B' },
      }}
    >
      <CloseRoundedIcon sx={{ fontSize: 20 }} />
    </IconButton>
  );
}
