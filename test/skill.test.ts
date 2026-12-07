import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(readFileSync(join(root, "package.json"), "utf8")) as { files: string[]; pi: { skills: string[] } };
const skill = readFileSync(join(root, "skills/pi-gui/SKILL.md"), "utf8");
const frontmatter = /^---\n([\s\S]*?)\n---\n/.exec(skill)?.[1] ?? "";
const description = /^description: (.+)$/m.exec(frontmatter)?.[1] ?? "";

test("manifest: pi-gui's own skill is registered and shipped; the upstream skill is not", () => {
  assert.deepEqual(manifest.pi.skills, ["./skills"]);
  assert.ok(manifest.files.includes("skills"));
  assert.ok(!JSON.stringify(manifest.pi).includes("opencode-computer-use-mcp"));
});

test("skill: name, bilingual triggers and the tool selection the agents need", () => {
  assert.match(frontmatter, /^name: pi-gui$/m);
  assert.ok(description.length > 0 && description.length <= 1024, `description length ${description.length}`);
  for (const trigger of [/앱 실행/, /스크린샷/, /UI·렌더링/, /클릭해서 재현/, /Electron/, /2FA/, /launch an app/, /screenshots/, /reproduce a bug by clicking/, /orche_task gui:true/]) assert.match(description, trigger);
  for (const tool of ["browser_fetch", "browser_*", "mcp__computer_use__*", "gui: true", "computer_use_*"]) assert.ok(skill.includes(`\`${tool}`), tool);
  assert.match(skill, /`mcp__computer_use__help` and `mcp__computer_use__dispatch`/);
  assert.match(skill, /read-only roles \(`answer`, `explore`, `verify`\) may click, type and fill forms/);
  assert.match(skill, /\/gui view/);
  assert.match(skill, /orche direct mode main's own `orche_spawn` takes `gui: true`/);
  assert.match(skill, /Sub-workers that an `orche_task`\n  worker spawns have no GUI desktop/);
  const link = /\]\((\.\.\/\.\.\/node_modules\/@mirsella\/opencode-computer-use-mcp\/skills\/computer-use-mcp\/SKILL\.md)\)/.exec(skill)?.[1];
  assert.ok(link, "links the upstream skill as a reference");
  if (existsSync(join(root, "node_modules/@mirsella/opencode-computer-use-mcp"))) assert.ok(existsSync(join(root, "skills/pi-gui", link)));
});
