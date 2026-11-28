import { cn } from '@katha/ui/lib/utils';

// Presence indicator — single source for the status dot used on
// avatars, DM rows, and member lists. The structural type keeps
// @katha/ui free of domain-contract dependencies.

type PresenceStatus = 'online' | 'away' | 'dnd' | 'offline';

const DOT: Record<PresenceStatus, string> = {
  online: 'bg-presence-online',
  away: 'bg-presence-away',
  dnd: 'bg-presence-dnd',
  offline: 'bg-muted-foreground/40',
};

export const PRESENCE_LABEL: Record<PresenceStatus, string> = {
  online: 'Online',
  away: 'Away',
  dnd: 'Do not disturb',
  offline: 'Offline',
};

export function PresenceDot({
  presence,
  className,
}: {
  presence: PresenceStatus | undefined;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        'absolute -right-0.5 -bottom-0.5 size-2.5 rounded-full',
        DOT[presence ?? 'offline'],
        className,
      )}
    />
  );
}
