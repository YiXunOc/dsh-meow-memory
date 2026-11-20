# Portable rc.5 compatibility record

## Source and scope

- Plugin: `meow-memory`, local `dev-portable`, version `0.33.2-integration.0`.
- Preserved baseline: `5c93bbe6dc0d64498eff9a85300f0b6fa88930e4`, backup `refs/backup/dev-portable-pre-upstream-main-20261112`.
- Integrated upstream main: `435b26d3a17a41e5d7dc095f18f4b3336224d769` (0.33.1; six upstream-only commits at integration).
- Read-only Harness: `/home/xuxw/gitcode/self-deepseek/deepseek-harness`, `9531c1225141caecb23506e772d5460beffccc76`, `0.2.2-rc.5`. Checks use that checkout's source and existing `lib`, not a registry package with the same version.
- Existing Portable: `.artifacts/portable/0.2.2-rc.5-9531c12251-JPdEaL91/artifacts/DSH-Desktop-0.2.2-rc.5-x64-Portable-local-test-9531c12251.zip`; its build-info/provenance name the same commit and explicitly mark native Windows GUI unverified. The archive was only inspected, not modified.

## Semantic integration

Upstream privacy hints, profile injection cap, edit history, hardened event readers, injection boundaries, and egress-fuse classification are retained. The local fork continues to execute reflection/dream work through caller-delivered background subagents. Parent conversations receive no new followup/steer requests or model-route overrides. Dedicated child route selection before the first prompt, migration workers, task cards, and asynchronous fiber cleanup remain.

The exact rc.5 `SubagentActivationSpec` extends `SubagentStartRequest` directly (`packages/subagent/subagent/src/types.ts`). `SubagentRuntime.startActivation` reads `spec.parent.id` and checks exact live-parent ownership (`src/index.ts`). The former nested `request` object would fail this contract. This integration flattens `parent`, `prompt`, and `agentOptions` and updates the associated behavioral tests. Existing child-id reservation, `delivery: caller`, cancellation, and cleanup stay intact.

Unlike upstream's main-window implementation, unfinished background dream rounds are never stamped complete after repeated failures. Egress-fuse failures consume the bounded retry budget; transport failures release their lease without consuming that budget. Main-route restoration is unnecessary because this fork never replaces the parent's route.

## Verified layers

Use Node `/home/xuxw/.nvm/versions/node/v24.15.0/bin/node` (prepend its directory to PATH).

- Baseline and merged `npm test`: exit 0. The main `test.mjs` result rises from **642 passed / 0 failed** to **670 passed / 0 failed**. The full command also covers host-peer-free prepare/build, language checks, migration/packed workers, task journal/lifecycle/card/markdown, real Cordis optional-subagent behavior, trust, settings, multiview, fold, locale, delegate, icon, and skip tests.
- `npm install --package-lock-only --ignore-scripts --offline --no-audit --no-fund`: exit 0; lock graph unchanged, only package identity advances. Existing installed build dependencies were reused; no frozen clean install is claimed.
- `node tests/host-peers.mjs /home/xuxw/gitcode/self-deepseek/deepseek-harness/apps/cli`: exit 0. The exact Host Loader loads an isolated plugin without a profile copy of `dsh-llm`, and message factories retain the official frozen message contracts.
- `node tests/rc5-contract.mjs /home/xuxw/gitcode/self-deepseek/deepseek-harness`: exit 0. Runs the exact built app-boot manifest admission evaluator (no exemption), inspects the existing built service contract, and executes the plugin's caller-delivery request path with a service test double. This is not a full subagent runtime test.
- A scratch isolated-profile Host probe activates the plugin under real Cordis with a minimal tool registry test double, verifies eight tool registrations, executes `memory_home`, disposes the plugin, and verifies all eight registrations are removed. Exit 0. Script/log: `/home/xuxw/.hermes/cache/scratch/meow-rc5-runtime-probe.mjs`, `meow-rc5-runtime-20261112.log`.

## Remaining boundaries

- Full subagent runtime import is blocked in the existing exact checkout: `packages/core/agent/lib/index.js` imports `@deepseek-ai/dsh-llm/brand`, but that package's current exports do not expose `./brand`. Direct import returns `ERR_PACKAGE_PATH_NOT_EXPORTED`. The corresponding current agent source has no such import. No Host rebuild or patch was performed. A real model-backed fork/message-tool-response flow is therefore unverified.
- Plain `tsc -p tsconfig.json` fails because the plugin does not install `@types/node`. With explicit read-only Host type roots it also exposes pre-existing client/typing issues. A diagnostic run adding DOM and TS-extension support still fails on pre-existing retired client-runtime imports, removed conversation types, strict-null errors, tool call-view kinds, and other source types. This integration does not claim a passing typecheck or complete Web Client API migration.
- With explicit Host type roots plus DOM/TS-extension diagnostic flags, the baseline has 60 TypeScript errors and the integration has 58; normalized diagnostics introduce no new errors (the two removed errors were optional `startActivation` narrowing). Plain project typecheck still fails.
- Browser bundle builds and jsdom behavior tests pass, but real rc.5 Web Client registration/mount and native Windows GUI are unverified.
- Runtime dependencies are host-owned Schemastery/LLM and Node built-ins (`node:sqlite`, `node:worker_threads`); the plugin adds no native npm addon. Worker packaging is covered by the existing suite. That Linux result does not prove Windows worker loading, SQLite availability in the packaged executable, path/lock behavior, or native dependency closure.
- No package, installation, push, Harness change, or Portable ZIP change was performed.
