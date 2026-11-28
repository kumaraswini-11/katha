import { Button } from '@katha/ui/components/shadcn-ui/button';
import { cn } from '@katha/ui/lib/utils';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';

describe('Button', () => {
  it('renders a semantic button with the default variant', () => {
    const markup = renderToStaticMarkup(<Button>Start conversation</Button>);

    expect(markup).toContain('<button');
    expect(markup).toContain('data-slot="button"');
    expect(markup).toContain('Start conversation');
    expect(markup).toContain('bg-primary');
  });

  it('composes the rendered element through the Base UI render prop', () => {
    const markup = renderToStaticMarkup(
      <Button render={<a href="/conversations" />}>Conversations</Button>,
    );

    expect(markup).toContain('<a');
    expect(markup).toContain('href="/conversations"');
    expect(markup).toContain('Conversations');
  });

  it('merges consumer class names with variant classes', () => {
    const markup = renderToStaticMarkup(
      <Button className="w-full" variant="outline" size="lg">
        Continue
      </Button>,
    );

    expect(markup).toContain('w-full');
    expect(markup).toContain('border-border');
    expect(markup).toContain('h-9');
  });

  it('exposes the shared class-name utility through the public package export', () => {
    expect(cn('bg-primary', 'text-primary-foreground')).toBe('bg-primary text-primary-foreground');
  });
});
