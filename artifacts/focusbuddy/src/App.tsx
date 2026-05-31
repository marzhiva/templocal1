import React, { useEffect } from 'react';
import { Switch, Route, Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppHeader } from "@/core/components/AppHeader";
import { BottomNavigation } from "@/core/components/BottomNavigation";
import { useFocusTimerStore } from "@/features/focus-oasis/store/focusTimerStore";

import { FocusOasisPage } from "@/features/focus-oasis/pages/FocusOasisPage";
import { GardenPage } from "@/features/garden/pages/GardenPage";
import { ZenHistoryPage } from "@/features/zen-history/pages/ZenHistoryPage";
import { ProfilePage } from "@/features/profile/pages/ProfilePage";
import NotFound from "@/pages/not-found";

function AppLayout({ children }: { children: React.ReactNode }) {
  const setBackgroundState = useFocusTimerStore(state => state.setBackgroundState);

  useEffect(() => {
    const handleVisibilityChange = () => {
      setBackgroundState(document.hidden);
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [setBackgroundState]);

  return (
    <div className="min-h-[100dvh] w-full flex flex-col bg-background text-foreground max-w-[480px] mx-auto sm:max-w-none sm:mx-0 shadow-xl overflow-hidden relative pb-[72px]">
      <AppHeader />
      <main className="flex-1 w-full max-w-[480px] mx-auto overflow-y-auto">
        {children}
      </main>
      <BottomNavigation />
    </div>
  );
}

function App() {
  return (
    <TooltipProvider>
      <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
        <AppLayout>
          <Switch>
            <Route path="/" component={FocusOasisPage} />
            <Route path="/garden" component={GardenPage} />
            <Route path="/history" component={ZenHistoryPage} />
            <Route path="/profile" component={ProfilePage} />
            <Route>
              <div className="flex h-full items-center justify-center text-muted-foreground p-8 text-center">
                Page not found in this peaceful garden.
              </div>
            </Route>
          </Switch>
        </AppLayout>
      </WouterRouter>
      <Toaster />
    </TooltipProvider>
  );
}

export default App;
