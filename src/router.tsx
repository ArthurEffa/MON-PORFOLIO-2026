import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { isPlacingPage } from "./lib/guide-move";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  // One client per request: a module-level QueryClient leaks cached data between SSR requests.
  const queryClient = new QueryClient();

  // The page is placed once, by the script in its markup. When the router starts, the visitor may already be scrolling:
  // it only takes over from the first navigation.
  let placesPage = typeof window === "undefined";

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: () => placesPage && !isPlacingPage(),
    // The crossfade between pages would hide the way back of the guide.
    defaultViewTransition: { types: ({ pathChanged }) => (isPlacingPage() && !pathChanged ? false : []) },
    // Lets Query own freshness; set caching defaults on the QueryClient, not the router.
    defaultPreloadStaleTime: 0,
  });

  router.subscribe("onBeforeLoad", ({ fromLocation, toLocation }) => {
    if (fromLocation && fromLocation.state.__TSR_key !== toLocation.state.__TSR_key) placesPage = true;
  });

  return router;
};
