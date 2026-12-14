import { copyFile, mkdir, readdir } from "node:fs/promises";

// tsc leaves Prisma's platform-specific runtime beside the generated sources.
const source = "generated/prisma";
const output = "dist/generated/prisma";
const engines = (await readdir(source)).filter((name) =>
  name.endsWith(".node"),
);
if (!engines.length) throw new Error("Missing Prisma query engine");

await mkdir(output, { recursive: true });
for (const engine of engines) {
  await copyFile(`${source}/${engine}`, `${output}/${engine}`);
}
