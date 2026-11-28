import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { SITE } from "@katha/ui/lib/site";
import { cn } from "@katha/ui/lib/utils";

// Framework-agnostic by design: the consuming app supplies its router
// link through the Base UI render prop, e.g.
// <BrandLogo render={<Link to="/" />} />. Defaults to a plain anchor.
export function BrandLogo({ className, render, ...props }: useRender.ComponentProps<"a">) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        href: "/",
        className: cn(
          "flex items-center gap-2.5 rounded-md font-semibold focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
          className,
        ),
        children: (
          <>
            <span
              aria-hidden
              className="flex size-9 items-center justify-center rounded-lg bg-primary text-sm font-bold text-primary-foreground uppercase"
            >
              {SITE.name[0]}
            </span>
            {SITE.name}
          </>
        ),
      },
      props,
    ),
    state: {
      slot: "brand-logo",
    },
  });
}
