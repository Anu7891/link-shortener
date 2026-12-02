import { useCallback, useEffect, useState } from "react";
import { Header } from "./components/Header";
import { CreateLinkForm } from "./components/CreateLinkForm";
import { LinksTable } from "./components/LinksTable";
import { QrDialog } from "./components/QrDialog";
import { ToastProvider, useToast } from "./hooks/useToast";
import { useLocalStorage } from "./hooks/useLocalStorage";
import { useTheme } from "./hooks/useTheme";
import { fetchStats, type Link } from "./lib/api";

const MAX_LINKS = 100;

function Dashboard() {
  const [links, setLinks] = useLocalStorage<Link[]>("snip:links", []);
  const [loadingStats, setLoadingStats] = useState(false);
  const [highlight, setHighlight] = useState<string | null>(null);
  const [qrLink, setQrLink] = useState<Link | null>(null);
  const [theme, setTheme] = useTheme();
  const toast = useToast();

  const codesKey = links.map((l) => l.code).join(",");

  const refreshStats = useCallback(async () => {
    const codes = codesKey ? codesKey.split(",").slice(0, 50) : [];
    if (!codes.length) return;
    setLoadingStats(true);
    try {
      const stats = await fetchStats(codes);
      const byCode = new Map(stats.map((s) => [s.code, s]));
      setLinks((prev) =>
        prev.map((l) => {
          const s = byCode.get(l.code);
          return s ? { ...l, clicks: s.clicks, lastClickedAt: s.lastClickedAt } : l;
        }),
      );
    } catch {
      /* stats are best effort; keep cached numbers */
    } finally {
      setLoadingStats(false);
    }
  }, [codesKey, setLinks]);

  // Refresh on load and whenever the tab becomes visible again (e.g. after opening a link).
  useEffect(() => {
    refreshStats();
    const onVisible = () => document.visibilityState === "visible" && refreshStats();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [refreshStats]);

  function handleCreated(link: Link) {
    setLinks((prev) => [link, ...prev.filter((l) => l.code !== link.code)].slice(0, MAX_LINKS));
    setHighlight(link.code);
    toast("Short link created");
  }

  function handleRemove(code: string) {
    setLinks((prev) => prev.filter((l) => l.code !== code));
    toast("Removed from your list. The short link still works.");
  }

  return (
    <>
      <Header theme={theme} onThemeChange={setTheme} />
      <div className="app">
      <main className="main">
        <CreateLinkForm onCreated={handleCreated} onShowQr={setQrLink} />
        <LinksTable links={links} loadingStats={loadingStats} highlight={highlight} onShowQr={setQrLink} onRemove={handleRemove} />
      </main>
      <footer className="footer">
        <span>
          Built by{" "}
          <a href="https://github.com/Anu7891" target="_blank" rel="noopener noreferrer">
            Anubhav Singh
          </a>
        </span>
        <span className="hide-sm">
          Press <kbd>/</kbd> to start typing a link
        </span>
      </footer>
      </div>
      <QrDialog link={qrLink} onClose={() => setQrLink(null)} />
    </>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <Dashboard />
    </ToastProvider>
  );
}
