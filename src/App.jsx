import { useEffect, useRef, useState } from "react";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { CornersOut } from "@phosphor-icons/react/dist/csr/CornersOut";
import { CrosshairSimple } from "@phosphor-icons/react/dist/csr/CrosshairSimple";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { List } from "@phosphor-icons/react/dist/csr/List";
import { X } from "@phosphor-icons/react/dist/csr/X";
import portrait from "./assets/stefan.webp";
import highlights from "./assets/highlights.webp";
import typewriter from "./assets/typewriter-news.webp";
import desktop from "./assets/desktop.webp";
import {
  chapters,
  contact,
  email,
  github,
  navigation,
  pnd,
  projects,
  services,
  studio,
} from "./content.js";
import { ArtContext, defaults, Figure, Icon } from "./Figure.jsx";
import { animateFooter } from "./footer-motion.mjs";
import { animatePortrait } from "./portrait-sand.mjs";
import { Heading, Index, Tags } from "./Index.jsx";
import { notes, mergeNotes } from "./notes.js";
import { Shell } from "./Shell.jsx";

function Marks() {
  return (
    <div className="marks" aria-hidden="true">
      {Array.from({ length: 9 }, (_, i) => (
        <Icon key={i} name="cross" />
      ))}
    </div>
  );
}

function CropMarks() {
  return (
    <div className="crop-marks" aria-hidden="true">
      {[0, 1, 2, 3].map((i) => (
        <CornersOut key={i} weight="thin" viewBox="40 40 60 60" />
      ))}
    </div>
  );
}

function Caption({ children, number, as: Tag = "div" }) {
  return (
    <Tag className="caption mono">
      <span>{children}</span>
      <span>No. {number}</span>
    </Tag>
  );
}

function Portrait() {
  const print = useRef(null);
  useEffect(() => animatePortrait(print.current), []);

  return (
    <figure className="portrait">
      <div className="plate">
        <div className="portrait-print" ref={print}>
          <img src={portrait} width={1150} height={928} alt="Stefan Radovanović in a blue halftone print against a red disc" fetchPriority="high" draggable={false} />
          <img src={highlights} width={1150} height={928} alt="" draggable={false} />
          <canvas aria-hidden="true" hidden />
        </div>
        <div className="annotations mono" aria-hidden="true">
          <span className="coordinates">
            <CrosshairSimple weight="thin" />φ 44.811° N<br />λ 20.466° E
          </span>
          <span className="engineering"><Plus weight="thin" />AI systems</span>
          <span className="consultant"><Plus weight="thin" />Consulting</span>
          <span className="baseline"><Plus weight="thin" />±0.00</span>
        </div>
      </div>
      <Caption as="figcaption" number="0001">Fig. 0.1 — Stefan Radovanović, forward-deployed engineer</Caption>
    </figure>
  );
}

function Hero() {
  return (
    <header>
      <CropMarks />
      <Icon name="globe" />
      <div className="intro">
        <div className="masthead" aria-hidden="true">
          Forward<br />
          Deployed{" "}
          <span className="pixel">
            <Icon name="dev" />
          </span>
        </div>
        <div className="byline">
          <h1>I’m Stefan Radovanović, a forward-deployed engineer and AI engineer.</h1>{" "}
          <p>I help teams automate work they still do <span className="proof">by hand.</span></p>
        </div>
        <div className="imprint mono">
          <strong>The Civic Archive</strong>
          A technical publication on public systems, data, and automation. <Check weight="bold" aria-hidden="true" />
        </div>
      </div>
      <Portrait />
    </header>
  );
}

function Feature({ image, width, height, caption, number, label, title, summary, tags, href, more, url }) {
  const lastSpace = title.lastIndexOf(" ");
  return (
    <article className="feature">
      <div className="rule mono">/ {label}</div>
      <div className="feature-content">
        <a className="illustration" href={href} aria-label={title}>
          <CropMarks />
          <img src={image} width={width} height={height} alt="" loading="lazy" />
        </a>
        <div className="feature-copy">
          <a href={href} className="story">
            <h3>
              {title.slice(0, lastSpace)}{" "}
              <span className="keep">
                {title.slice(lastSpace + 1)}
                <Icon name="diagonal" />
              </span>
            </h3>
            <p>{summary}</p>
            <Tags items={tags} />
          </a>
          <a href={url} className="pill">
            {more}
          </a>
        </div>
      </div>
      <Caption number={number}>{caption}</Caption>
    </article>
  );
}

