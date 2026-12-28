export function BrandMark({ className = 'h-7 w-7' }) {
  return (
    <svg
      viewBox="0 0 28 28"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <rect
        x="1"
        y="1"
        width="26"
        height="26"
        rx="6"
        className="fill-dm-accent"
      />
      <path
        d="M8.5 19.5V8.5H13.5C16.5376 8.5 19 10.9624 19 14C19 17.0376 16.5376 19.5 13.5 19.5H8.5Z"
        className="stroke-dm-accent-ink"
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <line
        x1="12.5"
        y1="14"
        x2="19"
        y2="14"
        className="stroke-dm-accent-ink"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}
