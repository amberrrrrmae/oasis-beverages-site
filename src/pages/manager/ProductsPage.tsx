import React, { useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Plus,
  LayoutGrid,
  List,
  Pencil,
  Trash2,
  Eye,
  Upload,
  AlertTriangle,
  Star,
} from 'lucide-react';
import { ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useStore } from '../../store/StoreContext';
import { Product, ProductVariant } from '../../types';
import { DataTable, DataTableColumn } from '../../components/ui/DataTable';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Modal, ConfirmDialog, Drawer } from '../../components/ui/Modal';
import { FormField } from '../../components/ui/EmptyState';
import { formatPHP, generateId } from '../../utils/format';

export function ProductsPage() {
  const { state, dispatch, showToast } = useStore();
  const [searchParams, setSearchParams] = useSearchParams();

  const [viewMode, setViewMode] = useState<'table' | 'grid'>('table');
  const [catFilter, setCatFilter] = useState('');
  const [subFilter, setSubFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [supFilter, setSupFilter] = useState('');
  const [maxPrice, setMaxPrice] = useState<number>(2000);
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [drawerProduct, setDrawerProduct] = useState<Product | null>(null);

  // Form states
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [categoryId, setCategoryId] = useState(state.categories[0]?.id || 'cat-1');
  const [subcategory, setSubcategory] = useState('');
  const [description, setDescription] = useState('');
  const [supplierId, setSupplierId] = useState(state.suppliers[0]?.id || 'sup-1');
  const [shelfLifeDays, setShelfLifeDays] = useState(180);
  const [ingredients, setIngredients] = useState('');
  const [calories, setCalories] = useState(90);
  const [sugar, setSugar] = useState('12g');
  const [caffeine, setCaffeine] = useState('0mg');
  const [tagsText, setTagsText] = useState('');
  const [ageRestricted, setAgeRestricted] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?auto=format&fit=crop&w=700&q=80'
  );
  const [variants, setVariants] = useState<ProductVariant[]>([
    { volume: '330ml', price: 120, cost: 65, stock: 30, reorderLevel: 10, location: 'Main Warehouse' },
  ]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (searchParams.get('new') === '1') {
      openCreateModal();
      setSearchParams({}, { replace: true });
    }
  }, [searchParams]);

  const selectedCatObj = state.categories.find((c) => c.id === categoryId);
  const filterCatObj = state.categories.find((c) => c.id === catFilter);

  const filteredProducts = useMemo(() => {
    const q = searchParams.get('q')?.toLowerCase() || '';
    return state.products.filter((p) => {
      if (q && !p.name.toLowerCase().includes(q) && !p.sku.toLowerCase().includes(q)) return false;
      if (catFilter && p.categoryId !== catFilter) return false;
      if (subFilter && p.subcategory !== subFilter) return false;
      if (statusFilter && p.status !== statusFilter) return false;
      if (supFilter && p.supplierId !== supFilter) return false;
      const minVarPrice = Math.min(...p.variants.map((v) => v.price));
      if (minVarPrice > maxPrice) return false;
      if (lowStockOnly && !p.variants.some((v) => v.stock <= v.reorderLevel)) return false;
      return true;
    });
  }, [
    state.products,
    catFilter,
    subFilter,
    statusFilter,
    supFilter,
    maxPrice,
    lowStockOnly,
    searchParams,
  ]);

  const openCreateModal = () => {
    const nextNum = state.products.length + 101;
    const defaultCat = state.categories[0];
    setEditingProduct(null);
    setName('');
    setSku(`OHB-${String(nextNum).padStart(4, '0')}`);
    setCategoryId(defaultCat?.id || 'cat-1');
    setSubcategory(defaultCat?.subcategories[0] || '');
    setDescription('');
    setSupplierId(state.suppliers[0]?.id || 'sup-1');
    setShelfLifeDays(180);
    setIngredients('');
    setCalories(85);
    setSugar('10g');
    setCaffeine('0mg');
    setTagsText('Signature');
    setAgeRestricted(false);
    setIsActive(true);
    setImageUrl('https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80');
    setVariants([
      { volume: '330ml', price: 120, cost: 65, stock: 35, reorderLevel: 10, location: 'Main Warehouse' },
    ]);
    setErrors({});
    setEditModalOpen(true);
  };

  const openEditModal = (p: Product) => {
    setEditingProduct(p);
    setName(p.name);
    setSku(p.sku);
    setCategoryId(p.categoryId);
    setSubcategory(p.subcategory);
    setDescription(p.description);
    setSupplierId(p.supplierId);
    setShelfLifeDays(p.shelfLifeDays);
    setIngredients(p.ingredients);
    setCalories(p.nutrition.calories);
    setSugar(p.nutrition.sugar);
    setCaffeine(p.nutrition.caffeine);
    setTagsText(p.tags.join(', '));
    setAgeRestricted(p.ageRestricted);
    setIsActive(p.status !== 'Draft');
    setImageUrl(p.images[0] || '');
    setVariants(p.variants.map((v) => ({ ...v })));
    setErrors({});
    setEditModalOpen(true);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImageUrl(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = 'Product name is required.';
    if (!sku.trim()) errs.sku = 'SKU is required.';
    const dupSku = state.products.find(
      (p) => p.sku.toLowerCase() === sku.trim().toLowerCase() && p.id !== editingProduct?.id
    );
    if (dupSku) errs.sku = `SKU "${sku}" is already used by ${dupSku.name}.`;
    if (!description.trim()) errs.description = 'Description is required.';
    if (variants.length === 0) errs.variants = 'At least one volume variant is required.';
    if (variants.some((v) => !v.volume.trim() || v.price <= 0)) {
      errs.variants = 'Every variant needs a volume and positive price.';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const totalStock = variants.reduce((s, v) => s + v.stock, 0);
    const payload: Product = {
      id: editingProduct?.id || generateId('prod'),
      sku: sku.trim().toUpperCase(),
      name: name.trim(),
      categoryId,
      subcategory: subcategory || selectedCatObj?.subcategories[0] || '',
      description: description.trim(),
      variants,
      supplierId,
      shelfLifeDays: Number(shelfLifeDays) || 180,
      ingredients: ingredients.trim() || 'Filtered spring water, botanical infusion',
      nutrition: { calories: Number(calories) || 0, sugar, caffeine },
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      ageRestricted,
      status: !isActive ? 'Draft' : totalStock <= 0 ? 'Out of Stock' : 'Active',
      images: [imageUrl || 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?auto=format&fit=crop&w=700&q=80'],
      createdAt: editingProduct?.createdAt || new Date().toISOString(),
      soldCount: editingProduct?.soldCount || 0,
      ratingAvg: editingProduct?.ratingAvg || 5.0,
    };

    if (editingProduct) {
      dispatch({ type: 'UPDATE_PRODUCT', payload });
      showToast(`Updated "${payload.name}" across catalog & storefront.`);
    } else {
      dispatch({ type: 'ADD_PRODUCT', payload });
      showToast(`Added "${payload.name}" to Oasis House catalog.`);
    }
    setEditModalOpen(false);
  };

  const priceBelowCostWarning = variants.some((v) => v.price <= v.cost);

  const columns: DataTableColumn<Product>[] = [
    {
      key: 'name',
      label: 'Beverage',
      sortable: true,
      sortValue: (p) => p.name,
      render: (p) => {
        const cat = state.categories.find((c) => c.id === p.categoryId);
        return (
          <div className="flex items-center gap-3">
            <img
              src={p.images[0]}
              alt={p.name}
              className="w-11 h-12 object-cover oasis-arch border border-[#E6DDCB] shrink-0"
            />
            <div className="min-w-0">
              <p className="font-semibold text-[#2B2B26] truncate">{p.name}</p>
              <p className="text-xs text-[#6F6B60] truncate">
                {p.sku} · {cat?.name}
              </p>
            </div>
          </div>
        );
      },
    },
    {
      key: 'price',
      label: 'Price Range',
      sortable: true,
      sortValue: (p) => Math.min(...p.variants.map((v) => v.price)),
      render: (p) => {
        const prices = p.variants.map((v) => v.price);
        const min = Math.min(...prices);
        const max = Math.max(...prices);
        return (
          <span className="font-medium text-[#2B2B26]">
            {min === max ? formatPHP(min) : `${formatPHP(min)} – ${formatPHP(max)}`}
          </span>
        );
      },
    },
    {
      key: 'stock',
      label: 'Total Stock',
      sortable: true,
      sortValue: (p) => p.variants.reduce((s, v) => s + v.stock, 0),
      render: (p) => {
        const total = p.variants.reduce((s, v) => s + v.stock, 0);
        const hasLow = p.variants.some((v) => v.stock <= v.reorderLevel);
        return (
          <div className="flex items-center gap-2">
            <span className={`font-semibold ${hasLow ? 'text-[#C8553D]' : 'text-[#2B2B26]'}`}>
              {total}
            </span>
            <span className="text-xs text-[#6F6B60]">({p.variants.length} var)</span>
          </div>
        );
      },
    },
    {
      key: 'soldCount',
      label: 'Sold',
      sortable: true,
      sortValue: (p) => p.soldCount,
      render: (p) => <span className="text-[#6F6B60]">{p.soldCount}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortValue: (p) => p.status,
      render: (p) => <StatusBadge status={p.status} />,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (p) => (
        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => setDrawerProduct(p)}
            title="Inspect details"
            className="w-8 h-8 rounded-full hover:bg-[#E8DCC4]/60 flex items-center justify-center text-[#2F5D3A]"
          >
            <Eye className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => openEditModal(p)}
            title="Edit product"
            className="w-8 h-8 rounded-full hover:bg-[#E8DCC4]/60 flex items-center justify-center text-[#2B2B26]"
          >
            <Pencil className="w-4 h-4" strokeWidth={1.5} />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(p)}
            title="Delete product"
            className="w-8 h-8 rounded-full hover:bg-[#B3382A]/10 flex items-center justify-center text-[#B3382A]"
          >
            <Trash2 className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>
      ),
    },
  ];

  const drawerReviews = drawerProduct
    ? state.reviews.filter((r) => r.productId === drawerProduct.id)
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Beverage Catalogue
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Products &amp; Formulations
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            {state.products.length} curated drinks across {state.categories.length} botanical categories.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="inline-flex p-1 rounded-full bg-white border border-[#E6DDCB]">
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-full transition ${
                viewMode === 'table' ? 'bg-[#2F5D3A] text-white' : 'text-[#6F6B60]'
              }`}
              aria-label="Table view"
            >
              <List className="w-4 h-4" strokeWidth={1.5} />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-full transition ${
                viewMode === 'grid' ? 'bg-[#2F5D3A] text-white' : 'text-[#6F6B60]'
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
          <button type="button" onClick={openCreateModal} className="oasis-btn-primary">
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            Add Beverage
          </button>
        </div>
      </div>

      {/* Filters Bar */}
      <div className="oasis-card p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3 items-center">
        <select
          value={catFilter}
          onChange={(e) => {
            setCatFilter(e.target.value);
            setSubFilter('');
          }}
          className="oasis-input !min-h-[40px] text-xs"
        >
          <option value="">All Categories</option>
          {state.categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>

        <select
          value={subFilter}
          onChange={(e) => setSubFilter(e.target.value)}
          disabled={!filterCatObj}
          className="oasis-input !min-h-[40px] text-xs disabled:opacity-50"
        >
          <option value="">All Subcategories</option>
          {(filterCatObj?.subcategories || []).map((sub) => (
            <option key={sub} value={sub}>
              {sub}
            </option>
          ))}
        </select>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="oasis-input !min-h-[40px] text-xs"
        >
          <option value="">All Statuses</option>
          <option value="Active">Active</option>
          <option value="Draft">Draft</option>
          <option value="Out of Stock">Out of Stock</option>
        </select>

        <select
          value={supFilter}
          onChange={(e) => setSupFilter(e.target.value)}
          className="oasis-input !min-h-[40px] text-xs"
        >
          <option value="">All Suppliers</option>
          {state.suppliers.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>

        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-[11px] text-[#6F6B60]">
            <span>Max Price</span>
            <span className="font-semibold text-[#2B2B26]">{formatPHP(maxPrice)}</span>
          </div>
          <input
            type="range"
            min={50}
            max={2000}
            step={50}
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="accent-[#2F5D3A]"
          />
        </div>

        <label className="inline-flex items-center gap-2 text-xs font-medium text-[#2B2B26] cursor-pointer">
          <input
            type="checkbox"
            checked={lowStockOnly}
            onChange={(e) => setLowStockOnly(e.target.checked)}
            className="w-4 h-4 accent-[#C8553D] rounded"
          />
          Low stock only
        </label>
      </div>

      {/* Bulk Actions Bar */}
      {selectedIds.length > 0 && (
        <div className="p-3.5 rounded-[16px] bg-[#1F3D2B] text-[#FAF6EE] flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs font-medium">{selectedIds.length} beverage(s) selected</span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                dispatch({
                  type: 'BULK_STATUS_PRODUCTS',
                  payload: { ids: selectedIds, status: 'Active' },
                });
                showToast('Marked selected products Active.');
                setSelectedIds([]);
              }}
              className="px-3.5 py-1.5 rounded-full bg-[#2F5D3A] text-xs font-medium hover:bg-[#6B8F4E]"
            >
              Set Active
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch({
                  type: 'BULK_STATUS_PRODUCTS',
                  payload: { ids: selectedIds, status: 'Draft' },
                });
                showToast('Moved selected products to Draft.');
                setSelectedIds([]);
              }}
              className="px-3.5 py-1.5 rounded-full bg-white/15 text-xs font-medium hover:bg-white/25"
            >
              Set Draft
            </button>
            <button
              type="button"
              onClick={() => setBulkDeleteOpen(true)}
              className="px-3.5 py-1.5 rounded-full bg-[#C8553D] text-xs font-medium hover:bg-[#B3382A]"
            >
              Delete Selected
            </button>
          </div>
        </div>
      )}

      {viewMode === 'table' ? (
        <DataTable
          data={filteredProducts}
          columns={columns}
          searchPlaceholder="Search by drink name, SKU, or ingredients..."
          searchFilter={(p, q) =>
            p.name.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            p.ingredients.toLowerCase().includes(q)
          }
          selectable
          selectedIds={selectedIds}
          onSelectionChange={setSelectedIds}
          onRowClick={(p) => setDrawerProduct(p)}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {filteredProducts.map((p) => (
            <div key={p.id} className="oasis-card-hover overflow-hidden flex flex-col">
              <div className="p-4 pb-0">
                <div className="h-44 oasis-arch overflow-hidden bg-[#E8DCC4]">
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-medium text-[#6F6B60]">{p.sku}</span>
                    <StatusBadge status={p.status} />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-[#2B2B26] mt-1">{p.name}</h3>
                  <p className="text-xs text-[#6F6B60] mt-1 line-clamp-2">{p.description}</p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E6DDCB] flex items-center justify-between">
                  <span className="font-semibold text-[#2F5D3A]">
                    {formatPHP(p.variants[0]?.price || 0)}
                  </span>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(p)}
                      className="p-2 rounded-full hover:bg-[#FAF6EE]"
                    >
                      <Pencil className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(p)}
                      className="p-2 rounded-full hover:bg-[#B3382A]/10 text-[#B3382A]"
                    >
                      <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <Modal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        title={editingProduct ? `Edit ${editingProduct.name}` : 'Craft New Beverage'}
        subtitle="Changes synchronize immediately across Inventory, Analytics, and Customer Storefront."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSave} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="sm:col-span-2">
              <FormField label="Beverage Name" error={errors.name} required>
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Oasis Calamansi Cold Brew"
                  className="oasis-input"
                />
              </FormField>
            </div>
            <FormField label="SKU" error={errors.sku} required>
              <input
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="oasis-input uppercase"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <FormField label="Category" required>
              <select
                value={categoryId}
                onChange={(e) => {
                  const nextCat = state.categories.find((c) => c.id === e.target.value);
                  setCategoryId(e.target.value);
                  setSubcategory(nextCat?.subcategories[0] || '');
                  if (e.target.value === 'cat-17' || e.target.value === 'cat-18') {
                    setAgeRestricted(true);
                  }
                }}
                className="oasis-input"
              >
                {state.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Subcategory">
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                className="oasis-input"
              >
                {(selectedCatObj?.subcategories || []).map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </FormField>
            <FormField label="Supplier" required>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="oasis-input"
              >
                {state.suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </FormField>
          </div>

          <FormField label="Poetic Description" error={errors.description} required>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Sun-kissed tasting notes and origin story..."
              className="oasis-input !min-h-[72px]"
            />
          </FormField>

          {/* Variants Editor */}
          <div className="p-4 rounded-[16px] bg-white border border-[#E6DDCB] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
                Volume Variants
              </span>
              <button
                type="button"
                onClick={() =>
                  setVariants((prev) => [
                    ...prev,
                    { volume: '500ml', price: 150, cost: 80, stock: 25, reorderLevel: 10, location: 'Main Warehouse' },
                  ])
                }
                className="text-xs font-semibold text-[#2F5D3A] hover:underline"
              >
                + Add Variant
              </button>
            </div>
            {errors.variants && <p className="text-xs text-[#B3382A]">{errors.variants}</p>}
            {priceBelowCostWarning && (
              <div className="flex items-center gap-2 text-xs text-[#D9902F] bg-[#D9902F]/10 px-3 py-2 rounded-[10px]">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                Warning: One or more variants have price at or below unit cost.
              </div>
            )}
            <div className="space-y-2.5">
              {variants.map((v, idx) => (
                <div key={idx} className="grid grid-cols-2 sm:grid-cols-6 gap-2 items-center">
                  <input
                    placeholder="Volume"
                    value={v.volume}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx].volume = e.target.value;
                      setVariants(next);
                    }}
                    className="oasis-input !min-h-[38px] text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Price ₱"
                    value={v.price}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx].price = Number(e.target.value);
                      setVariants(next);
                    }}
                    className="oasis-input !min-h-[38px] text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Cost ₱"
                    value={v.cost}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx].cost = Number(e.target.value);
                      setVariants(next);
                    }}
                    className="oasis-input !min-h-[38px] text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Stock"
                    value={v.stock}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx].stock = Math.max(0, Number(e.target.value));
                      setVariants(next);
                    }}
                    className="oasis-input !min-h-[38px] text-xs"
                  />
                  <input
                    type="number"
                    placeholder="Reorder"
                    value={v.reorderLevel}
                    onChange={(e) => {
                      const next = [...variants];
                      next[idx].reorderLevel = Math.max(0, Number(e.target.value));
                      setVariants(next);
                    }}
                    className="oasis-input !min-h-[38px] text-xs"
                  />
                  <button
                    type="button"
                    disabled={variants.length <= 1}
                    onClick={() => setVariants(variants.filter((_, i) => i !== idx))}
                    className="text-xs text-[#B3382A] disabled:opacity-30 font-medium"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Ingredients">
              <input
                value={ingredients}
                onChange={(e) => setIngredients(e.target.value)}
                placeholder="Filtered spring water, roasted beans..."
                className="oasis-input"
              />
            </FormField>
            <FormField label="Tags (comma-separated)">
              <input
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
                placeholder="Best Seller, Cold-Pressed"
                className="oasis-input"
              />
            </FormField>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <FormField label="Shelf Life (Days)">
              <input
                type="number"
                value={shelfLifeDays}
                onChange={(e) => setShelfLifeDays(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Calories">
              <input
                type="number"
                value={calories}
                onChange={(e) => setCalories(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Sugar">
              <input value={sugar} onChange={(e) => setSugar(e.target.value)} className="oasis-input" />
            </FormField>
            <FormField label="Caffeine">
              <input
                value={caffeine}
                onChange={(e) => setCaffeine(e.target.value)}
                className="oasis-input"
              />
            </FormField>
          </div>

          {/* Image File Upload & Preview (No URL field) */}
          <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-white border border-[#E2DDD2]">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt="Preview"
                className="w-20 h-24 object-cover border border-[#E2DDD2] shrink-0"
              />
            ) : (
              <div className="w-20 h-24 bg-[#F7F5F0] border border-[#E2DDD2] flex items-center justify-center text-[10px] text-[#6C6A63] shrink-0">
                No Image
              </div>
            )}
            <div className="flex-1 w-full space-y-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
                Product Photo (Any Image Format: JPG, PNG, WEBP, SVG, GIF)
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <label className="oasis-btn-secondary !min-h-[38px] !px-4 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  {imageUrl ? 'Replace Image File' : 'Upload Image File'}
                  <input type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
                </label>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl('')}
                    className="text-xs font-medium text-[#B3382A] hover:underline"
                  >
                    Remove Image
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
            <div className="flex items-center gap-5">
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="w-4 h-4 accent-[#2F5D3A]"
                />
                Active in Storefront
              </label>
              <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={ageRestricted}
                  onChange={(e) => setAgeRestricted(e.target.checked)}
                  className="w-4 h-4 accent-[#C8553D]"
                />
                18+ Age Restricted
              </label>
            </div>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setEditModalOpen(false)}
                className="oasis-btn-secondary"
              >
                Cancel
              </button>
              <button type="submit" className="oasis-btn-primary">
                {editingProduct ? 'Save Changes' : 'Create Beverage'}
              </button>
            </div>
          </div>
        </form>
      </Modal>

      {/* Product Detail Drawer */}
      <Drawer
        open={Boolean(drawerProduct)}
        onClose={() => setDrawerProduct(null)}
        title={drawerProduct?.name || ''}
        subtitle={drawerProduct ? `${drawerProduct.sku} · ${drawerProduct.subcategory}` : ''}
      >
        {drawerProduct && (
          <div className="space-y-6">
            <div className="flex gap-4 items-center">
              <img
                src={drawerProduct.images[0]}
                alt={drawerProduct.name}
                className="w-24 h-28 object-cover oasis-arch border border-[#E6DDCB]"
              />
              <div className="space-y-1.5">
                <StatusBadge status={drawerProduct.status} />
                <p className="text-xs text-[#6F6B60]">{drawerProduct.description}</p>
                <p className="text-xs font-medium text-[#2F5D3A]">
                  Sold {drawerProduct.soldCount} units · ★ {drawerProduct.ratingAvg}
                </p>
              </div>
            </div>

            <div className="oasis-card p-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60] mb-2">
                Sales Velocity Sparkline
              </p>
              <div className="h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={[
                      { m: 'Jul', v: Math.round(drawerProduct.soldCount * 0.12) },
                      { m: 'Aug', v: Math.round(drawerProduct.soldCount * 0.14) },
                      { m: 'Sep', v: Math.round(drawerProduct.soldCount * 0.18) },
                      { m: 'Oct', v: Math.round(drawerProduct.soldCount * 0.16) },
                      { m: 'Nov', v: Math.round(drawerProduct.soldCount * 0.21) },
                      { m: 'Dec', v: Math.round(drawerProduct.soldCount * 0.25) },
                    ]}
                  >
                    <Area type="monotone" dataKey="v" stroke="#2F5D3A" fill="#2F5D3A" fillOpacity={0.15} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-xl font-semibold">Stock by Variant</h3>
              {drawerProduct.variants.map((v) => (
                <div
                  key={v.volume}
                  className="p-3 rounded-[14px] bg-white border border-[#E6DDCB] flex items-center justify-between text-xs"
                >
                  <div>
                    <span className="font-semibold text-sm text-[#2B2B26]">{v.volume}</span>
                    <span className="text-[#6F6B60] ml-2">
                      {formatPHP(v.price)} (Cost {formatPHP(v.cost)})
                    </span>
                  </div>
                  <span
                    className={`font-semibold ${
                      v.stock <= v.reorderLevel ? 'text-[#C8553D]' : 'text-[#2F5D3A]'
                    }`}
                  >
                    {v.stock} in stock
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-xl font-semibold">Recent Reviews</h3>
              {drawerReviews.length === 0 ? (
                <p className="text-xs text-[#6F6B60]">No reviews recorded yet.</p>
              ) : (
                drawerReviews.map((r) => (
                  <div key={r.id} className="p-3 rounded-[14px] bg-white border border-[#E6DDCB] text-xs">
                    <div className="flex items-center justify-between font-semibold">
                      <span>{r.customerName}</span>
                      <span className="inline-flex items-center gap-0.5 text-[#D9902F]">
                        <Star className="w-3.5 h-3.5 fill-current" /> {r.rating}
                      </span>
                    </div>
                    <p className="text-[#6F6B60] mt-1">{r.comment}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </Drawer>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            dispatch({ type: 'DELETE_PRODUCT', payload: deleteTarget.id });
            showToast(`Removed "${deleteTarget.name}" from catalog.`);
          }
        }}
        title="Remove Beverage"
        message={`Are you sure you want to permanently delete "${deleteTarget?.name}"?`}
        confirmLabel="Delete Beverage"
      />

      <ConfirmDialog
        open={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onConfirm={() => {
          dispatch({ type: 'BULK_DELETE_PRODUCTS', payload: selectedIds });
          showToast(`Deleted ${selectedIds.length} beverage(s).`);
          setSelectedIds([]);
        }}
        title="Bulk Delete Beverages"
        message={`Delete ${selectedIds.length} selected beverage(s)? This cannot be undone.`}
        confirmLabel="Delete All"
      />
    </div>
  );
}
