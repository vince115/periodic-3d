import { AppShell } from "@/components/layout/AppShell";

export default function GameLayout({ children }: LayoutProps<"/game">) {
  return (
    <AppShell activeNavId="periodic-table-game">
      <main className="game-main">{children}</main>
    </AppShell>
  );
}
