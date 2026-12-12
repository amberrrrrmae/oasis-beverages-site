import React, { useState } from 'react';
import { Building2, Check, ChevronDown, ArrowRight, Sparkles } from 'lucide-react';
import { Organization } from '../../types';
import { Modal } from './Modal';
import { useStore } from '../../store/StoreContext';

const ORGS: {
  id: Organization;
  title: string;
  tagline: string;
  description: string;
  status: 'Active' | 'Available';
}[] = [
  {
    id: 'Beverage',
    title: 'Oasis House Beverage',
    tagline: 'Sunlit Elixirs, Roastery & Cold Storage',
    description: 'Active operational workspace managing 23 beverage categories, inventory, orders, and BI warehouse.',
    status: 'Active',
  },
  {
    id: 'Accessories',
    title: 'Oasis House Accessories',
    tagline: 'Woven Rattan, Glassware & Courtyard Vessels',
    description: 'Carafes, ceramic tumblers, linen coasters, and desert-retreat table vessels.',
    status: 'Available',
  },
  {
    id: 'Clothing',
    title: 'Oasis House Clothing',
    tagline: 'Organic Linen, Resort Silhouettes & Botanical Dye',
    description: 'Breathable resort apparel, courtyard robes, and sun-washed textiles.',
    status: 'Available',
  },
];

export function OrgSwitcher({ compact = false }: { compact?: boolean }) {
  const { showToast } = useStore();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [targetOrg, setTargetOrg] = useState<Organization | null>(null);

  const handleSelect = (org: Organization) => {
    setDropdownOpen(false);
    if (org === 'Beverage') {
      showToast('Already operating inside Oasis House Beverage.', 'info');
      return;
    }
    setTargetOrg(org);
  };

  const selectedMeta = ORGS.find((o) => o.id === targetOrg);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setDropdownOpen((o) => !o)}
        className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-1.5 rounded-full bg-white border border-[#E6DDCB] text-xs font-medium text-[#2B2B26] hover:border-[#2F5D3A] transition"
      >
        <Building2 className="w-4 h-4 text-[#B08B5B]" strokeWidth={1.5} />
        <span className={compact ? 'hidden sm:inline' : ''}>Org:</span>
        <span className="font-semibold text-[#2F5D3A]">Beverage</span>
        <ChevronDown className="w-3.5 h-3.5 text-[#6F6B60]" strokeWidth={1.5} />
      </button>

      {dropdownOpen && (
        <>
          <div className="fixed inset-0 z-30" onClick={() => setDropdownOpen(false)} />
          <div className="absolute right-0 mt-2 w-72 z-40 rounded-[20px] bg-white border border-[#E6DDCB] shadow-oasis-lg p-2">
            <div className="px-3 py-2 text-[11px] font-semibold uppercase tracking-wider text-[#6F6B60]">
              Oasis House Organizations
            </div>
            {ORGS.map((org) => (
              <button
                key={org.id}
                type="button"
                onClick={() => handleSelect(org.id)}
                className={`w-full text-left px-3 py-2.5 rounded-[14px] flex items-center justify-between transition ${
                  org.id === 'Beverage'
                    ? 'bg-[#2F5D3A]/10 text-[#2F5D3A]'
                    : 'hover:bg-[#FAF6EE] text-[#2B2B26]'
                }`}
              >
                <div>
                  <div className="text-sm font-semibold flex items-center gap-2">
                    {org.id}
                    {org.id === 'Beverage' && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#2F5D3A] text-white">
                        Active
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-[#6F6B60]">{org.tagline}</div>
                </div>
                {org.id === 'Beverage' ? (
                  <Check className="w-4 h-4 text-[#2F5D3A]" strokeWidth={1.75} />
                ) : (
                  <ArrowRight className="w-4 h-4 text-[#B08B5B]" strokeWidth={1.5} />
                )}
              </button>
            ))}
          </div>
        </>
      )}

      <Modal
        open={Boolean(targetOrg)}
        onClose={() => setTargetOrg(null)}
        title={selectedMeta?.title || 'Switch Organization'}
        subtitle="Oasis House Multi-Organization Workspace"
        maxWidth="max-w-md"
      >
        {selectedMeta && (
          <div className="space-y-5">
            <div className="oasis-arch bg-gradient-to-br from-[#2F5D3A] to-[#1F3D2B] p-6 text-center text-[#FAF6EE]">
              <div className="w-12 h-12 rounded-full bg-white/15 mx-auto flex items-center justify-center mb-3">
                <Sparkles className="w-6 h-6 text-[#E8DCC4]" strokeWidth={1.5} />
              </div>
              <span className="text-[11px] uppercase tracking-widest text-[#BFD9DE]">
                Sister Organization
              </span>
              <h3 className="font-serif text-2xl font-semibold mt-1">{selectedMeta.title}</h3>
              <p className="text-xs text-[#E8DCC4]/85 mt-1">{selectedMeta.tagline}</p>
            </div>
            <p className="text-sm text-[#6F6B60] leading-relaxed">{selectedMeta.description}</p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setTargetOrg(null)}
                className="oasis-btn-secondary"
              >
                Stay in Beverage
              </button>
              <button
                type="button"
                onClick={() => {
                  const orgName = selectedMeta.id;
                  setTargetOrg(null);
                  showToast(
                    `Switched context preview to Oasis House ${orgName}. Returning to active Beverage catalog.`,
                    'info'
                  );
                }}
                className="oasis-btn-primary"
              >
                Switch to this system
                <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
