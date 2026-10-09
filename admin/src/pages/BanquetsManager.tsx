import {
  Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  FormControl, InputLabel, MenuItem, Paper, Select, Stack, Table, TableBody, TableCell,
  TableHead, TableRow, Tab, Tabs, TextField, Typography, Grid, Divider, IconButton, Tooltip,
  FormControlLabel, Switch,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import CelebrationRoundedIcon from '@mui/icons-material/CelebrationRounded';
import PeopleAltRoundedIcon from '@mui/icons-material/PeopleAltRounded';
import DownloadRoundedIcon from '@mui/icons-material/DownloadRounded';
import PrintRoundedIcon from '@mui/icons-material/PrintRounded';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { banquetAdminApiCalls, settingsAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import { useConfirm } from '../components/feedback/ConfirmProvider';
import DialogCloseButton from '../components/form/DialogCloseButton';
import ImageUploadField from '../components/form/ImageUploadField';
import StringListEditor from '../components/form/StringListEditor';
import CustomFieldsEditor, { CustomField } from '../components/form/CustomFieldsEditor';
import TimeSlotEditor, { TimeSlot } from '../components/form/TimeSlotEditor';
import ViewToggle, { useViewMode } from '../components/common/ViewToggle';
import { downloadBookingInvoice, printBookingInvoice } from '../utils/invoice';
import dayjs from 'dayjs';

const BOOKING_STATUSES = ['ENQUIRED', 'PROPOSAL_SENT', 'HOLD', 'CONFIRMED', 'CANCELLED', 'COMPLETED'];
const INQUIRY_STATUSES = ['NEW', 'CONTACTED', 'QUALIFIED', 'CONVERTED', 'LOST'];
const VENUE_TYPES = ['INDOOR', 'OUTDOOR', 'ROOFTOP', 'LAWN'];
const ALCOHOL_POLICIES = ['NOT_PERMITTED', 'BYO_WITH_PERMIT', 'IN_HOUSE_BAR'];
const CUISINE_TYPES = ['VEG', 'NON_VEG', 'BOTH'];
const SERVICE_STYLES = ['BUFFET', 'PLATED', 'LIVE_COUNTERS'];
const STATUS_COLOR: Record<string, any> = {
  ENQUIRED: 'info', PROPOSAL_SENT: 'warning', HOLD: 'warning', CONFIRMED: 'success',
  CANCELLED: 'error', COMPLETED: 'default', NEW: 'info', CONTACTED: 'warning', QUALIFIED: 'primary', CONVERTED: 'success', LOST: 'error',
};

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const num = (s: string): number | undefined => (s === '' || s == null ? undefined : Number(s));

interface HallForm {
  name: string; slug: string; description: string;
  capacityMin: string; capacityMax: string; basePrice: string; perHeadPrice: string;
  coverImage?: string; galleryUrls: string[];
  availableTimeSlots: TimeSlot[];
  venueType: string; floorAreaSqft: string; parkingCapacity: string;
  amenities: string[]; suitedFor: string[];
  decorIncluded: boolean; inHouseCateringOnly: boolean; alcoholPolicy: string;
  securityDepositAmount: string; noiseCutoffTime: string;
  cancellationPolicy: string; advancePercentageRequired: string; policyNotes: string;
  isActive: boolean; customFields: CustomField[];
}

const emptyHallForm = (): HallForm => ({
  name: '', slug: '', description: '', capacityMin: '', capacityMax: '', basePrice: '', perHeadPrice: '',
  coverImage: undefined, galleryUrls: [], availableTimeSlots: [],
  venueType: 'INDOOR', floorAreaSqft: '', parkingCapacity: '', amenities: [], suitedFor: [],
  decorIncluded: false, inHouseCateringOnly: true, alcoholPolicy: 'NOT_PERMITTED',
  securityDepositAmount: '', noiseCutoffTime: '', cancellationPolicy: '', advancePercentageRequired: '25', policyNotes: '',
  isActive: true, customFields: [],
});

interface PackageForm {
  hallId: string; name: string; description: string; perHeadPrice: string; minGuests: string;
  cuisineType: string; serviceStyle: string; courseCount: string;
  includedItems: string[]; liveCounters: string[]; desserts: string[]; beveragesIncluded: boolean;
  notes: string; isActive: boolean; customFields: CustomField[];
}

const emptyPackageForm = (): PackageForm => ({
  hallId: '', name: '', description: '', perHeadPrice: '', minGuests: '',
  cuisineType: 'BOTH', serviceStyle: 'BUFFET', courseCount: '',
  includedItems: [], liveCounters: [], desserts: [], beveragesIncluded: false,
  notes: '', isActive: true, customFields: [],
});

export default function BanquetsManager() {
  const qc = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const [tab, setTab] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState<any>(null);
  const [dialogType, setDialogType] = useState<'booking' | 'inquiry' | null>(null);
  const [nextStatus, setNextStatus] = useState('');
  const [note, setNote] = useState('');
  const [view, setView] = useViewMode('banquets', 'table');

  const [hallDialog, setHallDialog] = useState<{ open: boolean; editing?: any }>({ open: false });
  const [hallForm, setHallForm] = useState<HallForm>(emptyHallForm());
  const [pkgDialog, setPkgDialog] = useState<{ open: boolean; editing?: any }>({ open: false });
  const [pkgForm, setPkgForm] = useState<PackageForm>(emptyPackageForm());

  const { data: bookings = [], isLoading: bLoading } = useQuery({ queryKey: ['admin-banquet-bookings', statusFilter], queryFn: () => banquetAdminApiCalls.bookings(statusFilter ? { status: statusFilter } : undefined) });
  const { data: inquiries = [], isLoading: iLoading } = useQuery({ queryKey: ['admin-banquet-inquiries', statusFilter], queryFn: () => banquetAdminApiCalls.inquiries(statusFilter ? { status: statusFilter } : undefined) });
  const { data: halls = [], isLoading: hLoading } = useQuery({ queryKey: ['admin-banquet-halls'], queryFn: banquetAdminApiCalls.halls });
  const { data: packages = [], isLoading: pLoading } = useQuery({ queryKey: ['admin-banquet-packages'], queryFn: banquetAdminApiCalls.packages });
  const { data: settings } = useQuery({ queryKey: ['admin-settings'], queryFn: settingsAdminApiCalls.get, staleTime: 5 * 60 * 1000 });

  const updateBookingMutation = useMutation({
    mutationFn: () => banquetAdminApiCalls.updateBookingStatus(selected._id, nextStatus, note || undefined),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banquet-bookings'] });
      toast.success(`${selected.packageName} booking → ${nextStatus.replace(/_/g, ' ')}.`);
      setSelected(null); setDialogType(null); setNote('');
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const updateInquiryMutation = useMutation({
    mutationFn: () => banquetAdminApiCalls.updateInquiryStatus(selected._id, nextStatus),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-banquet-inquiries'] });
      toast.success(`Inquiry from ${selected.name} → ${nextStatus.replace(/_/g, ' ')}.`);
      setSelected(null); setDialogType(null);
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  async function handleSave() {
    if (dialogType === 'booking' && nextStatus === 'CANCELLED') {
      const ok = await confirm({
        title: 'Cancel this booking?',
        message: <>The <strong>{selected.packageName}</strong> booking for {selected.guestCount} guests on {dayjs(selected.date).format('DD MMM YYYY')} will be cancelled.</>,
        confirmText: 'Cancel booking', tone: 'danger',
      });
      if (!ok) return;
    }
    if (dialogType === 'booking') updateBookingMutation.mutate();
    else updateInquiryMutation.mutate();
  }

  // ── Halls CRUD ──────────────────────────────────────────────────────────
  function openHall(hall?: any) {
    if (hall) {
      setHallForm({
        name: hall.name ?? '', slug: hall.slug ?? '', description: hall.description ?? '',
        capacityMin: hall.capacityMin?.toString() ?? '', capacityMax: hall.capacityMax?.toString() ?? '',
        basePrice: hall.basePrice?.toString() ?? '', perHeadPrice: hall.perHeadPrice?.toString() ?? '',
        coverImage: hall.images?.[0], galleryUrls: hall.images?.slice(1) ?? [],
        availableTimeSlots: hall.availableTimeSlots ?? [],
        venueType: hall.venueType ?? 'INDOOR', floorAreaSqft: hall.floorAreaSqft?.toString() ?? '', parkingCapacity: hall.parkingCapacity?.toString() ?? '',
        amenities: hall.amenities ?? [], suitedFor: hall.suitedFor ?? [],
        decorIncluded: !!hall.decorIncluded, inHouseCateringOnly: hall.inHouseCateringOnly !== false, alcoholPolicy: hall.alcoholPolicy ?? 'NOT_PERMITTED',
        securityDepositAmount: hall.securityDepositAmount?.toString() ?? '', noiseCutoffTime: hall.noiseCutoffTime ?? '',
        cancellationPolicy: hall.policies?.cancellationPolicy ?? '', advancePercentageRequired: hall.policies?.advancePercentageRequired?.toString() ?? '25',
        policyNotes: hall.policies?.notes ?? '', isActive: hall.isActive !== false, customFields: hall.customFields ?? [],
      });
    } else setHallForm(emptyHallForm());
    setHallDialog({ open: true, editing: hall });
  }

  const hallMutation = useMutation({
    mutationFn: (payload: any) => hallDialog.editing
      ? banquetAdminApiCalls.updateHall(hallDialog.editing._id, payload)
      : banquetAdminApiCalls.createHall(payload),
    onSuccess: (_res, payload: any) => {
      qc.invalidateQueries({ queryKey: ['admin-banquet-halls'] });
      toast.success(`Hall "${payload.name}" ${hallDialog.editing ? 'updated' : 'created'}.`);
      setHallDialog({ open: false });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const deleteHallMutation = useMutation({
    mutationFn: ({ id }: { id: string; name: string }) => banquetAdminApiCalls.deleteHall(id),
    onSuccess: (_res, vars) => { qc.invalidateQueries({ queryKey: ['admin-banquet-halls'] }); toast.success(`Hall "${vars.name}" deleted.`); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function submitHall() {
    if (!hallForm.name || !hallForm.slug || !hallForm.capacityMin || !hallForm.capacityMax || !hallForm.basePrice || !hallForm.perHeadPrice) {
      toast.error('Name, slug, capacity and pricing are required.'); return;
    }
    const images = [hallForm.coverImage, ...hallForm.galleryUrls].filter(Boolean) as string[];
    hallMutation.mutate({
      name: hallForm.name, slug: hallForm.slug, description: hallForm.description || undefined,
      capacityMin: Number(hallForm.capacityMin), capacityMax: Number(hallForm.capacityMax),
      basePrice: Number(hallForm.basePrice), perHeadPrice: Number(hallForm.perHeadPrice),
      images, availableTimeSlots: hallForm.availableTimeSlots.filter((s) => s.label && s.startTime && s.endTime),
      venueType: hallForm.venueType, floorAreaSqft: num(hallForm.floorAreaSqft), parkingCapacity: num(hallForm.parkingCapacity),
      amenities: hallForm.amenities, suitedFor: hallForm.suitedFor,
      decorIncluded: hallForm.decorIncluded, inHouseCateringOnly: hallForm.inHouseCateringOnly, alcoholPolicy: hallForm.alcoholPolicy,
      securityDepositAmount: num(hallForm.securityDepositAmount), noiseCutoffTime: hallForm.noiseCutoffTime || undefined,
      policies: {
        cancellationPolicy: hallForm.cancellationPolicy || undefined,
        advancePercentageRequired: num(hallForm.advancePercentageRequired) ?? 25,
        notes: hallForm.policyNotes || undefined,
      },
      isActive: hallForm.isActive, customFields: hallForm.customFields.filter((f) => f.label.trim()),
    });
  }

  async function handleDeleteHall(hall: any) {
    const ok = await confirm({ title: 'Delete hall?', message: <>Remove <strong>{hall.name}</strong>? Existing bookings referencing it will keep their snapshot data.</>, confirmText: 'Delete hall', tone: 'danger' });
    if (ok) deleteHallMutation.mutate({ id: hall._id, name: hall.name });
  }

  // ── Packages CRUD ───────────────────────────────────────────────────────
  function openPkg(pkg?: any) {
    if (pkg) {
      setPkgForm({
        hallId: pkg.hallId?._id ?? pkg.hallId ?? '', name: pkg.name ?? '', description: pkg.description ?? '',
        perHeadPrice: pkg.perHeadPrice?.toString() ?? '', minGuests: pkg.minGuests?.toString() ?? '',
        cuisineType: pkg.cuisineType ?? 'BOTH', serviceStyle: pkg.serviceStyle ?? 'BUFFET', courseCount: pkg.courseCount?.toString() ?? '',
        includedItems: pkg.includedItems ?? [], liveCounters: pkg.liveCounters ?? [], desserts: pkg.desserts ?? [],
        beveragesIncluded: !!pkg.beveragesIncluded, notes: pkg.notes ?? '', isActive: pkg.isActive !== false, customFields: pkg.customFields ?? [],
      });
    } else setPkgForm(emptyPackageForm());
    setPkgDialog({ open: true, editing: pkg });
  }

  const pkgMutation = useMutation({
    mutationFn: (payload: any) => pkgDialog.editing
      ? banquetAdminApiCalls.updatePackage(pkgDialog.editing._id, payload)
      : banquetAdminApiCalls.createPackage(payload),
    onSuccess: (_res, payload: any) => {
      qc.invalidateQueries({ queryKey: ['admin-banquet-packages'] });
      toast.success(`Package "${payload.name}" ${pkgDialog.editing ? 'updated' : 'created'} · ₹${payload.perHeadPrice}/head.`);
      setPkgDialog({ open: false });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const deletePkgMutation = useMutation({
    mutationFn: ({ id }: { id: string; name: string }) => banquetAdminApiCalls.deletePackage(id),
    onSuccess: (_res, vars) => { qc.invalidateQueries({ queryKey: ['admin-banquet-packages'] }); toast.success(`Package "${vars.name}" deleted.`); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function submitPkg() {
    if (!pkgForm.name || pkgForm.perHeadPrice === '') { toast.error('Name and per-head price are required.'); return; }
    pkgMutation.mutate({
      hallId: pkgForm.hallId || undefined, name: pkgForm.name, description: pkgForm.description || undefined,
      perHeadPrice: Number(pkgForm.perHeadPrice), minGuests: num(pkgForm.minGuests),
      cuisineType: pkgForm.cuisineType, serviceStyle: pkgForm.serviceStyle, courseCount: num(pkgForm.courseCount),
      includedItems: pkgForm.includedItems, liveCounters: pkgForm.liveCounters, desserts: pkgForm.desserts,
      beveragesIncluded: pkgForm.beveragesIncluded, notes: pkgForm.notes || undefined,
      isActive: pkgForm.isActive, customFields: pkgForm.customFields.filter((f) => f.label.trim()),
    });
  }

  async function handleDeletePkg(pkg: any) {
    const ok = await confirm({ title: 'Delete package?', message: <>Remove <strong>{pkg.name}</strong> package template?</>, confirmText: 'Delete package', tone: 'danger' });
    if (ok) deletePkgMutation.mutate({ id: pkg._id, name: pkg.name });
  }

  const hallName = (pkg: any) => halls.find((h: any) => h._id === (pkg.hallId?._id ?? pkg.hallId))?.name ?? 'All venues';

  return (
    <Box>
      <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem', mb: 3 }}>Bookings, inquiries, halls and package templates in one place.</Typography>
      <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Bookings" />
        <Tab label="Inquiries" />
        <Tab label={`Halls (${(halls as any[]).length})`} />
        <Tab label={`Packages (${(packages as any[]).length})`} />
      </Tabs>

      {(tab === 0 || tab === 1) && (
        <Stack direction="row" spacing={2} mb={3} alignItems="center">
          <FormControl size="small" sx={{ minWidth: 180 }}>
            <InputLabel>Status</InputLabel>
            <Select label="Status" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <MenuItem value="">All</MenuItem>
              {(tab === 0 ? BOOKING_STATUSES : INQUIRY_STATUSES).map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
          <Button variant="outlined" onClick={() => setStatusFilter('')}>Clear</Button>
          <Box sx={{ ml: 'auto' }}><ViewToggle value={view} onChange={setView} /></Box>
        </Stack>
      )}

      {tab === 0 && (
        bLoading ? <CircularProgress /> : !(bookings as any[]).length ? (
          <Paper sx={{ p: 6, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>No bookings</Paper>
        ) : view === 'table' ? (
          <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
            <Table size="small">
              <TableHead><TableRow><TableCell>Date</TableCell><TableCell>Package</TableCell><TableCell>Guests</TableCell><TableCell>Total</TableCell><TableCell>Status</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
              <TableBody>
                {(bookings as any[]).map((b: any) => (
                  <TableRow key={b._id} hover>
                    <TableCell>{dayjs(b.date).format('DD/MM/YYYY')} · {b.timeSlotLabel}</TableCell>
                    <TableCell>{b.packageName}</TableCell>
                    <TableCell>{b.guestCount}</TableCell>
                    <TableCell>₹{b.totalAmount?.toLocaleString('en-IN')}</TableCell>
                    <TableCell><Chip label={b.status} color={STATUS_COLOR[b.status] ?? 'default'} size="small" /></TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      <Button size="small" onClick={() => { setSelected(b); setDialogType('booking'); setNextStatus(''); }}>Update</Button>
                      <Tooltip title="Print invoice"><IconButton size="small" onClick={() => printBookingInvoice(b, settings)}><PrintRoundedIcon sx={{ fontSize: 17 }} /></IconButton></Tooltip>
                      <Tooltip title="Download invoice"><IconButton size="small" onClick={() => downloadBookingInvoice(b, settings)}><DownloadRoundedIcon sx={{ fontSize: 17 }} /></IconButton></Tooltip>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {(bookings as any[]).map((b: any) => (
              <Grid item xs={12} sm={6} md={4} key={b._id}>
                <Paper sx={{ p: 2.5, borderRadius: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                    <Typography fontWeight={700}>{b.packageName}</Typography>
                    <Chip label={b.status} color={STATUS_COLOR[b.status] ?? 'default'} size="small" />
                  </Box>
                  <Typography variant="body2" color="text.secondary">{dayjs(b.date).format('DD MMM YYYY')} · {b.timeSlotLabel}</Typography>
                  <Typography variant="body2" sx={{ mt: 0.5 }}>{b.guestCount} guests · <b>₹{b.totalAmount?.toLocaleString('en-IN')}</b></Typography>
                  <Divider sx={{ my: 1 }} />
                  <Box display="flex" justifyContent="flex-end" alignItems="center" gap={0.5}>
                    <Tooltip title="Print invoice"><IconButton size="small" onClick={() => printBookingInvoice(b, settings)}><PrintRoundedIcon sx={{ fontSize: 17 }} /></IconButton></Tooltip>
                    <Tooltip title="Download invoice"><IconButton size="small" onClick={() => downloadBookingInvoice(b, settings)}><DownloadRoundedIcon sx={{ fontSize: 17 }} /></IconButton></Tooltip>
                    <Button size="small" variant="outlined" onClick={() => { setSelected(b); setDialogType('booking'); setNextStatus(''); }}>Update</Button>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )
      )}

      {tab === 1 && (
        iLoading ? <CircularProgress /> : !(inquiries as any[]).length ? (
          <Paper sx={{ p: 6, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>No inquiries</Paper>
        ) : view === 'table' ? (
          <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
            <Table size="small">
              <TableHead><TableRow><TableCell>Name</TableCell><TableCell>Phone</TableCell><TableCell>Guests</TableCell><TableCell>Status</TableCell><TableCell>Date</TableCell><TableCell>Action</TableCell></TableRow></TableHead>
              <TableBody>
                {(inquiries as any[]).map((inq: any) => (
                  <TableRow key={inq._id} hover>
                    <TableCell>{inq.name}</TableCell>
                    <TableCell>{inq.phone}</TableCell>
                    <TableCell>{inq.guestEstimate}</TableCell>
                    <TableCell><Chip label={inq.status} color={STATUS_COLOR[inq.status] ?? 'default'} size="small" /></TableCell>
                    <TableCell>{inq.preferredDate ? dayjs(inq.preferredDate).format('DD/MM') : '—'}</TableCell>
                    <TableCell><Button size="small" onClick={() => { setSelected(inq); setDialogType('inquiry'); setNextStatus(''); }}>Update</Button></TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Paper>
        ) : (
          <Grid container spacing={2}>
            {(inquiries as any[]).map((inq: any) => (
              <Grid item xs={12} sm={6} md={4} key={inq._id}>
                <Paper sx={{ p: 2.5, borderRadius: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={0.5}>
                    <Typography fontWeight={700}>{inq.name}</Typography>
                    <Chip label={inq.status} color={STATUS_COLOR[inq.status] ?? 'default'} size="small" />
                  </Box>
                  <Typography variant="body2" color="text.secondary">{inq.phone} · {inq.guestEstimate} guests</Typography>
                  {inq.preferredDate && <Typography variant="caption" color="text.secondary">Preferred: {dayjs(inq.preferredDate).format('DD MMM')}</Typography>}
                  <Divider sx={{ my: 1 }} />
                  <Box display="flex" justifyContent="flex-end"><Button size="small" variant="outlined" onClick={() => { setSelected(inq); setDialogType('inquiry'); setNextStatus(''); }}>Update</Button></Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        )
      )}

      {/* ── Halls ──────────────────────────────────────────────────────── */}
      {tab === 2 && (
        <Box>
          <Box display="flex" justifyContent="flex-end" mb={2}>
            <Button startIcon={<AddIcon />} variant="contained" onClick={() => openHall()}>Add Hall</Button>
          </Box>
          {hLoading ? <CircularProgress /> : !(halls as any[]).length ? (
            <Paper sx={{ p: 6, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>No banquet halls yet.</Paper>
          ) : (
            <Grid container spacing={2}>
              {(halls as any[]).map((h: any) => (
                <Grid item xs={12} sm={6} md={4} key={h._id}>
                  <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
                    <Box sx={{ height: 130, bgcolor: '#3D0608', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {h.images?.[0] ? (
                        <Box component="img" src={h.images[0]} alt={h.name} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : <CelebrationRoundedIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 40 }} />}
                      <Chip label={h.venueType ?? 'INDOOR'} size="small" sx={{ position: 'absolute', top: 8, left: 8, bgcolor: 'rgba(255,255,255,0.9)', fontWeight: 700, height: 20, fontSize: '0.62rem' }} />
                      {!h.isActive && <Chip label="Inactive" size="small" color="error" sx={{ position: 'absolute', top: 8, right: 8, height: 20, fontSize: '0.62rem' }} />}
                    </Box>
                    <Box sx={{ p: 2 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={0.5}>
                        <Typography fontWeight={700}>{h.name}</Typography>
                        <Box sx={{ flexShrink: 0 }}>
                          <IconButton size="small" onClick={() => openHall(h)}><EditIcon fontSize="small" /></IconButton>
                          <IconButton size="small" color="error" onClick={() => handleDeleteHall(h)}><DeleteIcon fontSize="small" /></IconButton>
                        </Box>
                      </Box>
                      <Typography variant="caption" color="text.secondary" display="flex" alignItems="center" gap={0.5}>
                        <PeopleAltRoundedIcon sx={{ fontSize: 14 }} /> {h.capacityMin}–{h.capacityMax} guests
                      </Typography>
                      <Typography variant="body2" sx={{ mt: 0.5 }}>Base ₹{h.basePrice?.toLocaleString('en-IN')} · ₹{h.perHeadPrice}/head</Typography>
                      {h.amenities?.length > 0 && (
                        <Box display="flex" gap={0.5} flexWrap="wrap" mt={1}>
                          {h.amenities.slice(0, 3).map((a: string) => <Chip key={a} label={a} size="small" variant="outlined" sx={{ height: 18, fontSize: '0.6rem' }} />)}
                          {h.amenities.length > 3 && <Chip label={`+${h.amenities.length - 3}`} size="small" sx={{ height: 18, fontSize: '0.6rem' }} />}
                        </Box>
                      )}
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          )}
        </Box>
      )}

      {/* ── Packages ───────────────────────────────────────────────────── */}
      {tab === 3 && (
        <Box>
          <Box display="flex" justifyContent="flex-end" mb={2}>
            <Button startIcon={<AddIcon />} variant="contained" onClick={() => openPkg()}>Add Package</Button>
          </Box>
          {pLoading ? <CircularProgress /> : !(packages as any[]).length ? (
            <Paper sx={{ p: 6, textAlign: 'center', color: 'text.secondary', borderRadius: 2 }}>No package templates yet.</Paper>
          ) : (
            <Stack spacing={2}>
              {(packages as any[]).map((p: any) => (
                <Paper key={p._id} sx={{ p: 2.5, borderRadius: 2 }}>
                  <Box display="flex" justifyContent="space-between" alignItems="flex-start">
                    <Box>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography fontWeight={700}>{p.name}</Typography>
                        {!p.isActive && <Chip label="Inactive" size="small" color="error" sx={{ height: 18, fontSize: '0.6rem' }} />}
                      </Box>
                      <Typography variant="caption" color="text.secondary">{hallName(p)} · {p.cuisineType} · {p.serviceStyle?.replace('_', ' ')}{p.minGuests ? ` · min ${p.minGuests} guests` : ''}</Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography fontWeight={700} color="primary" sx={{ whiteSpace: 'nowrap' }}>₹{p.perHeadPrice}/person</Typography>
                      <IconButton size="small" onClick={() => openPkg(p)}><EditIcon fontSize="small" /></IconButton>
                      <IconButton size="small" color="error" onClick={() => handleDeletePkg(p)}><DeleteIcon fontSize="small" /></IconButton>
                    </Box>
                  </Box>
                  {p.includedItems?.length > 0 && <Typography variant="caption" color="text.secondary" display="block" mt={0.5}>{p.includedItems.join(' · ')}</Typography>}
                </Paper>
              ))}
            </Stack>
          )}
        </Box>
      )}

      {/* ── Booking / Inquiry status dialog ───────────────────────────── */}
      <Dialog open={Boolean(selected && dialogType)} onClose={() => { setSelected(null); setDialogType(null); }} maxWidth="xs" fullWidth PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => { setSelected(null); setDialogType(null); }} />
        <DialogTitle sx={{ pr: 6 }}>Update {dialogType === 'booking' ? 'Booking' : 'Inquiry'} Status</DialogTitle>
        <DialogContent>
          <FormControl fullWidth sx={{ mt: 1, mb: 2 }}>
            <InputLabel>New Status</InputLabel>
            <Select label="New Status" value={nextStatus} onChange={(e) => setNextStatus(e.target.value)}>
              {(dialogType === 'booking' ? BOOKING_STATUSES : INQUIRY_STATUSES).map((s) => <MenuItem key={s} value={s}>{s}</MenuItem>)}
            </Select>
          </FormControl>
          {dialogType === 'booking' && (
            <TextField label="Note (optional)" fullWidth value={note} onChange={(e) => setNote(e.target.value)} />
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => { setSelected(null); setDialogType(null); }}>Cancel</Button>
          <Button variant="contained" onClick={handleSave} disabled={!nextStatus}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* ── Hall create/edit dialog ────────────────────────────────────── */}
      <Dialog open={hallDialog.open} onClose={() => setHallDialog({ open: false })} fullWidth maxWidth="md" PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setHallDialog({ open: false })} />
        <DialogTitle sx={{ pr: 6 }}>{hallDialog.editing ? 'Edit Hall' : 'New Banquet Hall'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            <Grid item xs={12} md={5}>
              <ImageUploadField label="Cover photo" value={hallForm.coverImage} onChange={(url) => setHallForm((f) => ({ ...f, coverImage: url }))} height={180} />
              <Box mt={2}>
                <StringListEditor label="Additional gallery image URLs" variant="rows" values={hallForm.galleryUrls}
                  onChange={(v) => setHallForm((f) => ({ ...f, galleryUrls: v }))} placeholder="https://…" />
              </Box>
              <Stack sx={{ mt: 2 }}>
                <FormControlLabel control={<Switch checked={hallForm.isActive} onChange={(e) => setHallForm((f) => ({ ...f, isActive: e.target.checked }))} />} label="Active / bookable" />
                <FormControlLabel control={<Switch checked={hallForm.decorIncluded} onChange={(e) => setHallForm((f) => ({ ...f, decorIncluded: e.target.checked }))} />} label="Basic décor included" />
                <FormControlLabel control={<Switch checked={hallForm.inHouseCateringOnly} onChange={(e) => setHallForm((f) => ({ ...f, inHouseCateringOnly: e.target.checked }))} />} label="In-house catering only" />
              </Stack>
            </Grid>

            <Grid item xs={12} md={7}>
              <Stack spacing={2}>
                <TextField label="Name" fullWidth value={hallForm.name}
                  onChange={(e) => setHallForm((f) => ({ ...f, name: e.target.value, slug: f.slug || slugify(e.target.value) }))} />
                <TextField label="Slug" fullWidth value={hallForm.slug} onChange={(e) => setHallForm((f) => ({ ...f, slug: e.target.value }))} />
                <TextField label="Description" fullWidth multiline rows={2} value={hallForm.description} onChange={(e) => setHallForm((f) => ({ ...f, description: e.target.value }))} />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField label="Min Capacity" type="number" fullWidth value={hallForm.capacityMin} onChange={(e) => setHallForm((f) => ({ ...f, capacityMin: e.target.value }))} />
                  <TextField label="Max Capacity" type="number" fullWidth value={hallForm.capacityMax} onChange={(e) => setHallForm((f) => ({ ...f, capacityMax: e.target.value }))} />
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField label="Base Price (₹)" type="number" fullWidth value={hallForm.basePrice} onChange={(e) => setHallForm((f) => ({ ...f, basePrice: e.target.value }))} />
                  <TextField label="Per Head Price (₹)" type="number" fullWidth value={hallForm.perHeadPrice} onChange={(e) => setHallForm((f) => ({ ...f, perHeadPrice: e.target.value }))} />
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <FormControl fullWidth>
                    <InputLabel>Venue Type</InputLabel>
                    <Select label="Venue Type" value={hallForm.venueType} onChange={(e) => setHallForm((f) => ({ ...f, venueType: e.target.value }))}>
                      {VENUE_TYPES.map((v) => <MenuItem key={v} value={v}>{v}</MenuItem>)}
                    </Select>
                  </FormControl>
                  <FormControl fullWidth>
                    <InputLabel>Alcohol Policy</InputLabel>
                    <Select label="Alcohol Policy" value={hallForm.alcoholPolicy} onChange={(e) => setHallForm((f) => ({ ...f, alcoholPolicy: e.target.value }))}>
                      {ALCOHOL_POLICIES.map((v) => <MenuItem key={v} value={v}>{v.replace(/_/g, ' ')}</MenuItem>)}
                    </Select>
                  </FormControl>
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField label="Floor Area (sqft)" type="number" fullWidth value={hallForm.floorAreaSqft} onChange={(e) => setHallForm((f) => ({ ...f, floorAreaSqft: e.target.value }))} />
                  <TextField label="Parking Capacity (cars)" type="number" fullWidth value={hallForm.parkingCapacity} onChange={(e) => setHallForm((f) => ({ ...f, parkingCapacity: e.target.value }))} />
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField label="Security Deposit (₹)" type="number" fullWidth value={hallForm.securityDepositAmount} onChange={(e) => setHallForm((f) => ({ ...f, securityDepositAmount: e.target.value }))} />
                  <TextField label="Noise Cutoff Time" placeholder="e.g. 11:00 PM" fullWidth value={hallForm.noiseCutoffTime} onChange={(e) => setHallForm((f) => ({ ...f, noiseCutoffTime: e.target.value }))} />
                </Box>
              </Stack>
            </Grid>

            <Grid item xs={12}><Divider><Chip label="Amenities & Suitability" size="small" /></Divider></Grid>
            <Grid item xs={12} md={6}>
              <StringListEditor label="Amenities" values={hallForm.amenities} onChange={(v) => setHallForm((f) => ({ ...f, amenities: v }))} placeholder="e.g. Valet Parking" />
            </Grid>
            <Grid item xs={12} md={6}>
              <StringListEditor label="Suited for (event types)" values={hallForm.suitedFor} onChange={(v) => setHallForm((f) => ({ ...f, suitedFor: v }))} placeholder="e.g. Weddings" />
            </Grid>

            <Grid item xs={12}><Divider><Chip label="Time Slots & Policies" size="small" /></Divider></Grid>
            <Grid item xs={12}>
              <TimeSlotEditor slots={hallForm.availableTimeSlots} onChange={(v) => setHallForm((f) => ({ ...f, availableTimeSlots: v }))} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Advance Required (%)" type="number" fullWidth value={hallForm.advancePercentageRequired} onChange={(e) => setHallForm((f) => ({ ...f, advancePercentageRequired: e.target.value }))} />
            </Grid>
            <Grid item xs={12} sm={6}>
              <TextField label="Cancellation Policy" fullWidth value={hallForm.cancellationPolicy} onChange={(e) => setHallForm((f) => ({ ...f, cancellationPolicy: e.target.value }))} />
            </Grid>
            <Grid item xs={12}>
              <TextField label="Additional policy notes" fullWidth multiline rows={2} value={hallForm.policyNotes} onChange={(e) => setHallForm((f) => ({ ...f, policyNotes: e.target.value }))} />
            </Grid>

            <Grid item xs={12}><Divider /></Grid>
            <Grid item xs={12}>
              <CustomFieldsEditor fields={hallForm.customFields} onChange={(cf) => setHallForm((f) => ({ ...f, customFields: cf }))} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setHallDialog({ open: false })}>Cancel</Button>
          <Button variant="contained" onClick={submitHall} disabled={hallMutation.isPending}>Save Hall</Button>
        </DialogActions>
      </Dialog>

      {/* ── Package create/edit dialog ─────────────────────────────────── */}
      <Dialog open={pkgDialog.open} onClose={() => setPkgDialog({ open: false })} fullWidth maxWidth="sm" PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setPkgDialog({ open: false })} />
        <DialogTitle sx={{ pr: 6 }}>{pkgDialog.editing ? 'Edit Package' : 'New Package Template'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <FormControl fullWidth>
              <InputLabel>Venue (leave blank for all venues)</InputLabel>
              <Select label="Venue (leave blank for all venues)" value={pkgForm.hallId} onChange={(e) => setPkgForm((f) => ({ ...f, hallId: e.target.value }))}>
                <MenuItem value="">All venues</MenuItem>
                {(halls as any[]).map((h: any) => <MenuItem key={h._id} value={h._id}>{h.name}</MenuItem>)}
              </Select>
            </FormControl>
            <TextField label="Package Name" fullWidth value={pkgForm.name} onChange={(e) => setPkgForm((f) => ({ ...f, name: e.target.value }))} />
            <TextField label="Description" fullWidth multiline rows={2} value={pkgForm.description} onChange={(e) => setPkgForm((f) => ({ ...f, description: e.target.value }))} />
            <Box sx={{ display: 'flex', gap: 2 }}>
              <TextField label="Per Head Price (₹)" type="number" fullWidth value={pkgForm.perHeadPrice} onChange={(e) => setPkgForm((f) => ({ ...f, perHeadPrice: e.target.value }))} />
              <TextField label="Minimum Guests" type="number" fullWidth value={pkgForm.minGuests} onChange={(e) => setPkgForm((f) => ({ ...f, minGuests: e.target.value }))} />
              <TextField label="Course Count" type="number" fullWidth value={pkgForm.courseCount} onChange={(e) => setPkgForm((f) => ({ ...f, courseCount: e.target.value }))} />
            </Box>
            <Box sx={{ display: 'flex', gap: 2 }}>
              <FormControl fullWidth>
                <InputLabel>Cuisine</InputLabel>
                <Select label="Cuisine" value={pkgForm.cuisineType} onChange={(e) => setPkgForm((f) => ({ ...f, cuisineType: e.target.value }))}>
                  {CUISINE_TYPES.map((v) => <MenuItem key={v} value={v}>{v.replace('_', '-')}</MenuItem>)}
                </Select>
              </FormControl>
              <FormControl fullWidth>
                <InputLabel>Service Style</InputLabel>
                <Select label="Service Style" value={pkgForm.serviceStyle} onChange={(e) => setPkgForm((f) => ({ ...f, serviceStyle: e.target.value }))}>
                  {SERVICE_STYLES.map((v) => <MenuItem key={v} value={v}>{v.replace('_', ' ')}</MenuItem>)}
                </Select>
              </FormControl>
            </Box>

            <StringListEditor label="Included items" values={pkgForm.includedItems} onChange={(v) => setPkgForm((f) => ({ ...f, includedItems: v }))} placeholder="e.g. Welcome Drink" />
            <StringListEditor label="Live counters" values={pkgForm.liveCounters} onChange={(v) => setPkgForm((f) => ({ ...f, liveCounters: v }))} placeholder="e.g. Chaat Counter" />
            <StringListEditor label="Desserts" values={pkgForm.desserts} onChange={(v) => setPkgForm((f) => ({ ...f, desserts: v }))} placeholder="e.g. Gulab Jamun" />

            <FormControlLabel control={<Switch checked={pkgForm.beveragesIncluded} onChange={(e) => setPkgForm((f) => ({ ...f, beveragesIncluded: e.target.checked }))} />} label="Beverages included" />
            <FormControlLabel control={<Switch checked={pkgForm.isActive} onChange={(e) => setPkgForm((f) => ({ ...f, isActive: e.target.checked }))} />} label="Active / offered to guests" />
            <TextField label="Internal notes" fullWidth multiline rows={2} value={pkgForm.notes} onChange={(e) => setPkgForm((f) => ({ ...f, notes: e.target.value }))} />

            <Divider />
            <CustomFieldsEditor fields={pkgForm.customFields} onChange={(cf) => setPkgForm((f) => ({ ...f, customFields: cf }))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setPkgDialog({ open: false })}>Cancel</Button>
          <Button variant="contained" onClick={submitPkg} disabled={pkgMutation.isPending}>Save Package</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
