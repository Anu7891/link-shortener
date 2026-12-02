import { useEffect, useState } from "react";
import type { Theme } from "../hooks/useTheme";
import { GithubIcon, MonitorIcon, MoonIcon, SunIcon } from "./Icons";

const NEXT: Record<Theme, Theme> = { system: "light", light: "dark", dark: "system" };
const LABEL: Record<Theme, string> = { system: "System theme", light: "Light theme", dark: "Dark theme" };

export function Header({ theme, onThemeChange }: { theme: Theme; onThemeChange: (t: Theme) => void }) {
  const ThemeIcon = theme === "light" ? SunIcon : theme === "dark" ? MoonIcon : MonitorIcon;
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header className={`header${scrolled ? " header--scrolled" : ""}`}>
      <div className="header__inner">
      <a href="/" className="brand" aria-label="snip home">
        <img src="/favicon.svg" alt="" width={26} height={26} />
        <span>snip</span>
      </a>
      <div className="header__actions">
        <a
          className="btn btn--ghost btn--sm"
          href="https://github.com/Anu7891/link-shortener"
          target="_blank"
          rel="noopener noreferrer"
        >
          <GithubIcon />
          <span className="hide-sm">GitHub</span>
        </a>
        <button
          type="button"
          className="icon-btn"
          onClick={() => onThemeChange(NEXT[theme])}
          aria-label={`${LABEL[theme]}. Switch to ${LABEL[NEXT[theme]].toLowerCase()}`}
          title={LABEL[theme]}
        >
          <ThemeIcon />
        </button>
      </div>
      </div>
    </header>
  );
}
