// PreToolUse guard: block hand edits to the pnpm lockfile and commands that
// erase a database.
import { readFileSync } from "node:fs";
import { basename } from "node:path";

const input = JSON.parse(readFileSync(0, "utf8"));
const toolInput = input.tool_input ?? {};

function decide(permissionDecision, permissionDecisionReason) {
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision,
        permissionDecisionReason,
      },
    }),
  );
  process.exit(0);
}

if (input.tool_name === "Bash") {
  // Check each command in a pipeline or list, so text that only mentions a
  // reset (for example in grep or sed) isn't blocked.
  const erases = String(toolInput.command ?? "")
    .split(/&&|\|\||[;|\n]/)
    .map((segment) => segment.trim().replace(/^(?:\w+=\S*\s+)*/, ""))
    .some(
      (segment) =>
        /^(?:pnpm|npm|yarn|npx|pnpx|bunx|turbo|prisma)\b/.test(segment) &&
        /\bdb:reset\b|--force-reset\b|\bmigrate\s+reset\b/.test(segment),
    );
  if (erases) {
    decide(
      "deny",
      "Claude may not run commands that erase a database. Ask the user to run the reset themselves after confirming DATABASE_URL points to a disposable database.",
    );
  }
} else if (basename(String(toolInput.file_path ?? "")) === "pnpm-lock.yaml") {
  decide(
    "deny",
    "Don't edit pnpm-lock.yaml by hand. Change the workspace package.json and run pnpm install from the repository root.",
  );
}
