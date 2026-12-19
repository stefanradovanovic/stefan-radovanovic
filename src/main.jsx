import { StrictMode } from "react";
import { hydrateRoot } from "react-dom/client";
import { Archive } from "./Archive.jsx";
import { aiPath, forwardPath, labPath } from "./content.js";

async function start() {
  const path = location.pathname.replace(/\/?$/, "/");
  let Page;
  let page = { path };
  if (path === labPath) {
    Page = (await import("./Lab.jsx")).Lab;
  } else if (path === aiPath || path === forwardPath) {
    const { Guide, guides } = await import("./Guide.jsx");
    Page = Guide;
    page = guides.find((guide) => guide.path === path);
  } else {
    Page = (await import("./App.jsx")).App;
    page = { path: "/" };
  }
  hydrateRoot(document.getElementById("root"),
    <StrictMode><Archive Page={Page} page={page} /></StrictMode>
  );
}

start();
