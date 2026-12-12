import React from 'react';

const STYLE_MAP: Record<string, string> = {
  Active: 'bg-[#3E7D4A]/15 text-[#2F5D3A] border-[#3E7D4A]/25',
  Completed: 'bg-[#3E7D4A]/15 text-[#2F5D3A] border-[#3E7D4A]/25',
  Received: 'bg-[#3E7D4A]/15 text-[#2F5D3A] border-[#3E7D4A]/25',
  Resolved: 'bg-[#3E7D4A]/15 text-[#2F5D3A] border-[#3E7D4A]/25',
  Restocked: 'bg-[#3E7D4A]/15 text-[#2F5D3A] border-[#3E7D4A]/25',
  Pending: 'bg-[#D9902F]/15 text-[#9C6316] border-[#D9902F]/30',
  Scheduled: 'bg-[#BFD9DE]/50 text-[#1F3D2B] border-[#BFD9DE]',
  Processing: 'bg-[#BFD9DE]/50 text-[#1F3D2B] border-[#BFD9DE]',
  Sent: 'bg-[#BFD9DE]/50 text-[#1F3D2B] border-[#BFD9DE]',
  Replied: 'bg-[#BFD9DE]/50 text-[#1F3D2B] border-[#BFD9DE]',
  'Out for Delivery': 'bg-[#E08A6B]/20 text-[#9F3D27] border-[#E08A6B]/40',
  Draft: 'bg-[#E8DCC4]/80 text-[#6F6B60] border-[#E6DDCB]',
  Inactive: 'bg-[#E8DCC4]/80 text-[#6F6B60] border-[#E6DDCB]',
  Open: 'bg-[#D9902F]/15 text-[#9C6316] border-[#D9902F]/30',
  'Out of Stock': 'bg-[#B3382A]/15 text-[#B3382A] border-[#B3382A]/25',
  Cancelled: 'bg-[#B3382A]/15 text-[#B3382A] border-[#B3382A]/25',
  Blocked: 'bg-[#B3382A]/15 text-[#B3382A] border-[#B3382A]/25',
  Expired: 'bg-[#B3382A]/15 text-[#B3382A] border-[#B3382A]/25',
  Refunded: 'bg-[#C8553D]/15 text-[#C8553D] border-[#C8553D]/30',
  Logged: 'bg-[#E8DCC4]/80 text-[#6F6B60] border-[#E6DDCB]',
};

export function StatusBadge({ status, className = '' }: { status: string; className?: string }) {
  const styles = STYLE_MAP[status] || 'bg-[#E8DCC4]/70 text-[#2B2B26] border-[#E6DDCB]';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border whitespace-nowrap ${styles} ${className}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current mr-1.5 opacity-80" />
      {status}
    </span>
  );
}
