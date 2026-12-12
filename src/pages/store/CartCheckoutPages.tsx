import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Trash2,
  Plus,
  Minus,
  Tag,
  ArrowRight,
  CheckCircle2,
  ShieldAlert,
  Printer,
  Download,
  MapPin,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { calculateCartTotals, validatePromoCode } from '../../store/calculations';
import { formatDateTime, formatPHP } from '../../utils/format';
import { downloadDigitalReceipt } from '../../utils/receipt';
import { FormField } from '../../components/ui';
import { NEGROS_CITIES, OrderType, PaymentMethod } from '../../types';

export function CartPage() {
  const { state, dispatch, showToast } = useStore();
  const navigate = useNavigate();

  const [promoInput, setPromoInput] = useState(state.appliedPromoCode || '');
  const [promoError, setPromoError] = useState('');

  const totals = useMemo(
    () =>
      calculateCartTotals(
        state.cart,
        state.products,
        state.promotions,
        state.settings,
        state.appliedPromoCode
      ),
    [state.cart, state.products, state.promotions, state.settings, state.appliedPromoCode]
  );

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const res = validatePromoCode(promoInput, state.cart, state.products, state.promotions);
    if (!res.valid) {
      setPromoError(res.reason || 'Invalid promo code.');
      dispatch({ type: 'SET_APPLIED_PROMO', payload: '' });
      return;
    }
    setPromoError('');
    dispatch({ type: 'SET_APPLIED_PROMO', payload: promoInput.trim().toUpperCase() });
    showToast(`Applied ${promoInput.trim().toUpperCase()} — saved ${formatPHP(res.discount)}!`);
  };

  if (state.cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-4xl font-medium">Your Selection Bag is Empty</h1>
        <p className="text-sm text-[#6C6A63]">
          Explore cold-pressed juices, Benguet cold brews, and volcanic spring water.
        </p>
        <Link to="/shop" className="oasis-btn-primary inline-flex">
          Browse Beverages
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full px-4 sm:px-8 py-6 space-y-6">
      <h1 className="font-serif text-4xl font-medium">Selection Bag</h1>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 space-y-3">
          {state.cart.map((item) => {
            const prod = state.products.find((p) => p.id === item.productId);
            const variant = prod?.variants.find((v) => v.volume === item.volume);
            if (!prod || !variant) return null;
            return (
              <div
                key={`${item.productId}-${item.volume}`}
                className="oasis-card p-4 flex flex-wrap sm:flex-nowrap items-center gap-4"
              >
                <img
                  src={prod.images[0]}
                  alt={prod.name}
                  className="w-16 h-20 object-cover border border-[#E2DDD2]"
                />
                <div className="flex-1 min-w-0">
                  <Link to={`/product/${prod.id}`} className="font-serif text-xl font-medium hover:text-[#24472D]">
                    {prod.name}
                  </Link>
                  <p className="text-xs text-[#6C6A63]">
                    {variant.volume} · {formatPHP(variant.price)} each · {variant.stock} in stock
                  </p>
                </div>

                <div className="inline-flex items-center border border-[#D8D2C5] px-2 h-10 bg-[#F7F5F0]">
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'UPDATE_CART_QTY',
                        payload: { productId: prod.id, volume: variant.volume, qty: item.qty - 1 },
                      })
                    }
                    className="w-7 h-7 flex items-center justify-center"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-7 text-center text-xs font-semibold">{item.qty}</span>
                  <button
                    type="button"
                    onClick={() => {
                      if (item.qty >= variant.stock) {
                        showToast(`Only ${variant.stock} left.`, 'warning');
                        return;
                      }
                      dispatch({
                        type: 'UPDATE_CART_QTY',
                        payload: { productId: prod.id, volume: variant.volume, qty: item.qty + 1 },
                      });
                    }}
                    className="w-7 h-7 flex items-center justify-center"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="text-right min-w-[90px]">
                  <p className="font-semibold text-[#1A1D1A]">
                    {formatPHP(variant.price * item.qty)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    dispatch({
                      type: 'REMOVE_FROM_CART',
                      payload: { productId: prod.id, volume: variant.volume },
                    })
                  }
                  className="p-2 text-[#B3382A]"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-4 oasis-card p-6 space-y-5">
          <h2 className="font-serif text-2xl font-medium">Order Summary</h2>

          <form onSubmit={handleApplyPromo} className="space-y-2">
            <label className="text-xs font-semibold uppercase tracking-wider text-[#6C6A63]">
              Promo Code
            </label>
            <div className="flex gap-2">
              <input
                value={promoInput}
                onChange={(e) => setPromoInput(e.target.value.toUpperCase())}
                placeholder="WELCOME10 or OASIS50"
                className="oasis-input uppercase text-xs"
              />
              <button type="submit" className="oasis-btn-secondary shrink-0 !px-4 text-xs">
                <Tag className="w-3.5 h-3.5" /> Apply
              </button>
            </div>
            {promoError && <p className="text-xs font-medium text-[#B3382A]">{promoError}</p>}
            {totals.promoResult?.valid && (
              <p className="text-xs font-medium text-[#24472D]">
                {totals.promoResult.promo?.name} applied!
              </p>
            )}
          </form>

          <div className="space-y-2.5 text-sm border-t border-[#E2DDD2] pt-4">
            <div className="flex justify-between text-[#6C6A63]">
              <span>Subtotal</span>
              <span>{formatPHP(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-[#24472D]">
                <span>Promo ({state.appliedPromoCode})</span>
                <span>-{formatPHP(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6C6A63]">
              <span>VAT ({state.settings.vatPercent}%)</span>
              <span>{formatPHP(totals.vat)}</span>
            </div>
            <div className="flex justify-between text-[#6C6A63]">
              <span>Est. Delivery</span>
              <span>{totals.deliveryFee === 0 ? 'Complimentary' : formatPHP(totals.deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-serif text-2xl font-medium pt-3 border-t border-[#E2DDD2]">
              <span>Total</span>
              <span>{formatPHP(totals.total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/checkout')}
            className="oasis-btn-primary w-full justify-center"
          >
            Proceed to Checkout
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

export function CheckoutPage() {
  const { state, dispatch, showToast } = useStore();
  const navigate = useNavigate();

  const shopper =
    state.customers.find(
      (c) => c.id === (state.session.customerAuth?.customerId || state.activeCustomerId)
    ) || state.customers[0];

  const [orderType, setOrderType] = useState<OrderType>('Delivery');
  const [custName, setCustName] = useState(shopper.name || '');
  const [custEmail, setCustEmail] = useState(shopper.email || '');
  const [custPhone, setCustPhone] = useState(shopper.phone || '');
  const [address, setAddress] = useState(shopper.addresses[0] || '');
  const [city, setCity] = useState<string>(
    NEGROS_CITIES.includes(shopper.region as typeof NEGROS_CITIES[number])
      ? shopper.region
      : 'Bacolod City'
  );
  const [tableNumber, setTableNumber] = useState('Table 4 · Courtyard');
  const [timeSlot, setTimeSlot] = useState('Morning (9AM - 12PM)');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('GCash');
  const [ewalletNumber, setEwalletNumber] = useState(shopper.phone.replace(/\D/g, '').replace(/^63/, '0') || '09178234109');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const zone = state.shippingZones.find((z) => z.region === city && z.active);
  const totals = useMemo(() => {
    const base = calculateCartTotals(
      state.cart,
      state.products,
      state.promotions,
      state.settings,
      state.appliedPromoCode,
      orderType === 'Delivery' ? zone?.fee : 0
    );
    if (orderType !== 'Delivery') {
      const net = Math.max(0, base.subtotal - base.discount);
      return {
        ...base,
        deliveryFee: 0,
        total: Math.round((net + base.vat) * 100) / 100,
      };
    }
    return base;
  }, [state.cart, state.products, state.promotions, state.settings, state.appliedPromoCode, zone, orderType]);

  if (state.cart.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="font-serif text-3xl">Your bag is empty</h1>
        <Link to="/shop" className="oasis-btn-primary inline-flex">
          Return to Shop
        </Link>
      </div>
    );
  }

  const availablePayments: PaymentMethod[] =
    orderType === 'Delivery'
      ? ['GCash', 'Maya', 'Bank Card', 'COD']
      : ['GCash', 'Maya', 'Bank Card', 'Cash'];

  const handlePlaceOrder = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};
    if (!custName.trim()) errs.custName = 'Full name is required.';
    if (!custEmail.trim() || !custEmail.includes('@')) errs.custEmail = 'Valid email is required.';
    if (!custPhone.trim()) errs.custPhone = 'Mobile number is required.';

    if (orderType === 'Delivery') {
      if (!address.trim()) errs.address = 'Street / Barangay address is required.';
      if (!NEGROS_CITIES.includes(city as typeof NEGROS_CITIES[number])) {
        errs.city = 'Delivery is strictly local to Bacolod, Talisay, Silay, or E.B. Magalona.';
      }
    }

    if (
      (paymentMethod === 'GCash' || paymentMethod === 'Maya') &&
      !/^09\d{9}$/.test(ewalletNumber.replace(/\s|-/g, ''))
    ) {
      errs.ewallet = `Enter a valid 11-digit ${paymentMethod} mobile number (09XXXXXXXXX).`;
    }

    if (paymentMethod === 'Bank Card') {
      const cleanCard = cardNumber.replace(/\s/g, '');
      if (!/^\d{16}$/.test(cleanCard)) errs.cardNumber = 'Enter a 16-digit card number.';
      if (!/^\d{2}\/\d{2}$/.test(cardExpiry)) errs.cardExpiry = 'Use MM/YY format.';
      if (!/^\d{3,4}$/.test(cardCvv)) errs.cardCvv = 'Enter 3 or 4 digit CVV.';
    }

    if (totals.hasAgeRestricted && !ageConfirmed) {
      errs.age = 'Age confirmation (18+) is required for Wine, Spirits, or Craft Beer items.';
    }

    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }

    const finalAddress =
      orderType === 'Delivery'
        ? `${address.trim()}, ${city}, Negros Occidental`
        : orderType === 'Dine-In'
        ? `Oasis House Courtyard · ${tableNumber.trim() || 'Main Hall'}`
        : `Oasis House Counter Pick-Up · Bacolod`;

    const orderId = `OH-BEV-${1001 + state.orders.length}`;
    dispatch({
      type: 'PLACE_ORDER',
      payload: {
        customerId: shopper.id,
        customerName: custName.trim(),
        customerEmail: custEmail.trim(),
        customerPhone: custPhone.trim(),
        orderType,
        tableNumber: orderType === 'Dine-In' ? tableNumber.trim() : undefined,
        address: finalAddress,
        region: orderType === 'Delivery' ? city : 'Bacolod City',
        timeSlot,
        paymentMethod,
        promoCode: state.appliedPromoCode,
        deliveryFee: orderType === 'Delivery' ? zone?.fee : 0,
        orderId,
      },
    });
    showToast(`Order ${orderId} confirmed!`);
    navigate(`/order-confirmation/${orderId}`);
  };

  return (
    <div className="w-full px-4 sm:px-8 py-6 space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3 border-b border-[#E2DDD2] pb-4">
        <div>
          <span className="text-[11px] uppercase tracking-[0.2em] text-[#6C6A63]">
            Local Negros Occidental Service
          </span>
          <h1 className="font-serif text-4xl font-medium mt-0.5">Checkout</h1>
        </div>
        <div className="inline-flex items-center gap-2 text-xs text-[#24472D] bg-white border border-[#E2DDD2] px-3.5 py-2">
          <MapPin className="w-3.5 h-3.5" />
          Delivery coverage: Bacolod City · Talisay City · Silay City · E.B. Magalona
        </div>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-5">
          {/* Order Type */}
          <div className="oasis-card p-6 space-y-4">
            <h2 className="font-serif text-2xl font-medium">1. How You Would Like Your Order</h2>
            <div className="grid grid-cols-3 gap-2.5">
              {(['Delivery', 'Dine-In', 'Take-Out'] as OrderType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setOrderType(t);
                    if (t === 'Delivery' && paymentMethod === 'Cash') setPaymentMethod('COD');
                    if (t !== 'Delivery' && paymentMethod === 'COD') setPaymentMethod('Cash');
                  }}
                  className={`py-3 text-xs uppercase tracking-[0.12em] font-semibold border transition ${
                    orderType === t
                      ? 'bg-[#1A1D1A] text-white border-[#1A1D1A]'
                      : 'bg-white border-[#D8D2C5] text-[#1A1D1A]'
                  }`}
                >
                  {t === 'Delivery' ? 'Delivery (Online)' : t}
                </button>
              ))}
            </div>
          </div>

          {/* Complete Guest Information */}
          <div className="oasis-card p-6 space-y-4">
            <h2 className="font-serif text-2xl font-medium">2. Guest Contact &amp; Fulfilment</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <FormField label="Full Name" error={errors.custName} required>
                <input
                  value={custName}
                  onChange={(e) => setCustName(e.target.value)}
                  className="oasis-input"
                />
              </FormField>
              <FormField label="Email Address" error={errors.custEmail} required>
                <input
                  type="email"
                  value={custEmail}
                  onChange={(e) => setCustEmail(e.target.value)}
                  className="oasis-input"
                />
              </FormField>
              <FormField label="Mobile Number" error={errors.custPhone} required>
                <input
                  value={custPhone}
                  onChange={(e) => setCustPhone(e.target.value)}
                  className="oasis-input"
                />
              </FormField>
            </div>

            {orderType === 'Delivery' && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="sm:col-span-2">
                  <FormField label="Street / Subdivision / Barangay" error={errors.address} required>
                    <input
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="48 Lacson St, Mandalagan"
                      className="oasis-input"
                    />
                  </FormField>
                </div>
                <FormField label="Negros City / Municipality" error={errors.city} required>
                  <select value={city} onChange={(e) => setCity(e.target.value)} className="oasis-input">
                    {NEGROS_CITIES.map((c) => {
                      const z = state.shippingZones.find((sz) => sz.region === c);
                      return (
                        <option key={c} value={c}>
                          {c} ({z ? formatPHP(z.fee) : '₱50'})
                        </option>
                      );
                    })}
                  </select>
                </FormField>
              </div>
            )}

            {orderType === 'Dine-In' && (
              <FormField label="Courtyard Table / Seating Preference">
                <input
                  value={tableNumber}
                  onChange={(e) => setTableNumber(e.target.value)}
                  placeholder="Table 4 · Sunlit Courtyard"
                  className="oasis-input"
                />
              </FormField>
            )}

            <FormField label={orderType === 'Delivery' ? 'Preferred Delivery Window' : 'Preferred Time'}>
              <select value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} className="oasis-input">
                <option value="Immediate (Next 30 mins)">Immediate (Next 30 mins)</option>
                <option value="Morning (9AM - 12PM)">Morning (9AM - 12PM)</option>
                <option value="Afternoon (1PM - 4PM)">Afternoon (1PM - 4PM)</option>
                <option value="Dusk (5PM - 8PM)">Dusk (5PM - 8PM)</option>
              </select>
            </FormField>
          </div>

          {/* Payment Methods */}
          <div className="oasis-card p-6 space-y-4">
            <h2 className="font-serif text-2xl font-medium">3. Mode of Payment</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {availablePayments.map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPaymentMethod(m)}
                  className={`py-3 text-xs uppercase tracking-[0.1em] font-semibold border transition ${
                    paymentMethod === m
                      ? 'bg-[#1A1D1A] text-white border-[#1A1D1A]'
                      : 'bg-white border-[#D8D2C5] text-[#1A1D1A]'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {(paymentMethod === 'GCash' || paymentMethod === 'Maya') && (
              <FormField label={`${paymentMethod} Mobile Number`} error={errors.ewallet} required>
                <input
                  value={ewalletNumber}
                  onChange={(e) => setEwalletNumber(e.target.value)}
                  placeholder="09171234567"
                  className="oasis-input"
                />
              </FormField>
            )}

            {paymentMethod === 'Bank Card' && (
              <div className="space-y-3">
                <FormField label="Bank Card Number (16 digits)" error={errors.cardNumber} required>
                  <input
                    value={cardNumber}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/\D/g, '').slice(0, 16);
                      setCardNumber(digits.replace(/(\d{4})(?=\d)/g, '$1 '));
                    }}
                    placeholder="4532 1234 5678 9012"
                    className="oasis-input"
                  />
                </FormField>
                <div className="grid grid-cols-2 gap-3">
                  <FormField label="Expiry (MM/YY)" error={errors.cardExpiry} required>
                    <input
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="08/28"
                      className="oasis-input"
                    />
                  </FormField>
                  <FormField label="CVV" error={errors.cardCvv} required>
                    <input
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="123"
                      className="oasis-input"
                    />
                  </FormField>
                </div>
              </div>
            )}

            {totals.hasAgeRestricted && (
              <div className="p-4 border border-[#B84A32] bg-[#B84A32]/5 space-y-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#B84A32]">
                  <ShieldAlert className="w-4 h-4" />
                  Age-Restricted Beverages in Selection
                </div>
                <label className="flex items-center gap-2.5 text-sm font-medium cursor-pointer">
                  <input
                    type="checkbox"
                    checked={ageConfirmed}
                    onChange={(e) => setAgeConfirmed(e.target.checked)}
                    className="w-4 h-4 accent-[#B84A32]"
                  />
                  I confirm I am 18 or older
                </label>
                {errors.age && <p className="text-xs font-medium text-[#B3382A]">{errors.age}</p>}
              </div>
            )}
          </div>
        </div>

        <div className="lg:col-span-5 oasis-card p-6 space-y-4">
          <h2 className="font-serif text-2xl font-medium">Order Summary</h2>
          <div className="space-y-2 max-h-56 overflow-y-auto text-xs">
            {state.cart.map((c) => {
              const p = state.products.find((pr) => pr.id === c.productId);
              const v = p?.variants.find((vr) => vr.volume === c.volume);
              if (!p || !v) return null;
              return (
                <div key={`${c.productId}-${c.volume}`} className="flex justify-between">
                  <span>
                    {p.name} ({v.volume}) × {c.qty}
                  </span>
                  <span className="font-semibold">{formatPHP(v.price * c.qty)}</span>
                </div>
              );
            })}
          </div>
          <div className="space-y-2 text-sm border-t border-[#E2DDD2] pt-4">
            <div className="flex justify-between text-[#6C6A63]">
              <span>Subtotal</span>
              <span>{formatPHP(totals.subtotal)}</span>
            </div>
            {totals.discount > 0 && (
              <div className="flex justify-between text-[#24472D]">
                <span>Promo ({state.appliedPromoCode})</span>
                <span>-{formatPHP(totals.discount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#6C6A63]">
              <span>VAT ({state.settings.vatPercent}%)</span>
              <span>{formatPHP(totals.vat)}</span>
            </div>
            <div className="flex justify-between text-[#6C6A63]">
              <span>{orderType === 'Delivery' ? `Delivery (${city})` : `${orderType} Fee`}</span>
              <span>{totals.deliveryFee === 0 ? 'Complimentary' : formatPHP(totals.deliveryFee)}</span>
            </div>
            <div className="flex justify-between font-serif text-2xl font-medium pt-2 border-t border-[#E2DDD2]">
              <span>Total</span>
              <span>{formatPHP(totals.total)}</span>
            </div>
          </div>

          <button
            type="submit"
            disabled={totals.hasAgeRestricted && !ageConfirmed}
            className="oasis-btn-primary w-full justify-center"
          >
            Place Order · {formatPHP(totals.total)}
          </button>
        </div>
      </form>
    </div>
  );
}

export function OrderConfirmationPage() {
  const { id } = useParams();
  const { state } = useStore();
  const order = state.orders.find((o) => o.id === id);
  const customer = state.customers.find((c) => c.id === order?.customerId);

  if (!order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-14 text-center">
        <p className="font-serif text-3xl">Receipt not found</p>
        <Link to="/shop" className="oasis-btn-primary mt-4 inline-flex">
          Browse Beverages
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-10 space-y-6">
      {/* Aesthetic Architectural Digital Receipt */}
      <div className="bg-white border border-[#E2DDD2] p-8 sm:p-10 space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E2DDD2] pb-6">
          <div>
            <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-[#24472D] font-semibold">
              <CheckCircle2 className="w-4 h-4" /> Official Digital Receipt
            </div>
            <h1 className="font-serif text-4xl font-medium mt-1">{state.settings.storeName}</h1>
            <p className="text-xs text-[#6C6A63] mt-1">
              Negros Occidental · Bacolod · Talisay · Silay · E.B. Magalona
            </p>
          </div>
          <div className="text-left sm:text-right text-xs space-y-1">
            <p className="text-sm font-bold text-[#1A1D1A]">{order.id}</p>
            <p className="text-[#6C6A63]">{formatDateTime(order.createdAt)}</p>
            <p className="font-semibold text-[#24472D] uppercase tracking-wider">
              {order.orderType || 'Delivery'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs border-b border-[#E2DDD2] pb-6">
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#6C6A63]">Guest Details</p>
            <p className="text-sm font-semibold text-[#1A1D1A]">
              {order.customerName || customer?.name}
            </p>
            <p className="text-[#6C6A63]">{order.customerEmail || customer?.email}</p>
            <p className="text-[#6C6A63]">{order.customerPhone || customer?.phone}</p>
          </div>
          <div className="space-y-1">
            <p className="text-[10px] uppercase tracking-[0.16em] text-[#6C6A63]">Fulfilment &amp; Payment</p>
            <p className="text-sm font-semibold text-[#1A1D1A]">{order.paymentMethod}</p>
            <p className="text-[#6C6A63]">
              {order.address}
              {order.tableNumber ? ` · ${order.tableNumber}` : ''}
            </p>
            <p className="text-[#6C6A63]">
              {order.timeSlot} · Tracking {order.trackingNumber}
            </p>
          </div>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#1A1D1A] text-[10px] uppercase tracking-[0.14em] text-[#6C6A63]">
            <tr>
              <th className="py-2.5">Beverage</th>
              <th className="py-2.5 text-center">Qty</th>
              <th className="py-2.5 text-right">Price</th>
              <th className="py-2.5 text-right">Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E2DDD2]">
            {order.items.map((it, idx) => {
              const p = state.products.find((pr) => pr.id === it.productId);
              return (
                <tr key={idx}>
                  <td className="py-3">
                    <p className="font-medium text-[#1A1D1A]">{p?.name || it.productId}</p>
                    <p className="text-xs text-[#6C6A63]">{it.volume}</p>
                  </td>
                  <td className="py-3 text-center">{it.qty}</td>
                  <td className="py-3 text-right">{formatPHP(it.price)}</td>
                  <td className="py-3 text-right font-semibold">{formatPHP(it.price * it.qty)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>

        <div className="max-w-xs ml-auto space-y-1.5 text-xs pt-2">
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
            <span>VAT ({state.settings.vatPercent}%)</span>
            <span>{formatPHP(order.vat)}</span>
          </div>
          <div className="flex justify-between text-[#6C6A63]">
            <span>Delivery Fee</span>
            <span>{order.deliveryFee === 0 ? 'Complimentary' : formatPHP(order.deliveryFee)}</span>
          </div>
          <div className="flex justify-between font-serif text-2xl font-medium pt-2 border-t border-[#1A1D1A]">
            <span>Total Paid</span>
            <span>{formatPHP(order.total)}</span>
          </div>
        </div>
      </div>

      {/* Receipt Actions */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => window.print()}
            className="oasis-btn-secondary"
          >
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
        </div>

        <div className="flex gap-2.5">
          <Link to={`/my-orders/${order.id}`} className="oasis-btn-secondary">
            Track Order
          </Link>
          <Link to="/shop" className="oasis-btn-secondary">
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
