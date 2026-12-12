import React, { useState } from 'react';
import { Plus, Pencil, Trash2, Tag, Power } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { Promotion } from '../../types';
import { getPromoStatus } from '../../store/calculations';
import { Modal, ConfirmDialog, FormField, StatusBadge } from '../../components/ui';
import { formatDate, formatPHP, generateId } from '../../utils/format';

export function PromotionsPage() {
  const { state, dispatch, showToast } = useStore();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Promotion | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Promotion | null>(null);

  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [type, setType] = useState<'percent' | 'fixed'>('percent');
  const [value, setValue] = useState(10);
  const [minSpend, setMinSpend] = useState(200);
  const [categoryId, setCategoryId] = useState('');
  const [startDate, setStartDate] = useState('2026-01-01');
  const [endDate, setEndDate] = useState('2027-12-31');
  const [active, setActive] = useState(true);
  const [err, setErr] = useState('');

  const openModal = (p?: Promotion) => {
    if (p) {
      setEditing(p);
      setName(p.name);
      setCode(p.code);
      setType(p.type);
      setValue(p.value);
      setMinSpend(p.minSpend);
      setCategoryId(p.categoryId || '');
      setStartDate(p.startDate);
      setEndDate(p.endDate);
      setActive(p.active);
    } else {
      setEditing(null);
      setName('');
      setCode('');
      setType('percent');
      setValue(10);
      setMinSpend(300);
      setCategoryId('');
      setStartDate('2026-12-01');
      setEndDate('2027-06-30');
      setActive(true);
    }
    setErr('');
    setModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !code.trim() || value <= 0) {
      setErr('Promotion name, code, and positive discount value are required.');
      return;
    }
    const payload: Promotion = {
      id: editing?.id || generateId('promo'),
      name: name.trim(),
      code: code.trim().toUpperCase(),
      type,
      value: Number(value),
      minSpend: Number(minSpend) || 0,
      categoryId: categoryId || undefined,
      startDate,
      endDate,
      active,
    };
    if (editing) {
      dispatch({ type: 'UPDATE_PROMOTION', payload });
      showToast(`Updated promotion ${payload.code}.`);
    } else {
      dispatch({ type: 'ADD_PROMOTION', payload });
      showToast(`Created promotion ${payload.code}.`);
    }
    setModalOpen(false);
  };

  const usageCount = (promoCode: string) =>
    state.orders.filter((o) => o.promoCode?.toUpperCase() === promoCode.toUpperCase()).length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Privileges &amp; Coupons
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Promotions &amp; Codes
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Date-bounded incentives enforced automatically at storefront cart and checkout.
          </p>
        </div>

        <button type="button" onClick={() => openModal()} className="oasis-btn-primary">
          <Plus className="w-4 h-4" /> Create Promotion
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.promotions.map((p) => {
          const computedStatus = getPromoStatus(p);
          const used = usageCount(p.code);
          const cat = state.categories.find((c) => c.id === p.categoryId);

          return (
            <div key={p.id} className="oasis-card-hover p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#E6DDCB] text-xs font-bold tracking-wider text-[#2F5D3A]">
                    <Tag className="w-3.5 h-3.5 text-[#C8553D]" />
                    {p.code}
                  </span>
                  <StatusBadge status={computedStatus} />
                </div>

                <h3 className="font-serif text-2xl font-semibold mt-3">{p.name}</h3>
                <p className="text-lg font-semibold text-[#C8553D] mt-1">
                  {p.type === 'percent' ? `${p.value}% OFF` : `${formatPHP(p.value)} OFF`}
                </p>

                <div className="mt-3 space-y-1 text-xs text-[#6F6B60]">
                  <p>Minimum Spend: {formatPHP(p.minSpend)}</p>
                  <p>Scope: {cat ? `${cat.name} only` : 'All beverage categories'}</p>
                  <p>
                    Window: {formatDate(p.startDate)} – {formatDate(p.endDate)}
                  </p>
                  <p className="font-semibold text-[#2F5D3A]">Used in {used} order(s)</p>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-[#E6DDCB] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'UPDATE_PROMOTION', payload: { ...p, active: !p.active } });
                    showToast(`${p.code} ${p.active ? 'deactivated' : 'activated'}.`);
                  }}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#6F6B60] hover:text-[#2B2B26]"
                >
                  <Power className="w-3.5 h-3.5" />
                  {p.active ? 'Deactivate' : 'Activate'}
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openModal(p)}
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
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Edit ${editing.code}` : 'New Promotion'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          {err && <p className="text-xs text-[#B3382A]">{err}</p>}
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Promotion Name" required>
              <input value={name} onChange={(e) => setName(e.target.value)} className="oasis-input" />
            </FormField>
            <FormField label="Promo Code" required>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                className="oasis-input uppercase"
              />
            </FormField>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <FormField label="Discount Type">
              <select
                value={type}
                onChange={(e) => setType(e.target.value as 'percent' | 'fixed')}
                className="oasis-input"
              >
                <option value="percent">Percent (%)</option>
                <option value="fixed">Fixed (₱)</option>
              </select>
            </FormField>
            <FormField label="Value" required>
              <input
                type="number"
                min={1}
                value={value}
                onChange={(e) => setValue(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Min Spend (₱)">
              <input
                type="number"
                min={0}
                value={minSpend}
                onChange={(e) => setMinSpend(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
          </div>
          <FormField label="Category Scope (Optional)">
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="oasis-input"
            >
              <option value="">All Categories</option>
              {state.categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Start Date">
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="oasis-input"
              />
            </FormField>
            <FormField label="End Date">
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="oasis-input"
              />
            </FormField>
          </div>
          <label className="inline-flex items-center gap-2 text-sm cursor-pointer">
            <input
              type="checkbox"
              checked={active}
              onChange={(e) => setActive(e.target.checked)}
              className="w-4 h-4 accent-[#2F5D3A]"
            />
            Promotion Active
          </label>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setModalOpen(false)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="oasis-btn-primary">
              Save Promotion
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) {
            dispatch({ type: 'DELETE_PROMOTION', payload: deleteTarget.id });
            showToast(`Deleted promo ${deleteTarget.code}.`);
          }
        }}
        title="Delete Promotion"
        message={`Delete promo code "${deleteTarget?.code}"?`}
        confirmLabel="Delete"
      />
    </div>
  );
}
