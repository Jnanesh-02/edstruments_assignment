import { createRouter, createRoute } from "@tanstack/react-router";
import { Route as RootRoute } from "./routes/__root";
import { IndexPage } from "./routes/index";

const indexRoute = createRoute({
  getParentRoute: () => RootRoute,
  path: "/",
  component: IndexPage,
});

const routeTree = RootRoute.addChildren([indexRoute]);

export const router = createRouter({ routeTree });
