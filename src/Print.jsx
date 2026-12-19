const sizes = import.meta.glob(["./assets/*-480.webp", "./assets/*-768.webp"], {
  eager: true, import: "default",
});

export function Print({ name, src, width, sizes: layout, ...props }) {
  const prefix = "./assets/" + name + "-";
  const candidates = [480, 768].map((w) => sizes[prefix + w + ".webp"] + " " + w + "w");
  candidates.push(src + " " + width + "w");
  return <img src={src} srcSet={candidates.join(", ")} sizes={layout} width={width} {...props} />;
}

export const portraitSizes = "(max-width:639px) 76vw, (max-width:959px) 43vw, (max-width:1728px) 35vw, 600px";
export const featureSizes = "(max-width:639px) min(76vw, 310px), (max-width:959px) 44vw, (max-width:1728px) 25vw, 420px";
