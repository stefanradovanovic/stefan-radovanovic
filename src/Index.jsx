import { Link } from "./Link.jsx";
import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowDown } from "@phosphor-icons/react/dist/csr/ArrowDown";
import { ArrowUpRight } from "@phosphor-icons/react/dist/csr/ArrowUpRight";
import { GithubLogo } from "@phosphor-icons/react/dist/csr/GithubLogo";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { Rss } from "@phosphor-icons/react/dist/csr/Rss";
import { Figure, Icon } from "./Figure.jsx";
import { github, projects, contact } from "./content.js";
import { filterRows, projectUrl, readFilters } from "./directory.js";
import { notes, noteId } from "./notes.js";

export function Heading({ children, count }) {
  return (
    <h2>
      {children}
      <sup>({count})</sup>
    </h2>
  );
}

export function Tags({ items }) {
  return (
    <div className="tags">
      {items.map((tag) => (
        <span className="tag mono" key={tag}>
          {tag}
        </span>
      ))}
    </div>
  );
}

function FilterGroup({ name, items, selected, toggle }) {
  const [expanded, setExpanded] = useState(true);
  const counts = new Map();
  for (const item of items) counts.set(item, (counts.get(item) || 0) + 1);
  const choices = (
    <div className="choices">
      {[...counts].map(([choice, count]) => (
        <button key={choice} onClick={() => toggle(choice)} aria-pressed={selected.includes(choice)}>
          <Icon name="checkbox" />
          <span>
            {choice} ({count})
          </span>
        </button>
      ))}
    </div>
  );
  return (
    <div className="filter-group">
      <button className="folder-button" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <Icon name="chevron" />
        <Icon name="folder" />
        {name}
      </button>
      <div className="mobile-folder">
        <Icon name="folder" />
        {name}
      </div>
      <div className={expanded ? "" : "folded"}>{choices}</div>
    </div>
  );
}

const pageSize = 6;
function milestone(note) {
  const entry = projects.find((item) => item.id === note.project);
  return {
    id: noteId(note),
    name: note.title,
    summary: note.summary,
    index: note.date.replaceAll("-", "."),
    type: entry.name,
    topics: [note.date.slice(0, 7)],
    stack: entry.stack,
    links: [["View project", "#" + note.project], ...(note.action ? [note.action] : [])],
  };
}
const catalog = projects.map((project, i) => ({ ...project, index: String(i + 1).padStart(2, "0") }));

function ChangelogActions({ remaining, loadMore }) {
  return (
    <div className="changelog-actions">
      {remaining > 0 && (
        <button onClick={loadMore}>
          <Plus aria-hidden="true" />
          <span>Load More <span className="proof">({remaining})</span></span>
          <ArrowDown aria-hidden="true" />
        </button>
      )}
      <Link href={github}>
        <GithubLogo weight="fill" aria-hidden="true" />
        View GitHub
        <ArrowUpRight aria-hidden="true" />
      </Link>
      <Link href="/changelog.xml">
        <Rss weight="bold" aria-hidden="true" />
        RSS Feed
        <ArrowUpRight aria-hidden="true" />
      </Link>
    </div>
  );
}

function CopyLink({ path, label = "Copy link" }) {
  const [status, setStatus] = useState("");
  useEffect(() => {
    setStatus("");
  }, [path]);
  useEffect(() => {
    if (!status || status === "manual") return;
    const timer = setTimeout(() => setStatus(""), 2200);
    return () => clearTimeout(timer);
  }, [status]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(new URL(path, location.origin).href);
      setStatus("Copied");
    } catch {
      setStatus("manual");
    }
  }
  if (status === "manual") {
    return <input className="copy-url" aria-label="Select and copy link" readOnly autoFocus
      onFocus={(event) => event.target.select()} value={new URL(path, location.origin).href} />;
  }
  return <button className="pill js-only" aria-live="polite" onClick={copy}>{status || label}</button>;
}

function Details({ row, path }) {
  return (
    <div className="detail" id={"details-" + row.id}>
      <span className="mono">Summary</span>
      <p>{row.summary}</p>
      <span className="mono">Tech</span>
      <Tags items={row.stack} />
      <div className="detail-links">
        {(row.links || [["Ask about this work", contact(row.name)]]).map(([label, url]) => (
          <Link key={label} className="pill" href={url}>
            {label}
          </Link>
        ))}
        <CopyLink path={path} />
      </div>
    </div>
  );
}

