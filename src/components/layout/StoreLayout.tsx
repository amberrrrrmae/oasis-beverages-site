import { useMemo, useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import {
  Search,
  Heart,
  ShoppingBag,
  User,
  ChevronDown,
  LogOut,
  Trash2,
  Plus,
  Minus,
  Menu,
  X,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { OasisFooter, OasisLogo } from '../ui/BotanicalPattern';
import { Drawer } from '../ui/Modal';
import { calculateCartTotals } from '../../store/calculations';
import { formatPHP } from '../../utils/format';

export function StoreLayout() {
  const { state, dispatch, showToast, miniCartOpen, setMiniCartOpen } = useStore();
  const navigate = useNavigate();

  const [megaOpen, setMegaOpen] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQ, setSearchQ] = useState('');

  const isCustomerSignedIn = Boolean(state.session.customerAuth?.isAuthenticated);
  const shopper =
    state.customers.find(
      (c) => c.id === (state.session.customerAuth?.customerId || state.activeCustomerId)
    ) || state.customers[0];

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

  const suggestions = useMemo(() => {
    const q = searchQ.trim().toLowerCase();
    if (!q) return [];
    return state.products
      .filter(
        (p) =>
          p.status !== 'Draft' &&
          (p.name.toLowerCase().includes(q) ||
            p.subcategory.toLowerCase().includes(q) ||
            p.tags.some((t) => t.toLowerCase().includes(q)))
      )
      .slice(0, 6);
  }, [searchQ, state.products]);

  return (
    <div className="min-h-screen bg-[#F7F5F0] flex flex-col">
      {/* floem.ca-style 1px Hairline Editorial Top Bar */}
      <header className="sticky top-0 z-30 bg-[#F7F5F0]/95 backdrop-blur-md border-b border-[#E2DDD2] px-4 sm:px-8 h-14 flex items-center">
        <div className="w-full grid grid-cols-3 items-center">
          {/* Left Navigation */}
          <div className="flex items-center gap-6">
            <button
              type="button"
              onClick={() => setMobileNav((v) => !v)}
              className="lg:hidden p-1.5 text-[#1A1D1A]"
              aria-label="Toggle navigation"
            >
              {mobileNav ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>

            <nav className="hidden lg:flex items-center gap-6 text-[11px] uppercase tracking-[0.16em] font-medium text-[#1A1D1A]">
              <Link to="/shop" className="hover:text-[#24472D] transition-colors">
                Shop
              </Link>
              <div
                className="relative"
                onMouseEnter={() => setMegaOpen(true)}
                onMouseLeave={() => setMegaOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setMegaOpen((o) => !o)}
                  className="inline-flex items-center gap-1 hover:text-[#24472D] py-4 uppercase tracking-[0.16em]"
                >
                  Collections
                  <ChevronDown className="w-3 h-3" />
                </button>

                {megaOpen && (
                  <div className="absolute left-0 top-full w-[780px] bg-[#F7F5F0] border border-[#E2DDD2] p-6 grid grid-cols-3 gap-x-6 gap-y-4 z-50 max-h-[70vh] overflow-y-auto normal-case tracking-normal">
                    {state.categories
                      .filter((c) => c.active)
                      .sort((a, b) => a.sortOrder - b.sortOrder)
                      .map((cat) => (
                        <div key={cat.id} className="space-y-1 border-b border-[#E2DDD2]/60 pb-2">
                          <Link
                            to={`/shop/${cat.id}`}
                            onClick={() => setMegaOpen(false)}
                            className="text-xs font-semibold text-[#1A1D1A] hover:text-[#24472D] block"
                          >
                            {cat.name}
                          </Link>
                          <div className="flex flex-wrap gap-x-2.5 gap-y-0.5">
                            {cat.subcategories.map((sub) => (
                              <Link
                                key={sub}
                                to={`/shop/${cat.id}?sub=${encodeURIComponent(sub)}`}
                                onClick={() => setMegaOpen(false)}
                                className="text-[11px] text-[#6C6A63] hover:text-[#1A1D1A]"
                              >
                                {sub}
                              </Link>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
              {isCustomerSignedIn && (
                <Link to="/my-orders" className="hover:text-[#24472D] transition-colors">
                  Orders
                </Link>
              )}
            </nav>
          </div>

          {/* Center Wordmark */}
          <div className="flex justify-center">
            <Link to="/">
              <OasisLogo />
            </Link>
          </div>

          {/* Right Modern Icon Actions */}
          <div className="flex items-center justify-end gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setSearchOpen((o) => !o)}
              title="Search"
              aria-label="Search"
              className="w-9 h-9 flex items-center justify-center text-[#1A1D1A] hover:text-[#24472D] hover:bg-[#E2DDD2]/40 transition-colors"
            >
              <Search className="w-[18px] h-[18px]" strokeWidth={1.5} />
            </button>

            <Link
              to="/profile?tab=wishlist"
              title="Saved"
              aria-label="Saved items"
              className="relative w-9 h-9 flex items-center justify-center text-[#1A1D1A] hover:text-[#B84A32] hover:bg-[#E2DDD2]/40 transition-colors"
            >
              <Heart className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {state.wishlist.length > 0 && (
                <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 bg-[#24472D] text-[#F7F5F0] text-[9px] font-semibold flex items-center justify-center">
                  {state.wishlist.length}
                </span>
              )}
            </Link>

            {isCustomerSignedIn ? (
              <>
                <Link
                  to="/profile"
                  title={shopper.name}
                  aria-label="Account profile"
                  className="w-9 h-9 flex items-center justify-center text-[#24472D] hover:bg-[#E2DDD2]/40 transition-colors"
                >
                  <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    dispatch({ type: 'CUSTOMER_LOGOUT' });
                    showToast('Signed out.', 'info');
                  }}
                  title="Sign out"
                  aria-label="Sign out"
                  className="w-9 h-9 flex items-center justify-center text-[#6C6A63] hover:text-[#B84A32] hover:bg-[#E2DDD2]/40 transition-colors"
                >
                  <LogOut className="w-[18px] h-[18px]" strokeWidth={1.5} />
                </button>
              </>
            ) : (
              <Link
                to="/login"
                title="Sign In"
                aria-label="Sign In"
                className="w-9 h-9 flex items-center justify-center text-[#1A1D1A] hover:text-[#24472D] hover:bg-[#E2DDD2]/40 transition-colors"
              >
                <User className="w-[18px] h-[18px]" strokeWidth={1.5} />
              </Link>
            )}

            <button
              type="button"
              onClick={() => setMiniCartOpen(true)}
              title="Bag"
              aria-label="Open bag"
              className="relative w-9 h-9 flex items-center justify-center text-[#1A1D1A] hover:text-[#24472D] hover:bg-[#E2DDD2]/40 transition-colors"
            >
              <ShoppingBag className="w-[18px] h-[18px]" strokeWidth={1.5} />
              {totals.itemCount > 0 && (
                <span className="absolute top-1 right-1 min-w-[14px] h-[14px] px-0.5 bg-[#B84A32] text-white text-[9px] font-semibold flex items-center justify-center">
                  {totals.itemCount}
                </span>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Expandable Search Hairline Strip */}
      {searchOpen && (
        <div className="bg-white border-b border-[#E2DDD2] px-4 sm:px-8 py-3 relative z-20">
          <div className="max-w-3xl mx-auto relative">
            <input
              autoFocus
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search cold brew, matcha, mango press, volcanic water..."
              className="w-full py-2 text-sm bg-transparent border-b border-[#1A1D1A] focus:outline-none"
            />
            {suggestions.length > 0 && (
              <div className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                {suggestions.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setSearchQ('');
                      setSearchOpen(false);
                      navigate(`/product/${p.id}`);
                    }}
                    className="text-left p-2 hover:bg-[#F7F5F0] flex items-center gap-3 border border-[#E2DDD2]"
                  >
                    <img src={p.images[0]} alt={p.name} className="w-10 h-12 object-cover" />
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#1A1D1A] truncate">{p.name}</p>
                      <p className="text-[11px] text-[#6C6A63]">
                        {formatPHP(p.variants[0]?.price || 0)}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {mobileNav && (
        <div className="lg:hidden bg-white border-b border-[#E2DDD2] px-4 py-3 flex flex-wrap gap-4 text-xs uppercase tracking-[0.14em]">
          <Link to="/" onClick={() => setMobileNav(false)}>Home</Link>
          <Link to="/shop" onClick={() => setMobileNav(false)}>Shop</Link>
          <Link to="/my-orders" onClick={() => setMobileNav(false)}>Orders</Link>
          <Link to="/profile" onClick={() => setMobileNav(false)}>Account</Link>
        </div>
      )}

      <main className="flex-1">
        <Outlet />
      </main>

      <OasisFooter dark />

      {/* Slide-out Bag Drawer */}
      <Drawer
        open={miniCartOpen}
        onClose={() => setMiniCartOpen(false)}
        title="Selection Bag"
        subtitle={`${totals.itemCount} item(s)`}
      >
        {state.cart.length === 0 ? (
          <div className="py-16 text-center space-y-4">
            <p className="font-serif text-2xl text-[#1A1D1A]">Your bag is empty</p>
            <p className="text-xs text-[#6C6A63]">
              Explore single-origin roasts, cold-pressed orchard juices, and spring water.
            </p>
            <button
              type="button"
              onClick={() => {
                setMiniCartOpen(false);
                navigate('/shop');
              }}
              className="oasis-btn-primary"
            >
              Browse Pantry
            </button>
          </div>
        ) : (
          <div className="flex flex-col h-full justify-between space-y-6">
            <div className="divide-y divide-[#E2DDD2]">
              {state.cart.map((item) => {
                const prod = state.products.find((p) => p.id === item.productId);
                const variant = prod?.variants.find((v) => v.volume === item.volume);
                if (!prod || !variant) return null;
                return (
                  <div key={`${item.productId}-${item.volume}`} className="py-3.5 flex gap-3 items-center">
                    <img src={prod.images[0]} alt={prod.name} className="w-14 h-16 object-cover border border-[#E2DDD2]" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-[#1A1D1A] truncate">{prod.name}</p>
                      <p className="text-xs text-[#6C6A63]">
                        {variant.volume} · {formatPHP(variant.price)}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          type="button"
                          onClick={() =>
                            dispatch({
                              type: 'UPDATE_CART_QTY',
                              payload: { productId: prod.id, volume: variant.volume, qty: item.qty - 1 },
                            })
                          }
                          className="w-7 h-7 border border-[#D8D2C5] flex items-center justify-center"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-medium w-5 text-center">{item.qty}</span>
                        <button
                          type="button"
                          onClick={() => {
                            if (item.qty >= variant.stock) {
                              showToast(`Only ${variant.stock} left in stock.`, 'warning');
                              return;
                            }
                            dispatch({
                              type: 'UPDATE_CART_QTY',
                              payload: { productId: prod.id, volume: variant.volume, qty: item.qty + 1 },
                            });
                          }}
                          className="w-7 h-7 border border-[#D8D2C5] flex items-center justify-center"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-right space-y-2">
                      <p className="text-sm font-medium text-[#1A1D1A]">
                        {formatPHP(variant.price * item.qty)}
                      </p>
                      <button
                        type="button"
                        onClick={() =>
                          dispatch({
                            type: 'REMOVE_FROM_CART',
                            payload: { productId: prod.id, volume: variant.volume },
                          })
                        }
                        className="text-[#B84A32] p-1"
                        aria-label="Remove item"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-[#E2DDD2] pt-4 space-y-2 text-xs">
              <div className="flex justify-between text-[#6C6A63]">
                <span>Subtotal</span>
                <span>{formatPHP(totals.subtotal)}</span>
              </div>
              {totals.discount > 0 && (
                <div className="flex justify-between text-[#24472D]">
                  <span>Discount ({state.appliedPromoCode})</span>
                  <span>-{formatPHP(totals.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6C6A63]">
                <span>VAT ({state.settings.vatPercent}%)</span>
                <span>{formatPHP(totals.vat)}</span>
              </div>
              <div className="flex justify-between text-[#6C6A63]">
                <span>Delivery</span>
                <span>{totals.deliveryFee === 0 ? 'Complimentary' : formatPHP(totals.deliveryFee)}</span>
              </div>
              <div className="flex justify-between font-serif text-2xl pt-2 border-t border-[#E2DDD2]">
                <span>Total</span>
                <span>{formatPHP(totals.total)}</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMiniCartOpen(false);
                    navigate('/cart');
                  }}
                  className="oasis-btn-secondary w-full"
                >
                  View Bag
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMiniCartOpen(false);
                    navigate('/checkout');
                  }}
                  className="oasis-btn-primary w-full"
                >
                  Checkout
                </button>
              </div>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
