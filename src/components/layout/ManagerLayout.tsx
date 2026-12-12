import React, { useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Coffee,
  Grid,
  Boxes,
  Truck,
  ShoppingBag,
  Users,
  Tag,
  BarChart2,
  Database,
  Layers,
  Settings,
  Search,
  Bell,
  LogOut,
  ChevronDown,
  Menu,
  X,
  CheckCheck,
} from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { OasisFooter, OasisLogo } from '../ui/BotanicalPattern';
import { formatDateTime, getInitials } from '../../utils/format';

const NAV_ITEMS = [
  { to: '/manager/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/manager/products', label: 'Products', icon: Coffee },
  { to: '/manager/categories', label: 'Categories', icon: Grid },
  { to: '/manager/inventory', label: 'Inventory', icon: Boxes },
  { to: '/manager/suppliers', label: 'Suppliers', icon: Truck },
  { to: '/manager/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/manager/customers', label: 'Customers', icon: Users },
  { to: '/manager/promotions', label: 'Promotions', icon: Tag },
  { to: '/manager/reports', label: 'Reports & Analytics', icon: BarChart2 },
  { to: '/manager/olap', label: 'OLAP Cube', icon: Layers },
  { to: '/manager/bi-warehouse', label: 'BI & Warehouse', icon: Database },
  { to: '/manager/settings', label: 'Settings', icon: Settings },
];

