import { Box, CircularProgress } from '@mui/material';

export default function LoadingSpinner({ fullScreen = true }: { fullScreen?: boolean }) {
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="center"
      minHeight={fullScreen ? '60vh' : 100}
    >
      <CircularProgress color="primary" />
    </Box>
  );
}
