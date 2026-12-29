import { build } from "esbuild";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { mkdtemp, rm } from "node:fs/promises";
import { pathToFileURL } from "node:url";

// Render the same JSX components used by Next, not a duplicate template.
export async function renderGameShell() {
  const directory = await mkdtemp(join(process.cwd(), ".render-test-"));
  const outfile = join(directory, "render.mjs");
  try {
    await build({
      stdin: {
        contents:
          "import React from 'react'; import { renderToStaticMarkup } from 'react-dom/server'; import GameShell from './src/components/GameShell.jsx'; export default renderToStaticMarkup(React.createElement(GameShell));",
        resolveDir: process.cwd(),
        sourcefile: "render.jsx",
      },
      outfile,
      bundle: true,
      packages: "external",
      plugins: [{ name:"node-next-subpaths", setup(build){ build.onResolve({filter:/^next\/image$/},()=>({path:"image",namespace:"next-ssr-shim"})); build.onLoad({filter:/.*/,namespace:"next-ssr-shim"},()=>({contents:"import Image from 'next/image.js'; export default Image.default || Image;",loader:"js",resolveDir:process.cwd()})); } }],
      platform: "node",
      format: "esm",
      jsx: "automatic",
    });
    return (await import(pathToFileURL(outfile).href)).default;
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
}
