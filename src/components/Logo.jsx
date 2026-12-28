// Flow Studio logosu: ortadaki açık yeşil olan üç dalga çizgisi.
export default function Logo({ size = 30 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" aria-hidden="true">
      <path d="M7 15c5.7-6 11.3-6 17 0s11.3 6 17 0" />
      <path d="M7 25c5.7-6 11.3-6 17 0s11.3 6 17 0" stroke="#6fdca0" />
      <path d="M7 35c5.7-6 11.3-6 17 0s11.3 6 17 0" />
    </svg>
  );
}
