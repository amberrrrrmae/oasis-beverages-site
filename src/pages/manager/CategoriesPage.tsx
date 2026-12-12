import React, { useMemo, useState } from 'react';
import {
  Plus,
  Search,
  GripVertical,
  Pencil,
  Trash2,
  Eye,
  Archive,
  X,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { Category } from '../../types';
import { Modal, Drawer, FormField, StatusBadge } from '../../components/ui';
import { formatPHP, generateId } from '../../utils/format';

export function CategoriesPage() {
  const { state, dispatch, showToast } = useStore();
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [dragIdx, setDragIdx] = useState<number | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#2F5D3A');
  const [subInput, setSubInput] = useState('');
  const [subcategories, setSubcategories] = useState<string[]>([]);
  const [active, setActive] = useState(true);
  const [err, setErr] = useState('');

  const [slideCat, setSlideCat] = useState<Category | null>(null);
  const [reassignCat, setReassignCat] = useState<Category | null>(null);
  const [targetCatId, setTargetCatId] = useState('');

  const sortedCategories = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...state.categories]
      .sort((a, b) => a.sortOrder - b.sortOrder)
      .filter((c) => !q || c.name.toLowerCase().includes(q) || c.description.toLowerCase().includes(q));
  }, [state.categories, search]);

  const productCountFor = (catId: string) =>
    state.products.filter((p) => p.categoryId === catId).length;

  const openModal = (cat?: Category) => {
    if (cat) {
      setEditing(cat);
      setName(cat.name);
      setDescription(cat.description);
      setColor(cat.color);
      setSubcategories([...cat.subcategories]);
      setActive(cat.active);
    } else {
      setEditing(null);
      setName('');
      setDescription('');
      setColor('#2F5D3A');
      setSubcategories([]);
      setActive(true);
    }
    setSubInput('');
    setErr('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErr('Category name is required.');
      return;
    }
    const payload: Category = {
      id: editing?.id || generateId('cat'),
      name: name.trim(),
      icon: editing?.icon || 'Sparkles',
      color,
      description: description.trim() || 'Curated Oasis House botanical collection.',
      subcategories,
      active,
      sortOrder: editing?.sortOrder ?? state.categories.length + 1,
    };
    if (editing) {
      dispatch({ type: 'UPDATE_CATEGORY', payload });
      showToast(`Category "${payload.name}" updated.`);
    } else {
      dispatch({ type: 'ADD_CATEGORY', payload });
      showToast(`Category "${payload.name}" created.`);
    }
    setModalOpen(false);
  };

  const handleDeleteAttempt = (cat: Category) => {
    const count = productCountFor(cat.id);
    if (count > 0) {
      const other = state.categories.find((c) => c.id !== cat.id);
      setTargetCatId(other?.id || '');
      setReassignCat(cat);
      return;
    }
    dispatch({ type: 'DELETE_CATEGORY', payload: cat.id });
    showToast(`Deleted category "${cat.name}".`);
  };

  const handleReassignAndDelete = () => {
    if (!reassignCat || !targetCatId) return;
    dispatch({
      type: 'REASSIGN_CATEGORY_PRODUCTS',
      payload: { fromId: reassignCat.id, toId: targetCatId },
    });
    dispatch({ type: 'DELETE_CATEGORY', payload: reassignCat.id });
    showToast(`Reassigned products and removed "${reassignCat.name}".`);
    setReassignCat(null);
  };

  const handleDrop = (dropIndex: number) => {
    if (dragIdx === null || dragIdx === dropIndex) return;
    const list = [...sortedCategories];
    const [moved] = list.splice(dragIdx, 1);
    list.splice(dropIndex, 0, moved);
    dispatch({ type: 'REORDER_CATEGORIES', payload: list });
    showToast('Category display order updated.');
    setDragIdx(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Taxonomy &amp; Merchandising
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Beverage Categories
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Drag cards to reorder storefront collections, manage subcategories, or archive collections.
          </p>
        </div>

        <button type="button" onClick={() => openModal()} className="oasis-btn-primary">
          <Plus className="w-4 h-4" strokeWidth={1.5} />
          Add Category
        </button>
      </div>

      {/* Search & Bulk Toolbar */}
      <div className="oasis-card p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 w-full sm:max-w-md">
          <Search className="w-4 h-4 text-[#6F6B60] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter categories..."
            className="oasis-input pl-10"
          />
        </div>
        {selectedIds.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[#6F6B60]">{selectedIds.length} selected</span>
            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'BULK_TOGGLE_CATEGORIES', payload: { ids: selectedIds, active: true } });
                showToast('Activated selected categories.');
                setSelectedIds([]);
              }}
              className="oasis-btn-secondary !min-h-[38px] !px-4 text-xs"
            >
              Activate
            </button>
            <button
              type="button"
              onClick={() => {
                dispatch({ type: 'BULK_TOGGLE_CATEGORIES', payload: { ids: selectedIds, active: false } });
                showToast('Archived selected categories.');
                setSelectedIds([]);
              }}
              className="oasis-btn-secondary !min-h-[38px] !px-4 text-xs"
            >
              Archive
            </button>
          </div>
        )}
      </div>

      {/* Category Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {sortedCategories.map((cat, idx) => {
          const count = productCountFor(cat.id);
          const isSelected = selectedIds.includes(cat.id);
          return (
            <div
              key={cat.id}
              draggable
              onDragStart={() => setDragIdx(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => handleDrop(idx)}
              className={`oasis-card-hover p-5 flex flex-col justify-between transition ${
                !cat.active ? 'opacity-70' : ''
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() =>
                        setSelectedIds((prev) =>
                          prev.includes(cat.id)
                            ? prev.filter((id) => id !== cat.id)
                            : [...prev, cat.id]
                        )
                      }
                      className="w-4 h-4 accent-[#2F5D3A]"
                    />
                    <GripVertical className="w-4 h-4 text-[#B08B5B] cursor-grab" />
                    <span
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: cat.color }}
                    />
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#6F6B60]">
                      #{cat.sortOrder}
                    </span>
                  </div>
                  <StatusBadge status={cat.active ? 'Active' : 'Inactive'} />
                </div>

                <h3 className="font-serif text-2xl font-semibold text-[#2B2B26] mt-3">
                  {cat.name}
                </h3>
                <p className="text-xs text-[#6F6B60] mt-1 leading-relaxed">{cat.description}</p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {cat.subcategories.map((sub) => (
                    <span
                      key={sub}
                      className="px-2.5 py-0.5 rounded-full text-[11px] bg-[#FAF6EE] border border-[#E6DDCB] text-[#6F6B60]"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-5 pt-3.5 border-t border-[#E6DDCB] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setSlideCat(cat)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2F5D3A] hover:underline"
                >
                  <Eye className="w-3.5 h-3.5" />
                  {count} Product{count === 1 ? '' : 's'}
                </button>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    title={cat.active ? 'Archive category' : 'Activate category'}
                    onClick={() => {
                      dispatch({
                        type: 'UPDATE_CATEGORY',
                        payload: { ...cat, active: !cat.active },
                      });
                      showToast(cat.active ? `Archived "${cat.name}".` : `Activated "${cat.name}".`);
                    }}
                    className="p-2 rounded-full hover:bg-[#FAF6EE] text-[#6F6B60]"
                  >
                    <Archive className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => openModal(cat)}
                    className="p-2 rounded-full hover:bg-[#FAF6EE] text-[#2B2B26]"
                  >
                    <Pencil className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteAttempt(cat)}
                    className="p-2 rounded-full hover:bg-[#B3382A]/10 text-[#B3382A]"
                  >
                    <Trash2 className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add/Edit Modal */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.name}` : 'New Beverage Category'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <FormField label="Category Name" error={err} required>
            <input value={name} onChange={(e) => setName(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Description">
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="oasis-input !min-h-[70px]"
            />
          </FormField>
          <div className="grid grid-cols-2 gap-4 items-center">
            <FormField label="Accent Color">
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="w-full h-11 rounded-[12px] border border-[#E6DDCB] p-1 bg-white"
              />
            </FormField>
            <label className="inline-flex items-center gap-2 text-sm mt-5 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="w-4 h-4 accent-[#2F5D3A]"
              />
              Active Category
            </label>
          </div>

          <FormField label="Subcategories">
            <div className="flex gap-2">
              <input
                value={subInput}
                onChange={(e) => setSubInput(e.target.value)}
                placeholder="Add subcategory..."
                className="oasis-input"
              />
              <button
                type="button"
                onClick={() => {
                  if (!subInput.trim()) return;
                  if (!subcategories.includes(subInput.trim())) {
                    setSubcategories([...subcategories, subInput.trim()]);
                  }
                  setSubInput('');
                }}
                className="oasis-btn-secondary shrink-0"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-1.5 mt-2">
              {subcategories.map((sub) => (
                <span
                  key={sub}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#E6DDCB] text-xs"
                >
                  {sub}
                  <button
                    type="button"
                    onClick={() => setSubcategories(subcategories.filter((s) => s !== sub))}
                  >
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>
          </FormField>

          <div className="flex justify-end gap-3 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="oasis-btn-primary">
              Save Category
            </button>
          </div>
        </form>
      </Modal>

      {/* Block Delete & Reassign Modal */}
      <Modal
        open={Boolean(reassignCat)}
        onClose={() => setReassignCat(null)}
        title="Category Contains Products"
        subtitle={`"${reassignCat?.name}" currently holds ${
          reassignCat ? productCountFor(reassignCat.id) : 0
        } beverage(s).`}
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#6F6B60]">
            Deleting a category with active products is blocked to protect catalog integrity. Choose a destination category to reassign them first:
          </p>
          <FormField label="Reassign Products To" required>
            <select
              value={targetCatId}
              onChange={(e) => setTargetCatId(e.target.value)}
              className="oasis-input"
            >
              {state.categories
                .filter((c) => c.id !== reassignCat?.id)
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
            </select>
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setReassignCat(null)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button
              type="button"
              onClick={handleReassignAndDelete}
              className="oasis-btn-terracotta"
            >
              Reassign &amp; Delete
            </button>
          </div>
        </div>
      </Modal>

      {/* Slide-over Products in Category */}
      <Drawer
        open={Boolean(slideCat)}
        onClose={() => setSlideCat(null)}
        title={slideCat?.name || ''}
        subtitle="Products currently assigned to this collection"
      >
        {slideCat && (
          <div className="space-y-3">
            {state.products
              .filter((p) => p.categoryId === slideCat.id)
              .map((p) => (
                <div
                  key={p.id}
                  className="p-3.5 rounded-[16px] bg-white border border-[#E6DDCB] flex items-center gap-3"
                >
                  <img
                    src={p.images[0]}
                    alt={p.name}
                    className="w-12 h-14 object-cover oasis-arch border border-[#E6DDCB]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-sm text-[#2B2B26] truncate">{p.name}</p>
                    <p className="text-xs text-[#6F6B60]">
                      {p.sku} · {formatPHP(p.variants[0]?.price || 0)}
                    </p>
                  </div>
                  <StatusBadge status={p.status} />
                </div>
              ))}
          </div>
        )}
      </Drawer>
    </div>
  );
}
