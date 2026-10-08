'use strict';
// OOP runtime adapter; source identity @@SOURCE_IDENTITY@@.
// After OOP entry and ownership/path checks, follow this exact development order:
// 1. Copy this template into the owned scope as an inert working copy.
// 2. Load and analyze the applicable distributed adapter-development closure.
// 3. Read the entire actual adopted oop-controller.js, not excerpts or a summary.
// 4. Read every comment in this copied template.
// 5. Consult current applicable official runtime/host enforcement documentation.
// 6. Implement and review both editable regions and all applicable variants.
// 7. Install mechanisms only after complete preparation, freeze and validation.
// Bind the six preparation stages to exact inputs and the complete candidate.
// Declarations are not native reading evidence or proof of comprehension.
// Never register/execute the incomplete copy or replace safe active code with it.
// Complete both regions before active materialization or native consent.
// Keep the scaffold and stable interface. This is pure event translation and data.
// No imports, state reads/writes, processes, credentials, policy or controller calls.
// The framework acquires local observations and alone constructs/delivers responses.
// Bounded process separation is not a hostile-code sandbox or proof of native veto.
module.exports = Object.freeze({
  manifest:
    // OOP-EDIT-BEGIN manifest
    // Replace with one strict JSON object (no expressions or executable getters).
    // schema_version:1, host, runtime_version, documentation:[{source,section}].
    // supported_commands[command][nativeEventOrGroup][decisionOrGroup]={stdout,stderr,exitCode}.
    // Split | in manifest keys as literal alternatives; never as regex.
    // Events and decisions must be unique, nonempty and without outer whitespace.
    // Declare every applicable documented native variant; record unsupported limits.
    // Every native block covers allow, deny, unknown and error exactly once;
    // identical response declarations may share a | decision key. No cases wrapper.
    // stdout/stderr are literal string templates; omit trailing newlines.
    // The controller trims each rendered channel and appends one LF only when nonempty.
    // exitCode is an integer 0..255.
    // Every case is required independently, even when native responses are equal.
    // Every deny/unknown/error case must forward the complete response or its
    // runtime_message through the documented native context channel, including
    // nonempty allow notices for preparation and procedural reuse. A reason
    // code alone is insufficient. Do not filter corrective text with mappings.
    // Forward corrective text once. When using runtime_message, also forward
    // the structured action challenge or coordination result needed for repair.
    // placeholders[name]={source,type,required,encoding,absent?,mapping?}.
    // Sources: decision, response and safe dotted children, additionalContext and
    // safe dotted children. Types: string, number, boolean, json. No prototype paths.
    // Encodings: text, json (whole value), json-string (escaped string contents).
    // Optional placeholders require explicit absent text; absent differs from null,
    // empty and false. mapping is a one-pass Unicode character map for text only.
    // {{name}} substitutes once; {{{{ and }}}} are literal delimiter escapes.
    // Substituted text is never parsed as template syntax. Do not quote whole-json
    // placeholders. Use standardized escaping for the actual documented output.
    // Completion native blocks may declare _repeat with a documentation index
    // and static deny or unknown output cases. Use only a documented response
    // that preserves native blocking without reinjecting corrective context.
    // Keep the original exit code and verify actual host lifecycle semantics.
    // Without that capability, forward the scoped repeat notice and use the
    // documented bounded escalation when available.
    // rendering optionally declares timeoutMs, marginMs, hostDeadlineMs,
    // maxOutputBytes, retentionMs and maxRecords.
    // Optional _={stdout,stderr,exitCode} inside each native block is a static
    // fallback, independently validated without interpolation; never a missing case.
    // Retain independent host documentation and required native consent/restart.
    // A native continuation response is no effect authorization. Missing evidence
    // remains unknown; no shape/exit status proves host delivery or prevention.
    // Include diagnostic events when applicable; acknowledge only actual presentation.
    // Decoder failures use scoped persistent diagnostics even before event selection;
    // no selected event means no host-specific fallback; storage failure stays explicit.
    {"OOP_ADAPTER_NOT_IMPLEMENTED":true}
    // OOP-EDIT-END manifest
  ,
  decodeEvent(raw, context) {
    // OOP-EDIT-BEGIN decodeEvent
    // Implement all documented variants; reject ambiguous/unsupported input.
    // context.command/host and context.registration come from verified invocation.
    // registration supplies identity and locators; raw input cannot replace them.
    // Use the canonical .priv/runtime-<runtime_name>/ owned scope. The name
    // must equal registration.runtime_name. Put this adapter, its registration,
    // configuration.json and sessions/ directly in that scope. Keep the
    // installation UID as an identity field. Never use it as a path component.
    // The controller derives the shared workspace instruction file from the verified
    // project root: .priv/common/configuration.json. Do not register a
    // workspace instruction path, timezone or shared source. At bootstrap provision a
    // format-1 object with workspace.id and an instructions array. Keep existing
    // records. Serialize updates under configuration.lock and replace atomically.
    // Native controls use the stable registration path and installation UID; never
    // embed registration or adapter byte hashes in native definitions. Current
    // content revisions are supplied by the framework, not by launcher arguments.
    // Return {native_event,request,session,resource?,context_event?}. native_event
    // identifies one actual event/mechanism, without |, for this invocation.
    // Never infer a different event to select a fallback. session must
    // be the actual native session. Preserve event IDs, arguments, targets/errors,
    // publication triggers and actual presentation observations without inventing
    // authority, tests, successful effects or trusted model evidence. An identity
    // transform is valid only for documented conforming native input.
    // Keep runtime/administrative command fields typed and preserve absence.
    // Return action:{operation,arguments,presentation?}, preserving the operation
    // and every material argument, target, permission and effect. A documented
    // per-operation action_normalization profile may declare presentation:true
    // only for completion/delegation/recovery. Separate display-only metadata
    // into presentation; never omit material arguments or use an omission list.
    // The framework computes full original input identity itself. This identifies
    // the action; it supplies no authority, evidence or policy decision. The
    // controller correlates a receipt, declared semantic judgments and observed facts.
    // For actual interaction input also return interaction:{text,turn_id}; this
    // is observed task input, never an automatic grant of authority. For actual
    // post-effect input return outcome preserving the real tool result JSON.
    // The controller retains only input/outcome identities, not raw secret values.
    // Forward payload.action receipts, procedure_guidance and all nonempty positive
    // notices as well as corrective text. Preserve preparation/procedure fields
    // on declare/load; proposed plans never fabricate observed native events.
    // The agent reconciles
    // through load scope=action and revision-checked declare phase=assessment.
    // action.bookkeeping_observations supplies current path/access/identity and
    // provenance for the exact mapped checkpoint, administration and journal.
    // Use these observations for conditional bookkeeping; never ask a human to
    // calculate a hash. native_configuration_identity binds native administrative
    // consent independently from component byte revisions. Observations grant
    // no authority. Reconcile scope only within existing actual permission.
    // Describe actual read/write targets, including every target of a compound
    // shell operation. A diagnostic command name is not proof of read-only use.
    // A retry is a fresh attempt of the same actual action; changed arguments
    // need their own receipt. Never read session files in the pure decoder.
    // Completion requests carry stop_origin: user for a user stop or interrupt,
    // model only where official documentation proves a model-originated end,
    // otherwise unknown. User/unknown is allowed without veto (UX-09).
    // Completion responses inspect response.payload.completion:
    // disposition is satisfied, interrupted, continue or blocked; continuation_permitted is
    // true only for an observed safe next action with new progress. A blocker or
    // repeated unchanged result must pause, never enqueue the same callback.
    // Preserve pending obligations when the host ends a blocked turn. An ended
    // turn grants no permission and does not satisfy the completion gate.
    // Optional semantic guidance uses load scope=session, then declare with
    // expected_revision and guidance; preserve typed fields and stale rejection.
    // Observation-labelled guidance is a runtime claim, never trusted evidence.
    // Unknown host semantics cannot be repaired by inventing an event or grant.
    // Use actual OS/launcher path, quoting and argument conventions at their layer.
    // Framework observations retain provenance; pending is never installed/adopted.
    // Reconcile every initial obligation as implemented or documented not_applicable;
    // preserve a precise blocker instead of constants, empty objects or no-op defaults.
    throw new Error('OOP_ADAPTER_NOT_IMPLEMENTED');
    // OOP-EDIT-END decodeEvent
  }
});
