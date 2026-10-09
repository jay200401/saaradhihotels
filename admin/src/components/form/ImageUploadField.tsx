import { useRef, useState } from 'react';
import { Box, Button, CircularProgress, IconButton, Typography } from '@mui/material';
import CloudUploadRoundedIcon from '@mui/icons-material/CloudUploadRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ImageRoundedIcon from '@mui/icons-material/ImageRounded';
import { uploadAdminApiCalls } from '../../api';
import { errorMessage } from '../../api/errorMessage';
import { useToast } from '../feedback/ToastProvider';

interface Props {
  label?: string;
  value?: string;
  onChange: (url: string | undefined) => void;
  height?: number;
}

export default function ImageUploadField({ label = 'Image', value, onChange, height = 170 }: Props) {
  const toast = useToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setUploading(true);
    try {
      const { url } = await uploadAdminApiCalls.image(file);
      onChange(url);
      toast.success(`Image "${file.name}" uploaded.`);
    } catch (err) {
      toast.error(errorMessage(err, 'Image upload failed.'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <Box>
      <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mb: 0.75 }}>{label}</Typography>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => handleFile(e.target.files?.[0])}
      />
      {value ? (
        <Box sx={{ position: 'relative', borderRadius: 2, overflow: 'hidden', border: '1px solid rgba(0,0,0,0.1)', height }}>
          <Box component="img" src={value} alt="preview" sx={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }} />
          <Box sx={{ position: 'absolute', top: 6, right: 6, display: 'flex', gap: 0.5 }}>
            <IconButton size="small" onClick={() => inputRef.current?.click()} sx={{ bgcolor: 'rgba(255,255,255,0.9)', '&:hover': { bgcolor: '#fff' } }}>
              <CloudUploadRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
            <IconButton size="small" onClick={() => onChange(undefined)} sx={{ bgcolor: 'rgba(255,255,255,0.9)', color: '#C0392B', '&:hover': { bgcolor: '#fff' } }}>
              <DeleteOutlineRoundedIcon sx={{ fontSize: 18 }} />
            </IconButton>
          </Box>
          {uploading && (
            <Box sx={{ position: 'absolute', inset: 0, bgcolor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <CircularProgress size={26} sx={{ color: '#fff' }} />
            </Box>
          )}
        </Box>
      ) : (
        <Box
          onClick={() => !uploading && inputRef.current?.click()}
          sx={{
            height, borderRadius: 2, border: '2px dashed rgba(0,0,0,0.16)', cursor: 'pointer',
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1,
            color: 'text.secondary', bgcolor: 'rgba(0,0,0,0.015)',
            '&:hover': { borderColor: '#6B1315', color: '#6B1315', bgcolor: 'rgba(107,19,21,0.03)' },
          }}
        >
          {uploading ? <CircularProgress size={26} sx={{ color: '#6B1315' }} /> : <ImageRoundedIcon sx={{ fontSize: 34, opacity: 0.5 }} />}
          <Button component="span" size="small" startIcon={<CloudUploadRoundedIcon />} sx={{ pointerEvents: 'none' }}>
            {uploading ? 'Uploading…' : 'Upload image'}
          </Button>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>JPG, PNG, WebP · max 5 MB</Typography>
        </Box>
      )}
    </Box>
  );
}
