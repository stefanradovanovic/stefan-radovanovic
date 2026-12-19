import { useContext, useEffect, useRef, useState } from "react";
import { ArtContext, Icon, defaults } from "./Figure.jsx";
import { projectMatches, projectUrl } from "./directory.js";
import { email, projects, themes, labPath } from "./content.js";

const artHelp =
  "art noise 0–10     Change the line jitter\nart scale 1–10     Resize the figures\nart velocity 0–10  Set the speed (0 pauses)\nart reset          Restore the original settings";
const help = [
  "whoami      Read my introduction",
  "skills      List technologies by project count",
  "stack <id>  Show a project's tools",
  "search <q>  Filter the project directory",
  "open <id>   Open a project",
  "now         Read recent milestones",
  "lab         Try the interactive experiments",
  "email       Print my email address",
  "projects    Explore my work",
  "consulting  See how I work with teams",
  "pravo       Read the Pravo na dlanu case study",
  "changelog   Browse project milestones",
  "contact     Find my email",
  "theme       Choose dark, light or green",
  "art         Configure the figures",
  "footer      Set the homepage footer text",
  "history     List previous commands",
  "clear       Clear this window",
  "close       Close the shell",
].join("\n");
const commandsList = help.split("\n").map((line) => line.split(" ")[0]);
const ids = projects.map((p) => p.id);

function completions(text) {
  const [cmd, value, extra] = text.trimStart().toLowerCase().split(/\s+/);
  if (!cmd || extra !== undefined) return [];
  if (value === undefined) return commandsList.filter((c) => c.startsWith(cmd) && c !== cmd);
  const options = { theme: themes, art: [...Object.keys(defaults), "reset"], open: ids, stack: ids };
  if (!Object.hasOwn(options, cmd)) return [];
  return options[cmd].filter((v) => v.startsWith(value) && v !== value).map((v) => cmd + " " + v);
}

const sections = {
  projects: "projects",
  consulting: "consulting",
  pravo: "automation",
  changelog: "changelog",
  contact: "contact",
};
const greeting =
  "STEFAN RADOVANOVIĆ\n" +
  "-".repeat(76) +
  "\nType 'help' for commands. Tab completes a suggestion.\n" +
  "-".repeat(76);

