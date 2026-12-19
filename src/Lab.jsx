import { useContext, useEffect, useRef, useState } from "react";
import { ArtContext, defaults, GenerativeCanvas, Icon } from "./Figure.jsx";
import { normalize } from "./directory.js";
import portrait from "./assets/stefan-480.webp";

function download(figure, name) {
  const source = figure.current.querySelector("canvas");
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  const ctx = canvas.getContext("2d");
  ctx.fillStyle = getComputedStyle(source).getPropertyValue("--bg");
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.drawImage(source, 0, 0);
  const link = document.createElement("a");
  link.download = "civic-" + name + ".png";
  link.href = canvas.toDataURL();
  link.click();
}

function Dial({ label, value, min, max, change }) {
  return (
    <label className="dial mono">
      {label}
      <input type="range" min={min} max={max} value={value} aria-label={label}
        onChange={(e) => change(e.target.valueAsNumber)} />
      <output>{value}</output>
    </label>
  );
}

function Study({ id, number, title, text, children, plate, caption }) {
  return (
    <section className="study" id={id} aria-labelledby={id + "-title"}>
      <div className="study-title">
        <div className="rule mono">/ Experiment {number}</div>
        <h2 id={id + "-title"}>{title}</h2>
        <p>{text}</p>
      </div>
      <div className="study-controls">{children}</div>
      <figure className="study-plate">
        {plate}
        <figcaption className="mono">Fig. {number} &nbsp; — &nbsp; {caption}</figcaption>
      </figure>
    </section>
  );
}

