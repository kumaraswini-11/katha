import { Badge } from "@katha/ui/components/shadcn-ui/badge";
import { cn } from "@katha/ui/lib/utils";
import type { ComponentProps } from "react";

export function StatusBadge({ className, ...props }: ComponentProps<typeof Badge>) {
  return <Badge variant="secondary" className={cn("font-medium", className)} {...props} />;
}
