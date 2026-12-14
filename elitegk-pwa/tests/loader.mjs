// Permette a Node di importare i .json come fa il bundler di Cloudflare (import X from "x.json")
export async function load(url, context, next) {
  if (url.endsWith(".json")) {
    const {readFile} = await import("node:fs/promises");
    const src = await readFile(new URL(url), "utf8");
    return {format: "module", source: "export default " + src + ";", shortCircuit: true};
  }
  return next(url, context);
}
