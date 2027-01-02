import { useLinkProps, useRouterState } from "@tanstack/react-router";
import type { ComponentProps, MouseEvent } from "react";
import { glide } from "@/components/portfolio-hooks";

// A link to a section of the home page, from any page.
export function SectionLink({ section, current = false, children, ...rest }: { section: string; current?: boolean } & ComponentProps<"a">) {
  // The crossfade between pages would cut the scroll short when already on the home page.
  const isHome = useRouterState({ select: (state) => state.location.pathname === "/" });
  const link = useLinkProps({ to: "/", hash: section, search: (p) => p, viewTransition: !isHome });
  const follow = (event: MouseEvent<HTMLAnchorElement>) => {
    rest.onClick?.(event);
    if (event.defaultPrevented) return;
    // The router goes nowhere when the address is already this one, even if the visitor has scrolled away.
    if (isHome) glide();
    const isSame = isHome && window.location.hash === `#${section}`;
    if (!isSame || event.ctrlKey || event.metaKey || event.shiftKey) return link.onClick?.(event);
    event.preventDefault();
    document.getElementById(section)?.scrollIntoView();
  };
  return <a {...link} {...rest} href={link.href} onClick={follow} aria-current={current ? "location" : undefined}>{children}</a>;
}
