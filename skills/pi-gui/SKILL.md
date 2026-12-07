---
name: pi-gui
description: 비공개 GUI 데스크톱(pi-gui, mcp__computer_use__*) 사용법. 앱 실행·스크린샷·화면 캡처, UI·렌더링·시각적 변경 검증, 클릭해서 재현하는 버그, 데스크톱·Electron·GTK·Qt 앱 조작, 로그인·2FA·폼 입력이 필요한 웹 흐름, orche_task gui:true 위임 (launch an app, take screenshots, verify rendered UI or a visual change, reproduce a bug by clicking, drive desktop/Electron apps, sign-in or 2FA web flows, delegate with orche_task gui:true). Use when a task needs a running GUI rather than files or a page fetch; also tells browser_fetch, browser_*, the private desktop and the physical-screen computer_use_* tools apart.
---

# pi-gui: your private GUI desktop

pi-gui gives every Pi session (main, and each orche worker started with `gui: true`) its **own private KDE Wayland
desktop**. The user does not see it; it is not their screen. Tell the user what you observed there.

## When to use it

Use the private desktop when the task needs a **running GUI**, for example:

- 앱을 실행해 보기, 스크린샷·화면 캡처 / launch an app, take a screenshot as evidence
- UI·렌더링·레이아웃·시각적 변경 확인 / check a rendered UI, layout or visual change after an edit
- 클릭·입력으로만 재현되는 버그 / a bug that reproduces only by clicking or typing
- 데스크톱·Electron·GTK·Qt 앱, 게임 빌드 화면 / desktop, Electron, GTK, Qt apps, a game build's screen
- 로그인·2FA·폼·여러 탭이 필요한 웹 흐름 (worker) / web flows with sign-in, 2FA, forms or tabs in a worker

Do not use it for reading files, running tests, or reading a public page (use the tools below).

## Which tool

| Need | Tool |
| --- | --- |
| Read one public web page (no login, no clicks) | `browser_fetch` |
| Drive a web page in the main session (tabs, clicks, forms, its login state) | `browser_*` (skill `browser`) |
| Run and operate a GUI app or a rendered UI yourself, out of the user's sight | `mcp__computer_use__*` (this skill) |
| Hand GUI work to a worker (any role) | `orche_task { role, request, gui: true }` |
| Act on the **user's own physical screen** | `computer_use_*` (no `mcp__` prefix), only when the user explicitly asks |

`mcp__computer_use__*` = private desktop. `computer_use_*` = the user's real screen. Never mix them up.

## How (main session: compact tools)

The main session has two tools: `mcp__computer_use__help` and `mcp__computer_use__dispatch`. With the default
exposure (`deferred`) they are not declared until loaded: call `tool_search` with the query `computer_use` first; they
stay available for the rest of the session branch. (With `"exposure": "direct"` in `gui.config.json` they are always declared.)

1. `help {action}` once per action to get its schema (actions: `list_desktop`, `launch_application`,
   `activate_window`, `observe`, `act`, `wait_for`).
2. `dispatch {action, arguments}`:
   `list_desktop {scope: "applications"}` → `launch_application {desktop_id}` → `list_desktop {scope: "windows"}`
   until the window appears → `observe {target, view: "both"}` → `act` (click, type, keys) → `observe` again.
3. Copy returned IDs unchanged. Omit `desktop` (the private one is the default; the physical one is refused unless the
   user enabled `allowPhysicalDesktop`).

Workers usually get the six direct tools (`mcp__computer_use__list_desktop`, `..._observe`, `..._act`, ...) with the same
flow; their instructions say which surface they have.

## Delegating (orche)

- Pass `gui: true` to `orche_task` whenever the worker must see or operate a GUI: UI verification, screenshots,
  click-to-reproduce bugs, desktop apps, rendered or interactive web pages (workers have no `browser_*` tools).
- **Every role** gets a usable desktop: read-only roles (`answer`, `explore`, `verify`) may click, type and fill forms
  on their own private desktop to investigate, reproduce and verify. They stay read-only for the workspace and do not
  submit, publish, purchase, upload or change accounts unless the assignment asks for that step. So an investigation
  that needs clicks stays `answer` + `gui: true`; use `implement` + `gui: true` when files must change.
- The persistent agent browser profile (saved sign-ins, `workerBrowserProfile`) is offered to writing roles only.
- In orche direct mode main's own `orche_spawn` takes `gui: true` per sub-worker, with the same desktop and role rules
  (a writing-role GUI sub-worker may pass `files: []` when it changes no workspace file). Sub-workers that an `orche_task`
  worker spawns have no GUI desktop.

## Sign-in, 2FA, CAPTCHA

Never guess credentials. Leave the app on that screen and report that the user must sign in. The user opens the desktop
with `/gui view [name]` (stop: `/gui view stop [name|all]`, list: `/gui view list`) and then reuses the same worker.

## Other commands

`/gui status`, `/gui doctor`, `/gui install-deps`.

## Reference

Upstream operation details (targets, views, `act` operations, waits):
[computer-use-mcp SKILL.md](../../node_modules/@mirsella/opencode-computer-use-mcp/skills/computer-use-mcp/SKILL.md).
pi-gui changes the defaults: the private desktop instead of the foreground one, and worker browsers with disposable
profiles only (see `pi-gui/README.md`).
