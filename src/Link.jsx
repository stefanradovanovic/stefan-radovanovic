import { origin } from "./content.js";

export function isExternal(href) {
  return /^(?:https?:)?\/\//i.test(href) && new URL(href, origin).origin !== origin;
}

export function Link({ href, rel, ...props }) {
  if (!isExternal(href)) return <a href={href} rel={rel} {...props} />;
  return <a href={href} target="_blank" rel={rel ? rel + " noopener" : "noopener"} {...props} />;
}
