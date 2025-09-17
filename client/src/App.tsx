import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import LiveDashboard from "@/pages/live-dashboard";
import SimulationPage from "@/pages/simulation";
import PerformancePage from "@/pages/performance";
import AuditPage from "@/pages/audit";
import SettingsPage from "@/pages/settings";
import Sidebar from "@/components/sidebar";
import { AuthProvider, useAuth } from "./contexts/AuthContext";
import TrainWiseLogin from "./components/login";

function AuthenticatedApp() {
  const { user, logout } = useAuth();
  
  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 overflow-hidden">
        <Switch>
          <Route path="/" component={LiveDashboard} />
          <Route path="/simulation" component={SimulationPage} />
          <Route path="/performance" component={PerformancePage} />
          <Route path="/audit" component={AuditPage} />
          <Route path="/settings" component={SettingsPage} />
          <Route component={NotFound} />
        </Switch>
      </main>
    </div>
  );
}

function Router() {
  const { user, isLoading } = useAuth();
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-900">
        <div className="text-white">Loading...</div>
      </div>
    );
  }
  
  if (!user) {
    return <TrainWiseLogin />;
  }
  
  return <AuthenticatedApp />;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <Toaster />
          <Router />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
