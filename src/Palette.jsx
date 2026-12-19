import { useEffect, useRef, useState } from "react";
import { MagnifyingGlass } from "@phosphor-icons/react/dist/csr/MagnifyingGlass";
import { X } from "@phosphor-icons/react/dist/csr/X";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { aiPath, forwardPath, labPath, navigation, projects, themes, chapters, services } from "./content.js";
import { matches, normalize } from "./directory.js";
import { noteId } from "./notes.js";

function resultsFor(query, entries, theme) {
  const link = (title, category, href, ...terms) => ({ title, category, href, terms: terms.flat() });
  const actions = [
    link("Projects", "Index", "/#projects", "work directory"),
    link("Interactive Lab", "Explore", labPath, "experiments"),
    link("Forward deployed engineer", "Guide", forwardPath, "invoice automation pilot"),
    link("AI engineer", "Guide", aiPath, "Qwen summaries local models news"),
    { title: "Open Shell", category: "Action", terms: ["terminal commands"] },
    ...navigation.filter(([, , url]) => url !== "#projects" && url !== labPath)
      .map(([, name, url]) => link(name, "Navigate", url.startsWith("#") ? "/" + url : url,
        url === "#contact" ? "email contact" : "")),
    ...themes.map((name) => ({
      title: name[0].toUpperCase() + name.slice(1) + " theme",
      category: name === theme ? "Current" : "Theme",
      theme: name, terms: ["appearance color"],
    })),
    link("Home", "Navigate", "/#top", "Stefan Radovanović"),
    link("Line studies", "Lab", labPath + "#lines", "draw velocity orbit patterns"),
    link("Halftone press", "Lab", labPath + "#press", "portrait ink print dots"),
    link("Two scripts", "Lab", labPath + "#scripts", "search Serbian Cyrillic Latin"),
  ];
  const all = [
    ...actions,
    ...projects.map((p) => link(p.name, "Project", "/#" + p.id, p.stack, p.topics, p.summary, p.type)),
    ...chapters.map((c, i) => link(c.title, "Case study", "/#chapter-" + (i + 1), c.body)),
    ...services.map((s, i) => link(s.name, "Consulting", "/#service-" + (i + 1), s.lead, s.body)),
    ...entries.map((n) => link(n.title, "Milestone", "/#" + noteId(n), n.summary, n.date, n.project)),
  ];
  const key = normalize(query.trim());
  if (!key) return all;
  const score = (item) => {
    const title = normalize(item.title);
    return title === key ? 3 : title.startsWith(key) ? 2 : title.includes(key) ? 1 : 0;
  };
  return all.filter((item) => matches(key, item.title, item.category, item.terms))
    .sort((a, b) => score(b) - score(a));
}

export default function Palette({ close, entries, theme, setTheme, openShell }) {
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const dialog = useRef(null);
  const input = useRef(null);
  const results = resultsFor(query, entries, theme);
  const index = Math.min(cursor, results.length - 1);
  useEffect(() => {
    const modal = dialog.current;
    modal.showModal();
    input.current.focus();
    return () => modal.close();
  }, []);
  useEffect(() => {
    dialog.current.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  }, [index, query]);

  function choose(item) {
    if (!item) return;
    dialog.current.close();
    if (!item.href && !item.theme) return openShell();
    close();
    if (item.theme) return setTheme(item.theme);
    const url = new URL(item.href, location.href);
    if (url.href === location.href) {
      document.getElementById(url.hash.slice(1))?.scrollIntoView();
    } else {
      location.assign(url);
    }
  }
  function keydown(event) {
    if (event.nativeEvent.isComposing || !results.length) return;
    if (event.key === "Enter") choose(results[index]);
    else if (event.key === "ArrowDown") setCursor((index + 1) % results.length);
    else if (event.key === "ArrowUp") setCursor((index + results.length - 1) % results.length);
    else return;
    event.preventDefault();
  }

  return (
    <dialog ref={dialog} className="palette" aria-label="Search archive"
      onCancel={(e) => { e.preventDefault(); close(); }}
      onClick={(e) => { if (e.target === dialog.current) close(); }}>
      <div className="palette-sheet">
        <div className="rule mono">
          / The Civic Archive
          <button aria-label="Close search" onClick={close}><X size={19} weight="bold" /></button>
        </div>
        <div className="palette-field">
          <MagnifyingGlass aria-hidden="true" size={24} />
          <input ref={input} type="text" role="combobox" aria-label="Search the archive"
            autoComplete="off" spellCheck={false} placeholder="Search projects, guides, actions…"
            aria-autocomplete="list" aria-expanded="true" aria-controls="archive-results"
            aria-activedescendant={index >= 0 ? "result-" + index : undefined}
            value={query} onKeyDown={keydown} onChange={(e) => { setQuery(e.target.value); setCursor(0); }} />
        </div>
        <div role="listbox" id="archive-results" aria-label="Results">
          {results.map((item, i) => (
            <div role="option" key={item.href || item.title} id={"result-" + i}
              aria-selected={index === i} onClick={() => choose(item)}
              onMouseDown={(e) => e.preventDefault()}>
              <span>{item.title}</span><small className="mono">{item.category}</small>
              <ArrowUpRight aria-hidden="true" size={16} />
            </div>
          ))}
        </div>
        {!results.length && <p className="no-results">No matches. Try a project name, a technology or “theme”.</p>}
        <div className="palette-foot mono">
          <span role="status">{results.length} {results.length === 1 ? "entry" : "entries"}</span>
          <span>↑ ↓ Move &nbsp; ↵ Open &nbsp; Esc Close</span>
        </div>
      </div>
    </dialog>
  );
}
