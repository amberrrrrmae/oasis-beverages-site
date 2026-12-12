import React, { useMemo, useState } from 'react';
import {
  SlidersHorizontal,
  Download,
  AlertTriangle,
  History,
  RotateCcw,
  CalendarClock,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { StockReason, StorageLocation } from '../../types';
import { DataTable, DataTableColumn } from '../../components/ui/DataTable';
import { Modal, FormField, StatusBadge } from '../../components/ui';
import { daysUntil, exportToCSV, formatDate, formatDateTime, formatPHP, generateId } from '../../utils/format';

interface InventoryRow {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  categoryId: string;
  categoryName: string;
  volume: string;
  stock: number;
  reorderLevel: number;
  cost: number;
  location: StorageLocation;
  expiryDate?: string;
}

export function InventoryPage() {
  const { state, dispatch, showToast } = useStore();
  const [tab, setTab] = useState<'stock' | 'movements' | 'expiry' | 'returns'>('stock');
  const [catFilter, setCatFilter] = useState('');
  const [locFilter, setLocFilter] = useState('');

  // Movement filters
  const [movReason, setMovReason] = useState('');
  const [movProduct, setMovProduct] = useState('');
  const [movDate, setMovDate] = useState('');

  // Adjust Stock Modal
  const [adjustRow, setAdjustRow] = useState<InventoryRow | null>(null);
  const [adjMode, setAdjMode] = useState<'add' | 'remove'>('add');
  const [adjQty, setAdjQty] = useState(10);
  const [adjReason, setAdjReason] = useState<StockReason>('Received');
  const [adjLoc, setAdjLoc] = useState<StorageLocation>('Main Warehouse');
  const [adjNote, setAdjNote] = useState('');

  // Return/Damage Log Modal
  const [retModalOpen, setRetModalOpen] = useState(false);
  const [retOrderId, setRetOrderId] = useState(state.orders[0]?.id || '');
  const [retProdId, setRetProdId] = useState(state.products[0]?.id || '');
  const [retVol, setRetVol] = useState(state.products[0]?.variants[0]?.volume || '330ml');
  const [retQty, setRetQty] = useState(1);
  const [retReason, setRetReason] = useState<'Damaged in Transit' | 'Expired' | 'Wrong Item' | 'Customer Return'>('Damaged in Transit');

  const inventoryRows: InventoryRow[] = useMemo(() => {
    const rows: InventoryRow[] = [];
    for (const p of state.products) {
      const cat = state.categories.find((c) => c.id === p.categoryId);
      for (const v of p.variants) {
        const loc = v.location || 'Main Warehouse';
        if (catFilter && p.categoryId !== catFilter) continue;
        if (locFilter && loc !== locFilter) continue;
        rows.push({
          id: `${p.id}::${v.volume}`,
          productId: p.id,
          productName: p.name,
          sku: p.sku,
          categoryId: p.categoryId,
          categoryName: cat?.name || '',
          volume: v.volume,
          stock: v.stock,
          reorderLevel: v.reorderLevel,
          cost: v.cost,
          location: loc,
          expiryDate: v.expiryDate,
        });
      }
    }
    return rows;
  }, [state.products, state.categories, catFilter, locFilter]);

  const expiringRows = useMemo(
    () =>
      inventoryRows.filter((r) => {
        const d = daysUntil(r.expiryDate);
        return d !== null && d <= 30;
      }),
    [inventoryRows]
  );

  const filteredMovements = useMemo(() => {
    return state.stockMovements.filter((m) => {
      if (movReason && m.reason !== movReason) return false;
      if (movProduct && m.productId !== movProduct) return false;
      if (movDate && !m.at.startsWith(movDate)) return false;
      return true;
    });
  }, [state.stockMovements, movReason, movProduct, movDate]);

  const handleAdjustSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adjustRow || adjQty <= 0) return;
    const change = adjMode === 'add' ? adjQty : -adjQty;
    dispatch({
      type: 'ADJUST_STOCK',
      payload: {
        productId: adjustRow.productId,
        volume: adjustRow.volume,
        change,
        reason: adjReason,
        location: adjLoc,
        note: adjNote.trim() || 'Manual warehouse adjustment',
      },
    });
    showToast(`Adjusted ${adjustRow.productName} (${adjustRow.volume}) by ${change > 0 ? `+${change}` : change}.`);
    setAdjustRow(null);
  };

  const handleLogReturn = (e: React.FormEvent) => {
    e.preventDefault();
    const prod = state.products.find((p) => p.id === retProdId);
    const variant = prod?.variants.find((v) => v.volume === retVol) || prod?.variants[0];
    if (!prod || !variant) return;
    const refund = variant.price * retQty;
    dispatch({
      type: 'LOG_RETURN',
      payload: {
        id: generateId('RET').toUpperCase(),
        orderId: retOrderId,
        productId: prod.id,
        volume: variant.volume,
        qty: retQty,
        reason: retReason,
        refundAmount: refund,
        status: retReason === 'Customer Return' ? 'Restocked' : 'Refunded',
        at: new Date().toISOString(),
      },
    });
    dispatch({
      type: 'ADJUST_STOCK',
      payload: {
        productId: prod.id,
        volume: variant.volume,
        change: retReason === 'Customer Return' ? retQty : -retQty,
        reason: retReason === 'Expired' ? 'Expired' : retReason === 'Customer Return' ? 'Return' : 'Damaged',
        note: `${retOrderId} · ${retReason}`,
      },
    });
    showToast(`Logged ${retReason} for ${prod.name}.`);
    setRetModalOpen(false);
  };

  const columns: DataTableColumn<InventoryRow>[] = [
    {
      key: 'productName',
      label: 'Product & Variant',
      sortable: true,
      sortValue: (r) => r.productName,
      render: (r) => (
        <div>
          <p className="font-semibold text-[#2B2B26]">{r.productName}</p>
          <p className="text-xs text-[#6F6B60]">
            {r.sku} · {r.volume} · {r.categoryName}
          </p>
        </div>
      ),
    },
    {
      key: 'location',
      label: 'Location',
      sortable: true,
      sortValue: (r) => r.location,
      render: (r) => (
        <span className="px-2.5 py-1 rounded-full text-xs bg-[#FAF6EE] border border-[#E6DDCB]">
          {r.location}
        </span>
      ),
    },
    {
      key: 'stock',
      label: 'Level vs Reorder',
      sortable: true,
      sortValue: (r) => r.stock,
      render: (r) => {
        const ratio = Math.min(100, Math.round((r.stock / Math.max(1, r.reorderLevel * 3)) * 100));
        const barColor =
          r.stock <= r.reorderLevel
            ? 'bg-[#B3382A]'
            : r.stock <= r.reorderLevel * 1.6
            ? 'bg-[#D9902F]'
            : 'bg-[#3E7D4A]';
        return (
          <div className="w-44 space-y-1">
            <div className="flex justify-between text-xs font-medium">
              <span>{r.stock} units</span>
              <span className="text-[#6F6B60]">min {r.reorderLevel}</span>
            </div>
            <div className="h-2 rounded-full bg-[#E8DCC4] overflow-hidden">
              <div className={`h-full rounded-full ${barColor}`} style={{ width: `${ratio}%` }} />
            </div>
          </div>
        );
      },
    },
    {
      key: 'valuation',
      label: 'Stock Value',
      sortable: true,
      sortValue: (r) => r.stock * r.cost,
      render: (r) => <span className="font-medium">{formatPHP(r.stock * r.cost)}</span>,
    },
    {
      key: 'actions',
      label: 'Adjust',
      render: (r) => (
        <button
          type="button"
          onClick={() => {
            setAdjustRow(r);
            setAdjMode('add');
            setAdjQty(10);
            setAdjReason('Received');
            setAdjLoc(r.location);
            setAdjNote('');
          }}
          className="oasis-btn-secondary !min-h-[36px] !px-3.5 text-xs"
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          Adjust Stock
        </button>
      ),
    },
  ];

  const handleExportCSV = () => {
    exportToCSV(
      'oasis-house-inventory.csv',
      ['SKU', 'Product', 'Category', 'Volume', 'Location', 'Stock', 'Reorder Level', 'Unit Cost', 'Valuation', 'Expiry'],
      inventoryRows.map((r) => [
        r.sku,
        r.productName,
        r.categoryName,
        r.volume,
        r.location,
        r.stock,
        r.reorderLevel,
        r.cost,
        r.stock * r.cost,
        r.expiryDate || '',
      ])
    );
    showToast('Exported inventory valuation CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Cold Storage &amp; Cellar Control
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Inventory &amp; Movements
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Variant-level tracking, expiry vigilance, returns &amp; immutable audit ledger.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => setRetModalOpen(true)}
            className="oasis-btn-secondary"
          >
            <RotateCcw className="w-4 h-4" strokeWidth={1.5} />
            Log Return / Damage
          </button>
          <button type="button" onClick={handleExportCSV} className="oasis-btn-primary">
            <Download className="w-4 h-4" strokeWidth={1.5} />
            Export CSV
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'stock', label: `Stock Levels (${inventoryRows.length})`, icon: SlidersHorizontal },
          { id: 'movements', label: `Movement Log (${state.stockMovements.length})`, icon: History },
          { id: 'expiry', label: `Expiry Tracker (${expiringRows.length})`, icon: CalendarClock },
          { id: 'returns', label: `Returns & Damages (${state.returns.length})`, icon: RotateCcw },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium transition ${
                tab === t.id
                  ? 'bg-[#2F5D3A] text-white'
                  : 'bg-white border border-[#E6DDCB] text-[#6F6B60] hover:text-[#2B2B26]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'stock' && (
        <DataTable
          data={inventoryRows}
          columns={columns}
          searchPlaceholder="Search product, SKU, or volume..."
          searchFilter={(r, q) =>
            r.productName.toLowerCase().includes(q) ||
            r.sku.toLowerCase().includes(q) ||
            r.volume.toLowerCase().includes(q)
          }
          toolbarExtras={
            <div className="flex flex-wrap gap-2">
              <select
                value={catFilter}
                onChange={(e) => setCatFilter(e.target.value)}
                className="oasis-input !min-h-[40px] text-xs w-44"
              >
                <option value="">All Categories</option>
                {state.categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                value={locFilter}
                onChange={(e) => setLocFilter(e.target.value)}
                className="oasis-input !min-h-[40px] text-xs w-40"
              >
                <option value="">All Locations</option>
                <option value="Main Warehouse">Main Warehouse</option>
                <option value="Cold Storage">Cold Storage</option>
                <option value="Store Shelf">Store Shelf</option>
              </select>
            </div>
          }
        />
      )}

      {tab === 'movements' && (
        <div className="oasis-card overflow-hidden">
          <div className="p-4 border-b border-[#E6DDCB] flex flex-wrap gap-3 bg-[#FAF6EE]/50">
            <select
              value={movProduct}
              onChange={(e) => setMovProduct(e.target.value)}
              className="oasis-input !min-h-[40px] text-xs w-56"
            >
              <option value="">All Products</option>
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
            <select
              value={movReason}
              onChange={(e) => setMovReason(e.target.value)}
              className="oasis-input !min-h-[40px] text-xs w-44"
            >
              <option value="">All Reasons</option>
              {['Received', 'Sold', 'Damaged', 'Expired', 'Correction', 'Cancelled Order', 'Return'].map(
                (r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                )
              )}
            </select>
            <input
              type="date"
              value={movDate}
              onChange={(e) => setMovDate(e.target.value)}
              className="oasis-input !min-h-[40px] text-xs w-40"
            />
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Product</th>
                  <th className="py-3 px-4">Variant</th>
                  <th className="py-3 px-4">Change</th>
                  <th className="py-3 px-4">Reason</th>
                  <th className="py-3 px-4">Note</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDCB]/60">
                {filteredMovements.map((m) => {
                  const p = state.products.find((pr) => pr.id === m.productId);
                  return (
                    <tr key={m.id}>
                      <td className="py-3 px-4 text-xs text-[#6F6B60]">{formatDateTime(m.at)}</td>
                      <td className="py-3 px-4 font-medium">{p?.name || m.productId}</td>
                      <td className="py-3 px-4 text-xs">{m.volume}</td>
                      <td
                        className={`py-3 px-4 font-semibold ${
                          m.change >= 0 ? 'text-[#3E7D4A]' : 'text-[#B3382A]'
                        }`}
                      >
                        {m.change >= 0 ? `+${m.change}` : m.change}
                      </td>
                      <td className="py-3 px-4">
                        <StatusBadge status={m.reason} />
                      </td>
                      <td className="py-3 px-4 text-xs text-[#6F6B60]">{m.note || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {tab === 'expiry' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {expiringRows.map((r) => {
            const days = daysUntil(r.expiryDate) ?? 0;
            return (
              <div key={r.id} className="oasis-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#C8553D] inline-flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Expires in {days} day(s)
                    </span>
                    <span className="text-xs text-[#6F6B60]">{r.location}</span>
                  </div>
                  <h3 className="font-serif text-xl font-semibold mt-2">{r.productName}</h3>
                  <p className="text-xs text-[#6F6B60] mt-1">
                    {r.volume} · {r.stock} units remaining · Best before {formatDate(r.expiryDate || '')}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setAdjustRow(r);
                    setAdjMode('remove');
                    setAdjQty(Math.min(5, r.stock));
                    setAdjReason('Expired');
                    setAdjLoc(r.location);
                    setAdjNote('Expiry rotation write-off');
                  }}
                  className="oasis-btn-secondary mt-4 text-xs"
                >
                  Write Off Expired Batch
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'returns' && (
        <div className="oasis-card overflow-hidden">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
              <tr>
                <th className="py-3 px-4">Return ID</th>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Product</th>
                <th className="py-3 px-4">Qty</th>
                <th className="py-3 px-4">Reason</th>
                <th className="py-3 px-4">Refund</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDCB]/60">
              {state.returns.map((ret) => {
                const p = state.products.find((pr) => pr.id === ret.productId);
                return (
                  <tr key={ret.id}>
                    <td className="py-3 px-4 font-semibold">{ret.id}</td>
                    <td className="py-3 px-4 text-[#2F5D3A]">{ret.orderId}</td>
                    <td className="py-3 px-4">{p?.name} ({ret.volume})</td>
                    <td className="py-3 px-4">{ret.qty}</td>
                    <td className="py-3 px-4 text-xs">{ret.reason}</td>
                    <td className="py-3 px-4 font-medium">{formatPHP(ret.refundAmount)}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={ret.status} />
                    </td>
                    <td className="py-3 px-4 text-xs text-[#6F6B60]">{formatDate(ret.at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Adjust Stock Modal */}
      <Modal
        open={Boolean(adjustRow)}
        onClose={() => setAdjustRow(null)}
        title="Adjust Stock Balance"
        subtitle={adjustRow ? `${adjustRow.productName} (${adjustRow.volume})` : ''}
        maxWidth="max-w-md"
      >
        {adjustRow && (
          <form onSubmit={handleAdjustSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setAdjMode('add');
                  setAdjReason('Received');
                }}
                className={`py-2.5 rounded-full text-xs font-semibold border ${
                  adjMode === 'add'
                    ? 'bg-[#2F5D3A] text-white border-[#2F5D3A]'
                    : 'bg-white border-[#E6DDCB]'
                }`}
              >
                + Add Stock
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdjMode('remove');
                  setAdjReason('Damaged');
                }}
                className={`py-2.5 rounded-full text-xs font-semibold border ${
                  adjMode === 'remove'
                    ? 'bg-[#C8553D] text-white border-[#C8553D]'
                    : 'bg-white border-[#E6DDCB]'
                }`}
              >
                - Remove Stock
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <FormField label="Quantity" required>
                <input
                  type="number"
                  min={1}
                  value={adjQty}
                  onChange={(e) => setAdjQty(Math.max(1, Number(e.target.value)))}
                  className="oasis-input"
                />
              </FormField>
              <FormField label="Reason" required>
                <select
                  value={adjReason}
                  onChange={(e) => setAdjReason(e.target.value as StockReason)}
                  className="oasis-input"
                >
                  <option value="Received">Received</option>
                  <option value="Correction">Correction</option>
                  <option value="Damaged">Damaged</option>
                  <option value="Expired">Expired</option>
                  <option value="Return">Return</option>
                </select>
              </FormField>
            </div>
            <FormField label="Storage Location">
              <select
                value={adjLoc}
                onChange={(e) => setAdjLoc(e.target.value as StorageLocation)}
                className="oasis-input"
              >
                <option value="Main Warehouse">Main Warehouse</option>
                <option value="Cold Storage">Cold Storage</option>
                <option value="Store Shelf">Store Shelf</option>
              </select>
            </FormField>
            <FormField label="Audit Note">
              <input
                value={adjNote}
                onChange={(e) => setAdjNote(e.target.value)}
                placeholder="Batch note or reference..."
                className="oasis-input"
              />
            </FormField>
            <div className="flex justify-end gap-3 pt-2">
              <button type="button" onClick={() => setAdjustRow(null)} className="oasis-btn-secondary">
                Cancel
              </button>
              <button type="submit" className="oasis-btn-primary">
                Confirm Adjustment
              </button>
            </div>
          </form>
        )}
      </Modal>

      {/* Log Return / Damage Modal */}
      <Modal
        open={retModalOpen}
        onClose={() => setRetModalOpen(false)}
        title="Log Return or Damage"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleLogReturn} className="space-y-4">
          <FormField label="Order Reference">
            <select
              value={retOrderId}
              onChange={(e) => setRetOrderId(e.target.value)}
              className="oasis-input"
            >
              {state.orders.slice(0, 20).map((o) => (
                <option key={o.id} value={o.id}>
                  {o.id}
                </option>
              ))}
            </select>
          </FormField>
          <FormField label="Beverage">
            <select
              value={retProdId}
              onChange={(e) => {
                const p = state.products.find((pr) => pr.id === e.target.value);
                setRetProdId(e.target.value);
                setRetVol(p?.variants[0]?.volume || '');
              }}
              className="oasis-input"
            >
              {state.products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Quantity">
              <input
                type="number"
                min={1}
                value={retQty}
                onChange={(e) => setRetQty(Math.max(1, Number(e.target.value)))}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Reason">
              <select
                value={retReason}
                onChange={(e) => setRetReason(e.target.value as typeof retReason)}
                className="oasis-input"
              >
                <option value="Damaged in Transit">Damaged in Transit</option>
                <option value="Expired">Expired</option>
                <option value="Wrong Item">Wrong Item</option>
                <option value="Customer Return">Customer Return</option>
              </select>
            </FormField>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setRetModalOpen(false)}
              className="oasis-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" className="oasis-btn-primary">
              Record Entry
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
