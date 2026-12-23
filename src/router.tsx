import { QueryClient } from "@tanstack/react-query";
import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

export const getRouter = () => {
  const queryClient = new QueryClient();
  let landed = false;

  const router = createRouter({
    routeTree,
    context: { queryClient },
    // Someone who started scrolling before the app was ready stays where they are.
    scrollRestoration: ({ location }) =>
      typeof window === "undefined" || landed || !!location.hash || window.scrollY === 0,
    defaultPreload: "intent",
    defaultPreloadStaleTime: 0,
    // Pages change with a 30 degree wipe. Moving inside a page, or changing a filter, does not.
    defaultViewTransition: {
      types: ({ pathChanged }) => (pathChanged ? ["wipe"] : false),
    },
  });

  router.subscribe("onRendered", () => {
    landed = true;
  });

  return router;
};
