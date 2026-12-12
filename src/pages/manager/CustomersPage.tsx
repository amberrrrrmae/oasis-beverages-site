import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Plus,
  Users,
  MapPin,
  MessageSquare,
  ArrowLeft,
  Pencil,
  Award,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { Customer, ShippingZone } from '../../types';
import { DataTable, DataTableColumn } from '../../components/ui/DataTable';
import { Modal, FormField, StatusBadge } from '../../components/ui';
import { formatDate, formatDateTime, formatPHP, generateId } from '../../utils/format';

export function CustomersPage() {
  const { state, dispatch, showToast } = useStore();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'customers' | 'zones' | 'inbox'>('customers');
  const [custModal, setCustModal] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [region, setRegion] = useState('Metro Manila');
  const [err, setErr] = useState('');

  // Shipping Zone modal
  const [zoneModal, setZoneModal] = useState(false);
  const [editingZone, setEditingZone] = useState<ShippingZone | null>(null);
  const [zName, setZName] = useState('');
  const [zRegion, setZRegion] = useState('');
  const [zFee, setZFee] = useState(50);
  const [zFree, setZFree] = useState(1000);
  const [zDays, setZDays] = useState('1 – 2 days');

  // Ticket reply state
  const [replyTexts, setReplyTexts] = useState<Record<string, string>>({});

  const openCustForm = (c?: Customer) => {
    if (c) {
      setEditing(c);
      setName(c.name);
      setEmail(c.email);
      setPhone(c.phone);
      setAddress(c.addresses[0] || '');
      setRegion(c.region);
    } else {
      setEditing(null);
      setName('');
      setEmail('');
      setPhone('');
      setAddress('');
      setRegion('Bacolod City');
    }
    setErr('');
    setCustModal(true);
  };

  const saveCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      setErr('Customer name and email are required.');
      return;
    }
    const payload: Customer = {
      id: editing?.id || generateId('cust'),
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || '+63 917 000 0000',
      addresses: [address.trim() || 'Bacolod City, Negros Occidental'],
      region,
      loyaltyPoints: editing?.loyaltyPoints ?? 100,
      joinDate: editing?.joinDate || new Date().toISOString(),
      status: editing?.status || 'Active',
    };
    if (editing) {
      dispatch({ type: 'UPDATE_CUSTOMER', payload });
      showToast(`Updated customer record for ${payload.name}.`);
    } else {
      dispatch({ type: 'ADD_CUSTOMER', payload });
      showToast(`Added customer record for ${payload.name}.`);
    }
    setCustModal(false);
  };

  const openZoneForm = (z?: ShippingZone) => {
    if (z) {
      setEditingZone(z);
      setZName(z.name);
      setZRegion(z.region);
      setZFee(z.fee);
      setZFree(z.freeThreshold);
      setZDays(z.estimatedDays);
    } else {
      setEditingZone(null);
      setZName('');
      setZRegion('');
      setZFee(90);
      setZFree(1500);
      setZDays('2 – 3 days');
    }
    setZoneModal(true);
  };

  const saveZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zName.trim() || !zRegion.trim()) return;
    const payload: ShippingZone = {
      id: editingZone?.id || generateId('zone'),
      name: zName.trim(),
      region: zRegion.trim(),
      fee: Number(zFee) || 0,
      freeThreshold: Number(zFree) || 1000,
      estimatedDays: zDays,
      active: editingZone?.active ?? true,
    };
    if (editingZone) dispatch({ type: 'UPDATE_SHIPPING_ZONE', payload });
    else dispatch({ type: 'ADD_SHIPPING_ZONE', payload });
    showToast(`Saved shipping zone "${payload.name}".`);
    setZoneModal(false);
  };

  const getCustomerStats = (custId: string) => {
    const orders = state.orders.filter((o) => o.customerId === custId && o.status !== 'Cancelled');
    const spent = orders.reduce((s, o) => s + o.total, 0);
    return { count: orders.length, spent };
  };

  const columns: DataTableColumn<Customer>[] = [
    {
      key: 'name',
      label: 'Customer',
      sortable: true,
      sortValue: (c) => c.name,
      render: (c) => (
        <div>
          <p className="font-semibold text-[#2B2B26]">{c.name}</p>
          <p className="text-xs text-[#6F6B60]">{c.email}</p>
        </div>
      ),
    },
    {
      key: 'region',
      label: 'Region',
      sortable: true,
      sortValue: (c) => c.region,
      render: (c) => <span className="text-xs">{c.region}</span>,
    },
    {
      key: 'orders',
      label: 'Orders',
      sortable: true,
      sortValue: (c) => getCustomerStats(c.id).count,
      render: (c) => <span>{getCustomerStats(c.id).count}</span>,
    },
    {
      key: 'spent',
      label: 'Total Spent',
      sortable: true,
      sortValue: (c) => getCustomerStats(c.id).spent,
      render: (c) => (
        <span className="font-semibold text-[#2F5D3A]">
          {formatPHP(getCustomerStats(c.id).spent)}
        </span>
      ),
    },
    {
      key: 'points',
      label: 'Points',
      sortable: true,
      sortValue: (c) => c.loyaltyPoints,
      render: (c) => <span className="text-xs font-medium">{c.loyaltyPoints} pts</span>,
    },
    {
      key: 'joinDate',
      label: 'Joined',
      sortable: true,
      sortValue: (c) => c.joinDate,
      render: (c) => <span className="text-xs text-[#6F6B60]">{formatDate(c.joinDate)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      render: (c) => <StatusBadge status={c.status} />,
    },
    {
      key: 'edit',
      label: '',
      render: (c) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            openCustForm(c);
          }}
          className="p-2 rounded-full hover:bg-[#FAF6EE]"
        >
          <Pencil className="w-4 h-4" strokeWidth={1.5} />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Guest Directory &amp; Care
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Customers, Zones &amp; Inbox
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Customer records, loyalty points, regional delivery zones, and concierge inbox.
          </p>
        </div>

        {tab === 'customers' ? (
          <button type="button" onClick={() => openCustForm()} className="oasis-btn-primary">
            <Plus className="w-4 h-4" /> Add Customer
          </button>
        ) : tab === 'zones' ? (
          <button type="button" onClick={() => openZoneForm()} className="oasis-btn-primary">
            <Plus className="w-4 h-4" /> Add Shipping Zone
          </button>
        ) : null}
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'customers', label: `Customers (${state.customers.length})`, icon: Users },
          { id: 'zones', label: `Shipping Zones (${state.shippingZones.length})`, icon: MapPin },
          { id: 'inbox', label: `Service Inbox (${state.supportTickets.length})`, icon: MessageSquare },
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
                  : 'bg-white border border-[#E6DDCB] text-[#6F6B60]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {tab === 'customers' && (
        <DataTable
          data={state.customers}
          columns={columns}
          searchPlaceholder="Search customer name, email, or region..."
          searchFilter={(c, q) =>
            c.name.toLowerCase().includes(q) ||
            c.email.toLowerCase().includes(q) ||
            c.region.toLowerCase().includes(q)
          }
          onRowClick={(c) => navigate(`/manager/customers/${c.id}`)}
        />
      )}

      {tab === 'zones' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {state.shippingZones.map((z) => (
            <div key={z.id} className="oasis-card p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between">
                  <StatusBadge status={z.active ? 'Active' : 'Inactive'} />
                  <span className="text-xs text-[#6F6B60]">{z.estimatedDays}</span>
                </div>
                <h3 className="font-serif text-2xl font-semibold mt-2">{z.name}</h3>
                <p className="text-xs text-[#6F6B60] mt-0.5">{z.region}</p>
                <div className="mt-4 space-y-1 text-xs">
                  <div className="flex justify-between">
                    <span className="text-[#6F6B60]">Standard Fee</span>
                    <span className="font-semibold">{formatPHP(z.fee)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#6F6B60]">Free Delivery Over</span>
                    <span className="font-semibold text-[#2F5D3A]">{formatPHP(z.freeThreshold)}</span>
                  </div>
                </div>
              </div>
              <div className="mt-4 pt-3 border-t border-[#E6DDCB] flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() =>
                    dispatch({ type: 'UPDATE_SHIPPING_ZONE', payload: { ...z, active: !z.active } })
                  }
                  className="text-xs font-medium text-[#6F6B60] hover:underline"
                >
                  {z.active ? 'Disable' : 'Enable'}
                </button>
                <button
                  type="button"
                  onClick={() => openZoneForm(z)}
                  className="text-xs font-semibold text-[#2F5D3A] hover:underline"
                >
                  Edit Zone
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'inbox' && (
        <div className="space-y-4">
          {state.supportTickets.map((t) => (
            <div key={t.id} className="oasis-card p-6 space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-semibold text-[#2F5D3A]">{t.id}</span>
                    <StatusBadge status={t.status} />
                  </div>
                  <h3 className="font-serif text-2xl font-semibold mt-1">{t.subject}</h3>
                  <p className="text-xs text-[#6F6B60]">
                    From {t.customerName} · {formatDateTime(t.createdAt)}
                  </p>
                </div>
                {t.status !== 'Resolved' && (
                  <button
                    type="button"
                    onClick={() => {
                      dispatch({ type: 'RESOLVE_TICKET', payload: t.id });
                      showToast(`Ticket ${t.id} marked Resolved.`);
                    }}
                    className="oasis-btn-secondary !min-h-[38px] !px-4 text-xs"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Resolved
                  </button>
                )}
              </div>

              <div className="p-4 rounded-[14px] bg-[#FAF6EE] border border-[#E6DDCB] text-sm">
                {t.message}
              </div>

              {t.replies.map((r, i) => (
                <div
                  key={i}
                  className="p-4 rounded-[14px] bg-[#2F5D3A]/10 border border-[#2F5D3A]/20 text-sm ml-6"
                >
                  <p className="text-xs font-semibold text-[#2F5D3A]">
                    {r.sender} · {formatDateTime(r.at)}
                  </p>
                  <p className="mt-1">{r.text}</p>
                </div>
              ))}

              <div className="flex gap-2">
                <input
                  value={replyTexts[t.id] || ''}
                  onChange={(e) => setReplyTexts({ ...replyTexts, [t.id]: e.target.value })}
                  placeholder="Write a warm, concise reply..."
                  className="oasis-input"
                />
                <button
                  type="button"
                  onClick={() => {
                    const txt = (replyTexts[t.id] || '').trim();
                    if (!txt) return;
                    dispatch({ type: 'REPLY_TICKET', payload: { ticketId: t.id, text: txt } });
                    setReplyTexts({ ...replyTexts, [t.id]: '' });
                    showToast(`Reply sent to ${t.customerName}.`);
                  }}
                  className="oasis-btn-primary shrink-0"
                >
                  <Send className="w-4 h-4" />
                  Reply
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Customer Form Modal */}
      <Modal
        open={custModal}
        onClose={() => setCustModal(false)}
        title={editing ? `Edit ${editing.name}` : 'Add Customer Record'}
        maxWidth="max-w-md"
      >
        <form onSubmit={saveCustomer} className="space-y-4">
          {err && <p className="text-xs text-[#B3382A]">{err}</p>}
          <FormField label="Full Name" required>
            <input value={name} onChange={(e) => setName(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Email" required>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Phone">
            <input value={phone} onChange={(e) => setPhone(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Primary Address">
            <input value={address} onChange={(e) => setAddress(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="City (Negros Occidental)">
            <select value={region} onChange={(e) => setRegion(e.target.value)} className="oasis-input">
              {['Bacolod City', 'Talisay City', 'Silay City', 'E.B. Magalona'].map(
                (r) => (
                  <option key={r} value={r}>
                    {r}
                  </option>
                )
              )}
            </select>
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setCustModal(false)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="oasis-btn-primary">
              Save Record
            </button>
          </div>
        </form>
      </Modal>

      {/* Shipping Zone Modal */}
      <Modal
        open={zoneModal}
        onClose={() => setZoneModal(false)}
        title={editingZone ? `Edit ${editingZone.name}` : 'New Shipping Zone'}
        maxWidth="max-w-md"
      >
        <form onSubmit={saveZone} className="space-y-4">
          <FormField label="Zone Name" required>
            <input value={zName} onChange={(e) => setZName(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Region" required>
            <input value={zRegion} onChange={(e) => setZRegion(e.target.value)} className="oasis-input" />
          </FormField>
          <div className="grid grid-cols-2 gap-3">
            <FormField label="Fee (₱)">
              <input type="number" value={zFee} onChange={(e) => setZFee(Number(e.target.value))} className="oasis-input" />
            </FormField>
            <FormField label="Free Threshold (₱)">
              <input type="number" value={zFree} onChange={(e) => setZFree(Number(e.target.value))} className="oasis-input" />
            </FormField>
          </div>
          <FormField label="Estimated Window">
            <input value={zDays} onChange={(e) => setZDays(e.target.value)} className="oasis-input" />
          </FormField>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setZoneModal(false)} className="oasis-btn-secondary">
              Cancel
            </button>
            <button type="submit" className="oasis-btn-primary">
              Save Zone
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export function CustomerDetailPage() {
  const { id } = useParams();
  const { state, dispatch, showToast } = useStore();
  const [pointsDelta, setPointsDelta] = useState(50);

  const customer = state.customers.find((c) => c.id === id);
  if (!customer) {
    return (
      <div className="oasis-card p-8 text-center">
        <p className="font-serif text-2xl">Customer not found</p>
        <Link to="/manager/customers" className="oasis-btn-primary mt-4 inline-flex">
          Back to Customers
        </Link>
      </div>
    );
  }

  const orders = state.orders.filter((o) => o.customerId === customer.id);
  const totalSpent = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            to="/manager/customers"
            className="w-10 h-10 rounded-full bg-white border border-[#E6DDCB] flex items-center justify-center"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-3xl font-semibold">{customer.name}</h1>
              <StatusBadge status={customer.status} />
            </div>
            <p className="text-xs text-[#6F6B60] mt-0.5">
              {customer.email} · {customer.phone} · {customer.addresses[0]} ({customer.region})
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            const nextStatus = customer.status === 'Active' ? 'Blocked' : 'Active';
            dispatch({ type: 'UPDATE_CUSTOMER', payload: { ...customer, status: nextStatus } });
            showToast(`${customer.name} marked ${nextStatus}.`);
          }}
          className={customer.status === 'Active' ? 'oasis-btn-terracotta' : 'oasis-btn-primary'}
        >
          {customer.status === 'Active' ? 'Block Customer Record' : 'Unblock Customer Record'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="oasis-card p-5">
          <p className="text-xs text-[#6F6B60]">Lifetime Spend</p>
          <p className="font-serif text-3xl font-semibold text-[#2F5D3A] mt-1">
            {formatPHP(totalSpent)}
          </p>
        </div>
        <div className="oasis-card p-5">
          <p className="text-xs text-[#6F6B60]">Orders Placed</p>
          <p className="font-serif text-3xl font-semibold mt-1">{orders.length}</p>
        </div>
        <div className="oasis-card p-5 flex items-center justify-between gap-3">
          <div>
            <p className="text-xs text-[#6F6B60] flex items-center gap-1">
              <Award className="w-3.5 h-3.5 text-[#B08B5B]" /> Loyalty Points
            </p>
            <p className="font-serif text-3xl font-semibold mt-1">{customer.loyaltyPoints}</p>
          </div>
          <div className="flex items-center gap-1.5">
            <input
              type="number"
              value={pointsDelta}
              onChange={(e) => setPointsDelta(Number(e.target.value))}
              className="oasis-input !min-h-[36px] w-20 text-xs"
            />
            <button
              type="button"
              onClick={() => {
                dispatch({
                  type: 'ADJUST_CUSTOMER_POINTS',
                  payload: { customerId: customer.id, delta: pointsDelta },
                });
                showToast(`Adjusted points by ${pointsDelta >= 0 ? `+${pointsDelta}` : pointsDelta}.`);
              }}
              className="oasis-btn-secondary !min-h-[36px] !px-3 text-xs"
            >
              Apply
            </button>
          </div>
        </div>
      </div>

      <div className="oasis-card overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E6DDCB]">
          <h2 className="font-serif text-2xl font-semibold">Order History</h2>
        </div>
        <table className="w-full text-left text-sm">
          <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
            <tr>
              <th className="py-3 px-4">Order</th>
              <th className="py-3 px-4">Date &amp; Time</th>
              <th className="py-3 px-4">Type</th>
              <th className="py-3 px-4">Products</th>
              <th className="py-3 px-4">Payment</th>
              <th className="py-3 px-4">Total</th>
              <th className="py-3 px-4">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E6DDCB]/60">
            {orders.map((o) => (
              <tr key={o.id}>
                <td className="py-3 px-4 font-semibold">
                  <Link to={`/manager/orders/${o.id}`} className="text-[#2F5D3A] hover:underline">
                    {o.id}
                  </Link>
                </td>
                <td className="py-3 px-4 text-xs text-[#6F6B60]">{formatDateTime(o.createdAt)}</td>
                <td className="py-3 px-4 text-xs">{o.orderType || 'Delivery'}</td>
                <td className="py-3 px-4 text-xs">
                  {o.items
                    .map((it) => {
                      const p = state.products.find((pr) => pr.id === it.productId);
                      return `${it.qty}× ${p?.name || it.productId}`;
                    })
                    .join(', ')}
                </td>
                <td className="py-3 px-4 text-xs">{o.paymentMethod}</td>
                <td className="py-3 px-4 font-semibold">{formatPHP(o.total)}</td>
                <td className="py-3 px-4">
                  <StatusBadge status={o.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
