type PostShellProps = {
  eyebrow: string;
  heading: string;
  lines: string;
  children: React.ReactNode;
};

export function PostShell({
  eyebrow,
  heading,
  lines,
  children,
}: PostShellProps) {
  return (
    <main className="relative overflow-hidden pt-32 md:pt-40">
      <div
        aria-hidden
        className="animate-float absolute -top-20 -right-40 -z-10 size-[32rem] rounded-full bg-purple-300/40 blur-[110px]"
      />
      <div className="wrap grid gap-10 pb-10 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
        <div className="lg:sticky lg:top-36 lg:self-start">
          <p className="text-xs font-bold tracking-widest text-purple-600 uppercase">
            {eyebrow}
          </p>
          <h1 className="font-display mt-3 text-6xl leading-[0.9] font-extrabold tracking-tighter md:text-8xl">
            {heading}
          </h1>
          <p className="mt-5 max-w-md text-lg text-purple-950/60">{lines}</p>
        </div>
        {children}
      </div>
    </main>
  );
}
