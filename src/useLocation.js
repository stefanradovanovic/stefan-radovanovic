import { useEffect, useState } from "react";

// Native fragments (including RSS links) and directory history share one URL.
// Typing and expanding rows must not move the page underneath the pointer.
export function useLocation() {
  const [route, setRoute] = useState(null);
  useEffect(() => {
    let frame;
    function read() {
      setRoute(new URL(location.href));
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const target = document.getElementById(location.hash.slice(1));
        if (target) target.scrollIntoView({ block: target.matches("details") ? "center" : "start" });
      });
    }
    read();
    window.addEventListener("hashchange", read);
    window.addEventListener("popstate", read);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", read);
      window.removeEventListener("popstate", read);
    };
  }, []);
  function update(url, replace = false) {
    const next = new URL(url, location.href);
    if (next.href === location.href) return;
    history[replace ? "replaceState" : "pushState"](null, "", next);
    setRoute(next);
  }
  return [route, update];
}
