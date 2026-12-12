import React, { useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  RotateCcw,
  XCircle,
  ArrowLeft,
  MapPin,
  Heart,
  Plus,
  Trash2,
  Printer,
  Download,
  User,
  Receipt,
  Save,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { StatusBadge, ConfirmDialog, Modal, FormField } from '../../components/ui';
import { formatDateTime, formatPHP, generateId } from '../../utils/format';
import { downloadDigitalReceipt } from '../../utils/receipt';
import { NEGROS_CITIES } from '../../types';

export function MyOrdersPage() {
  const { state, dispatch, showToast, setMiniCartOpen } = useStore();
  const navigate = useNavigate();

  const custId = state.session.customerAuth?.customerId || state.activeCustomerId;
  const shopper = state.customers.find((c) => c.id === custId) || state.customers[0];
  const shopperOrders = state.orders.filter((o) => o.customerId === custId);
  const totalSpent = shopperOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0);

  const handleReorder = (orderId: string) => {
    const order = state.orders.find((o) => o.id === orderId);
    if (!order) return;
    let added = 0;
    for (const item of order.items) {
      const prod = state.products.find((p) => p.id === item.productId);
      const variant = prod?.variants.find((v) => v.volume === item.volume);
      if (!prod || !variant || variant.stock <= 0) continue;
      dispatch({
        type: 'ADD_TO_CART',
        payload: { productId: prod.id, volume: variant.volume, qty: Math.min(item.qty, variant.stock) },
      });
      added++;
    }
    if (added > 0) {
      showToast(`Added ${added} item(s) back to your bag.`);
      setMiniCartOpen(true);
    } else {
      showToast('Items from this order are currently out of stock.', 'warning');
    }
  };

  return (
    <div className="w-full px-4 sm:px-8 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E2DDD2] pb-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#6C6A63]">
            Complete Guest Order History
          </span>
          <h1 className="font-serif text-4xl font-medium mt-0.5">Order History</h1>
        </div>
        <div className="flex gap-6 text-xs">
          <div>
            <span className="text-[#6C6A63] block uppercase tracking-wider">Total Orders</span>
            <span className="font-serif text-2xl font-medium">{shopperOrders.length}</span>
          </div>
          <div>
            <span className="text-[#6C6A63] block uppercase tracking-wider">Total Ordered</span>
            <span className="font-serif text-2xl font-medium text-[#24472D]">
              {formatPHP(totalSpent)}
            </span>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {shopperOrders.map((order) => (
          <div
            key={order.id}
            className="oasis-card p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
          >
            <div className="space-y-1.5 flex-1">
              <div className="flex flex-wrap items-center gap-3">
                <Link
                  to={`/my-orders/${order.id}`}
                  className="font-serif text-2xl font-medium text-[#1A1D1A] hover:text-[#24472D]"
                >
                  {order.id}
                </Link>
                <StatusBadge status={order.status} />
                <span className="px-2.5 py-0.5 border border-[#E2DDD2] text-[11px] uppercase tracking-wider text-[#6C6A63]">
                  {order.orderType || 'Delivery'}
                </span>
              </div>
              <p className="text-xs text-[#6C6A63]">
                {formatDateTime(order.createdAt)} · Payment: <strong>{order.paymentMethod}</strong> ·{' '}
                {order.address}
              </p>
              <p className="text-xs text-[#1A1D1A]">
                Products:{' '}
                {order.items
                  .map((it) => {
                    const p = state.products.find((pr) => pr.id === it.productId);
                    return `${it.qty}× ${p?.name || it.productId} (${it.volume})`;
                  })
                  .join(', ')}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <span className="font-semibold text-lg mr-2">{formatPHP(order.total)}</span>
              <button
                type="button"
                onClick={() =>
                  downloadDigitalReceipt(order, state.products, state.settings, shopper)
                }
                className="oasis-btn-secondary !min-h-[38px] !px-3.5 text-[11px]"
              >
                <Download className="w-3.5 h-3.5" /> Receipt
              </button>
              <button
                type="button"
                onClick={() => handleReorder(order.id)}
                className="oasis-btn-secondary !min-h-[38px] !px-3.5 text-[11px]"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reorder
              </button>
              <button
                type="button"
                onClick={() => navigate(`/my-orders/${order.id}`)}
                className="oasis-btn-primary !min-h-[38px] !px-4 text-[11px]"
              >
                Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function MyOrderDetailPage() {
  const { id } = useParams();
  const { state, dispatch, showToast } = useStore();
  const [cancelOpen, setCancelOpen] = useState(false);

  const order = state.orders.find((o) => o.id === id);
  const customer = state.customers.find((c) => c.id === order?.customerId);

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto p-12 text-center">
        <p className="font-serif text-2xl">Order not found</p>
        <Link to="/my-orders" className="oasis-btn-primary mt-4 inline-flex">
          Back to Order History
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <Link
            to="/my-orders"
            className="w-10 h-10 bg-white border border-[#E2DDD2] flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-3xl font-medium">{order.id}</h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-[#6C6A63]">
              {formatDateTime(order.createdAt)} · {order.orderType || 'Delivery'} · {order.paymentMethod}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => window.print()} className="oasis-btn-secondary">
            <Printer className="w-4 h-4" /> Print Receipt
          </button>
          <button
            type="button"
            onClick={() =>
              downloadDigitalReceipt(order, state.products, state.settings, customer)
            }
            className="oasis-btn-primary"
          >
            <Download className="w-4 h-4" /> Download Receipt
          </button>
          {order.status === 'Pending' && (
            <button type="button" onClick={() => setCancelOpen(true)} className="oasis-btn-terracotta">
              <XCircle className="w-4 h-4" /> Cancel Order
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        <div className="md:col-span-7 oasis-card p-6 space-y-4">
          <div className="border-b border-[#E2DDD2] pb-3 text-xs space-y-1">
            <p className="font-semibold text-sm text-[#1A1D1A]">
              {order.customerName || customer?.name}
            </p>
            <p className="text-[#6C6A63]">
              {order.customerEmail || customer?.email} · {order.customerPhone || customer?.phone}
            </p>
            <p className="text-[#6C6A63]">
              {order.orderType || 'Delivery'}
              {order.tableNumber ? ` (${order.tableNumber})` : ''} — {order.address}
            </p>
          </div>

          <h2 className="font-serif text-2xl font-medium">Items &amp; Breakdown</h2>
          <div className="space-y-2.5">
            {order.items.map((it, i) => {
              const p = state.products.find((pr) => pr.id === it.productId);
              return (
                <div key={i} className="flex justify-between text-sm">
                  <span>
                    {p?.name || it.productId} ({it.volume}) × {it.qty}
                  </span>
                  <span className="font-semibold">{formatPHP(it.price * it.qty)}</span>
                </div>
              );
            })}
          </div>
          <div className="border-t border-[#E2DDD2] pt-3 space-y-1.5 text-sm">
            <div className="flex justify-between text-[#6C6A63]">
              <span>Subtotal</span>
              <span>{formatPHP(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#24472D]">
                <span>Promo ({order.promoCode})</span>
                <span>-{formatPHP(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6C6A63]">
              <span>VAT</span>
              <span>{formatPHP(order.vat)}</span>
            </div>
            <div className="flex justify-between text-[#6C6A63]">
              <span>Delivery</span>
              <span>{order.deliveryFee === 0 ? 'Complimentary' : formatPHP(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-serif text-2xl font-medium pt-2 border-t border-[#E2DDD2]">
              <span>Total</span>
              <span>{formatPHP(order.total)}</span>
            </div>
          </div>
        </div>

        <div className="md:col-span-5 oasis-card p-6 space-y-4 no-print">
          <h2 className="font-serif text-2xl font-medium">Live Status Timeline</h2>
          <div className="space-y-4">
            {order.statusHistory.map((h, i) => (
              <div key={i} className="flex items-start gap-3">
                <span className="w-2.5 h-2.5 rounded-full bg-[#24472D] mt-1.5" />
                <div>
                  <p className="text-sm font-semibold">{h.status}</p>
                  <p className="text-xs text-[#6C6A63]">{formatDateTime(h.at)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => {
          dispatch({ type: 'UPDATE_ORDER_STATUS', payload: { orderId: order.id, status: 'Cancelled' } });
          showToast(`Order ${order.id} cancelled and stock restored.`);
        }}
        title="Cancel Pending Order"
        message={`Cancel ${order.id}? All reserved beverages will return to stock.`}
        confirmLabel="Cancel Order"
      />
    </div>
  );
}

export function CustomerProfilePage() {
  const { state, dispatch, showToast } = useStore();
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState<'overview' | 'orders' | 'addresses' | 'wishlist'>(
    searchParams.get('tab') === 'wishlist' ? 'wishlist' : 'overview'
  );

  const custId = state.session.customerAuth?.customerId || state.activeCustomerId;
  const shopper = state.customers.find((c) => c.id === custId) || state.customers[0];

  const [editName, setEditName] = useState(shopper.name);
  const [editEmail, setEditEmail] = useState(shopper.email);
  const [editPhone, setEditPhone] = useState(shopper.phone);

  const [addrModal, setAddrModal] = useState(false);
  const [label, setLabel] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState<string>('Bacolod City');

  const shopperOrders = state.orders.filter((o) => o.customerId === shopper.id);
  const totalOrdered = shopperOrders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim() || !editEmail.trim()) return;
    dispatch({
      type: 'UPDATE_CUSTOMER',
      payload: {
        ...shopper,
        name: editName.trim(),
        email: editEmail.trim(),
        phone: editPhone.trim(),
      },
    });
    showToast('Account profile updated and saved.');
  };

  const handleSaveAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !street.trim()) return;
    dispatch({
      type: 'SAVE_CUSTOMER_ADDRESS',
      payload: {
        customerId: shopper.id,
        address: {
          id: generateId('addr'),
          label: label.trim(),
          street: street.trim(),
          city,
          region: city,
          isDefault: (shopper.savedAddresses || []).length === 0,
        },
      },
    });
    setLabel('');
    setStreet('');
    setAddrModal(false);
    showToast('Saved local Negros address.');
  };

  const wishlistProducts = state.products.filter((p) => state.wishlist.includes(p.id));

  return (
    <div className="w-full px-4 sm:px-8 py-6 space-y-6">
      {/* Account Banner */}
      <div className="oasis-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#6C6A63]">
            Guest Account · Negros Occidental
          </span>
          <h1 className="font-serif text-4xl font-medium mt-0.5">{shopper.name}</h1>
          <p className="text-xs text-[#6C6A63] mt-1">
            {shopper.email} · {shopper.phone}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {[
            { id: 'overview', label: 'Account Details', icon: User },
            { id: 'orders', label: `Order History (${shopperOrders.length})`, icon: Receipt },
            { id: 'addresses', label: 'Addresses', icon: MapPin },
            { id: 'wishlist', label: `Saved (${wishlistProducts.length})`, icon: Heart },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id as typeof tab)}
                className={`px-4 py-2 text-xs uppercase tracking-[0.12em] font-medium border transition ${
                  tab === t.id
                    ? 'bg-[#1A1D1A] text-white border-[#1A1D1A]'
                    : 'bg-white border-[#E2DDD2] text-[#1A1D1A]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 inline mr-1.5" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab 1: Overview & Editable Contact */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="oasis-card p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#6C6A63]">Total Orders</p>
                <p className="font-serif text-3xl font-medium mt-1">{shopperOrders.length}</p>
              </div>
              <div className="oasis-card p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#6C6A63]">Total Ordered</p>
                <p className="font-serif text-2xl font-medium text-[#24472D] mt-1">
                  {formatPHP(totalOrdered)}
                </p>
              </div>
              <div className="oasis-card p-4">
                <p className="text-[10px] uppercase tracking-wider text-[#6C6A63]">Points</p>
                <p className="font-serif text-3xl font-medium mt-1">{shopper.loyaltyPoints}</p>
              </div>
            </div>
            <div className="oasis-card p-5 text-xs text-[#6C6A63] space-y-1.5">
              <p className="font-semibold text-[#1A1D1A] uppercase tracking-wider">
                Local Service Area
              </p>
              <p>
                Online delivery covers Bacolod City, Talisay City, Silay City, and E.B. Magalona. Dine-In and Take-Out orders are welcome anytime at our Bacolod Courtyard.
              </p>
            </div>
          </div>

          <form onSubmit={handleSaveProfile} className="lg:col-span-7 oasis-card p-6 space-y-4">
            <h2 className="font-serif text-2xl font-medium">Personal Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="Full Name" required>
                <input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="oasis-input"
                />
              </FormField>
              <FormField label="Mobile Number" required>
                <input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="oasis-input"
                />
              </FormField>
            </div>
            <FormField label="Email Address" required>
              <input
                type="email"
                value={editEmail}
                onChange={(e) => setEditEmail(e.target.value)}
                className="oasis-input"
              />
            </FormField>
            <button type="submit" className="oasis-btn-primary">
              <Save className="w-4 h-4" /> Save Profile
            </button>
          </form>
        </div>
      )}

      {/* Tab 2: Full Order History */}
      {tab === 'orders' && (
        <div className="oasis-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F7F5F0] text-[10px] uppercase tracking-wider text-[#6C6A63] border-b border-[#E2DDD2]">
              <tr>
                <th className="py-3 px-4">Order</th>
                <th className="py-3 px-4">Date &amp; Time</th>
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Products Ordered</th>
                <th className="py-3 px-4">Payment</th>
                <th className="py-3 px-4 text-right">Total</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Receipt</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2DDD2]">
              {shopperOrders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 px-4 font-semibold">
                    <Link to={`/my-orders/${o.id}`} className="text-[#24472D] hover:underline">
                      {o.id}
                    </Link>
                  </td>
                  <td className="py-3 px-4 text-xs text-[#6C6A63]">{formatDateTime(o.createdAt)}</td>
                  <td className="py-3 px-4 text-xs">{o.orderType || 'Delivery'}</td>
                  <td className="py-3 px-4 text-xs max-w-xs">
                    {o.items
                      .map((it) => {
                        const p = state.products.find((pr) => pr.id === it.productId);
                        return `${it.qty}× ${p?.name || it.productId} (${it.volume})`;
                      })
                      .join(', ')}
                  </td>
                  <td className="py-3 px-4 text-xs">{o.paymentMethod}</td>
                  <td className="py-3 px-4 text-right font-semibold">{formatPHP(o.total)}</td>
                  <td className="py-3 px-4">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="py-3 px-4">
                    <button
                      type="button"
                      onClick={() =>
                        downloadDigitalReceipt(o, state.products, state.settings, shopper)
                      }
                      className="text-xs font-semibold text-[#24472D] hover:underline inline-flex items-center gap-1"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tab 3: Saved Negros Addresses */}
      {tab === 'addresses' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <p className="text-xs text-[#6C6A63]">
              Local delivery covers Bacolod City, Talisay City, Silay City, and E.B. Magalona only.
            </p>
            <button type="button" onClick={() => setAddrModal(true)} className="oasis-btn-primary">
              <Plus className="w-4 h-4" /> Add Local Address
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(shopper.savedAddresses || []).map((addr) => (
              <div key={addr.id} className="oasis-card p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-serif text-xl font-medium">{addr.label}</span>
                    {addr.isDefault && (
                      <span className="px-2.5 py-0.5 bg-[#24472D]/10 text-[#24472D] text-[11px] font-semibold">
                        Default
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-[#6C6A63] mt-1">
                    {addr.street}, {addr.city}, Negros Occidental
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#E2DDD2] flex items-center justify-between text-xs">
                  {!addr.isDefault ? (
                    <button
                      type="button"
                      onClick={() => {
                        dispatch({
                          type: 'SET_DEFAULT_ADDRESS',
                          payload: { customerId: shopper.id, addressId: addr.id },
                        });
                        showToast(`Set "${addr.label}" as default.`);
                      }}
                      className="font-semibold text-[#24472D] hover:underline"
                    >
                      Set as Default
                    </button>
                  ) : (
                    <span />
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({
                        type: 'DELETE_CUSTOMER_ADDRESS',
                        payload: { customerId: shopper.id, addressId: addr.id },
                      });
                      showToast('Address removed.');
                    }}
                    className="text-[#B3382A] inline-flex items-center gap-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Remove
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 4: Saved Items */}
      {tab === 'wishlist' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {wishlistProducts.map((p) => (
            <div key={p.id} className="oasis-card p-4 flex flex-col justify-between">
              <Link to={`/product/${p.id}`} className="block">
                <div className="h-44 overflow-hidden bg-[#EAE6DC]">
                  <img src={p.images[0]} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <h3 className="font-serif text-xl font-medium mt-3">{p.name}</h3>
              </Link>
              <div className="mt-3 pt-3 border-t border-[#E2DDD2] flex items-center justify-between">
                <span className="font-semibold text-[#24472D]">
                  {formatPHP(p.variants[0]?.price || 0)}
                </span>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'TOGGLE_WISHLIST', payload: p.id })}
                  className="text-xs text-[#B3382A] hover:underline"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={addrModal} onClose={() => setAddrModal(false)} title="Add Local Negros Address" maxWidth="max-w-md">
        <form onSubmit={handleSaveAddr} className="space-y-4">
          <FormField label="Label (e.g. Home, Office)" required>
            <input value={label} onChange={(e) => setLabel(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Street & Barangay" required>
            <input value={street} onChange={(e) => setStreet(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Negros Occidental City / Municipality" required>
            <select value={city} onChange={(e) => setCity(e.target.value)} className="oasis-input">
              {NEGROS_CITIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setAddrModal(false)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="oasis-btn-primary">
              Save Address
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
