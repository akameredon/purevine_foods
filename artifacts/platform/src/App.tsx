import { Switch, Route, Router as WouterRouter, useLocation } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider, useAuth } from "@/lib/auth";
import NotFound from "@/pages/not-found";
import Login from "@/pages/login";
import Register from "@/pages/register";
import SupplierDashboard from "@/pages/supplier";
import AgentDashboard from "@/pages/agent";
import AggregatorDashboard from "@/pages/aggregator";
import AdminDashboard from "@/pages/admin";

const queryClient = new QueryClient();

function ProtectedRoute({ component: Component, allowedRoles }: { component: any, allowedRoles?: string[] }) {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) return <div className="p-8">Loading...</div>;

  if (!user) {
    setLocation("/login");
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    setLocation("/");
    return null;
  }

  return <Component />;
}

function RootRedirect() {
  const { user, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  if (isLoading) return <div className="p-8">Loading...</div>;

  if (!user) {
    setLocation("/login");
    return null;
  }

  switch(user.role) {
    case "supplier": setLocation("/supplier"); break;
    case "agent": setLocation("/agent"); break;
    case "aggregator": setLocation("/aggregator"); break;
    case "admin": setLocation("/admin"); break;
    default: setLocation("/login");
  }
  return null;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={RootRedirect} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route path="/supplier">
        {() => <ProtectedRoute component={SupplierDashboard} allowedRoles={["supplier", "admin"]} />}
      </Route>
      <Route path="/agent">
        {() => <ProtectedRoute component={AgentDashboard} allowedRoles={["agent", "admin"]} />}
      </Route>
      <Route path="/aggregator">
        {() => <ProtectedRoute component={AggregatorDashboard} allowedRoles={["aggregator", "admin"]} />}
      </Route>
      <Route path="/admin">
        {() => <ProtectedRoute component={AdminDashboard} allowedRoles={["admin"]} />}
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