function Lines() {
  const { settings, setSettings, theme } = useContext(ArtContext);
  const [kind, choose] = useState(0);
  const [paused, pause] = useState(null);
  const [generation, reset] = useState(0);
  const view = useRef(null);
  const shapes = ["Fan", "Wave", "Orbit", "Fold"];
  useEffect(() => {
    const media = matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => pause(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);
  return (
    <Study id="lines" number="01" title="Line studies"
      text="A single shape repeated around a moving point. Drag the centre of the drawing or tune its motion and scale."
      caption={shapes[kind] + " / " + (paused || !settings.velocity ? "Still" : "In motion")}
      plate={<div className="viewport" ref={view}>
        <Icon name="grid" />
        <GenerativeCanvas key={generation} variant={kind + 1} settings={settings} theme={theme}
          paused={paused} fit />
      </div>}>
      <div className="lab-options" role="group" aria-label="Line pattern">
        {shapes.map((shape, i) => <button key={shape} className="mono" aria-pressed={kind === i}
          onClick={() => choose(i)}>{shape}</button>)}
      </div>
      {Object.entries(settings).map(([key, value]) =>
        <Dial key={key} label={key} min={key === "scale" ? 1 : 0} max={10} value={value}
          change={(n) => setSettings({ ...settings, [key]: n })} />
      )}
      <div className="lab-actions">
        <button className="pill" onClick={() => {
          if (!settings.velocity) setSettings({ ...settings, velocity: defaults.velocity });
          pause(!paused && !!settings.velocity);
        }}>{paused || !settings.velocity ? "Play" : "Pause"}</button>
        <button className="pill" onClick={() => {
          choose(0); setSettings(defaults); reset(generation + 1);
          pause(matchMedia("(prefers-reduced-motion: reduce)").matches);
        }}>Reset</button>
        <button className="pill" onClick={() => download(view, shapes[kind].toLowerCase())}>Save PNG ↓</button>
      </div>
    </Study>
  );
}

function Press() {
  const [pitch, setPitch] = useState(6);
  const [ink, setInk] = useState(7);
  const [colour, setColour] = useState("Blue");
  const [source, setSource] = useState(null);
  const { theme } = useContext(ArtContext);
  const view = useRef(null);
  useEffect(() => {
    const photo = new Image();
    photo.onload = () => {
      const sample = document.createElement("canvas");
      sample.width = 480;
      sample.height = 387;
      const ctx = sample.getContext("2d");
      ctx.drawImage(photo, 0, 0, 480, 387);
      setSource(ctx.getImageData(0, 0, 480, 387).data);
    };
    photo.src = portrait;
    return () => { photo.onload = null; };
  }, []);
  useEffect(() => {
    if (!source) return;
    const canvas = view.current.querySelector("canvas");
    const ctx = canvas.getContext("2d");
    ctx.setTransform(2, 0, 0, 2, 0, 0);
    ctx.clearRect(0, 0, 480, 387);
    const token = { Blue: "--aqua", Red: "--gold", Black: "--heading" }[colour];
    ctx.fillStyle = getComputedStyle(canvas).getPropertyValue(token);
    // Integrate opacity and luminance in each cell. Area represents ink density.
    ctx.beginPath();
    for (let y = 0; y < 387; y += pitch) {
      for (let x = 0; x < 480; x += pitch) {
        let density = 0;
        for (let j = y; j < Math.min(y + pitch, 387); j++) {
          for (let i = x; i < Math.min(x + pitch, 480); i++) {
            const k = (j * 480 + i) * 4;
            const grey = (source[k] * 0.3 + source[k + 1] * 0.6 + source[k + 2] * 0.1) / 255;
            density += (1 - grey) * source[k + 3] / 255;
          }
        }
        const radius = Math.sqrt(density * ink / (7 * Math.PI));
        if (radius < 0.1) continue;
        ctx.moveTo(x + pitch / 2 + radius, y + pitch / 2);
        ctx.arc(x + pitch / 2, y + pitch / 2, radius, 0, Math.PI * 2);
      }
    }
    ctx.fill();
  }, [source, pitch, ink, colour, theme]);
  return (
    <Study id="press" number="02" title="Halftone press"
      text="The portrait on this site is built from dots. Increase the spacing to see the individual marks, then add ink to bring back the shadows."
      caption={"Portrait / " + pitch + " px grid"}
      plate={<div className="press-view" ref={view}>
        <canvas width="960" height="774" aria-label="Halftone portrait of Stefan Radovanović" />
      </div>}>
      <div className="lab-options" role="group" aria-label="Ink colour">
        {["Blue", "Red", "Black"].map((name) => <button key={name} className="mono"
          aria-pressed={colour === name} onClick={() => setColour(name)}>{name}</button>)}
      </div>
      <Dial label="Spacing" min={2} max={18} value={pitch} change={setPitch} />
      <Dial label="Ink" min={1} max={10} value={ink} change={setInk} />
      <div className="lab-actions">
        <button className="pill" onClick={() => { setPitch(6); setInk(7); setColour("Blue"); }}>Reset</button>
        <button className="pill" disabled={!source} onClick={() => download(view, "portrait")}>Save PNG ↓</button>
      </div>
    </Study>
  );
}

const letters = "a b v g d đ e ž z i j k l lj m n nj o p r s t ć u f h c č dž š".split(" ");
const alphabet = Object.fromEntries([..."абвгдђежзијклљмнњопрстћуфхцчџш"].map((letter, i) => [letter, letters[i]]));
const records = ["Народна скупштина", "Заштита података", "Грађанска права", "Животна средина", "Људска права"];
const latin = (word) => Array.from(word.toLowerCase(), (char) => alphabet[char] || char).join("");

function Scripts() {
  const [input, setInput] = useState("Скупштина");
  const key = normalize(latin(input.trim()));
  const matches = records.filter((row) => normalize(latin(row)).includes(key));
  return (
    <Study id="scripts" number="03" title="Two scripts"
      text="Type in Serbian Cyrillic or Latin. This small search index compares a simplified spelling while keeping the original text on screen."
      caption="Search / Five sample entries"
      plate={<div className="script-output" aria-live="polite">
        <div className="mono">/ Original matches ({matches.length})</div>
        {matches.map((row) => <div key={row} lang="sr-Cyrl">{row}</div>)}
        {!matches.length && <p>No matches. Try “prava”.</p>}
      </div>}>
      <label className="mono">Search the sample
        <input type="search" value={input} onChange={(e) => setInput(e.target.value)} />
      </label>
      <div className="lab-options">
        {["скупштина", "skupština", "prava"].map((word) => (
          <button key={word} onClick={() => setInput(word)} aria-pressed={input === word}>{word}</button>
        ))}
      </div>
      <dl className="transcription">
        <dt className="mono">Latin</dt><dd>{latin(input) || "—"}</dd>
        <dt className="mono">Search key</dt><dd>{key || "—"}</dd>
      </dl>
    </Study>
  );
}

export function Lab() {
  return (
    <main className="lab">
      <div className="rule mono">/ The Civic Archive <span>Interactive studies · 01–03</span></div>
      <div className="lab-head">
        <h1>Lab<span>.</span></h1>
        <div className="lab-list mono">
          <a href="#lines">01 &nbsp; Line studies ↓</a>
          <a href="#press">02 &nbsp; Halftone press ↓</a>
          <a href="#scripts">03 &nbsp; Two scripts ↓</a>
        </div>
      </div>
      <noscript>Turn on JavaScript to interact with these studies.</noscript>
      <Lines />
      <Press />
      <Scripts />
      <div className="guide-end mono"><a href="/#projects">← All projects</a><a href="/#contact">Work with me ↗</a></div>
    </main>
  );
}
