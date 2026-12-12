import React from 'react';
import { BotanicalPattern } from './BotanicalPattern';

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="relative overflow-hidden oasis-card p-10 text-center flex flex-col items-center justify-center">
      <BotanicalPattern className="w-64 h-64 absolute -right-10 -bottom-10" />
      <div className="relative z-10 w-14 h-14 rounded-full bg-[#E8DCC4]/60 text-[#2F5D3A] flex items-center justify-center mb-4">
        {icon}
      </div>
      <h3 className="relative z-10 font-serif text-2xl font-semibold text-[#2B2B26]">{title}</h3>
      <p className="relative z-10 text-sm text-[#6F6B60] max-w-md mt-1.5 leading-relaxed">
        {description}
      </p>
      {action && <div className="relative z-10 mt-5">{action}</div>}
    </div>
  );
}

export function Skeleton({ className = 'h-6 w-full' }: { className?: string }) {
  return <div className={`animate-pulse rounded-[12px] bg-[#E8DCC4]/60 ${className}`} />;
}

export function FormField({
  label,
  error,
  hint,
  required,
  children,
}: {
  label: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label className="block text-xs font-semibold uppercase tracking-wider text-[#6F6B60]">
        {label}
        {required && <span className="text-[#C8553D] ml-1">*</span>}
      </label>
      {children}
      {error ? (
        <p className="text-xs font-medium text-[#B3382A]">{error}</p>
      ) : hint ? (
        <p className="text-xs text-[#6F6B60]">{hint}</p>
      ) : null}
    </div>
  );
}