export function Index({ log = false, route, update, entries = notes }) {
  const all = useMemo(() => log ? entries.map(milestone) : catalog, [log, entries]);
  const id = log ? "changelog" : "projects";
  const [limit, setLimit] = useState(pageSize);
  const [logFilters, setLogFilters] = useState({ types: [], topics: [], query: "" });
  const typing = useRef(false);
  const target = route?.hash.slice(1);
  const filters = log ? logFilters : readFilters(route?.searchParams || new URLSearchParams());
  const filtered = filterRows(all, filters);
  // A direct project or RSS link takes precedence over an incompatible filter.
  const position = all.findIndex((row) => row.id === target);
  const reveal = position >= 0 && !filtered.includes(all[position]);
  const visible = reveal ? all : filtered;
  const { types, topics, query } = reveal ? { types: [], topics: [], query: "" } : filters;
  const count = log ? Math.max(limit, visible.indexOf(all[position]) + 1) : visible.length;
  const selection = { types, topics, query };

  useEffect(() => {
    if (log && position >= 0) {
      setLimit((n) => Math.max(n, position + 1));
      if (reveal) setLogFilters({ types: [], topics: [], query: "" });
      requestAnimationFrame(() => document.getElementById(target)?.scrollIntoView({ block: "center" }));
    }
  }, [log, position, reveal, target]);

  function change(next, replace = false) {
    if (log) {
      setLogFilters(next);
      setLimit(pageSize);
      if (position >= 0) update("#changelog", true);
    } else {
      update(projectUrl(next), replace);
    }
  }
  const select = (field) => (value) => {
    const list = selection[field];
    change({ ...selection, [field]: list.includes(value) ? list.filter((v) => v !== value) : [...list, value] });
  };
  function clear() {
    change({ types: [], topics: [], query: "" });
  }
  function loadMore() {
    const next = visible[count];
    setLimit(count + pageSize);
    requestAnimationFrame(() => document.getElementById(next.id)?.querySelector("summary")?.focus());
  }
  function rowUrl(row) {
    return log ? "#" + row.id : projectUrl(selection, row.id);
  }

  return (
    <section className="section index" id={id}>
      <Heading count={visible.length}>{log ? "Changelog" : "Projects"}</Heading>
      <div className="split">
        <aside>
          <div className="rule mono">
            / Filter<button onClick={clear}>Clear filters</button>
          </div>
          <input
            type="search"
            disabled={!route}
            aria-label={log ? "Search changelog" : "Search projects"}
            placeholder={log ? "Search project updates" : "Search projects or technologies"}
            value={query}
            onBlur={() => { typing.current = false; }}
            onChange={(e) => {
              change({ ...selection, query: e.target.value }, typing.current);
              typing.current = true;
            }}
          />
          <span className="sr-only" role="status">{visible.length} {id} results</span>
          {!log && (types.length > 0 || topics.length > 0 || query) &&
            <CopyLink label="Copy filtered view" path={projectUrl(selection)} />}
          <div className="filters">
            <FilterGroup
              name={log ? "Project" : "Type"}
              items={all.map((r) => r.type)}
              selected={types}
              toggle={select("types")}
            />
            <FilterGroup
              name={log ? "Month" : "Topic"}
              items={all.flatMap((r) => r.topics)}
              selected={topics}
              toggle={select("topics")}
            />
          </div>
          {log ? (
            <p className="source-note">
              Selected features and releases across my projects. <Link href="/changelog.xml">Subscribe via RSS</Link>
            </p>
          ) : (
            <Figure number={3} />
          )}
        </aside>
        <div className={"entries" + (log ? " log" : "")}>
          <div className="rule mono table-head">
            <span>/ {log ? "Date" : "No."}</span>
            <span>/ {log ? "Milestone" : "Name"}</span>
            <span>/ {log ? "Project" : "Type"}</span>
          </div>
          {visible.slice(0, count).map((row) => {
            const open = target === row.id;
            return (
              <details className="entry" key={row.id} id={row.id} open={open} name={id}>
                <summary
                  className="row"
                  onClick={(event) => {
                    // Keep a single selection in sync with deep links. Without JS,
                    // the native disclosure still exposes every project and link.
                    event.preventDefault();
                    update(open ? (log ? "#changelog" : projectUrl(selection)) : rowUrl(row));
                  }}
                >
                  <span className="date mono">{row.index}</span>
                  {log ? (
                    <span className="milestone-window">
                      <span className="milestone-line">
                        <span className="row-name"><span>{row.name}</span></span>
                        <span className="milestone-project">
                          <span className="mono tag"><span>{row.type}</span></span>
                        </span>
                      </span>
                    </span>
                  ) : (
                    <>
                      <span className="row-name">{row.name}</span>
                      <span className="mono tag">{row.type}</span>
                    </>
                  )}
                  <Icon name="plus" />
                </summary>
                <Details row={row} path={rowUrl(row)} />
              </details>
            );
          })}
          {!visible.length && (
            <div className="empty">
              No matches for these filters.
              <button className="pill" onClick={clear}>
                Show all
              </button>
            </div>
          )}
          {log ? (
            <ChangelogActions remaining={visible.length - count} loadMore={loadMore} />
          ) : (
            <div className="big-buttons">
              <Link href="#automation">Case study</Link>
              <Link href="#changelog">Changelog</Link>
              <Link href="#consulting">Consulting</Link>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
