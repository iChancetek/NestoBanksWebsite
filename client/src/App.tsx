import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AIAssistant } from "@/components/ui/ai-assistant";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Home from "@/pages/home";
import Music from "@/pages/music";
import Videos from "@/pages/videos";
import About from "@/pages/about";
import Photos from "@/pages/photos";
import Checkout from "@/pages/checkout";
import Dashboard from "@/pages/dashboard";
import Login from "@/pages/login";

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  return (
    <div className="min-h-screen bg-black text-white">
      <Navbar />
      <main className="min-h-screen">
        <Switch>
          {isLoading ? (
            <Route path="/" component={() => (
              <div className="min-h-screen bg-black flex items-center justify-center">
                <div className="text-center">
                  <div className="animate-spin w-8 h-8 border-4 border-gold border-t-transparent rounded-full mx-auto mb-4"></div>
                  <p className="text-gray-400">Loading...</p>
                </div>
              </div>
            )} />
          ) : !isAuthenticated ? (
            <Switch>
              <Route path="/" component={Landing} />
              <Route path="/music" component={Music} />
              <Route path="/videos" component={Videos} />
              <Route path="/about" component={About} />
              <Route path="/photos" component={Photos} />
              <Route path="/login" component={Login} />
              <Route path="/checkout" component={() => {
                window.location.href = "/login";
                return null;
              }} />
              <Route path="/dashboard" component={() => {
                window.location.href = "/login";
                return null;
              }} />
              <Route component={NotFound} />
            </Switch>
          ) : (
            <Switch>
              <Route path="/" component={Home} />
              <Route path="/music" component={Music} />
              <Route path="/videos" component={Videos} />
              <Route path="/about" component={About} />
              <Route path="/photos" component={Photos} />
              <Route path="/login" component={Login} />
              <Route path="/checkout" component={Checkout} />
              <Route path="/dashboard" component={Dashboard} />
              <Route component={NotFound} />
            </Switch>
          )}
        </Switch>
      </main>
      <Footer />
      <AIAssistant />
    </div>
  );
}

function App() {
  // Clear cache on app load to ensure fresh data
  useEffect(() => {
    queryClient.invalidateQueries({ queryKey: ['/api/tracks'] });
    queryClient.invalidateQueries({ queryKey: ['/api/videos'] });
    queryClient.removeQueries({ queryKey: ['/api/videos'] }); // Force remove cached videos
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
