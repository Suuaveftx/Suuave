// Proposals icon from the design: a rounded panel with a second layer peeking out
// behind it (top and right edge) and small bars inside.
export const ProposalsIcon = ({ className = '' }: { className?: string }) => (
  <svg
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='1.5'
    strokeLinecap='round'
    strokeLinejoin='round'
    aria-hidden='true'
    className={className}
  >
    <rect x='2.5' y='8.5' width='15' height='11.5' rx='2' />
    <path d='M6.5 5.5H19a2 2 0 0 1 2 2V16' />
    <path d='M6.25 17v-1.75M9 17v-4M11.75 17v-2.75M14.5 17v-5' />
  </svg>
);
