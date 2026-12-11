import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, useLocation } from "react-router-dom";
import { AppRouter } from "./router";
import { ServerWakeGate } from "@/components/ServerWakeGate";
import { useTheme } from "@/hooks/useTheme";

const queryClient = new QueryClient();

function AppContent() {
  const { pathname } = useLocation();
  useTheme();
  const routes = <AppRouter />;

  if (pathname === "/") return routes;

  return <ServerWakeGate>{routes}</ServerWakeGate>;
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