function Statistics({ total }) {
  const stats = [
    ["Projects", projects.length],
    ["Project milestones", total],
    ["Legal documents indexed", "847"],
    ["Official registers", "2"],
    ["News sources", "35"],
    ["Local CRM models", "3"],
  ];
  return (
    <section className="statistics">
      <div className="rule mono">/ Statistics</div>
      <div className="ticker">
        <div>
          {[0, 1, 2].map((n) => (
            <div className="mono" key={n} aria-hidden={n !== 0}>
              {stats.map(([name, value]) => (
                <span key={name}>
                  {name} <span className="tag">{value}</span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Examples({ questions }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!matchMedia("(min-width: 760px) and (prefers-reduced-motion: no-preference)").matches) return;
    const id = setInterval(() => setN((i) => (i + 1) % questions.length), 6000);
    return () => clearInterval(id);
  }, [questions]);
  return (
    <div className="examples mono">
      {questions.map((q, i) => (
        <div key={q} className={i === n ? "current" : ""}>
          <span>Example · {q}</span>
        </div>
      ))}
    </div>
  );
}

function Consulting() {
  return (
    <section className="section" id="consulting">
      <Heading count={services.length}>Consulting</Heading>
      <div className="services">
        {services.map((service) => (
          <article key={service.name}>
            <h3 className="rule mono">/ {service.name}</h3>
            <p>
              <strong>{service.lead}</strong>
              {service.body}
            </p>
            <Examples questions={service.questions} />
            {service.guide && <a className="guide-link" href={service.guide[1]}>{service.guide[0]} ↗</a>}
            <a className="pill" href={service.url}>{service.action}</a>
          </article>
        ))}
      </div>
    </section>
  );
}

function CaseStudy() {
  const [focus, setFocus] = useState(null);
  return (
    <section className="section" id="automation">
      <Heading count={chapters.length}>Pravo na dlanu</Heading>
      <div className="split">
        <aside className="chapter-art">
          <div className="rule mono">/ Case study</div>
          <Figure number={4} variant={4 + (focus ?? 0)} />
          {focus !== null && <div className="chapter-label mono">{chapters[focus].title}</div>}
        </aside>
        <div className="chapters">
          <div className="rule mono">/ Engineering &amp; AI automation</div>
          {chapters.map(({ title, body, action, links }, i) => (
            <article key={title} onMouseEnter={() => setFocus(i)} onFocus={() => setFocus(i)}>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
                <a className="pill" href={action[1]}>
                  {action[0]}
                </a>
              </div>
              <div className="references">
                {links.map(([label, url]) => (
                  <a className="mono" href={url} key={label}>
                    {label}
                    <Icon name="arrow" />
                  </a>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

function FooterArt({ word }) {
  const ref = useRef(null);
  useEffect(() => animateFooter(ref.current, word), [word]);
  return <canvas ref={ref} className="footer-art" aria-hidden="true" />;
}

function Footer({ word, theme }) {
  return (
    <>
      <footer id="contact">
        <Marks />
        <div className="foot-grid">
          <div>
            <div className="mono">/ Work with me</div>
            <p>Tell me what your team still does by hand and which tools you use.</p>
            <a href={contact("AI automation with Stefan")} className="pill">
              {email}
            </a>
          </div>
          <div>
            <div className="mono">/ Elsewhere</div>
            <div className="tags">
              <a className="mono tag" href={github} rel="me">
                GitHub
              </a>
              <a className="mono tag" href={studio}>
                Almost Logical
              </a>
            </div>
            <div className="mono">/ Resources</div>
            <div className="tags">
              <a className="mono tag" href="#projects">
                Projects
              </a>
              <a className="mono tag" href="#changelog">
                Changelog
              </a>
              <a className="mono tag" href={pnd}>
                Pravo na dlanu
              </a>
            </div>
          </div>
        </div>
        <Marks />
        <div className="foot-grid base">
          <div>
            <Icon name="globe" />
            <div className="mono">© <span suppressHydrationWarning>{new Date().getFullYear()}</span> Stefan Radovanović</div>
          </div>
          <div className="tags">
            <a className="mono tag" href="#top">
              Back to top
            </a>
          </div>
        </div>
        <Marks />
      </footer>
      <FooterArt key={theme} word={word} />
    </>
  );
}

function Navigation({ hash, shellOpen, toggleShell }) {
  const [open, setOpen] = useState(false);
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
        <a aria-label="Home" href="#top" onClick={() => setOpen(false)}>
          <Icon name="mark" />
          <span className="mobile-name mono">Stefan Radovanović</span>
        </a>
        <button ref={toggle} className="menu-toggle" aria-controls="nav-links" aria-expanded={open}
          aria-label={open ? "Close menu" : "Open menu"} onClick={() => setOpen(!open)}>
          {open ? <X size={26} aria-hidden /> : <List size={28} aria-hidden />}
        </button>
        <div className="nav-links" id="nav-links">
          {navigation.map(([key, label, url]) => (
            <a key={key} data-shortcut={key} aria-keyshortcuts={key} href={url} className="mono"
              onClick={() => setOpen(false)} aria-current={hash === url ? "location" : undefined}>
              <span>[{key}]&nbsp;</span>
              {label}
            </a>
          ))}
        </div>
      </div>
      <button className="mono shell-toggle" aria-keyshortcuts="S" aria-expanded={shellOpen} onClick={toggleShell}>
        [S] Shell
      </button>
    </nav>
  );
}

export function App() {
  const [entries, setEntries] = useState(notes);
  useEffect(() => {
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
  }, []);
  const [shell, setShell] = useState(null);
  const [theme, setTheme] = useState("light");
  const [word, setWord] = useState("AUTOMATION");
  const [settings, setSettings] = useState(defaults);
  const [hash, setHash] = useState("");
  const openShell = (command = "") => setShell({ command });

  useEffect(() => {
    const go = () => {
      setHash(location.hash);
      document.getElementById(location.hash.slice(1))?.scrollIntoView();
    };
    function shortcut(e) {
      if (e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.repeat) return;
      if (e.key === "Escape") {
        setShell(null);
        return;
      }
      if (shell || e.target.matches("input, textarea, [contenteditable]") || window.innerWidth < 960)
        return;
      const key = e.key.toUpperCase();
      if (key === "S") {
        e.preventDefault();
        openShell();
      } else if (navigation.some(([shortcut]) => shortcut === key)) {
        document.querySelector('[data-shortcut="' + key + '"]')?.click();
      }
    }
    window.addEventListener("hashchange", go);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("hashchange", go);
      window.removeEventListener("keydown", shortcut);
    };
  }, [shell]);
  useEffect(() => {
    if (location.hash) {
      setHash(location.hash);
      requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
    }
  }, []);

  return (
    <ArtContext.Provider value={{ settings, setSettings, openShell, theme }}>
      <div className="site" data-theme={theme} id="top">
        <Navigation hash={hash} shellOpen={!!shell} toggleShell={() => shell ? setShell(null) : openShell()} />
        <main>
          <Hero />
          <section className="features" aria-label="Featured work">
            <h2 className="sr-only">Featured work</h2>
            <Feature
              number="0107"
              image={typewriter}
              width={1375}
              height={1144}
              caption="Fig. 1.1 — Newsroom typewriter, Pravo na dlanu"
              label="Featured story"
              title="How I built the AI news desk at Pravo na dlanu"
              summary={<>The pipeline groups reports from <span className="proof">35 sources</span> and builds summaries from the original text.</>}
              tags={["Workers AI", "Llama", "TypeScript"]}
              href="#automation"
              more="More projects"
              url="#projects"
            />
            <Feature
              number="0204"
              image={desktop}
              width={940}
              height={832}
              caption="Fig. 2.1 — Demo workstation, Almost Logical"
              label="Featured automation"
              title="AI automation at Almost&nbsp;Logical"
              summary={<>In my invoice demo, the system flags a <span className="proof">€180 shipping fee</span> because the order already includes delivery.</>}
              tags={["Next.js", "React", "TypeScript"]}
              href="#almost-logical"
              more="Visit Almost Logical"
              url={studio}
            />
          </section>
          <Statistics total={entries.length} />
          <Index hash={hash} setHash={setHash} />
          <Consulting />
          <CaseStudy />
          <Index log hash={hash} setHash={setHash} entries={entries} />
          <Footer word={word} theme={theme} />
        </main>
        {shell && (
          <Shell initial={shell} close={() => setShell(null)} setTheme={setTheme} setWord={setWord} />
        )}
      </div>
    </ArtContext.Provider>
  );
}
