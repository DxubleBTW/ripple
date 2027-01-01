type PostShellProps = {
  heading: string;
  lines: string;
  children: React.ReactNode;
};

export function PostShell({ heading, lines, children }: PostShellProps) {
  return (
    <main
      id="main"
      className="ground-table pt-stage pb-section md:pt-crown md:pb-stage"
    >
      <div className="wrap">
        <h1 className="font-display tracking-display text-5xl leading-[0.9] font-extrabold md:text-7xl">
          {heading}
        </h1>
        <p className="mt-cozy mb-roomy max-w-xl text-lg">{lines}</p>
        {children}
      </div>
    </main>
  );
}
