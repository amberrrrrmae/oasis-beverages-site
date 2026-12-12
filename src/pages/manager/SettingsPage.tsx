import React, { useState } from 'react';
import { Shield, RotateCcw, Save, UserCheck, Store } from 'lucide-react';
import { useStore } from '../../store/StoreContext';
import { ConfirmDialog, FormField, StatusBadge } from '../../components/ui';
import { formatDateTime } from '../../utils/format';

export function SettingsPage() {
  const { state, dispatch, showToast } = useStore();
  const [tab, setTab] = useState<'store' | 'profile' | 'security'>('store');
  const [resetOpen, setResetOpen] = useState(false);

  // Store settings
  const [storeName, setStoreName] = useState(state.settings.storeName);
  const [vatPercent, setVatPercent] = useState(state.settings.vatPercent);
  const [deliveryFee, setDeliveryFee] = useState(state.settings.deliveryFee);
  const [freeThreshold, setFreeThreshold] = useState(state.settings.freeDeliveryThreshold);
  const [lowStockDefault, setLowStockDefault] = useState(state.settings.lowStockDefault);
  const [notifyLowStock, setNotifyLowStock] = useState(state.settings.notifyLowStock);
  const [notifyNewOrders, setNotifyNewOrders] = useState(state.settings.notifyNewOrders);
  const [notifyExpiring, setNotifyExpiring] = useState(state.settings.notifyExpiring);

  // Manager profile & password
  const [mgrName, setMgrName] = useState(state.session.manager.name);
  const [mgrEmail, setMgrEmail] = useState(state.session.manager.email);
  const [mgrPhone, setMgrPhone] = useState(state.session.manager.phone);
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [pwErr, setPwErr] = useState('');

  // Security
  const [mfaEnabled, setMfaEnabled] = useState(state.settings.mfaEnabled);
  const [maxAttempts, setMaxAttempts] = useState(state.settings.maxLoginAttempts);
  const [lockMinutes, setLockMinutes] = useState(state.settings.lockoutMinutes);

  const saveStore = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: {
        storeName,
        vatPercent: Number(vatPercent),
        deliveryFee: Number(deliveryFee),
        freeDeliveryThreshold: Number(freeThreshold),
        lowStockDefault: Number(lowStockDefault),
        notifyLowStock,
        notifyNewOrders,
        notifyExpiring,
      },
    });
    showToast('Store configuration saved — calculations updated globally.');
  };

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mgrName.trim() || !mgrEmail.trim()) {
      setPwErr('Name and email are required.');
      return;
    }
    if (newPw) {
      if (currentPw !== state.session.manager.password) {
        setPwErr('Current password is incorrect.');
        return;
      }
      if (newPw.length < 6) {
        setPwErr('New password must be at least 6 characters.');
        return;
      }
    }
    setPwErr('');
    dispatch({
      type: 'UPDATE_MANAGER_PROFILE',
      payload: {
        name: mgrName.trim(),
        email: mgrEmail.trim(),
        phone: mgrPhone.trim(),
        password: newPw || undefined,
      },
    });
    setCurrentPw('');
    setNewPw('');
    showToast('Manager profile updated.');
  };

  const saveSecurity = (e: React.FormEvent) => {
    e.preventDefault();
    dispatch({
      type: 'UPDATE_SETTINGS',
      payload: {
        mfaEnabled,
        maxLoginAttempts: Number(maxAttempts),
        lockoutMinutes: Number(lockMinutes),
      },
    });
    showToast('Security & lockout policies saved.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#6B8F4E]">
            Sanctuary Governance
          </span>
          <h1 className="font-serif text-4xl font-semibold text-[#2B2B26] mt-0.5">
            Settings &amp; Security
          </h1>
          <p className="text-sm text-[#6F6B60] mt-1">
            Taxation, delivery thresholds, steward credentials, lockout rules, and seed restoration.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="oasis-btn-terracotta"
        >
          <RotateCcw className="w-4 h-4" />
          Reset demo data
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          { id: 'store', label: 'Store & Fees', icon: Store },
          { id: 'profile', label: 'Manager Profile', icon: UserCheck },
          { id: 'security', label: 'Security & Sign-In Log', icon: Shield },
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

      {tab === 'store' && (
        <form onSubmit={saveStore} className="oasis-card p-6 max-w-2xl space-y-5">
          <FormField label="Storefront Name">
            <input
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="oasis-input"
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="VAT Percentage (%)">
              <input
                type="number"
                value={vatPercent}
                onChange={(e) => setVatPercent(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Standard Delivery Fee (₱)">
              <input
                type="number"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Free Delivery Threshold (₱)">
              <input
                type="number"
                value={freeThreshold}
                onChange={(e) => setFreeThreshold(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
            <FormField label="Default Low-Stock Reorder Level">
              <input
                type="number"
                value={lowStockDefault}
                onChange={(e) => setLowStockDefault(Number(e.target.value))}
                className="oasis-input"
              />
            </FormField>
          </div>
          <div className="space-y-2.5 pt-2">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
              Notification Preferences
            </p>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifyNewOrders}
                onChange={(e) => setNotifyNewOrders(e.target.checked)}
                className="w-4 h-4 accent-[#2F5D3A]"
              />
              Alert on every new Customer POV order
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifyLowStock}
                onChange={(e) => setNotifyLowStock(e.target.checked)}
                className="w-4 h-4 accent-[#2F5D3A]"
              />
              Alert when variant falls below reorder level
            </label>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={notifyExpiring}
                onChange={(e) => setNotifyExpiring(e.target.checked)}
                className="w-4 h-4 accent-[#2F5D3A]"
              />
              Alert on batches expiring within 30 days
            </label>
          </div>
          <button type="submit" className="oasis-btn-primary">
            <Save className="w-4 h-4" /> Save Store Settings
          </button>
        </form>
      )}

      {tab === 'profile' && (
        <form onSubmit={saveProfile} className="oasis-card p-6 max-w-xl space-y-4">
          {pwErr && <p className="text-xs text-[#B3382A] font-medium">{pwErr}</p>}
          <FormField label="Manager Name" required>
            <input value={mgrName} onChange={(e) => setMgrName(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Manager Email" required>
            <input type="email" value={mgrEmail} onChange={(e) => setMgrEmail(e.target.value)} className="oasis-input" />
          </FormField>
          <FormField label="Phone">
            <input value={mgrPhone} onChange={(e) => setMgrPhone(e.target.value)} className="oasis-input" />
          </FormField>
          <div className="pt-3 border-t border-[#E6DDCB] space-y-3">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
              Change Password (Optional)
            </p>
            <FormField label="Current Password">
              <input
                type="password"
                value={currentPw}
                onChange={(e) => setCurrentPw(e.target.value)}
                className="oasis-input"
              />
            </FormField>
            <FormField label="New Password">
              <input
                type="password"
                value={newPw}
                onChange={(e) => setNewPw(e.target.value)}
                className="oasis-input"
              />
            </FormField>
          </div>
          <button type="submit" className="oasis-btn-primary">
            <Save className="w-4 h-4" /> Update Manager Profile
          </button>
        </form>
      )}

      {tab === 'security' && (
        <div className="space-y-6">
          <form onSubmit={saveSecurity} className="oasis-card p-6 max-w-xl space-y-4">
            <h2 className="font-serif text-2xl font-semibold">Access &amp; Lockout Rules</h2>
            <label className="flex items-center gap-2.5 text-sm cursor-pointer">
              <input
                type="checkbox"
                checked={mfaEnabled}
                onChange={(e) => setMfaEnabled(e.target.checked)}
                className="w-4 h-4 accent-[#2F5D3A]"
              />
              Require Multi-Factor Authentication (MFA) token on Admin Portal
            </label>
            <div className="grid grid-cols-2 gap-4">
              <FormField label="Max Failed Attempts">
                <input
                  type="number"
                  min={1}
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(Number(e.target.value))}
                  className="oasis-input"
                />
              </FormField>
              <FormField label="Lockout Duration (Minutes)">
                <input
                  type="number"
                  min={1}
                  value={lockMinutes}
                  onChange={(e) => setLockMinutes(Number(e.target.value))}
                  className="oasis-input"
                />
              </FormField>
            </div>
            <button type="submit" className="oasis-btn-primary">
              Save Security Rules
            </button>
          </form>

          <div className="oasis-card overflow-hidden">
            <div className="px-6 py-4 border-b border-[#E6DDCB]">
              <h2 className="font-serif text-2xl font-semibold">Sign-In Attempt Audit Log</h2>
            </div>
            <table className="w-full text-left text-sm">
              <thead className="bg-[#FAF6EE]/70 text-[11px] uppercase tracking-wider text-[#6F6B60] border-b border-[#E6DDCB]">
                <tr>
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">IP Address</th>
                  <th className="py-3 px-4">Outcome</th>
                  <th className="py-3 px-4">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DDCB]/60">
                {state.signInAttempts.map((a) => (
                  <tr key={a.id}>
                    <td className="py-3 px-4 text-xs text-[#6F6B60]">{formatDateTime(a.at)}</td>
                    <td className="py-3 px-4 font-medium">{a.email}</td>
                    <td className="py-3 px-4 text-xs">{a.ip}</td>
                    <td className="py-3 px-4">
                      <StatusBadge status={a.success ? 'Active' : 'Blocked'} />
                    </td>
                    <td className="py-3 px-4 text-xs text-[#6F6B60]">
                      {a.success ? 'Authenticated' : a.reason}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        onConfirm={() => {
          dispatch({ type: 'RESET_DEMO_DATA' });
          showToast('Demo dataset restored to initial 3-year seed state.', 'info');
        }}
        title="Reset Demo Data"
        message="This will wipe local changes and restore the complete 3-year Oasis House Beverage seed dataset. Continue?"
        confirmLabel="Restore Seed Data"
      />
    </div>
  );
}
