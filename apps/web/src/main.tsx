import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import App from "@/App";
import { KeepAwakeProvider } from "@components/KeepAwakeProvider";
import "@/styles.css";

const rootElement = document.getElementById("app");
if (!rootElement) {
  throw new Error("The page has no #app element");
}

const queryClient = new QueryClient();

createRoot(rootElement).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <KeepAwakeProvider>
        <App />
      </KeepAwakeProvider>
    </QueryClientProvider>
  </StrictMode>,
);
