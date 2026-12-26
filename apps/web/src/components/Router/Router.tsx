import React from "react";
import { createHashRouter } from "react-router";
import { RouterProvider } from "react-router/dom";
import { routes } from "./routes";

const router = createHashRouter(routes);

const Router: React.FC = () => <RouterProvider router={router} />;

export default Router;
