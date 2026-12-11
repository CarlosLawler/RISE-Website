// The water drop from the RISE logo mark, traced from /NewEmblem.png so it keeps the
// logo's shape: a pointed top with nearly straight sides that round into a full bottom.
// It fills with the current text color, so color it with a text-* class, and size it
// with h-*/w-* (it keeps its own proportions inside whatever box it's given).
export default function RiseDrop({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 231 333"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M115.5 0C54.3 90 0 144 0 214A115.5 119 0 0 0 231 214C231 144 176.7 90 115.5 0Z" />
    </svg>
  );
}
