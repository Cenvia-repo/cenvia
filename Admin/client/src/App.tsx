import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Articles from "@/pages/articles";
import Categories from "@/pages/categories";
import Comments from "@/pages/comments";
import Media from "@/pages/media";
import Users from "@/pages/users";
import Analytics from "@/pages/analytics";
import SEO from "@/pages/seo";
import Settings from "@/pages/settings";
import AdminLayout from "@/components/layout/admin-layout";
import { AuthProvider, useAuth } from "@/hooks/use-auth";
import Login from "@/pages/login";

function Router() {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return (
    <AdminLayout>
      <Switch>
        <Route path="/" component={Dashboard} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/articles" component={Articles} />
        <Route path="/categories" component={Categories} />
        <Route path="/comments" component={Comments} />
        <Route path="/media" component={Media} />
        <Route path="/users" component={Users} />
        <Route path="/analytics" component={Analytics} />
        <Route path="/seo" component={SEO} />
        <Route path="/settings" component={Settings} />
        <Route component={NotFound} />
      </Switch>
    </AdminLayout>
  );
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
