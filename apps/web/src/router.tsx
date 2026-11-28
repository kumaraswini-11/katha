import { createRouter } from "@tanstack/react-router";

import { AppError, AppNotFound } from "@/components/boundaries";

import { routeTree } from "./routeTree.gen";

export function getRouter() {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    // Preload on hover/focus intent — documented perceived-performance default.
    defaultPreload: "intent",
    // The framework's built-in fallbacks are intentionally undesirable;
    // every boundary in this app is designed UI.
    defaultNotFoundComponent: AppNotFound,
    defaultErrorComponent: AppError,
  });

  return router;
}
