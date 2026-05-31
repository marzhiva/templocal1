import React, { useEffect } from 'react';
import { Switch, Route, Router as WouterRouter } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AppHeader } from "@/core/components/AppHeader";
import { BottomNavigation } from "@/core/components/BottomNavigation";
import { useFocusTimerStore } from "@/features/focus-oasis/store/focusTimerStore";
import { useAuth } from "@workspace/replit-auth-web";
import { Leaf } from "lucide-react";

import { FocusOasisPage } from "@/features/focus-oasis/pages/FocusOasisPage";
import { GardenPage } from "@/features/garden/pages/GardenPage";
import { ZenHistoryPage } from "@/features/zen-history/pages/ZenHistoryPage";
import { ProfilePage } from "@/features/profile/pages/ProfilePage";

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

function LoginScreen({ onLogin }: { onLogin: () => void }) {
  return (
    <div className="min-h-[100dvh] w-full flex flex-col items-center justify-center bg-[#F8F4ED] px-6">
      <div className="flex flex-col items-center gap-8 max-w-sm w-full">
        <div className="flex flex-col items-center gap-3">
          <div className="w-20 h-20 rounded-full bg-[#E8EDE5] flex items-center justify-center shadow-[6px_6px_12px_#c8d0c5,-6px_-6px_12px_#ffffff]">
            <Leaf size={36} className="text-[#A8B5A2]" />
          </div>
          <h1 className="font-serif italic text-3xl text-[#6B5D52]">FocusBuddy</h1>
          <p className="text-[#8C7A6B] text-center text-sm leading-relaxed">
            Your peaceful digital garden. Grow plants through focused time.
          </p>
        </div>

        <div className="w-full neumorphic p-8 flex flex-col items-center gap-6">
          <div className="text-center">
            <p className="text-[#6B5D52] font-medium mb-1">Welcome back</p>
            <p className="text-[#8C7A6B] text-sm">Sign in to tend your garden</p>
          </div>
          <button
            data-testid="button-login"
            onClick={onLogin}
            aria-label="Log in to FocusBuddy"
            className="focus-button w-full py-4 text-base font-medium transition-transform active:scale-[0.97] cursor-pointer border-0"
          >
            Log in
          </button>
        </div>

        <p className="text-xs text-[#8C7A6B]/60 text-center">
          Zero shame · Zero guilt · Gentle growth
        </p>
      </div>
    </div>
  );
}

function LoadingScreen() {
  return (
    <div className="min-h-[100dvh] w-full flex items-center justify-center bg-[#F8F4ED]">
      <div className="flex flex-col items-center gap-4">
        <div className="w-12 h-12 rounded-full bg-[#E8EDE5] flex items-center justify-center animate-pulse">
          <Leaf size={22} className="text-[#A8B5A2]" />
        </div>
        <p className="text-[#8C7A6B] text-sm">Tending your garden…</p>
      </div>
    </div>
  );
}

function App() {
  const { isLoading, isAuthenticated, login } = useAuth();

  if (isLoading) return <LoadingScreen />;
  if (!isAuthenticated) return <LoginScreen onLogin={login} />;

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
