import React, { useState } from 'react';
import { Plus, Pencil, Trash2, FileText, CheckCircle2, Send, Star } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { PurchaseOrderItem, Supplier } from '../../types';
import { Modal, Drawer, FormField, StatusBadge } from '../../components/ui';
import { formatDate, formatPHP, generateId } from '../../utils/format';

export function SuppliersPage() {
  const { state, dispatch, showToast } = useStore();

  const [supModal, setSupModal] = useState(false);
  const [editingSup, setEditingSup] = useState<Supplier | null>(null);
  const [name, setName] = useState('');
  const [contactPerson, setContactPerson] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [leadTimeDays, setLeadTimeDays] = useState(3);
  const [supErr, setSupErr] = useState('');

  const [detailSup, setDetailSup] = useState<Supplier | null>(null);
  const [reassignSup, setReassignSup] = useState<Supplier | null>(null);
  const [targetSupId, setTargetSupId] = useState('');

  // Purchase Order Modal
  const [poModal, setPoModal] = useState(false);
  const [poSupplierId, setPoSupplierId] = useState(state.suppliers[0]?.id || 'sup-1');
  const [poItems, setPoItems] = useState<PurchaseOrderItem[]>([]);

  const openSupForm = (s?: Supplier) => {
    if (s) {
      setEditingSup(s);
      setName(s.name);
      setContactPerson(s.contactPerson);
      setPhone(s.phone);
      setEmail(s.email);
      setAddress(s.address);
      setLeadTimeDays(s.leadTimeDays);
    } else {
      setEditingSup(null);
      setName('');
      setContactPerson('');
      setPhone('');
      setEmail('');
      setAddress('');
      setLeadTimeDays(4);
    }
    setSupErr('');
    setSupModal(true);
  };

  const saveSupplier = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !contactPerson.trim() || !email.trim()) {
      setSupErr('Supplier name, contact person, and email are required.');
      return;
    }
    const payload: Supplier = {
      id: editingSup?.id || generateId('sup'),
      name: name.trim(),
      contactPerson: contactPerson.trim(),
      phone: phone.trim() || '+63 2 8800 0000',
      email: email.trim(),
      address: address.trim() || 'Metro Manila, Philippines',
      leadTimeDays: Number(leadTimeDays) || 3,
      rating: editingSup?.rating || 4.8,
      status: editingSup?.status || 'Active',
    };
    if (editingSup) {
      dispatch({ type: 'UPDATE_SUPPLIER', payload });
      showToast(`Updated supplier "${payload.name}".`);
    } else {
      dispatch({ type: 'ADD_SUPPLIER', payload });
      showToast(`Added supplier "${payload.name}".`);
    }
    setSupModal(false);
  };

  const attemptDeleteSup = (s: Supplier) => {
    const count = state.products.filter((p) => p.supplierId === s.id).length;
    if (count > 0) {
      const alt = state.suppliers.find((x) => x.id !== s.id);
      setTargetSupId(alt?.id || '');
      setReassignSup(s);
      return;
    }
    dispatch({ type: 'DELETE_SUPPLIER', payload: s.id });
    showToast(`Deleted supplier "${s.name}".`);
  };

  const openPoModal = (supplierId?: string) => {
    const sid = supplierId || state.suppliers[0]?.id || 'sup-1';
    setPoSupplierId(sid);
    const supProducts = state.products.filter((p) => p.supplierId === sid);
    const first = supProducts[0];
    setPoItems(
      first
        ? [
            {
              productId: first.id,
              volume: first.variants[0]?.volume || '330ml',
              qty: 20,
              unitCost: first.variants[0]?.cost || 60,
            },
          ]
        : []
    );
    setPoModal(true);
  };

  const poTotal = poItems.reduce((s, it) => s + it.qty * it.unitCost, 0);

  const submitPo = (status: 'Draft' | 'Sent') => {
    if (poItems.length === 0) return;
    const id = `PO-${1005 + state.purchaseOrders.length}`;
    dispatch({
      type: 'CREATE_PO',
      payload: {
        id,
        supplierId: poSupplierId,
        items: poItems,
        total: poTotal,
        status,
        createdAt: new Date().toISOString(),
      },
    });
    showToast(`Purchase Order ${id} saved as ${status}.`);
    setPoModal(false);
  };

  const supProductsForPo = state.products.filter((p) => p.supplierId === poSupplierId);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Roasters, Orchards &amp; Springs
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Suppliers &amp; Purchase Orders
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Partner directory and replenishment orders that feed stock directly upon receipt.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button type="button" onClick={() => openPoModal()} className="oasis-btn-secondary">
            <FileText className="w-4 h-4" strokeWidth={1.5} />
            Create Purchase Order
          </button>
          <button type="button" onClick={() => openSupForm()} className="oasis-btn-primary">
            <Plus className="w-4 h-4" strokeWidth={1.5} />
            Add Supplier
          </button>
        </div>
      </div>

      {/* Suppliers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.suppliers.map((s) => {
          const prodCount = state.products.filter((p) => p.supplierId === s.id).length;
          const poCount = state.purchaseOrders.filter((po) => po.supplierId === s.id).length;
          return (
            <div key={s.id} className="oasis-card-hover p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-start justify-between">
                  <div>
                    <StatusBadge status={s.status} />
                    <h3 className="font-serif text-2xl font-semibold text-[#2B2B26] mt-2">
                      {s.name}
                    </h3>
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#D9902F]">
                    <Star className="w-3.5 h-3.5 fill-current" /> {s.rating}
                  </span>
                </div>
                <p className="text-xs text-[#6F6B60] mt-1">{s.contactPerson} · {s.phone}</p>
                <p className="text-xs text-[#6F6B60]">{s.email}</p>
                <p className="text-xs text-[#6F6B60] mt-2">{s.address}</p>
                <div className="mt-3 flex gap-3 text-xs font-medium text-[#2F5D3A]">
                  <span>{prodCount} products</span>
                  <span>·</span>
                  <span>{poCount} POs</span>
                  <span>·</span>
                  <span>{s.leadTimeDays}d lead</span>
                </div>
              </div>

              <div className="mt-5 pt-3 border-t border-[#E6DDCB] flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setDetailSup(s)}
                  className="text-xs font-semibold text-[#2F5D3A] hover:underline"
                >
                  View Details &amp; POs
                </button>
                <div className="flex gap-1">
                  <button
                    type="button"
                    onClick={() => openPoModal(s.id)}
                    className="px-3 py-1 rounded-full bg-[#FAF6EE] border border-[#E6DDCB] text-xs font-medium hover:bg-[#E8DCC4]/60"
                  >
                    New PO
                  </button>
                  <button
                    type="button"
                    onClick={() => openSupForm(s)}
                    className="p-2 rounded-full hover:bg-[#FAF6EE]"
                  >
                    <Pencil className="w-4 h-4" strokeWidth={1.5} />
                  </button>
                  <button
                    type="button"
                    onClick={() => attemptDeleteSup(s)}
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

      {/* Purchase Orders Table */}
      <div className="oasis-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6DDCB]">
          <h2 className="font-serif text-2xl font-semibold text-[#2B2B26]">Purchase Orders</h2>
          <p className="text-xs text-[#6F6B60]">
            Marking a Purchase Order as Received immediately increments variant stock and logs StockMovements.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
              <tr>
                <th className="py-3 px-4">PO Number</th>
                <th className="py-3 px-4">Supplier</th>
                <th className="py-3 px-4">Items</th>
                <th className="py-3 px-4">Total Cost</th>
                <th className="py-3 px-4">Created</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDCB]/60">
              {state.purchaseOrders.map((po) => {
                const sup = state.suppliers.find((s) => s.id === po.supplierId);
                return (
                  <tr key={po.id}>
                    <td className="py-3.5 px-4 font-semibold text-[#2F5D3A]">{po.id}</td>
                    <td className="py-3.5 px-4 font-medium">{sup?.name || po.supplierId}</td>
                    <td className="py-3.5 px-4 text-xs text-[#6F6B60]">
                      {po.items.reduce((s, it) => s + it.qty, 0)} units ({po.items.length} line)
                    </td>
                    <td className="py-3.5 px-4 font-semibold">{formatPHP(po.total)}</td>
                    <td className="py-3.5 px-4 text-xs text-[#6F6B60]">{formatDate(po.createdAt)}</td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={po.status} />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex gap-2">
                        {po.status === 'Draft' && (
                          <button
                            type="button"
                            onClick={() => {
                              dispatch({ type: 'UPDATE_PO_STATUS', payload: { id: po.id, status: 'Sent' } });
                              showToast(`${po.id} marked Sent.`);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#BFD9DE]/50 text-[#1F3D2B] text-xs font-medium"
                          >
                            <Send className="w-3 h-3" /> Send
                          </button>
                        )}
                        {po.status !== 'Received' && (
                          <button
                            type="button"
                            onClick={() => {
                              dispatch({
                                type: 'UPDATE_PO_STATUS',
                                payload: { id: po.id, status: 'Received' },
                              });
                              showToast(`${po.id} received — stock replenished!`);
                            }}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-[#2F5D3A] text-white text-xs font-medium"
                          >
                            <CheckCircle2 className="w-3 h-3" /> Mark Received
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit Supplier Modal */}
      <Modal
        open={supModal}
        onClose={() => setSupModal(false)}
        title={editingSup ? `Edit ${editingSup.name}` : 'Add Supplier Partner'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={saveSupplier} className="space-y-4">
          {supErr && <p className="text-xs text-[#B3382A]">{supErr}</p>}
          <FormField label="Company Name" required>
            <input value={name} onChange={(e) => setName(e.target.value)} className="oasis-input" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Contact Person" required>
              <input
                value={contactPerson}
                onChange={(e) => setContactPerson(e.target.value)}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Phone">
              <input value={phone} onChange={(e) => setPhone(e.target.value)} className="oasis-input" />
            </FormField>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Email" required>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Lead Time (Days)">
              <input
                type="number"
                min={1}
                value={leadTimeDays}
                onChange={(e) => setLeadTimeDays(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
          </div>
          <FormField label="Address">
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="oasis-input" />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setSupModal(false)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="oasis-btn-primary">
              Save Supplier
            </button>
          </div>
        </form>
      </Modal>

      {/* Create PO Modal */}
      <Modal
        open={poModal}
        onClose={() => setPoModal(false)}
        title="Create Purchase Order"
        subtitle="Select a supplier and choose replenishment lines from their catalog."
        maxWidth="max-w-2xl"
      >
        <div className="space-y-4">
          <FormField label="Supplier">
            <select
              value={poSupplierId}
              onChange={(e) => {
                const sid = e.target.value;
                setPoSupplierId(sid);
                const first = state.products.find((p) => p.supplierId === sid);
                setPoItems(
                  first
                    ? [
                        {
                          productId: first.id,
                          volume: first.variants[0]?.volume || '',
                          qty: 20,
                          unitCost: first.variants[0]?.cost || 50,
                        },
                      ]
                    : []
                );
              }}
              className="oasis-input"
            >
              {state.suppliers.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </FormField>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
                Line Items
              </span>
              <button
                type="button"
                onClick={() => {
                  const first = supProductsForPo[0];
                  if (!first) return;
                  setPoItems([
                    ...poItems,
                    {
                      productId: first.id,
                      volume: first.variants[0]?.volume || '',
                      qty: 10,
                      unitCost: first.variants[0]?.cost || 50,
                    },
                  ]);
                }}
                className="text-xs font-semibold text-[#2F5D3A] hover:underline"
              >
                + Add Line
              </button>
            </div>
            {poItems.map((item, idx) => {
              const prod = supProductsForPo.find((p) => p.id === item.productId) || supProductsForPo[0];
              return (
                <div key={idx} className="grid grid-cols-12 gap-2 items-center">
                  <select
                    value={item.productId}
                    onChange={(e) => {
                      const p = supProductsForPo.find((pr) => pr.id === e.target.value);
                      const next = [...poItems];
                      next[idx].productId = e.target.value;
                      next[idx].volume = p?.variants[0]?.volume || '';
                      next[idx].unitCost = p?.variants[0]?.cost || 50;
                      setPoItems(next);
                    }}
                    className="oasis-input col-span-5 !min-h-[38px] text-xs"
                  >
                    {supProductsForPo.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                  <select
                    value={item.volume}
                    onChange={(e) => {
                      const v = prod?.variants.find((vr) => vr.volume === e.target.value);
                      const next = [...poItems];
                      next[idx].volume = e.target.value;
                      next[idx].unitCost = v?.cost || next[idx].unitCost;
                      setPoItems(next);
                    }}
                    className="oasis-input col-span-3 !min-h-[38px] text-xs"
                  >
                    {(prod?.variants || []).map((v) => (
                      <option key={v.volume} value={v.volume}>
                        {v.volume}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min={1}
                    value={item.qty}
                    onChange={(e) => {
                      const next = [...poItems];
                      next[idx].qty = Math.max(1, Number(e.target.value));
                      setPoItems(next);
                    }}
                    className="oasis-input col-span-2 !min-h-[38px] text-xs"
                  />
                  <span className="col-span-2 text-right text-xs font-semibold">
                    {formatPHP(item.qty * item.unitCost)}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-3 border-t border-[#E6DDCB]">
            <span className="font-semibold text-sm">Auto-Calculated Total</span>
            <span className="font-serif text-2xl font-semibold text-[#2F5D3A]">
              {formatPHP(poTotal)}
            </span>
          </div>

          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setPoModal(false)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button type="button" onClick={() => submitPo('Draft')} className="oasis-btn-secondary">
              Save Draft
            </button>
            <button type="button" onClick={() => submitPo('Sent')} className="oasis-btn-primary">
              Send Purchase Order
            </button>
          </div>
        </div>
      </Modal>

      {/* Reassign Supplier Block Modal */}
      <Modal
        open={Boolean(reassignSup)}
        onClose={() => setReassignSup(null)}
        title="Supplier Has Active Products"
        maxWidth="max-w-md"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#6F6B60]">
            Cannot delete "{reassignSup?.name}" while products depend on it. Reassign those products to another supplier first:
          </p>
          <select
            value={targetSupId}
            onChange={(e) => setTargetSupId(e.target.value)}
            className="oasis-input"
          >
            {state.suppliers
              .filter((s) => s.id !== reassignSup?.id)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
          </select>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setReassignSup(null)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button
              type="button"
              onClick={() => {
                if (!reassignSup || !targetSupId) return;
                dispatch({
                  type: 'REASSIGN_SUPPLIER_PRODUCTS',
                  payload: { fromId: reassignSup.id, toId: targetSupId },
                });
                dispatch({ type: 'DELETE_SUPPLIER', payload: reassignSup.id });
                showToast(`Reassigned products and removed "${reassignSup.name}".`);
                setReassignSup(null);
              }}
              className="oasis-btn-terracotta"
            >
              Reassign &amp; Delete
            </button>
          </div>
        </div>
      </Modal>

      {/* Supplier Detail Drawer */}
      <Drawer
        open={Boolean(detailSup)}
        onClose={() => setDetailSup(null)}
        title={detailSup?.name || ''}
        subtitle={detailSup ? `${detailSup.contactPerson} · ${detailSup.leadTimeDays} days lead time` : ''}
      >
        {detailSup && (
          <div className="space-y-5">
            <div>
              <h3 className="font-serif text-xl font-semibold mb-2">Supplied Beverages</h3>
              <div className="space-y-2">
                {state.products
                  .filter((p) => p.supplierId === detailSup.id)
                  .map((p) => (
                    <div
                      key={p.id}
                      className="p-3 rounded-[14px] bg-white border border-[#E6DDCB] flex justify-between text-xs"
                    >
                      <span className="font-medium">{p.name}</span>
                      <span className="text-[#6F6B60]">{p.sku}</span>
                    </div>
                  ))}
              </div>
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold mb-2">Purchase Order History</h3>
              <div className="space-y-2">
                {state.purchaseOrders
                  .filter((po) => po.supplierId === detailSup.id)
                  .map((po) => (
                    <div
                      key={po.id}
                      className="p-3 rounded-[14px] bg-white border border-[#E6DDCB] flex justify-between items-center text-xs"
                    >
                      <div>
                        <p className="font-semibold text-[#2F5D3A]">{po.id}</p>
                        <p className="text-[#6F6B60]">{formatDate(po.createdAt)}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold">{formatPHP(po.total)}</p>
                        <StatusBadge status={po.status} />
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
