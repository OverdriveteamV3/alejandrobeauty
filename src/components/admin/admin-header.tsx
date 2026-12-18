export function AdminHeader({
  eyebrow,
  title,
  children,
}: {
  eyebrow?: string;
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4 md:mb-7">
      <div>
        {eyebrow && (
          <p className="text-[10px] uppercase tracking-widest text-muted-foreground">{eyebrow}</p>
        )}
        <h1 className="mt-1 font-serif text-[1.75rem] leading-tight text-foreground sm:text-4xl">
          {title}
        </h1>
      </div>
      {children}
    </div>
  );
}