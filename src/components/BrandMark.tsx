export function BrandMark({ size = 42 }: { size?: number }) {
  return (
    <svg
      className="brand-mark"
      width={size}
      height={size}
      viewBox="0 0 42 42"
      fill="none"
      aria-hidden="true"
    >
      <rect width="42" height="42" rx="13" fill="#171814" />
      <rect x="8" y="8" width="10" height="10" rx="2.5" stroke="#F3EFE4" strokeWidth="2.4" />
      <rect x="24" y="8" width="10" height="10" rx="2.5" stroke="#F3EFE4" strokeWidth="2.4" />
      <rect x="8" y="24" width="10" height="10" rx="2.5" stroke="#F3EFE4" strokeWidth="2.4" />
      <rect x="12" y="12" width="2.5" height="2.5" fill="#F3EFE4" />
      <rect x="28" y="12" width="2.5" height="2.5" fill="#F3EFE4" />
      <rect x="12" y="28" width="2.5" height="2.5" fill="#F3EFE4" />
      <rect x="24" y="24" width="4" height="4" rx="1" fill="#F45A34" />
      <rect x="30" y="24" width="4" height="4" rx="1" fill="#F3EFE4" />
      <rect x="24" y="30" width="4" height="4" rx="1" fill="#F3EFE4" />
      <rect x="30" y="30" width="4" height="4" rx="1" fill="#F45A34" />
    </svg>
  )
}
