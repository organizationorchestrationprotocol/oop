# Maintainer reference mechanisms

Producer tools for the OOP repository. Consumers never run them. The official generated controller and its boundaries are documented in [enforcement.md](enforcement.md); maintainer commands (DIAGNOSE, FORMALIZE, PREPARE, VERIFY, APPLY, REPORT) live in [the repository maintainer appendix](../PROTOCOL.md#rules-for-the-maintainer), with [command guidance](../README.md#maintainer-commands) in the README. Every command runs on the interpreter declared by the producer implementation, with its built-in test runner.

## Generation

`node tools/generate-release.mjs` exports the reviewed current source into `dist/`. It binds the source-content identity, never a containing commit. `release-plan.mjs` and `release-review.json` bind exact spans, module purposes, dependencies and facets; `module-semantics.mjs` (mirrored in `release-review.json#module_semantics`) holds each module's `use`, conditions, preconditions and postconditions. Generation fails before writing on unreviewed source or allocation, gaps or overlaps, missing or identical module semantics, a runtime index over its 8 KiB budget, unsafe paths, links, traversal or unexpected JSON orphans. Output is deterministic; orphan generated JSON and explicitly recognized generated templates are pruned.

The generated package provides runtime entry, applicable instructions, routing, procedures, the nonblocking context interface, the official controller and consumer templates. The explanatory overview and maintainer appendix stay outside ordinary consumer context. Producer acceptance generates isolated reference fixtures with `node tools/generate-release.mjs --reference-fixtures`. These fixtures are not consumer installation artifacts.

## Compatibility and verification evidence

Compatibility metadata distinguishes initial setup from reviewed updates. Tests use synthetic source and target states; they do not establish an earlier published release. Execution logs and content checkpoints are generated evidence, while source allocation traceability belongs to the source tree.

## Acceptance

- `node tools/accept-release.mjs --candidate`: optional conformance check on current content (`candidate_validated`; `release_ready` stays false). Output goes to untracked `tools/evidence/candidate-acceptance.json` and `candidate-tests.tap`.
- `node tools/accept-release.mjs --snapshot`: exports untracked current-content evidence (`content-checkpoint.json`, `checkpoint-tests.tap`, `checkpoint-maintainer-tests.tap`) after the same checks; it never invents a containing SHA.
- `node tools/accept-release.mjs` then `--check-current`: committed acceptance of actual HEAD and every committed subject byte; the latter rejects a changed HEAD, changed subject bytes or failed readiness.

The producer acceptance inventory for REL-ENF observations is maintained in `tools/acceptance-inputs.mjs`, together with every other observation family and the exact input list. Missing, failed, duplicate, unexpected or skipped mandatory cases block conformance. Seven context measurements cover fresh install, enabled workspace, ordinary G0, authorized durable write, due update, context loss and interrupted setup; bytes are not tokens or money.

`comparative_regression_ready` is separate and requires an independently supplied content bundle (`OOP_BASELINE_BUNDLE`, `OOP_BASELINE_TRUST_IDENTITY`, `OOP_BASELINE_SELECTION_EVIDENCE`); without it comparative claims are NOT VERIFIED, never PASS.

## Test suites

`operations-portability.test.mjs` checks source/procedure delivery and isolated selected-backend behavior: LF defaults, protected bytes, effective overrides and scoped idempotent normalization. Authority and ownership assertions cover the declared contract only; no installed publisher or consumer behavior is certified.

| Suite | Scope |
| --- | --- |
| `release.test.mjs`, `reference-engine.test.mjs`, `routing-coordination.test.mjs`, `producer-safety.test.mjs`, `prune-artifacts.test.mjs`, `genesis.test.mjs` | Package reconstruction, routing, generation safety, checkout identity |
| `knowledge-profiles.test.mjs` | Knowledge readiness, mandatory procedure delivery, profile headers, derived index, knowledge records, transition gates and the offline validator |
| `context-controller.test.mjs` | Explicit procedure delivery, governed knowledge declarations, root-first declarative integration, strict subject records, correlated receipts, snapshot/retry isolation, bounded history, byte-bounded session state with repair and quarantine, field-level knowledge mismatches, continuation conditions, runtime-notice coverage, safe errors, current-layout reconciliation and daily synchronization |
| `enforcement.test.mjs`, `runtime-coordination.test.mjs`, `runtime-rendering.test.mjs` | Isolated producer reference predicates, local observations, leases, coordination log and transport negative controls |
| `oop-runtime-adapter-installation.test.mjs`, `installation-contract.test.mjs`, `installation-lifecycle.test.mjs`, `install-plan.test.mjs`, `runtime-checkpoint.test.mjs`, `effect-boundary.test.mjs` | Adapter validation, identity and mutation contracts, administrative installation, checkpoints, effect boundaries |
| `bootstrap-language.test.mjs`, `remote-entry.test.mjs`, `organizational-scenarios.test.mjs` | Bootstrap, language evidence, remote entry, organizational scenarios |
| `migration-contract.test.mjs`, `efficiency-regression.test.mjs` | Initial compatibility plus synthetic update scenarios, efficiency evidence model |
| `maintainer-workflow.test.mjs`, `validate-maintainer-report.test.mjs` | Maintainer command text and REPORT structure |

Adapter cases use the declared execution facility. Confirm documented native context delivery and nonblocking failure behavior for the actual host before registration.

## Maintainer report validation

`node tools/requirement-matrix.mjs --write` writes the ignored producer inventory `tools/evidence/requirement-matrix.json`; `--check` rejects missing, duplicate, changed or self-certified rows. Each paragraph, list item, table row and contextual block retains its exact source, locator, candidate route and seven implementation-path dispositions. Semantic applicability, ownership, negative conditions and recovery remain explicitly `not_verified` until attributable review. Complete structural coverage is not a completed semantic comparison or consumer conformance. Acceptance includes this inventory without delivering it to consumers.

The `session-guidance.test.mjs` suite checks local lock contention/release, optional G0 guidance, managed interaction invalidation, stale revisions, cancellation/partial effects, context recovery, isolation, blocker shape and source-inventory negatives.

`node tools/validate-maintainer-report.mjs <local-report.md>` checks the captured structure of English or Italian reports: consecutive numbered PROP entries with six labeled fields, independent impact lines and the optional `Edited region:` role. It returns PASS, FAIL or UNSUPPORTED. PASS covers structure and declared consistency only; no chat interceptor is installed. Reviewable scenarios are in [maintainer-report-scenarios.md](maintainer-report-scenarios.md).

## CI and publication

The read-only producer workflow pins its actions, uses a depth-one checkout without persisted credentials, the declared interpreter major version and the public-visibility guard, runs the maintainer report suites, actual checkout acceptance, `--check-current` and a clean tracked diff check. Use exact-revision CI or equivalent evidence to assess release readiness. Commit and push do not require local or remote acceptance results. Source scope, signing, target permissions and exact remote readback follow the maintainer publication policy. Acceptance confers neither publication authority nor evidence of consumer adoption.

## Native context delivery

Native enforcement invokes the official controller directly and forwards its mandatory reading instruction or an eligible between-refresh reminder. Each points to an immutable owned response with complete applicable common, organization, workspace and structured tool instructions. The controller composes source records in memory; no native instruction pointer or intermediate shared Markdown view is generated. For existing applicable authorized pointers, the installation profile identifies the exact policy and the evidence required to check scope, resolution, effective text and precedence. Tool guidance originates in tool_dedicated_instructions.json at the verified tool-type root. The source template contains every integration instruction as JSON data and is not ready until its project/tool binding and actual host documentation are configured.

The producer-only native-delivery-plan.mjs reviews supplied discovery, necessary functions, scope, peer reuse and actual administrative prerequisites. It cannot authenticate observations or install integrations. Its cases retain least-scope, concurrency and ownership boundaries without generating instruction files. The native recovery invocation remains in verified integration configuration so unreadable context cannot hide its own recovery route.

The current-state guard enumerates every tracked file and non-ignored candidate file independently of acceptance inputs. It rejects full hexadecimal commit identifiers and abbreviated identifiers in explicit version control contexts, except the two dependency pins in their declared workflow and producer guard/test declarations, and rejects declared narrative markers everywhere, including the changelog and the guard itself. Explicit content digests and required compatibility contracts remain technical facts; semantic review also checks prose that a marker list cannot recognize.

The producer neutrality check distinguishes quoted executable identifiers from comments and checks exact justified infrastructure and legal fragments. Concrete examples require bounded conditional example blocks in README.md or examples.md. Exceptions never exempt a whole file; semantic review remains independent.

The official context-runtime implementation handles root-first dispatch, bounded isolated module loading, literal native selectors, typed output templates and the session response store. REL-ROOT tests exercise missing components, safe errors, native grouping, placeholder encoding, immutable response files with the mandatory reading instruction, field-level diagnostics, session errors, pruning, observed journal retirement, peer isolation, concurrent writers, shared instruction equivalence and capacity. REL-ACQ-001–019 exercise the composed AT-01–19 acquisition campaign, including whole-episode bounds, exact definition reconstruction, ordered UTF-8 segments and replay, invalidation, retention, stop semantics and independent failures. Complete and bounded-preview delivery fixtures exercise the same neutral contract; actual enabled host coverage, model retention and comprehension remain separately evidenced. Native installation and actual model compliance remain outside producer fixture evidence.

## Knowledge profiles and mandatory content

The canonical source defines the reusable knowledge-profile lifecycle and conditional G2+ readiness. The knowledge module routes through managed scope or explicit knowledge needs; no blanket G0/G1 profile creation is introduced. Profiles remain canonical organizational knowledge, while work items reference their versions and coverage. The producer reference checks supplied coverage/publication facts, never source authority or semantic adequacy. `knowledge-records.cjs` is the single deterministic implementation of KP-10 to KP-14 structural and identity checks; generation embeds it in the controller and emits it as the consumer validator `dist/oop-knowledge.js` (`profile`, `index --check|--write`, `work-item --transition`). REL-WORK-001–033 exercise plan validation, perspective coverage, research/incorporation, immutable revisions, closure snapshots, dedicated tool guidance, scoped formal grants, generated views and later-turn continuation. REL-KP-013–021 and REL-CTX-024–028 cover acceptance cases K-01 to K-19 on abstract fixtures; chat utterances are not intercepted, so terminology and non-optional obligations are checked only as delivered source text and persisted records.

The controller embeds both complete mandatory procedures in each self-contained response. Current and reachable-state module closures and the compact semantic index are mandatory orientation, not substitutes for reading selected modules. Retained verified sections may be reused only while complete, available and current. Independent native consent, adoption, actual effects and user-stop semantics remain controlling.

## Knowledge record contract

Current governed records, profiles and indexes use format 2; controller declarations remain format 1. The source-bound dist/knowledge-contract.json exposes complete nested shapes, limits, conditional fields and semantic validation rules; oop-knowledge.js schema emits the same contract. One string-limit table feeds both the contract schema and the validator, and REL-WORK-034 checks their parity. The ticket validator names each argument or input failure with its own code and remedy. The profile command accepts --previous for immutable revision comparison; work-item --history validates supplied closure/profile snapshots under supported historical schema without consulting the current index. Unknown history remains explicitly unverified. They bind work_item, installation, classification, domains and scopes to a current resource state. Input coverage references identified acts; corrections require exact event/profile evaluation pairs; reusable decisions and findings have a destination or justified disposition. Applied evidence references current profile semantics and relevant resource revisions. The controller checks the actual work-item record against record_ref and record_identity and requires its current knowledge_input reference. Obligations resolve only bounded retained session references; their absence is not proof that unrelated work is complete. External reconciliation retains read sources, limitations, exemptions and conflicts without raw prompts or secrets. Draft, retired and superseded profiles are excluded from the active derived index; ambiguous active versions fail.

These are structural, identity and declared-dependency checks. Semantic input classification, completeness of declared dependencies, source authority and actual effect verification remain separately attributable duties. Existing records require bounded current reconciliation before their next transition; closed archives remain intact. The source-bound mandatory procedure is shared by verified reference through the native pointer and adapter response route.
