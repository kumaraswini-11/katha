import { cn } from '@katha/ui/lib/utils';
import type { ReactNode } from 'react';

// Marketing page section primitives — app-level compositions, not design
// system: they encode this site's layout opinions (max width, rhythm, tones)
// rather than reusable product-surface behavior.

export function Section({
  id,
  tone = 'default',
  width = 'default',
  className,
  innerClassName,
  children,
}: {
  id: string;
  tone?: 'default' | 'muted';
  width?: 'default' | 'narrow';
  className?: string;
  innerClassName?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className={cn(
        'scroll-mt-20 border-t first:border-t-0',
        tone === 'muted' && 'bg-muted/40',
        className,
      )}
    >
      <div
        className={cn(
          'mx-auto px-4 py-16 sm:py-20',
          width === 'default' ? 'max-w-6xl' : 'max-w-3xl',
          innerClassName,
        )}
      >
        {children}
      </div>
    </section>
  );
}

export function SectionHeading({
  id,
  eyebrow,
  title,
  description,
  align = 'left',
  className,
}: {
  id: string;
  eyebrow?: string;
  title: string;
  description?: string;
  align?: 'left' | 'center';
  className?: string;
}) {
  return (
    <div className={cn('mb-10 max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow ? (
        <p className="mb-2 font-medium text-primary text-sm tracking-wide">{eyebrow}</p>
      ) : null}
      <h2 id={`${id}-title`} className="text-balance font-bold text-2xl tracking-tight sm:text-3xl">
        {title}
      </h2>
      {description ? (
        <p className="mt-3 text-pretty leading-relaxed text-muted-foreground">{description}</p>
      ) : null}
    </div>
  );
}
