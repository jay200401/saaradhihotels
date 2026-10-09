import {
  Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle,
  Grid, IconButton, Paper, Switch, Tab, Tabs, TextField, Typography, FormControl, InputLabel,
  MenuItem, Select, Divider, Stack, Slider, Table, TableBody, TableCell, TableHead, TableRow,
  Avatar, FormControlLabel,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import EditIcon from '@mui/icons-material/Edit';
import DeleteIcon from '@mui/icons-material/Delete';
import RestaurantMenuRoundedIcon from '@mui/icons-material/RestaurantMenuRounded';
import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { menuAdminApiCalls } from '../api';
import { errorMessage } from '../api/errorMessage';
import { useToast } from '../components/feedback/ToastProvider';
import { useConfirm } from '../components/feedback/ConfirmProvider';
import DialogCloseButton from '../components/form/DialogCloseButton';
import ImageUploadField from '../components/form/ImageUploadField';
import StringListEditor from '../components/form/StringListEditor';
import PriceRowEditor, { PriceRow } from '../components/form/PriceRowEditor';
import CustomFieldsEditor, { CustomField } from '../components/form/CustomFieldsEditor';
import ViewToggle, { useViewMode } from '../components/common/ViewToggle';

const TAG_OPTIONS = ['VEG', 'NON_VEG', 'SPICY', 'JAIN'];
const SPICE_MARKS = [
  { value: 0, label: 'None' }, { value: 1, label: 'Mild' }, { value: 2, label: 'Medium' }, { value: 3, label: 'Hot' },
];

const slugify = (s: string) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

interface ItemForm {
  categoryId: string;
  name: string;
  slug: string;
  basePrice: string;
  description: string;
  imageUrl?: string;
  tags: string[];
  spiceLevel: number;
  serves: string;
  preparationTimeMinutes: string;
  isRecommended: boolean;
  isCombo: boolean;
  isAvailable: boolean;
  ingredients: string[];
  cookingSteps: string[];
  allergens: string[];
  nutrition: { calories: string; protein: string; carbs: string; fat: string };
  chefNote: string;
  variants: PriceRow[];
  addOns: PriceRow[];
  customFields: CustomField[];
}

const emptyItemForm = (): ItemForm => ({
  categoryId: '', name: '', slug: '', basePrice: '', description: '', imageUrl: undefined,
  tags: [], spiceLevel: 0, serves: '', preparationTimeMinutes: '',
  isRecommended: false, isCombo: false, isAvailable: true,
  ingredients: [], cookingSteps: [], allergens: [],
  nutrition: { calories: '', protein: '', carbs: '', fat: '' }, chefNote: '',
  variants: [], addOns: [], customFields: [],
});

interface CatForm {
  name: string; slug: string; sortOrder: string; description: string; imageUrl?: string; customFields: CustomField[];
}
const emptyCatForm = (): CatForm => ({ name: '', slug: '', sortOrder: '', description: '', imageUrl: undefined, customFields: [] });

const num = (s: string): number | undefined => (s === '' || s == null ? undefined : Number(s));

export default function MenuManager() {
  const qc = useQueryClient();
  const toast = useToast();
  const confirm = useConfirm();
  const [tab, setTab] = useState(0);
  const [itemView, setItemView] = useViewMode('menu-items', 'grid');
  const [catView, setCatView] = useViewMode('menu-cats', 'grid');

  const [catDialog, setCatDialog] = useState<{ open: boolean; editing?: any }>({ open: false });
  const [catForm, setCatForm] = useState<CatForm>(emptyCatForm());
  const [itemDialog, setItemDialog] = useState<{ open: boolean; editing?: any }>({ open: false });
  const [form, setForm] = useState<ItemForm>(emptyItemForm());

  const { data: categories = [], isLoading: catLoading } = useQuery({ queryKey: ['admin-categories'], queryFn: menuAdminApiCalls.categories });
  const { data: items = [], isLoading: itemLoading } = useQuery({ queryKey: ['admin-items'], queryFn: menuAdminApiCalls.items });

  const setF = <K extends keyof ItemForm>(key: K, val: ItemForm[K]) => setForm((f) => ({ ...f, [key]: val }));

  function openCat(cat?: any) {
    if (cat) {
      setCatForm({
        name: cat.name ?? '', slug: cat.slug ?? '', sortOrder: cat.sortOrder?.toString() ?? '',
        description: cat.description ?? '', imageUrl: cat.imageUrl, customFields: cat.customFields ?? [],
      });
    } else {
      const nextOrder = categories.length ? Math.max(...categories.map((c: any) => c.sortOrder ?? 0)) + 1 : 1;
      setCatForm({ ...emptyCatForm(), sortOrder: String(nextOrder) });
    }
    setCatDialog({ open: true, editing: cat });
  }

  function openItem(item?: any) {
    if (item) {
      setForm({
        categoryId: item.categoryId?._id ?? item.categoryId ?? '',
        name: item.name ?? '', slug: item.slug ?? '', basePrice: item.basePrice?.toString() ?? '',
        description: item.description ?? '', imageUrl: item.imageUrl, tags: item.tags ?? [],
        spiceLevel: item.spiceLevel ?? 0, serves: item.serves?.toString() ?? '',
        preparationTimeMinutes: item.preparationTimeMinutes?.toString() ?? '',
        isRecommended: !!item.isRecommended, isCombo: !!item.isCombo, isAvailable: item.isAvailable !== false,
        ingredients: item.ingredients ?? [], cookingSteps: item.cookingSteps ?? [], allergens: item.allergens ?? [],
        nutrition: {
          calories: item.nutrition?.calories?.toString() ?? '', protein: item.nutrition?.protein?.toString() ?? '',
          carbs: item.nutrition?.carbs?.toString() ?? '', fat: item.nutrition?.fat?.toString() ?? '',
        },
        chefNote: item.chefNote ?? '',
        variants: (item.variants ?? []).map((v: any) => ({ name: v.name, amount: v.priceDelta })),
        addOns: (item.addOns ?? []).map((a: any) => ({ name: a.name, amount: a.price })),
        customFields: item.customFields ?? [],
      });
    } else setForm(emptyItemForm());
    setItemDialog({ open: true, editing: item });
  }

  const catMutation = useMutation({
    mutationFn: (payload: any) => catDialog.editing
      ? menuAdminApiCalls.updateCategory(catDialog.editing._id, payload)
      : menuAdminApiCalls.createCategory(payload),
    onSuccess: (_res, payload: any) => {
      qc.invalidateQueries({ queryKey: ['admin-categories'] });
      toast.success(`Category "${payload.name}" ${catDialog.editing ? 'updated' : 'created'}.`);
      setCatDialog({ open: false });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const itemMutation = useMutation({
    mutationFn: (payload: any) => itemDialog.editing
      ? menuAdminApiCalls.updateItem(itemDialog.editing._id, payload)
      : menuAdminApiCalls.createItem(payload),
    onSuccess: (_res, payload: any) => {
      qc.invalidateQueries({ queryKey: ['admin-items'] });
      toast.success(`Item "${payload.name}" ${itemDialog.editing ? 'updated' : 'created'} · ₹${payload.basePrice}.`);
      setItemDialog({ open: false });
    },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const deleteCatMutation = useMutation({
    mutationFn: ({ id }: { id: string; name: string }) => menuAdminApiCalls.deleteCategory(id),
    onSuccess: (_res, vars) => { qc.invalidateQueries({ queryKey: ['admin-categories'] }); toast.success(`Category "${vars.name}" deleted.`); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const deleteItemMutation = useMutation({
    mutationFn: ({ id }: { id: string; name: string }) => menuAdminApiCalls.deleteItem(id),
    onSuccess: (_res, vars) => { qc.invalidateQueries({ queryKey: ['admin-items'] }); toast.success(`Item "${vars.name}" deleted.`); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  const toggleAvail = useMutation({
    mutationFn: ({ id, val }: { id: string; val: boolean; name: string }) => menuAdminApiCalls.setAvailability(id, val),
    onSuccess: (_res, vars) => { qc.invalidateQueries({ queryKey: ['admin-items'] }); toast.info(`"${vars.name}" marked ${vars.val ? 'available' : 'unavailable'}.`); },
    onError: (err) => toast.error(errorMessage(err)),
  });

  function submitCat() {
    if (!catForm.name || !catForm.slug) { toast.error('Name and slug are required.'); return; }
    catMutation.mutate({
      name: catForm.name, slug: catForm.slug,
      sortOrder: catForm.sortOrder === '' ? 0 : Number(catForm.sortOrder),
      description: catForm.description || undefined, imageUrl: catForm.imageUrl,
      customFields: catForm.customFields.filter((f) => f.label.trim()),
    });
  }

  function submitItem() {
    if (!form.categoryId || !form.name || !form.slug || form.basePrice === '') {
      toast.error('Category, name, slug and base price are required.'); return;
    }
    const nutrition = {
      calories: num(form.nutrition.calories), protein: num(form.nutrition.protein),
      carbs: num(form.nutrition.carbs), fat: num(form.nutrition.fat),
    };
    const hasNutrition = Object.values(nutrition).some((v) => v !== undefined);
    itemMutation.mutate({
      categoryId: form.categoryId, name: form.name, slug: form.slug, basePrice: Number(form.basePrice),
      description: form.description || undefined, imageUrl: form.imageUrl, tags: form.tags,
      spiceLevel: form.spiceLevel, serves: num(form.serves), preparationTimeMinutes: num(form.preparationTimeMinutes),
      isRecommended: form.isRecommended, isCombo: form.isCombo, isAvailable: form.isAvailable,
      ingredients: form.ingredients.filter(Boolean), cookingSteps: form.cookingSteps.filter(Boolean), allergens: form.allergens.filter(Boolean),
      nutrition: hasNutrition ? nutrition : undefined, chefNote: form.chefNote || undefined,
      variants: form.variants.filter((v) => v.name.trim()).map((v) => ({ name: v.name.trim(), priceDelta: v.amount })),
      addOns: form.addOns.filter((a) => a.name.trim()).map((a) => ({ name: a.name.trim(), price: a.amount })),
      customFields: form.customFields.filter((f) => f.label.trim()),
    });
  }

  async function handleDeleteCat(cat: any) {
    if (await confirm({ title: 'Delete category?', message: <>Remove <strong>{cat.name}</strong>? Items in it must be reassigned first.</>, confirmText: 'Delete category', tone: 'danger' }))
      deleteCatMutation.mutate({ id: cat._id, name: cat.name });
  }
  async function handleDeleteItem(item: any) {
    if (await confirm({ title: 'Delete item?', message: <>Permanently remove <strong>{item.name}</strong> from the menu.</>, confirmText: 'Delete item', tone: 'danger' }))
      deleteItemMutation.mutate({ id: item._id, name: item.name });
  }

  const catName = (item: any) => categories.find((c: any) => c._id === (item.categoryId?._id ?? item.categoryId))?.name ?? '—';

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2} flexWrap="wrap" gap={1}>
        <Typography sx={{ color: 'text.secondary', fontSize: '0.9rem' }}>Categories, dishes, portions, add-ons, images and availability.</Typography>
      </Box>

      <Tabs value={tab} onChange={(_e, v) => setTab(v)} sx={{ mb: 3 }}>
        <Tab label="Categories" />
        <Tab label="Items" />
      </Tabs>

      {/* ── Categories ─────────────────────────────────────────────── */}
      {tab === 0 && (
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <ViewToggle value={catView} onChange={setCatView} />
            <Button startIcon={<AddIcon />} variant="contained" onClick={() => openCat()}>Add Category</Button>
          </Box>
          {catLoading ? <CircularProgress /> : catView === 'grid' ? (
            <Grid container spacing={2}>
              {categories.map((cat: any) => (
                <Grid item xs={12} sm={6} md={4} key={cat._id}>
                  <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
                    <Box sx={{ height: 96, bgcolor: '#3D0608', position: 'relative' }}>
                      {cat.imageUrl && <Box component="img" src={cat.imageUrl} alt={cat.name} sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />}
                    </Box>
                    <Box sx={{ p: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Box>
                        <Typography fontWeight={700}>{cat.name}</Typography>
                        <Typography variant="caption" color="text.secondary">/{cat.slug} · order {cat.sortOrder}</Typography>
                      </Box>
                      <Box>
                        <IconButton size="small" onClick={() => openCat(cat)}><EditIcon fontSize="small" /></IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteCat(cat)}><DeleteIcon fontSize="small" /></IconButton>
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
              <Table size="small">
                <TableHead><TableRow><TableCell></TableCell><TableCell>Name</TableCell><TableCell>Slug</TableCell><TableCell>Order</TableCell><TableCell align="right">Actions</TableCell></TableRow></TableHead>
                <TableBody>
                  {categories.map((cat: any) => (
                    <TableRow key={cat._id} hover>
                      <TableCell><Avatar variant="rounded" src={cat.imageUrl} sx={{ width: 40, height: 40, bgcolor: '#3D0608' }}>{cat.name[0]}</Avatar></TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{cat.name}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>/{cat.slug}</TableCell>
                      <TableCell>{cat.sortOrder}</TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => openCat(cat)}><EditIcon fontSize="small" /></IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteCat(cat)}><DeleteIcon fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          )}
        </Box>
      )}

      {/* ── Items ──────────────────────────────────────────────────── */}
      {tab === 1 && (
        <Box>
          <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
            <ViewToggle value={itemView} onChange={setItemView} />
            <Button startIcon={<AddIcon />} variant="contained" onClick={() => openItem()}>Add Item</Button>
          </Box>
          {itemLoading ? <CircularProgress /> : itemView === 'grid' ? (
            <Grid container spacing={2}>
              {items.map((item: any) => (
                <Grid item xs={12} sm={6} md={4} key={item._id}>
                  <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
                    <Box sx={{ height: 130, bgcolor: '#3D0608', position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      {item.imageUrl ? (
                        <Box component="img" src={item.imageUrl} alt={item.name} loading="lazy" sx={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      ) : <RestaurantMenuRoundedIcon sx={{ color: 'rgba(255,255,255,0.3)', fontSize: 40 }} />}
                      {item.isRecommended && <Chip label="Signature" size="small" sx={{ position: 'absolute', top: 8, left: 8, bgcolor: '#F4C811', fontWeight: 800, height: 20, fontSize: '0.62rem' }} />}
                    </Box>
                    <Box sx={{ p: 2 }}>
                      <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={0.5}>
                        <Typography fontWeight={700} sx={{ lineHeight: 1.25 }}>{item.name}</Typography>
                        <Box sx={{ flexShrink: 0 }}>
                          <IconButton size="small" onClick={() => openItem(item)}><EditIcon fontSize="small" /></IconButton>
                          <IconButton size="small" color="error" onClick={() => handleDeleteItem(item)}><DeleteIcon fontSize="small" /></IconButton>
                        </Box>
                      </Box>
                      <Typography variant="caption" color="text.secondary">{catName(item)}</Typography>
                      <Box display="flex" justifyContent="space-between" alignItems="center" mt={0.5}>
                        <Typography color="primary" fontWeight={700}>₹{item.basePrice}</Typography>
                        <Switch size="small" checked={item.isAvailable} onChange={(e) => toggleAvail.mutate({ id: item._id, val: e.target.checked, name: item.name })} />
                      </Box>
                      <Box display="flex" gap={0.5} flexWrap="wrap" mt={0.5}>
                        {item.tags?.map((t: string) => <Chip key={t} label={t} size="small" sx={{ height: 18, fontSize: '0.62rem' }} />)}
                        {item.variants?.length > 0 && <Chip label={`${item.variants.length} portions`} size="small" variant="outlined" sx={{ height: 18, fontSize: '0.62rem' }} />}
                      </Box>
                    </Box>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          ) : (
            <Paper sx={{ borderRadius: 2, overflow: 'hidden' }}>
              <Table size="small">
                <TableHead><TableRow>
                  <TableCell></TableCell><TableCell>Name</TableCell><TableCell>Category</TableCell><TableCell>Price</TableCell>
                  <TableCell>Tags</TableCell><TableCell>Available</TableCell><TableCell align="right">Actions</TableCell>
                </TableRow></TableHead>
                <TableBody>
                  {items.map((item: any) => (
                    <TableRow key={item._id} hover>
                      <TableCell><Avatar variant="rounded" src={item.imageUrl} sx={{ width: 42, height: 42, bgcolor: '#3D0608' }}><RestaurantMenuRoundedIcon sx={{ fontSize: 20 }} /></Avatar></TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>{item.name}</TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>{catName(item)}</TableCell>
                      <TableCell sx={{ fontWeight: 700, color: '#6B1315' }}>₹{item.basePrice}</TableCell>
                      <TableCell><Box display="flex" gap={0.4} flexWrap="wrap">{item.tags?.map((t: string) => <Chip key={t} label={t} size="small" sx={{ height: 18, fontSize: '0.6rem' }} />)}</Box></TableCell>
                      <TableCell><Switch size="small" checked={item.isAvailable} onChange={(e) => toggleAvail.mutate({ id: item._id, val: e.target.checked, name: item.name })} /></TableCell>
                      <TableCell align="right">
                        <IconButton size="small" onClick={() => openItem(item)}><EditIcon fontSize="small" /></IconButton>
                        <IconButton size="small" color="error" onClick={() => handleDeleteItem(item)}><DeleteIcon fontSize="small" /></IconButton>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Paper>
          )}
        </Box>
      )}

      {/* ── Category dialog ────────────────────────────────────────── */}
      <Dialog open={catDialog.open} onClose={() => setCatDialog({ open: false })} fullWidth maxWidth="sm" PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setCatDialog({ open: false })} />
        <DialogTitle sx={{ pr: 6 }}>{catDialog.editing ? 'Edit Category' : 'New Category'}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField label="Name" fullWidth value={catForm.name}
              onChange={(e) => setCatForm((f) => ({ ...f, name: e.target.value, slug: f.slug || slugify(e.target.value) }))} />
            <TextField label="Slug" fullWidth value={catForm.slug} onChange={(e) => setCatForm((f) => ({ ...f, slug: e.target.value }))} />
            <TextField label="Sort Order" type="number" fullWidth value={catForm.sortOrder} onChange={(e) => setCatForm((f) => ({ ...f, sortOrder: e.target.value }))} />
            <TextField label="Description" fullWidth multiline rows={2} value={catForm.description} onChange={(e) => setCatForm((f) => ({ ...f, description: e.target.value }))} />
            <ImageUploadField label="Category image" value={catForm.imageUrl} onChange={(url) => setCatForm((f) => ({ ...f, imageUrl: url }))} />
            <Divider />
            <CustomFieldsEditor fields={catForm.customFields} onChange={(cf) => setCatForm((f) => ({ ...f, customFields: cf }))} />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setCatDialog({ open: false })}>Cancel</Button>
          <Button variant="contained" onClick={submitCat} disabled={catMutation.isPending}>Save</Button>
        </DialogActions>
      </Dialog>

      {/* ── Item dialog ────────────────────────────────────────────── */}
      <Dialog open={itemDialog.open} onClose={() => setItemDialog({ open: false })} fullWidth maxWidth="md" PaperProps={{ sx: { position: 'relative' } }}>
        <DialogCloseButton onClose={() => setItemDialog({ open: false })} />
        <DialogTitle sx={{ pr: 6 }}>{itemDialog.editing ? 'Edit Item' : 'New Item'}</DialogTitle>
        <DialogContent dividers>
          <Grid container spacing={3}>
            {/* Left: image + flags */}
            <Grid item xs={12} md={5}>
              <ImageUploadField label="Dish photo" value={form.imageUrl} onChange={(url) => setF('imageUrl', url)} height={190} />
              <Stack sx={{ mt: 2 }}>
                <FormControlLabel control={<Switch checked={form.isAvailable} onChange={(e) => setF('isAvailable', e.target.checked)} />} label="Available" />
                <FormControlLabel control={<Switch checked={form.isRecommended} onChange={(e) => setF('isRecommended', e.target.checked)} />} label="Chef's Signature" />
                <FormControlLabel control={<Switch checked={form.isCombo} onChange={(e) => setF('isCombo', e.target.checked)} />} label="Combo meal" />
              </Stack>
            </Grid>

            {/* Right: core fields */}
            <Grid item xs={12} md={7}>
              <Stack spacing={2}>
                <FormControl fullWidth>
                  <InputLabel>Category</InputLabel>
                  <Select label="Category" value={form.categoryId} onChange={(e) => setF('categoryId', e.target.value)}>
                    {categories.map((c: any) => <MenuItem key={c._id} value={c._id}>{c.name}</MenuItem>)}
                  </Select>
                </FormControl>
                <TextField label="Name" fullWidth value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value, slug: f.slug || slugify(e.target.value) }))} />
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField label="Slug" fullWidth value={form.slug} onChange={(e) => setF('slug', e.target.value)} />
                  <TextField label="Base Price (₹)" type="number" sx={{ width: 160 }} value={form.basePrice} onChange={(e) => setF('basePrice', e.target.value)} />
                </Box>
                <Box sx={{ display: 'flex', gap: 2 }}>
                  <TextField label="Serves (people)" type="number" fullWidth value={form.serves} onChange={(e) => setF('serves', e.target.value)} />
                  <TextField label="Prep time (min)" type="number" fullWidth value={form.preparationTimeMinutes} onChange={(e) => setF('preparationTimeMinutes', e.target.value)} />
                </Box>
                <TextField label="Description" fullWidth multiline rows={2} value={form.description} onChange={(e) => setF('description', e.target.value)} />
                <Box>
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mb: 0.75 }}>Tags</Typography>
                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                    {TAG_OPTIONS.map((t) => {
                      const active = form.tags.includes(t);
                      return (
                        <Chip key={t} label={t} onClick={() => setF('tags', active ? form.tags.filter((x) => x !== t) : [...form.tags, t])}
                          color={active ? 'primary' : 'default'} variant={active ? 'filled' : 'outlined'} size="small" sx={{ fontWeight: 600 }} />
                      );
                    })}
                  </Stack>
                </Box>
                <Box>
                  <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary' }}>Spice level: <b>{SPICE_MARKS[form.spiceLevel].label}</b></Typography>
                  <Slider value={form.spiceLevel} onChange={(_e, v) => setF('spiceLevel', v as number)} step={1} min={0} max={3} marks={SPICE_MARKS} sx={{ mx: 1, width: 'calc(100% - 16px)' }} />
                </Box>
              </Stack>
            </Grid>

            {/* Full-width sections */}
            <Grid item xs={12}><Divider><Chip label="Customization" size="small" /></Divider></Grid>
            <Grid item xs={12} md={6}>
              <PriceRowEditor label="Portions / sizes" helperText="price difference vs base" rows={form.variants}
                onChange={(r) => setF('variants', r)} amountLabel="± ₹" namePlaceholder="e.g. Family (serves 4)" allowNegative />
            </Grid>
            <Grid item xs={12} md={6}>
              <PriceRowEditor label="Add-ons / extras" helperText="added to price" rows={form.addOns}
                onChange={(r) => setF('addOns', r)} amountLabel="+ ₹" namePlaceholder="e.g. Extra Raita" />
            </Grid>

            <Grid item xs={12}><Divider><Chip label="Details & recipe" size="small" /></Divider></Grid>
            <Grid item xs={12} md={6}>
              <StringListEditor label="Ingredients" values={form.ingredients} onChange={(v) => setF('ingredients', v)} placeholder="Add an ingredient" />
            </Grid>
            <Grid item xs={12} md={6}>
              <StringListEditor label="Allergens" values={form.allergens} onChange={(v) => setF('allergens', v)} placeholder="e.g. Dairy, Nuts" />
            </Grid>
            <Grid item xs={12}>
              <StringListEditor label="Cooking process" variant="rows" values={form.cookingSteps} onChange={(v) => setF('cookingSteps', v)} placeholder="Describe this step" />
            </Grid>
            <Grid item xs={12}>
              <Typography sx={{ fontSize: '0.8rem', fontWeight: 600, color: 'text.secondary', mb: 0.75 }}>Nutrition (per serving)</Typography>
              <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap' }}>
                <TextField size="small" label="Calories" type="number" value={form.nutrition.calories} onChange={(e) => setF('nutrition', { ...form.nutrition, calories: e.target.value })} sx={{ width: 130 }} />
                <TextField size="small" label="Protein (g)" type="number" value={form.nutrition.protein} onChange={(e) => setF('nutrition', { ...form.nutrition, protein: e.target.value })} sx={{ width: 130 }} />
                <TextField size="small" label="Carbs (g)" type="number" value={form.nutrition.carbs} onChange={(e) => setF('nutrition', { ...form.nutrition, carbs: e.target.value })} sx={{ width: 130 }} />
                <TextField size="small" label="Fat (g)" type="number" value={form.nutrition.fat} onChange={(e) => setF('nutrition', { ...form.nutrition, fat: e.target.value })} sx={{ width: 130 }} />
              </Box>
            </Grid>
            <Grid item xs={12}>
              <TextField label="Chef's note" fullWidth multiline rows={2} value={form.chefNote} onChange={(e) => setF('chefNote', e.target.value)} placeholder="A serving tip or pairing suggestion" />
            </Grid>

            <Grid item xs={12}><Divider /></Grid>
            <Grid item xs={12}>
              <CustomFieldsEditor fields={form.customFields} onChange={(cf) => setF('customFields', cf)} />
            </Grid>
          </Grid>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setItemDialog({ open: false })}>Cancel</Button>
          <Button variant="contained" onClick={submitItem} disabled={itemMutation.isPending}>Save Item</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
