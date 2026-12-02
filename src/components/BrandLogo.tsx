export function BrandLogo({
  compact = false,
  tone = 'dark',
}: {
  compact?: boolean;
  tone?: 'dark' | 'light';
}) {
  const isLight = tone === 'light';
  return (
    <div className="flex items-center gap-2.5 shrink-0">
      <svg
        width="34"
        height="34"
        viewBox="0 0 38 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect
          x="1.5"
          y="1.5"
          width="35"
          height="35"
          rx="10"
          fill={isLight ? '#132A24' : '#1B3B32'}
          stroke={isLight ? '#23453B' : '#2C594B'}
          strokeWidth="1.2"
        />
        <path
          d="M11 26L19 10.5L27 26"
          stroke="#F8FAF8"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="19" cy="21" r="3.8" fill="#F59E0B" stroke={isLight ? '#132A24' : '#1B3B32'} strokeWidth="1.5" />
        <circle cx="27.5" cy="10.5" r="2.3" fill="#FB923C" />
      </svg>
      {!compact && (
        <div className="leading-none">
          <span
            className={`block font-display text-[17px] font-extrabold tracking-tight whitespace-nowrap ${
              isLight ? 'text-[#13241E]' : 'text-[#F8FAF8]'
            }`}
          >
            Smart UniChoice
          </span>
          <span
            className={`block text-[9.5px] font-bold uppercase tracking-[0.14em] mt-0.5 whitespace-nowrap ${
              isLight ? 'text-[#B45309]' : 'text-[#FBBF24]'
            }`}
          >
            Hiểu mình · Chọn đúng
          </span>
        </div>
      )}
    </div>
  );
}