export function ManagerLayout() {
  const { state, dispatch } = useStore();
  const navigate = useNavigate();

  const [mobileMenu, setMobileMenu] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = state.notifications.filter((n) => !n.read).length;

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { products: [], orders: [], customers: [] };
    return {
      products: state.products
        .filter((p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q))
        .slice(0, 4),
      orders: state.orders
        .filter((o) => o.id.toLowerCase().includes(q))
        .slice(0, 3),
      customers: state.customers
        .filter((c) => c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
        .slice(0, 3),
    };
  }, [searchQuery, state.products, state.orders, state.customers]);

  const hasSearchHits =
    searchResults.products.length > 0 ||
    searchResults.orders.length > 0 ||
    searchResults.customers.length > 0;

  const handleLogout = () => {
    dispatch({ type: 'LOGOUT' });
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#FAF6EE] flex">
      {/* FIXED NON-SCROLLING SIDEBAR (Desktop) */}
      <aside className="hidden lg:flex lg:flex-col fixed inset-y-0 left-0 w-60 h-screen overflow-hidden bg-[#182A1F] text-[#F7F5F0] z-30 border-r border-[#24472D] justify-between">
        <div className="px-5 py-4 border-b border-white/10 shrink-0">
          <OasisLogo dark />
        </div>

        <nav className="flex-1 py-2 flex flex-col justify-evenly overflow-hidden">
          <div>
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-5 py-2 text-[12px] tracking-[0.04em] font-medium transition-colors border-l-2 ${
                      isActive
                        ? 'border-[#E2DDD2] bg-white/10 text-white'
                        : 'border-transparent text-[#E2DDD2]/70 hover:bg-white/5 hover:text-white'
                    }`
                  }
                >
                  <Icon className="w-4 h-4 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>

        <div className="px-5 py-3 border-t border-white/10 bg-[#132219] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#2F5D3A] text-[#FAF6EE] flex items-center justify-center text-xs font-semibold shrink-0">
              {getInitials(state.session.manager.name)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#FAF6EE] truncate">
                {state.session.manager.name}
              </p>
              <p className="text-[11px] text-[#E8DCC4]/70 truncate">
                {state.session.manager.role}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Mobile Fixed Drawer Sidebar (non-scrolling inner nav) */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#1F3D2B]/40 backdrop-blur-sm"
            onClick={() => setMobileMenu(false)}
          />
          <aside className="relative z-10 w-64 h-screen overflow-hidden bg-[#1F3D2B] text-[#FAF6EE] flex flex-col justify-between">
            <div className="px-5 pt-5 pb-3 flex items-center justify-between border-b border-white/10">
              <OasisLogo dark compact />
              <button
                type="button"
                onClick={() => setMobileMenu(false)}
                className="p-2 text-[#E8DCC4]"
                aria-label="Close menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-hidden">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={() => setMobileMenu(false)}
                    className={({ isActive }) =>
                      `flex items-center gap-3 px-3.5 py-2 rounded-full text-[13px] font-medium ${
                        isActive ? 'bg-[#2F5D3A] text-white' : 'text-[#E8DCC4]/80'
                      }`
                    }
                  >
                    <Icon className="w-4 h-4" strokeWidth={1.5} />
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Content Shell */}
      <div className="flex-1 lg:pl-60 flex flex-col min-h-screen min-w-0">
        {/* Frosted Top Bar */}
        <header className="sticky top-0 z-20 frosted-glass px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 no-print">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="lg:hidden w-10 h-10 rounded-full bg-white border border-[#E6DDCB] flex items-center justify-center text-[#2B2B26]"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" strokeWidth={1.5} />
            </button>

            {/* Global Search */}
            <div className="relative flex-1 max-w-md">
              <Search
                className="w-4 h-4 text-[#6F6B60] absolute left-3.5 top-1/2 -translate-y-1/2"
                strokeWidth={1.5}
              />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search products, OH-BEV orders, customers..."
                className="w-full h-10 pl-10 pr-4 rounded-full bg-white/90 border border-[#E6DDCB] text-sm focus:border-[#2F5D3A] focus:outline-none"
              />
              {searchFocused && searchQuery.trim() && (
                <div className="absolute left-0 right-0 mt-2 rounded-[20px] bg-white border border-[#E6DDCB] shadow-oasis-lg p-3 z-40 max-h-80 overflow-y-auto">
                  {!hasSearchHits ? (
                    <p className="text-xs text-[#6F6B60] p-2">No matches for "{searchQuery}"</p>
                  ) : (
                    <div className="space-y-3 text-xs">
                      {searchResults.products.length > 0 && (
                        <div>
                          <p className="px-2 pb-1 font-semibold uppercase tracking-wider text-[10px] text-[#6F6B60]">
                            Products
                          </p>
                          {searchResults.products.map((p) => (
                            <button
                              key={p.id}
                              type="button"
                              onMouseDown={() => {
                                navigate(`/manager/products?q=${encodeURIComponent(p.name)}`);
                                setSearchQuery('');
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-[10px] hover:bg-[#FAF6EE] flex items-center justify-between"
                            >
                              <span className="font-medium text-[#2B2B26]">{p.name}</span>
                              <span className="text-[#6F6B60]">{p.sku}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.orders.length > 0 && (
                        <div>
                          <p className="px-2 pb-1 font-semibold uppercase tracking-wider text-[10px] text-[#6F6B60]">
                            Orders
                          </p>
                          {searchResults.orders.map((o) => (
                            <button
                              key={o.id}
                              type="button"
                              onMouseDown={() => {
                                navigate(`/manager/orders/${o.id}`);
                                setSearchQuery('');
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-[10px] hover:bg-[#FAF6EE] flex items-center justify-between"
                            >
                              <span className="font-medium text-[#2F5D3A]">{o.id}</span>
                              <span className="text-[#6F6B60]">{o.status}</span>
                            </button>
                          ))}
                        </div>
                      )}
                      {searchResults.customers.length > 0 && (
                        <div>
                          <p className="px-2 pb-1 font-semibold uppercase tracking-wider text-[10px] text-[#6F6B60]">
                            Customers
                          </p>
                          {searchResults.customers.map((c) => (
                            <button
                              key={c.id}
                              type="button"
                              onMouseDown={() => {
                                navigate(`/manager/customers/${c.id}`);
                                setSearchQuery('');
                              }}
                              className="w-full text-left px-2.5 py-2 rounded-[10px] hover:bg-[#FAF6EE] flex items-center justify-between"
                            >
                              <span className="font-medium text-[#2B2B26]">{c.name}</span>
                              <span className="text-[#6F6B60]">{c.region}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Notifications Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileOpen(false);
                }}
                aria-label="Notifications"
                className="relative w-10 h-10 rounded-full bg-white border border-[#E6DDCB] flex items-center justify-center text-[#2B2B26] hover:border-[#2F5D3A] transition"
              >
                <Bell className="w-4 h-4" strokeWidth={1.5} />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#C8553D] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setNotifOpen(false)} />
                  <div className="absolute right-0 mt-2 w-80 sm:w-96 z-40 rounded-[20px] bg-white border border-[#E6DDCB] shadow-oasis-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-[#E6DDCB] flex items-center justify-between bg-[#FAF6EE]/60">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#2B2B26]">
                        Sanctuary Alerts ({unreadCount})
                      </span>
                      <button
                        type="button"
                        onClick={() => dispatch({ type: 'MARK_ALL_NOTIFICATIONS_READ' })}
                        className="inline-flex items-center gap-1 text-xs font-medium text-[#2F5D3A] hover:underline"
                      >
                        <CheckCheck className="w-3.5 h-3.5" />
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-80 overflow-y-auto divide-y divide-[#E6DDCB]/60">
                      {state.notifications.slice(0, 12).map((n) => (
                        <button
                          key={n.id}
                          type="button"
                          onClick={() => {
                            dispatch({ type: 'MARK_NOTIFICATION_READ', payload: n.id });
                            setNotifOpen(false);
                            if (n.link) navigate(n.link);
                          }}
                          className={`w-full text-left px-4 py-3 hover:bg-[#FAF6EE] transition flex items-start gap-3 ${
                            !n.read ? 'bg-[#2F5D3A]/[0.04]' : ''
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              n.read ? 'bg-[#E6DDCB]' : 'bg-[#C8553D]'
                            }`}
                          />
                          <div>
                            <p className="text-xs text-[#2B2B26] leading-snug">{n.text}</p>
                            <p className="text-[11px] text-[#6F6B60] mt-1">
                              {formatDateTime(n.at)}
                            </p>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileOpen((o) => !o);
                  setNotifOpen(false);
                }}
                className="inline-flex items-center gap-2 min-h-[40px] pl-1.5 pr-3 py-1 rounded-full bg-white border border-[#E6DDCB] hover:border-[#2F5D3A] transition"
              >
                <span className="w-7 h-7 rounded-full bg-[#2F5D3A] text-[#FAF6EE] text-xs font-semibold flex items-center justify-center">
                  {getInitials(state.session.manager.name)}
                </span>
                <span className="hidden sm:inline text-xs font-medium text-[#2B2B26]">
                  {state.session.manager.name}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#6F6B60]" strokeWidth={1.5} />
              </button>

              {profileOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setProfileOpen(false)} />
                  <div className="absolute right-0 mt-2 w-56 z-40 rounded-[20px] bg-white border border-[#E6DDCB] shadow-oasis-lg p-2">
                    <div className="px-3 py-2 border-b border-[#E6DDCB]/70 mb-1">
                      <p className="text-sm font-semibold text-[#2B2B26]">
                        {state.session.manager.name}
                      </p>
                      <p className="text-xs text-[#6F6B60]">{state.session.manager.role}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setProfileOpen(false);
                        navigate('/manager/settings');
                      }}
                      className="w-full text-left px-3 py-2 rounded-[12px] text-xs font-medium text-[#2B2B26] hover:bg-[#FAF6EE] flex items-center gap-2"
                    >
                      <Settings className="w-4 h-4 text-[#6F6B60]" strokeWidth={1.5} />
                      Settings &amp; Security
                    </button>
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full text-left px-3 py-2 rounded-[12px] text-xs font-medium text-[#B3382A] hover:bg-[#B3382A]/10 flex items-center gap-2"
                    >
                      <LogOut className="w-4 h-4" strokeWidth={1.5} />
                      Log Out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page Workspace */}
        <main className="flex-1 px-4 sm:px-5 py-4 w-full">
          <Outlet />
        </main>

        <OasisFooter />
      </div>
    </div>
  );
}
