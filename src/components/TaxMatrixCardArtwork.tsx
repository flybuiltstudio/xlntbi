/** Dedicated matrix artwork for the bilingual calculator catalog. */
export function TaxMatrixCardArtwork() {
  return (
    <div
      className="flex h-56 items-center justify-center bg-secondary text-primary"
      aria-hidden="true"
    >
      <svg viewBox="0 0 320 160" className="h-40 w-80 max-w-full" fill="none">
        <rect x="20" y="15" width="280" height="130" rx="10" fill="currentColor" opacity=".08" />
        <rect x="20" y="15" width="280" height="25" rx="10" fill="currentColor" />
        {[65, 105, 145, 185, 225, 265].map((x) => (
          <path key={x} d={`M${x} 40V145`} stroke="currentColor" opacity=".2" />
        ))}
        {[65, 90, 115].map((y) => (
          <path key={y} d={`M20 ${y}H300`} stroke="currentColor" opacity=".2" />
        ))}
        <rect x="185" y="40" width="40" height="105" fill="currentColor" opacity=".12" />
        <path
          d="m196 130 6 6 12-14"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}
