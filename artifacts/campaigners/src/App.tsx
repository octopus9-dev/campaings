import { type ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import Landing from '@/pages/landing';
import Home from '@/pages/home';
import Campaigns from '@/pages/campaigns';
import TimelinePage from '@/pages/timeline';
import RequestPage from '@/pages/request';
import { HowItWorks, Membership, Pricing } from '@/pages/info';
import { Login, Register } from '@/pages/auth';
import { Dashboard, Profile } from '@/pages/account';
import { StoreProvider } from '@/lib/store';
import { Route, Switch, useLocation, Router as WouterRouter } from 'wouter';

const queryClient = new QueryClient();

function Router() {
  return (
    <RoutedErrorBoundary>
      <Switch>
        <Route path="/" component={Landing} />
        <Route path="/full" component={Home} />
        <Route path="/campaigns" component={Campaigns} />
        <Route path="/campaigns/request" component={RequestPage} />
        <Route path="/campaigns/1-day">{() => <TimelinePage key="1" slug="1-day" />}</Route>
        <Route path="/campaigns/2-days">{() => <TimelinePage key="2" slug="2-days" />}</Route>
        <Route path="/campaigns/3-days">{() => <TimelinePage key="3" slug="3-days" />}</Route>
        <Route path="/campaigns/5-plus-days">{() => <TimelinePage key="5" slug="5-plus-days" />}</Route>
        <Route path="/how-it-works" component={HowItWorks} />
        <Route path="/pricing" component={Pricing} />
        <Route path="/membership" component={Membership} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/dashboard" component={Dashboard} />
        <Route path="/profile" component={Profile} />
        <Route component={NotFound} />
      </Switch>
    </RoutedErrorBoundary>
  );
}

function RoutedErrorBoundary({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  return <ErrorBoundary resetKey={location}>{children}</ErrorBoundary>;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <StoreProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </StoreProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
