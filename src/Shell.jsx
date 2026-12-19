import { useContext, useEffect, useRef, useState } from "react";
import { ArtContext, Icon, defaults } from "./Figure.jsx";
import { email } from "./content.js";

const artHelp =
  "art noise 0–10     Change the line jitter\nart scale 1–10     Resize the figures\nart velocity 0–10  Set the speed (0 pauses)\nart reset          Restore the original settings";
const help = [
  "projects    Explore my work",
  "consulting  See how I work with teams",
  "pravo       Read the Pravo na dlanu case study",
  "changelog   Browse project milestones",
  "contact     Find my email",
  "theme       Choose dark, light or green",
  "art         Configure the figures",
  "footer      Set the footer text",
  "history     List previous commands",
  "clear       Clear this window",
  "close       Close the shell",
].join("\n");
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
  "\nType 'help' to see available commands.\n" +
  "-".repeat(76);

export function Shell({ initial, close, setTheme, setWord }) {
  const { setSettings } = useContext(ArtContext);
  const [docked, setDocked] = useState(false);
  const [output, setOutput] = useState([greeting]);
  const [text, setText] = useState("");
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
  }, [output, docked]);

  function run(line) {
    const [cmd, opt, value] = line.toLowerCase().split(/\s+/);
    if (Object.hasOwn(sections, cmd)) {
      location.hash = sections[cmd];
      close();
      return;
    }
    switch (cmd) {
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
        if (!["dark", "light", "green"].includes(opt)) return "theme dark | light | green";
        setTheme(opt);
        return "Theme set to " + opt;
      case "footer": {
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
      </div>
    </section>
  );
}
