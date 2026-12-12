import { Order, Product, Settings } from '../types';
import { formatDateTime, formatPHP } from './format';

export function downloadDigitalReceipt(
  order: Order,
  products: Product[],
  settings: Settings,
  fallbackCustomer?: { name: string; email: string; phone: string }
): void {
  const name = order.customerName || fallbackCustomer?.name || 'Guest';
  const email = order.customerEmail || fallbackCustomer?.email || '—';
  const phone = order.customerPhone || fallbackCustomer?.phone || '—';

  const rowsHtml = order.items
    .map((it) => {
      const p = products.find((pr) => pr.id === it.productId);
      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E2DDD2;">
            <strong>${p?.name || it.productId}</strong><br/>
            <span style="font-size:12px;color:#6C6A63;">${it.volume}</span>
          </td>
          <td style="padding:10px 0;border-bottom:1px solid #E2DDD2;text-align:center;">${it.qty}</td>
          <td style="padding:10px 0;border-bottom:1px solid #E2DDD2;text-align:right;">${formatPHP(it.price)}</td>
          <td style="padding:10px 0;border-bottom:1px solid #E2DDD2;text-align:right;"><strong>${formatPHP(it.price * it.qty)}</strong></td>
        </tr>`;
    })
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Oasis House Digital Receipt · ${order.id}</title>
</head>
<body style="font-family:Georgia,serif;background:#F7F5F0;color:#1A1D1A;margin:0;padding:32px;">
  <div style="max-width:640px;margin:0 auto;background:#FFFFFF;border:1px solid #E2DDD2;padding:36px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #E2DDD2;padding-bottom:20px;">
      <div>
        <div style="font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:#6C6A63;">Digital Receipt</div>
        <h1 style="margin:6px 0 0;font-size:28px;font-weight:500;">${settings.storeName}</h1>
        <div style="font-family:sans-serif;font-size:12px;color:#6C6A63;margin-top:4px;">Negros Occidental · Bacolod · Talisay · Silay · E.B. Magalona</div>
      </div>
      <div style="text-align:right;font-family:sans-serif;font-size:12px;">
        <div style="font-weight:700;font-size:14px;">${order.id}</div>
        <div style="color:#6C6A63;margin-top:2px;">${formatDateTime(order.createdAt)}</div>
        <div style="margin-top:4px;color:#24472D;font-weight:600;">${order.orderType || 'Delivery'}</div>
      </div>
    </div>

    <div style="font-family:sans-serif;font-size:12px;display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:18px 0;border-bottom:1px solid #E2DDD2;">
      <div>
        <div style="color:#6C6A63;text-transform:uppercase;letter-spacing:0.12em;font-size:10px;">Guest Details</div>
        <div style="font-weight:600;margin-top:4px;">${name}</div>
        <div style="color:#6C6A63;">${email}</div>
        <div style="color:#6C6A63;">${phone}</div>
      </div>
      <div>
        <div style="color:#6C6A63;text-transform:uppercase;letter-spacing:0.12em;font-size:10px;">Fulfilment & Payment</div>
        <div style="font-weight:600;margin-top:4px;">${order.paymentMethod}</div>
        <div style="color:#6C6A63;">${order.address}${order.tableNumber ? ` · Table ${order.tableNumber}` : ''}</div>
        <div style="color:#6C6A63;">${order.timeSlot}</div>
      </div>
    </div>

    <table style="width:100%;border-collapse:collapse;font-family:sans-serif;font-size:13px;margin-top:14px;">
      <thead>
        <tr style="border-bottom:1px solid #1A1D1A;font-size:10px;text-transform:uppercase;letter-spacing:0.12em;color:#6C6A63;">
          <th style="padding:8px 0;text-align:left;">Item</th>
          <th style="padding:8px 0;text-align:center;">Qty</th>
          <th style="padding:8px 0;text-align:right;">Unit</th>
          <th style="padding:8px 0;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>

    <div style="font-family:sans-serif;font-size:13px;max-width:260px;margin-left:auto;margin-top:18px;">
      <div style="display:flex;justify-content:space-between;padding:4px 0;color:#6C6A63;"><span>Subtotal</span><span>${formatPHP(order.subtotal)}</span></div>
      ${order.discount > 0 ? `<div style="display:flex;justify-content:space-between;padding:4px 0;color:#24472D;"><span>Promo (${order.promoCode})</span><span>-${formatPHP(order.discount)}</span></div>` : ''}
      <div style="display:flex;justify-content:space-between;padding:4px 0;color:#6C6A63;"><span>VAT (${settings.vatPercent}%)</span><span>${formatPHP(order.vat)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:4px 0;color:#6C6A63;"><span>Delivery Fee</span><span>${order.deliveryFee === 0 ? 'Complimentary' : formatPHP(order.deliveryFee)}</span></div>
      <div style="display:flex;justify-content:space-between;padding:10px 0 0;margin-top:6px;border-top:1px solid #1A1D1A;font-size:16px;font-weight:700;"><span>Total Paid</span><span>${formatPHP(order.total)}</span></div>
    </div>

    <div style="margin-top:28px;padding-top:14px;border-top:1px solid #E2DDD2;text-align:center;font-family:sans-serif;font-size:11px;color:#6C6A63;letter-spacing:0.12em;text-transform:uppercase;">
      © 2026 Oasis House Beverage · Tracking ${order.trackingNumber || order.id}
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.setAttribute('download', `OasisHouse-Receipt-${order.id}.html`);
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
