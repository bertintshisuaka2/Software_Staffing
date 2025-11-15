import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import DashboardLayout from "./components/DashboardLayout";
import Home from "./pages/Home";
import Analytics from "./pages/Analytics";
import Agencies from "./pages/Agencies";
import Resume from "./pages/Resume";
import Applications from "./pages/Applications";
import Profiles from "./pages/Profiles";

function Router() {
  return (
    <Switch>
      <Route path={"/"}>
        <DashboardLayout>
          <Home />
        </DashboardLayout>
      </Route>
      <Route path={"/agencies"}>
        <DashboardLayout>
          <Agencies />
        </DashboardLayout>
      </Route>
      <Route path={"/resume"}>
        <DashboardLayout>
          <Resume />
        </DashboardLayout>
      </Route>
      <Route path={"/applications"}>
        <DashboardLayout>
          <Applications />
        </DashboardLayout>
      </Route>
      <Route path={"/profiles"}>
        <DashboardLayout>
          <Profiles />
        </DashboardLayout>
      </Route>
      <Route path={"/analytics"}>
        <DashboardLayout>
          <Analytics />
        </DashboardLayout>
      </Route>
      <Route path={"/404"} component={NotFound} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider defaultTheme="light">
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;
