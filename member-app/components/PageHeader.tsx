export default function PageHeader({
  title,
  gradientWord,
  subtitle,
}: {
  title: string;
  gradientWord?: string;
  subtitle?: string;
}) {
  return (
    <div className="px-6 pt-2 pb-6">
      <h1 className="font-display text-3xl">
        {title} {gradientWord && <span className="insta-gradient-text">{gradientWord}</span>}
      </h1>
      {subtitle && (
        <p className="hand mt-2">
          {subtitle}
        </p>
      )}
    </div>
  );
}
