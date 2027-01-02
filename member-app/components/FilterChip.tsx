"use client";

export default function FilterChip({
  label,
  active = false,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`label shrink-0 rounded-full border px-4 py-2 transition-colors ${
        active
          ? "border-transparent font-bold text-ink insta-gradient-bg"
          : "border-grey-700 text-grey-300 hover:border-gold/50 hover:text-white"
      }`}
    >
      {label}
    </button>
  );
}
