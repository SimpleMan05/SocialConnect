import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { BottomNav } from "./BottomNav";
import { TopBar } from "./TopBar";

export function AppShell() {
  return (
    <div className="min-h-screen bg-surface-1 dark:bg-surface-0-dark">
      <Sidebar />
      <TopBar />

      <main className="pb-16 md:ml-60 md:pb-0">
        <Outlet />
      </main>

      <BottomNav />
    </div>
  );
}
