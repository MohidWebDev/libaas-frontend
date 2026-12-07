function BrandMark({ compact = false }) {
  const star = (
    <svg className="h-4 w-4 shrink-0 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden="true">
      <path d="M12 2L14.5 9.5L22 12L14.5 14.5L12 22L9.5 14.5L2 12L9.5 9.5L12 2Z" />
      {compact ? null : <circle cx="12" cy="12" r="2.2" />}
    </svg>
  );

  return (
    <div className="flex items-center gap-2.5">
      {star}
      <a href="#" className="font-headline text-headline-md uppercase tracking-widest text-light-on-surface">
        Libaas
      </a>
      {star}
    </div>
  );
}

export default BrandMark;
