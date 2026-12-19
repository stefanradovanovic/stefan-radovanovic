import { Link } from "./Link.jsx";
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { List } from "@phosphor-icons/react/dist/csr/List";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { Sun } from "@phosphor-icons/react/dist/csr/Sun";
import { Moon } from "@phosphor-icons/react/dist/csr/Moon";
import { Leaf } from "@phosphor-icons/react/dist/csr/Leaf";
import { ArtContext, defaults, Icon } from "./Figure.jsx";
import { navigation, projects, themes } from "./content.js";
import { notes, mergeNotes } from "./notes.js";
import { useLocation } from "./useLocation.js";

const Palette = lazy(() => import("./Palette.jsx"));
const Shell = lazy(() => import("./Shell.jsx"));

function Navigation({ home, hash, shellOpen, toggleShell, openPalette, ready, theme, changeTheme }) {
  const ThemeIcon = { light: Sun, dark: Moon, green: Leaf }[theme];
  const [open, setOpen] = useState(false);
  const [modifier, setModifier] = useState("Ctrl");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform)) setModifier("⌘");
  }, []);
  const nav = useRef(null);
  const toggle = useRef(null);
  useEffect(() => {
    if (!open) return;
    const wide = matchMedia("(min-width: 760px)");
    const close = () => setOpen(false);
    function outside(event) {
      if (!nav.current.contains(event.target)) close();
    }
    function escape(event) {
      if (event.key !== "Escape") return;
      close();
      toggle.current.focus();
    }
    document.addEventListener("keydown", escape);
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    window.addEventListener("hashchange", close);
    wide.addEventListener("change", close);
    return () => {
      document.removeEventListener("keydown", escape);
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      window.removeEventListener("hashchange", close);
      wide.removeEventListener("change", close);
    };
  }, [open]);

  return (
    <nav aria-label="Main" ref={nav}>
      <div>
        <Link aria-label="Home" href={home ? "#top" : "/"} onClick={() => setOpen(false)}>
          <Icon name="mark" />
          <span className="mobile-name mono">S.R.</span>
        </Link>
        <button ref={toggle} className="menu-toggle" aria-controls="nav-links" aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={26} aria-hidden /> : <List size={28} aria-hidden />}
        </button>
        <div className="nav-links" id="nav-links">
          {navigation.map(([key, label, url]) => (
            <Link key={key} data-shortcut={key} aria-keyshortcuts={key} href={!home && url.startsWith("#") ? "/" + url : url} className="mono"
              onClick={() => setOpen(false)} aria-current={hash === url ? "location" : undefined}>
              <span>[{key}]&nbsp;</span>
              {label}
            </Link>
          ))}
        </div>
      </div>
      <div className="archive-tools">
        <label className="theme-picker" title="Change theme">
          <ThemeIcon size={20} aria-hidden />
          <select aria-label="Theme" value={theme} disabled={!ready}
            onFocus={() => setOpen(false)} onChange={event => changeTheme(event.target.value)}>
            {themes.map(name => <option key={name} value={name}>{name[0].toUpperCase() + name.slice(1)}</option>)}
          </select>
        </label>
        <button type="button" className="mono palette-toggle" aria-label="Search archive" disabled={!ready}
          aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k"
          onClick={() => { setOpen(false); openPalette(); }}>
          <MagnifyingGlass size={16} />
          <span>Search</span><kbd>{modifier} K</kbd>
        </button>
        <button className="mono shell-toggle" disabled={!ready} aria-keyshortcuts="S" aria-expanded={shellOpen}
          onClick={() => { setOpen(false); toggleShell(); }}>[S] Shell</button>
      </div>
    </nav>
  );
}


function readTheme() {
  const theme = document.documentElement.dataset.theme;
  return themes.includes(theme) ? theme : "light";
}

export function Archive({ Page, page }) {
  const [route, update] = useLocation();
  const home = page.path === "/";
  const [overlay, setOverlay] = useState(null);
  const [entries, setEntries] = useState(notes);
  const needsEntries = home || !!overlay;
  useEffect(() => {
    if (!needsEntries || entries !== notes) return;
    // Render the bundled archive immediately, including when offline.
    const controller = new AbortController();
    fetch("/changelog.json", { signal: controller.signal })
      .then((response) => response.ok ? response.json() : [])
      .then((items) => {
        const extra = items.filter((item) => projects.some((p) => p.id === item.project));
        const merged = mergeNotes(notes, extra);
        if (merged.length > notes.length) setEntries(merged);
      })
      .catch(() => {}); // The static build is the fallback.
    return () => controller.abort();
  }, [needsEntries, entries]);
  const [theme, setTheme] = useState("light");
  const [word, setWord] = useState("AUTOMATION");
  const [settings, setSettings] = useState(defaults);
  const opener = useRef(null);

  function open(kind, command = "") {
    if (!overlay) opener.current = document.activeElement;
    setOverlay({ kind, command });
  }
  function close() {
    setOverlay(null);
  }
  // The document remains inert while the modal is mounted.
  useEffect(() => {
    if (!overlay && opener.current) {
      opener.current.focus({ preventScroll: true });
      opener.current = null;
    }
  }, [overlay]);

  function changeTheme(name) {
    document.documentElement.dataset.theme = name;
    setTheme(name);
    try {
      localStorage.setItem("civic-theme", name);
    } catch {
      // Storage can be unavailable in a private browsing session.
    }
  }

  useEffect(() => {
    setTheme(readTheme());
    const sync = (event) => {
      if (event.key !== "civic-theme" && event.key !== null) return;
      const name = themes.includes(event.newValue) ? event.newValue : "light";
      document.documentElement.dataset.theme = name;
      setTheme(name);
    };
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]').content =
      getComputedStyle(document.querySelector(".site")).getPropertyValue("--bg").trim();
  }, [theme]);

  useEffect(() => {
    function shortcut(e) {
      if (e.defaultPrevented || e.repeat || e.isComposing) return;
      const key = e.key.toUpperCase();
      if (key === "K" && (e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey) {
        e.preventDefault();
        if (overlay?.kind === "palette") close();
        else open("palette");
        return;
      }
      if (key === "ESCAPE" && overlay?.kind === "shell") return close();
      if (overlay || e.ctrlKey || e.metaKey || e.altKey || window.innerWidth < 960 ||
        e.target.matches("input, textarea, select, [contenteditable]")) return;
      if (key === "S") {
        e.preventDefault();
        open("shell");
      } else if (navigation.some(([shortcut]) => shortcut === key)) {
        document.querySelector('[data-shortcut="' + key + '"]')?.click();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, [overlay]);

  const openShell = (cmd) => open("shell", cmd);
  return (
    <ArtContext.Provider value={{ settings, setSettings, openShell, theme }}>
      <div className="site" id="top">
        <Navigation home={home} ready={!!route} hash={route?.hash} shellOpen={overlay?.kind === "shell"}
          theme={theme} changeTheme={changeTheme}
          toggleShell={() => overlay?.kind === "shell" ? close() : openShell()}
          openPalette={() => open("palette")} />
        <Page page={page} route={route} update={update} theme={theme} word={word} entries={entries} />
        <Suspense fallback={null}>
          {overlay?.kind === "shell" && (
            <Shell initial={overlay} close={close} setTheme={changeTheme} setWord={setWord}
              entries={entries} home={home} />
          )}
          {overlay?.kind === "palette" && (
            <Palette close={close} entries={entries} theme={theme} setTheme={changeTheme}
              openShell={openShell} />
          )}
        </Suspense>
      </div>
    </ArtContext.Provider>
  );
}
