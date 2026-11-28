// Semantic ordered list — the numbering is meaning, not decoration.
// Stepper style: numbered markers on a connecting line, no card chrome.

export function Steps({ steps }: { steps: { title: string; description: string }[] }) {
  return (
    <ol className="relative grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-6">
      {/* Connecting line behind the markers — horizontal on sm+, where the
          columns are; meaningless decoration hidden from assistive tech. */}
      <span aria-hidden className="absolute inset-x-4 top-3.5 hidden h-px bg-border sm:block" />
      {steps.map((step, i) => (
        <li key={step.title} className="relative">
          <span className="relative z-10 flex size-7 items-center justify-center rounded-full bg-primary font-semibold text-primary-foreground text-xs ring-4 ring-background">
            {i + 1}
          </span>
          <h3 className="mt-4 mb-1.5 font-semibold text-base">{step.title}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">{step.description}</p>
        </li>
      ))}
    </ol>
  );
}
