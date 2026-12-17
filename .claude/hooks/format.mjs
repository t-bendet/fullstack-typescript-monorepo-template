// PostToolUse formatter: run Prettier on TypeScript and Markdown files after
// Claude edits them. Prettier honors .prettierignore.
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const input = JSON.parse(readFileSync(0, "utf8"));
const file = input.tool_input?.file_path;
const root = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const prettier = join(root, "node_modules", ".bin", "prettier");

if (
  typeof file === "string" &&
  /\.(ts|tsx|md)$/.test(file) &&
  existsSync(file) &&
  existsSync(prettier)
) {
  try {
    execFileSync(prettier, ["--write", "--log-level", "warn", file], {
      cwd: root,
      stdio: ["ignore", "ignore", "pipe"],
    });
  } catch (error) {
    // Report the failure without blocking the edit; Claude sees stderr.
    process.stderr.write(
      `Prettier could not format ${file}: ${error.stderr ?? error.message}\n`,
    );
  }
}
