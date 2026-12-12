export function BotanicalPattern({ className = '' }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 420"
      fill="none"
      className={`pointer-events-none select-none opacity-[0.045] text-[#24472D] ${className}`}
    >
      <path
        d="M210 390C210 280 218 190 250 90"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <path
        d="M235 160C280 130 335 132 375 155C325 170 280 175 235 160Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M225 205C175 168 122 162 72 182C118 205 168 214 225 205Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M220 255C275 228 330 232 380 262C330 278 272 276 220 255Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
      <path
        d="M214 300C162 275 105 278 60 308C108 326 164 324 214 300Z"
        stroke="currentColor"
        strokeWidth="1.2"
      />
    </svg>
  );
}

export function OasisLogo({
  dark = false,
  compact = false,
}: {
  dark?: boolean;
  compact?: boolean;
}) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 28 28"
        fill="none"
        className={`w-5 h-5 shrink-0 ${dark ? 'text-[#F7F5F0]' : 'text-[#24472D]'}`}
      >
        <circle cx="19" cy="8" r="2.8" stroke="#B84A32" strokeWidth="1.4" />
        <path d="M13 23C13 17 13.5 12 15 8" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
        <path d="M15 9C11.5 7.5 8 9 6 11.5C9.2 11 12 10.5 15 9Z" stroke="currentColor" strokeWidth="1.3" />
        <path d="M15 9C17.5 6.5 21 6.5 23 8.8C20 9.5 17.5 10 15 9Z" stroke="currentColor" strokeWidth="1.3" />
      </svg>
      {!compact && (
        <span
          className={`font-serif text-[21px] font-medium tracking-[0.12em] uppercase ${
            dark ? 'text-[#F7F5F0]' : 'text-[#1A1D1A]'
          }`}
        >
          Oasis House
        </span>
      )}
    </div>
  );
}

export function OasisFooter({ dark = false }: { dark?: boolean }) {
  return (
    <footer
      className={`py-4 px-6 text-center text-[11px] uppercase tracking-[0.16em] border-t ${
        dark
          ? 'bg-[#182A1F] text-[#E2DDD2]/75 border-[#24472D]'
          : 'bg-[#F7F5F0] text-[#6C6A63] border-[#E2DDD2]'
      }`}
    >
      © 2026 Oasis House Beverage
    </footer>
  );
}
