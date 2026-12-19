import { Link } from "./Link.jsx";
import { useEffect, useRef, useState } from "react";
import { Check } from "@phosphor-icons/react/dist/csr/Check";
import { CornersOut } from "@phosphor-icons/react/dist/csr/CornersOut";
import { CrosshairSimple } from "@phosphor-icons/react/dist/csr/CrosshairSimple";
import { Plus } from "@phosphor-icons/react/dist/csr/Plus";
import { Print, portraitSizes, featureSizes } from "./Print.jsx";
import portrait from "./assets/stefan.webp";
import highlights from "./assets/highlights.webp";
import typewriter from "./assets/typewriter-news.webp";
import desktop from "./assets/desktop.webp";
import {
  chapters,
  contact,
  email,
  github,
  pnd,
  projects,
  services,
  studio,
} from "./content.js";
import { Figure, Icon } from "./Figure.jsx";
import { animateFooter } from "./footer-motion.mjs";
import { animatePortrait } from "./portrait-sand.mjs";
import { Heading, Index, Tags } from "./Index.jsx";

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
          <Print name="stefan" src={portrait} sizes={portraitSizes} width={1150} height={928} alt="Stefan Radovanović in a blue halftone print against a red disc" fetchPriority="high" draggable={false} />
          <Print name="highlights" src={highlights} sizes={portraitSizes} width={1150} height={928} alt="" draggable={false} />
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
          <h1>I’m Stefan Radovanović, a forward-deployed and AI engineer with 10 years of experience in software development.</h1>{" "}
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
        <Link className="illustration" href={href} aria-label={title}>
          <CropMarks />
          <Print name={image === typewriter ? "typewriter-news" : "desktop"} src={image} sizes={featureSizes} width={width} height={height} alt="" loading="lazy" />
        </Link>
        <div className="feature-copy">
          <Link href={href} className="story">
            <h3>
              {title.slice(0, lastSpace)}{" "}
              <span className="keep">
                {title.slice(lastSpace + 1)}
                <Icon name="diagonal" />
              </span>
            </h3>
            <p>{summary}</p>
            <Tags items={tags} />
          </Link>
          <Link href={url} className="pill">
            {more}
          </Link>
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
        {services.map((service, i) => (
          <article key={service.name} id={"service-" + (i + 1)}>
            <h3 className="rule mono">/ {service.name}</h3>
            <p>
              <strong>{service.lead}</strong>
              {service.body}
            </p>
            <Examples questions={service.questions} />
            {service.guide && <Link className="guide-link" href={service.guide[1]}>{service.guide[0]} ↗</Link>}
            <Link className="pill" href={service.url}>{service.action}</Link>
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
            <article key={title} id={"chapter-" + (i + 1)} onMouseEnter={() => setFocus(i)} onFocus={() => setFocus(i)}>
              <div>
                <h3>{title}</h3>
                <p>{body}</p>
                <Link className="pill" href={action[1]}>
                  {action[0]}
                </Link>
              </div>
              <div className="references">
                {links.map(([label, url]) => (
                  <Link className="mono" href={url} key={label}>
                    {label}
                    <Icon name="arrow" />
                  </Link>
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
            <Link href={contact("AI automation with Stefan")} className="pill">
              {email}
            </Link>
          </div>
          <div>
            <div className="mono">/ Elsewhere</div>
            <div className="tags">
              <Link className="mono tag" href={github} rel="me">
                GitHub
              </Link>
              <Link className="mono tag" href={studio}>
                Almost Logical
              </Link>
            </div>
            <div className="mono">/ Resources</div>
            <div className="tags">
              <Link className="mono tag" href="#projects">
                Projects
              </Link>
              <Link className="mono tag" href="#changelog">
                Changelog
              </Link>
              <Link className="mono tag" href={pnd}>
                Pravo na dlanu
              </Link>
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
            <Link className="mono tag" href="#top">
              Back to top
            </Link>
          </div>
        </div>
        <Marks />
      </footer>
      <FooterArt key={theme} word={word} />
    </>
  );
}

export function App({ entries, route, update, word, theme }) {
  return (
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
      <Index route={route} update={update} />
      <Consulting />
      <CaseStudy />
      <Index log route={route} update={update} entries={entries} />
      <Footer word={word} theme={theme} />
    </main>
  );
}
