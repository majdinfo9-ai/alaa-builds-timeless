import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();

  const router = createRouter({
    routeTree,
    context: { queryClient },
    scrollRestoration: true,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    // Pages change with a 30 degree wipe. Moving inside a page, or changing a filter, does not.
    defaultViewTransition: {
      types: ({ pathChanged }) => (pathChanged ? ["wipe"] : false),
    },
  });

  return router;
};
