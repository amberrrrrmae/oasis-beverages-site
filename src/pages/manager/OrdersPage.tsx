import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Printer, Truck, CheckCircle2, XCircle, PackageCheck } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { Order, OrderStatus } from '../../types';
import { DataTable, DataTableColumn } from '../../components/ui/DataTable';
import { StatusBadge, ConfirmDialog } from '../../components/ui';
import { formatDate, formatDateTime, formatPHP } from '../../utils/format';

export function OrdersPage() {
  const { state } = useStore();
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('');
  const [payFilter, setPayFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');

  const filtered = useMemo(() => {
    return state.orders.filter((o) => {
      if (statusFilter && o.status !== statusFilter) return false;
      if (payFilter && o.paymentMethod !== payFilter) return false;
      if (dateFilter && !o.createdAt.startsWith(dateFilter)) return false;
      return true;
    });
  }, [state.orders, statusFilter, payFilter, dateFilter]);

  const columns: DataTableColumn<Order>[] = [
    {
      key: 'id',
      label: 'Order ID',
      sortable: true,
      sortValue: (o) => o.id,
      render: (o) => <span className="font-semibold text-[#2F5D3A]">{o.id}</span>,
    },
    {
      key: 'customer',
      label: 'Customer & Contact',
      sortable: true,
      sortValue: (o) => o.customerName || state.customers.find((c) => c.id === o.customerId)?.name || '',
      render: (o) => {
        const cust = state.customers.find((c) => c.id === o.customerId);
        return (
          <div>
            <p className="font-medium text-[#2B2B26]">{o.customerName || cust?.name || 'Guest'}</p>
            <p className="text-[11px] text-[#6F6B60]">
              {o.customerEmail || cust?.email} · {o.customerPhone || cust?.phone}
            </p>
            <p className="text-[11px] text-[#6F6B60] truncate max-w-[240px]">
              {o.orderType || 'Delivery'} · {o.address}
            </p>
          </div>
        );
      },
    },
    {
      key: 'products',
      label: 'Products',
      render: (o) => (
        <div className="text-xs max-w-[210px] space-y-0.5">
          {o.items.map((it, idx) => {
            const p = state.products.find((pr) => pr.id === it.productId);
            return (
              <p key={idx} className="truncate text-[#2B2B26]">
                {it.qty}× {p?.name || it.productId} ({it.volume})
              </p>
            );
          })}
        </div>
      ),
    },
    {
      key: 'createdAt',
      label: 'Date & Time',
      sortable: true,
      sortValue: (o) => o.createdAt,
      render: (o) => <span className="text-xs text-[#6F6B60]">{formatDateTime(o.createdAt)}</span>,
    },
    {
      key: 'paymentMethod',
      label: 'Payment',
      sortable: true,
      sortValue: (o) => o.paymentMethod,
      render: (o) => <span className="text-xs font-medium">{o.paymentMethod}</span>,
    },
    {
      key: 'total',
      label: 'Total',
      sortable: true,
      sortValue: (o) => o.total,
      render: (o) => <span className="font-semibold">{formatPHP(o.total)}</span>,
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      sortValue: (o) => o.status,
      render: (o) => <StatusBadge status={o.status} />,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
          Fulfilment &amp; Dispatch
        </span>
        <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
          Orders &amp; Invoices
        </h1>
        <p className="text-sm text-[#6F6B60] mt-1">
          Track courtyard orders from placement to delivery, update tracking, or print invoices.
        </p>
      </div>

      <DataTable
        data={filtered}
        columns={columns}
        searchPlaceholder="Search by OH-BEV order ID or tracking..."
        searchFilter={(o, q) =>
          o.id.toLowerCase().includes(q) ||
          (o.trackingNumber || '').toLowerCase().includes(q) ||
          (state.customers.find((c) => c.id === o.customerId)?.name || '')
            .toLowerCase()
            .includes(q)
        }
        onRowClick={(o) => navigate(`/manager/orders/${o.id}`)}
        toolbarExtras={
          <div className="flex flex-wrap gap-2">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="oasis-input !min-h-[40px] text-xs w-40"
            >
              <option value="">All Statuses</option>
              {['Pending', 'Processing', 'Out for Delivery', 'Completed', 'Cancelled'].map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
            <select
              value={payFilter}
              onChange={(e) => setPayFilter(e.target.value)}
              className="oasis-input !min-h-[40px] text-xs w-36"
            >
              <option value="">All Payments</option>
              <option value="GCash">GCash</option>
              <option value="Maya">Maya</option>
              <option value="Bank Card">Bank Card</option>
              <option value="COD">COD</option>
              <option value="Cash">Cash</option>
            </select>
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="oasis-input !min-h-[40px] text-xs w-36"
            />
          </div>
        }
      />
    </div>
  );
}

export function OrderDetailPage() {
  const { id } = useParams();
  const { state, dispatch, showToast } = useStore();
  const [cancelOpen, setCancelOpen] = useState(false);

  const order = state.orders.find((o) => o.id === id);
  const [trackingInput, setTrackingInput] = useState(order?.trackingNumber || '');

  if (!order) {
    return (
      <div className="oasis-card p-8 text-center">
        <p className="font-serif text-2xl">Order not found</p>
        <Link to="/manager/orders" className="oasis-btn-primary mt-4 inline-flex">
          Back to Orders
        </Link>
      </div>
    );
  }

  const customer = state.customers.find((c) => c.id === order.customerId);
  const nextStepMap: Partial<Record<OrderStatus, OrderStatus>> = {
    Pending: 'Processing',
    Processing: 'Out for Delivery',
    'Out for Delivery': 'Completed',
  };
  const nextStatus = nextStepMap[order.status];

  const handleStatusUpdate = (status: OrderStatus) => {
    dispatch({
      type: 'UPDATE_ORDER_STATUS',
      payload: { orderId: order.id, status, trackingNumber: trackingInput || order.trackingNumber },
    });
    showToast(`Order ${order.id} updated to ${status}.`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <Link
            to="/manager/orders"
            className="w-10 h-10 rounded-full bg-white border border-[#E6DDCB] flex items-center justify-center hover:bg-[#FAF6EE]"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-3">
              <h1 className="font-serif text-3xl font-semibold">{order.id}</h1>
              <StatusBadge status={order.status} />
            </div>
            <p className="text-xs text-[#6F6B60] mt-0.5">
              Placed {formatDateTime(order.createdAt)} · {order.paymentMethod}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="oasis-btn-secondary"
          >
            <Printer className="w-4 h-4" strokeWidth={1.5} />
            Print Invoice
          </button>
          {nextStatus && (
            <button
              type="button"
              onClick={() => handleStatusUpdate(nextStatus)}
              className="oasis-btn-primary"
            >
              {nextStatus === 'Processing' ? (
                <PackageCheck className="w-4 h-4" />
              ) : nextStatus === 'Out for Delivery' ? (
                <Truck className="w-4 h-4" />
              ) : (
                <CheckCircle2 className="w-4 h-4" />
              )}
              Mark {nextStatus}
            </button>
          )}
          {order.status !== 'Completed' && order.status !== 'Cancelled' && (
            <button
              type="button"
              onClick={() => setCancelOpen(true)}
              className="oasis-btn-terracotta"
            >
              <XCircle className="w-4 h-4" />
              Cancel Order
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Invoice & Line Items */}
        <div className="lg:col-span-8 oasis-card p-6 space-y-6">
          <div className="flex justify-between items-start border-b border-[#E6DDCB] pb-4">
            <div>
              <p className="font-serif text-2xl font-semibold text-[#2F5D3A]">
                {state.settings.storeName}
              </p>
              <p className="text-xs text-[#6F6B60]">Official Dispatch Invoice · {order.id}</p>
            </div>
            <div className="text-right text-xs text-[#6F6B60] space-y-0.5">
              <p className="font-semibold text-[#2B2B26]">{order.customerName || customer?.name}</p>
              <p>{order.customerEmail || customer?.email} · {order.customerPhone || customer?.phone}</p>
              <p>
                {order.orderType || 'Delivery'}
                {order.tableNumber ? ` · Table ${order.tableNumber}` : ''} — {order.address}
              </p>
              <p>{order.timeSlot} · {formatDateTime(order.createdAt)}</p>
            </div>
          </div>

          <table className="w-full text-left text-sm">
            <thead className="text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
              <tr>
                <th className="py-2.5">Beverage</th>
                <th className="py-2.5">Variant</th>
                <th className="py-2.5 text-right">Price</th>
                <th className="py-2.5 text-right">Qty</th>
                <th className="py-2.5 text-right">Line Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6DDCB]/60">
              {order.items.map((it, idx) => {
                const prod = state.products.find((p) => p.id === it.productId);
                return (
                  <tr key={idx}>
                    <td className="py-3 font-medium">{prod?.name || it.productId}</td>
                    <td className="py-3 text-xs text-[#6F6B60]">{it.volume}</td>
                    <td className="py-3 text-right">{formatPHP(it.price)}</td>
                    <td className="py-3 text-right">{it.qty}</td>
                    <td className="py-3 text-right font-semibold">
                      {formatPHP(it.price * it.qty)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>

          <div className="border-t border-[#E6DDCB] pt-4 max-w-xs ml-auto space-y-2 text-sm">
            <div className="flex justify-between text-[#6F6B60]">
              <span>Subtotal</span>
              <span>{formatPHP(order.subtotal)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between text-[#3E7D4A]">
                <span>Promo ({order.promoCode})</span>
                <span>-{formatPHP(order.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6F6B60]">
              <span>VAT ({state.settings.vatPercent}%)</span>
              <span>{formatPHP(order.vat)}</span>
            </div>
            <div className="flex justify-between text-[#6F6B60]">
              <span>Delivery Fee</span>
              <span>{order.deliveryFee === 0 ? 'Free' : formatPHP(order.deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-serif text-2xl font-semibold text-[#2B2B26] pt-2 border-t border-[#E6DDCB]">
              <span>Total</span>
              <span className="text-[#2F5D3A]">{formatPHP(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Status Timeline & Tracking */}
        <div className="lg:col-span-4 space-y-5 no-print">
          <div className="oasis-card p-6 space-y-3">
            <h3 className="font-serif text-xl font-semibold">Tracking Number</h3>
            <div className="flex gap-2">
              <input
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                className="oasis-input text-xs"
                placeholder="OH-TRK-..."
              />
              <button
                type="button"
                onClick={() => {
                  dispatch({
                    type: 'UPDATE_ORDER_STATUS',
                    payload: { orderId: order.id, status: order.status, trackingNumber: trackingInput },
                  });
                  showToast('Tracking number updated.');
                }}
                className="oasis-btn-secondary !min-h-[40px] !px-4 text-xs"
              >
                Save
              </button>
            </div>
          </div>

          <div className="oasis-card p-6">
            <h3 className="font-serif text-xl font-semibold mb-4">Fulfilment Timeline</h3>
            <div className="space-y-4">
              {order.statusHistory.map((h, i) => (
                <div key={i} className="flex items-start gap-3">
                  <div className="w-2.5 h-2.5 rounded-full bg-[#2F5D3A] mt-1.5 shrink-0" />
                  <div>
                    <p className="text-sm font-semibold text-[#2B2B26]">{h.status}</p>
                    <p className="text-xs text-[#6F6B60]">{formatDateTime(h.at)}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={cancelOpen}
        onClose={() => setCancelOpen(false)}
        onConfirm={() => handleStatusUpdate('Cancelled')}
        title="Cancel Courtyard Order"
        message={`Cancelling ${order.id} will immediately restore all item quantities back into inventory and log a Cancelled Order StockMovement.`}
        confirmLabel="Cancel Order & Restore Stock"
      />
    </div>
  );
}