export default function Shell({ initial, close, setTheme, setWord, entries, home }) {
  const { setSettings } = useContext(ArtContext);
  const [docked, setDocked] = useState(false);
  const [output, setOutput] = useState([greeting]);
  const [text, setText] = useState("");
  const suggestions = completions(text);
  const commands = useRef([]);
  const cursor = useRef(0);
  const input = useRef(null);
  const body = useRef(null);

  useEffect(() => {
    if (initial.command === "art") setOutput([greeting, "$ art", artHelp]);
    input.current.focus({ preventScroll: true });
  }, [initial]);
  useEffect(() => {
    body.current.scrollTop = body.current.scrollHeight;
  }, [output, docked, suggestions.length]);

  function go(path) {
    close();
    const destination = new URL(path, location.origin);
    if (destination.href === location.href) {
      document.getElementById(destination.hash.slice(1))?.scrollIntoView();
      return;
    }
    location.assign(destination);
  }

  function run(line) {
    const [cmd, opt, value] = line.toLowerCase().split(/\s+/);
    if (Object.hasOwn(sections, cmd)) return go("/#" + sections[cmd]);
    const argument = line.slice(cmd.length).trim();
    switch (cmd) {
      case "whoami":
        return "Stefan Radovanović · Belgrade, Serbia\nForward-deployed engineer and AI engineer at Almost Logical.";
      case "skills": {
        const skills = new Map();
        for (const p of projects) for (const tech of p.stack) skills.set(tech, (skills.get(tech) || 0) + 1);
        return [...skills].sort((a, b) => b[1] - a[1]).map(([tech, n]) => tech + " (" + n + ")").join(" · ");
      }
      case "open":
      case "stack": {
        if (!argument) return "Choose a project\n" + ids.join(" · ");
        const found = projects.find((p) => [p.id, p.name.toLowerCase()].includes(argument.toLowerCase()));
        if (!found) return "Unknown project. Try " + ids.join(", ");
        if (cmd === "open") return go("/#" + found.id);
        return found.name + "\n" + found.stack.join(" · ");
      }
      case "search":
        if (!argument) return "search <technology, topic or project>";
        if (!projects.some((p, i) => projectMatches({ ...p, index: String(i + 1).padStart(2, "0") }, argument)))
          return "No matching projects. Try search local AI";
        return go(projectUrl({ query: argument }));
      case "now":
        return entries.slice(0, 3).map((n) =>
          n.date + "  " + projects.find((p) => p.id === n.project).name + " — " + n.title
        ).join("\n");
      case "lab":
        return go(labPath);
      case "help":
        return help;
      case "email":
        return email;
      case "close":
        return close();
      case "history":
        return commands.current.join("\n");
      case "clear":
        return setOutput([]);
      case "theme":
        if (!themes.includes(opt)) return "theme dark | light | green";
        setTheme(opt);
        return "Theme set to " + opt;
      case "footer": {
        if (!home) return "Open the homepage to change its footer.";
        const word = line.slice(6).trim().toUpperCase();
        if (!word || word.length > 36) return "footer <text> (up to 36 characters)";
        setWord(word);
        return "Updated footer to " + word;
      }
      case "art": {
        if (opt === "reset") {
          setSettings(defaults);
          return "Restored default artwork";
        }
        const n = Number(value);
        if (
          !Object.hasOwn(defaults, opt) ||
          !Number.isInteger(n) ||
          n < (opt === "scale" ? 1 : 0) ||
          n > 10
        )
          return artHelp;
        setSettings((old) => ({ ...old, [opt]: n }));
        return opt + " = " + n;
      }
      default:
        return "Unknown command. Type 'help' to list commands.";
    }
  }

  function submit(e) {
    e.preventDefault();
    const line = text.trim();
    if (!line) return;
    commands.current.push(line);
    cursor.current = commands.current.length;
    setText("");
    const response = run(line);
    if (response !== undefined) setOutput((rows) => [...rows, "$ " + line, response]);
  }
  return (
    <section aria-label="Shell" className={"shell" + (docked ? " docked" : "")}>
      <div className="shell-bar mono">
        <button
          aria-label="Align window to bottom"
          aria-pressed={docked}
          onClick={() => setDocked(true)}
        >
          <Icon name="dock" />
        </button>
        <button
          aria-label="Float window in corner"
          aria-pressed={!docked}
          onClick={() => setDocked(false)}
        >
          <Icon name="float" />
        </button>
        <span>Shell</span>
        <button aria-label="Close shell" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="shell-body" ref={body} onClick={() => input.current.focus()}>
        <div role="log">
          {output.map((line, i) => (
            <pre key={i}>{line}</pre>
          ))}
        </div>
        <form onSubmit={submit}>
          ${" "}
          <input
            ref={input}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label="Terminal input"
            autoComplete="off"
            spellCheck={false}
            maxLength={120}
            onKeyDown={(e) => {
              if (e.key === "Tab" && !e.shiftKey && suggestions.length) {
                e.preventDefault();
                setText(suggestions[0]);
                return;
              }
              if (!["ArrowUp", "ArrowDown"].includes(e.key)) return;
              e.preventDefault();
              cursor.current = Math.max(
                0,
                Math.min(commands.current.length, cursor.current + (e.key === "ArrowUp" ? -1 : 1)),
              );
              setText(commands.current[cursor.current] || "");
            }}
          />
        </form>
        {suggestions.length > 0 && (
          <div className="completions" aria-label="Suggestions">
            {suggestions.map((value) => (
              <button key={value} onClick={() => setText(value)}>{value}</button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
