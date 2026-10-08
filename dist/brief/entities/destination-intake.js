'use strict';
const id = "destination-intake";
const definition = null;
const policy = {"detailRules":["### Credential Continuation Contract\n\nFor every materially required credential, the package MUST reconstruct purpose, credential type, provider/system, organizational identity, canonical secure reference, public identifier/fingerprint where applicable, required permissions/scope, known source-side verification status, destination verification requirement and acquisition strategy. Reuse the credential-reference profile or authoritative metadata; unknown public identity is explicit, not invented. Source verification is evidence about the source only. Destination MUST independently establish its own access and signing configuration as required by scope.\n\nThe non-secret Credential Acquisition Plan MUST provide usable instructions, authority constraints and next steps, preferring: (1) resolve the canonical shared secure reference if accessible; (2) discover the same authorized secure local store; (3) use an authorized OS credential manager or equivalent secret store; (4) request user-mediated secure transfer; (5) use a separately encrypted credential-transfer package; (6) plaintext only after explicit user request and only when no safer practical method exists. Skip unavailable/inapplicable methods with a reason; this ordering does not authorize acquisition or transfer. Use only the minimum scope needed, including read-only continuation when appropriate. For the project-authorized machine identity `operations` credentials, any reuse, acquisition or authorized transfer ends with credential files in the destination project's common private area under SEC-01; an OS credential manager or other external store cannot satisfy that purpose.\n\nUnknown destination MUST NOT justify preventive secret export, encrypted secret archive creation, private-key duplication or multiple physical copies of a shared credential. Prepare acquisition metadata regardless of destination knowledge; prepare a separate transfer artifact only when actually useful, necessary and authorized. The ordinary package, recovery, evidence and organizational records MUST NOT contain private keys, raw tokens, passwords, cookies, delegated authorization secrets, credential payloads or decryption keys. The existing Sensitive credential transfer gates remain applicable. A transfer reference proves neither delivery, import nor access.\n\n### Destination Intake Contract\n\nThe destination MUST interpret portable continuation evidence against its own verified runtime state. Source runtime state is not destination runtime state. A package next_action is not permission to act. On receipt, the destination MUST:\n\n1. inspect package identity, integrity and provenance within the applicable trust/authority policy. Use inspect_handoff to validate and open the embedded ZIP into private evidence. Read the scoped exported chat history and every archived request together, correlate the triggering input to the captured request, and reconcile the latest revisions before dependent work. Do not copy source records into the destination session store;\n2. establish its own runtime identity, verified OOP adoption/content checkpoint, private root/owned scope and relevant capabilities through normal bootstrap; follow its own change path, never inherit the source checkpoint;\n3. resolve canonical operations and current ticket/organizational facts, reconstruct effective scope, governance, authorizations and relevant organizational change;\n4. classify every package resource against actual destination accessibility, ownership, applicability and current facts; resolve, reuse, import, ignore or block as below;\n5. resolve credential requirements securely, configure only its own integration and independently verify required authentication, permissions, signing and canonical repository/system binding using least-consequential sufficient checks;\n6. read and apply its own exact current request brief under the Action-Context Validity Gate before effects; inspect interrupted/in-flight outcomes and current external facts before retry;\n7. establish current blockers and its own next permitted action, then record destination_validated only after applicable access, interpretation, compatibility, authority, fact and context gates pass;\n8. acknowledge responsibility as accepted only for the validated scope; execute the first permitted continuation action and verify its result before declaring resumed.\n\nRecheck materially relevant current ticket state, organizational state, in-flight outcome, repository binding, access/credentials and permission scope, protocol compatibility/change, blockers and next action before destination_validated. Source evidence is navigation and history, never automatic proof of current external state. Valid scope-bound evidence MAY be reused under existing freshness rules; no redundant remote probe per command is required. Missing write access prevents acceptance of write-dependent continuation; independently validated limited read-only responsibility MAY be accepted.\n\n### Source/Target State Firewall\n\nSource applied/verified versions, capabilities, worktree, adapter, cache, credential verification and active context MAY be read as source history/evidence. They MUST NOT automatically become the destination's adoption, capabilities, private root, credentials, repository binding, adapter state, applicable closure, compatibility or current authority. No source checkpoint advances a destination checkpoint. Discover destination state independently; source-specific checkpoints remain source-owned and intact until verified recovery. Organizational facts, source history, applicable destination facts, inapplicable facts, independently verifiable facts, stale/superseded facts and unavailable facts MUST remain distinguishable.\n\n### Destination Resource Classification Contract\n\nClassify each package resource using the private-recovery categories, and determine disposition against the destination's actual state:\n\n| Classification | Destination behavior |\n| --- | --- |\n| shared_reusable | Reuse by reference only when actually accessible and valid; otherwise classify as unresolved dependency/reacquisition requirement, never assume or invent a copy |\n| source_specific | Do not import as destination-owned runtime state; MAY read as useful interpretable evidence/context, including source caches, sessions and adapter state |\n| destination_specific | Use only if destination identity and scope match; otherwise ignore as destination state; source preparation includes this only as optional optimization |\n| portable_transferable | Import only after applicable integrity, compatibility, authority, scope and freshness checks; incompatible material is blocked or reconstructed, never blindly imported |\n| unavailable | Do not assume availability; record a dependent blocker or reacquisition requirement with accountable next step when material |\n\nEquivalent dispositions include reused, imported, ignored_source_specific, ignored_not_applicable, requires_reacquisition, blocked and superseded_by_current_fact. Reassess source classification against current destination facts. Preserve disposition evidence only when needed for recovery, auditability, acceptance, unresolved blockers or credential/security continuity; no mandatory record for every resource. Block only dependent actions; continue independent authorized safe work. Logical path remapping and portable interpretation allow separate-root/machine continuation without copying source-owned integration state or redefining canonical facts.\n\n### Local private-runtime recovery package\n\nAlongside canonical organizational continuity in `operations`, preserve all relevant authorized technical recovery data in the discovered private runtime before transfer or interruption. A portable non-secret recovery manifest must identify the source and destination runtime scopes, topology assumptions and unknowns, independent adopted OOP repository commits and any applicable version labels, canonical organizational references, last verified action, ordered next actions, in-flight operations and their observable effects, checkpoints, worktree paths and revisions, relevant local files, required capabilities, authentication references, compatibility constraints, and verification criteria.\n\nClassify each referenced item as shared and reusable, source-specific, destination-specific, portable and transferable, or unavailable. Include the information needed to interpret a checkpoint without the source conversation. Proprietary session files may be referenced for a compatible runtime, but also provide a portable explanation and continuation procedure; do not claim incompatible runtimes can load them. Never include raw secrets in the ordinary manifest or package.\n\nFor a shared accessible private root, reuse common resources by reference and create or update only the authorized destination scope. For separate roots or machines, prepare an authorized portable package of necessary non-secret recovery data, with explicit path remapping and separate secure credential handling. For unknown topology, retain a complete portable non-secret recovery manifest locally and expose the unresolved access or transfer requirements; do not copy private data blindly or claim the destination accepted it.\n\nThe destination follows the handoff lifecycle above, including access, protocol compatibility, current organizational state, and actual interrupted effects. Record validation, acceptance, and its first verified action as separate observable facts. Keep the source's checkpoints and adoption state intact until recovery is verified. Technical recovery data belongs in `.priv`; organizational decisions, blockers, progress, and continuity must remain understandable from `operations` even without access to that private root.","### Destination entry\n\nA receiving runtime MUST recognize continuation intake and follow the Destination Intake Contract in Session Budget, Compute Limits, and Handoff Between AI Tools. Establish its own Minimum Safe Bootstrap and independent adoption/private-root/capability state, filter resources, resolve access, verify current facts and compute its own applicable closure before effects. Source next_action and checkpoints never confer destination authority or adoption. Validated, accepted and resumed remain separate evidenced transitions."]};
function generate(input) {
  const {transitions, procedure, receipts, actions} = input;
  const lines = [];
  let lightText = '';
  const describe = ({command, invocation, payload, conditions, prerequisites, required_fields, acceptance}) => {
    const args = invocation ? [invocation.executable, ...invocation.args] : null;
    return [
      ...(conditions ?? []),
      ...(prerequisites ?? []).map(describe),
      args ? 'Invoke '+JSON.stringify(args)+'.' : 'Use the adopted controller with the owning runtime root as the first argument and '+command+' as the second. Resolve its executable from the owned binding before use.',
      payload && 'Send this JSON on standard input, with actual values for illustrative fields: '+JSON.stringify(payload)+'.',
      required_fields?.length && 'Required fields for this operation: '+[...new Set(required_fields)].join(', ')+'.',
      acceptance
    ].filter(Boolean).join('\n');
  };
  if (definition) {
    [lightText] = definition;
    lines.push(definition[1]);
    for(const row of transitions.subjects){
      for(const route of row.destinations.filter(route=>route.command==='record'&&route.payload.state===id)){
        lines.push((row.subject??'Initial classification')+' → '+(route.payload.phase===route.state?route.state:route.state+' / '+route.payload.phase),describe(route));
      }
      if(row.state===id&&row.phase_dependency)lines.push('Resolve the blocked phase dependency before advancing: '+row.phase_dependency+'.');
    }
  }
  if (id === 'classification') {
    lightText=receipts.filter(item=>policy.levels[item.level]).map(item=>
      'Recorded classification for '+item.subject+': '+item.level+'. '+policy.levels[item.level]+'.'
    ).filter((line,index,rows)=>rows.indexOf(line)===index).join('\n');
    lines.push('Choose the level from the actual scope and material effects.',
      ...Object.entries(policy.levels).map(([level, meaning])=>level+': '+meaning+'.'),
      ...policy.rules,
      'For a continuation package on this installation, classify the actual work and include destination_entry. Select recovery when you must reconstruct or reconcile the handoff before a dependent action.',
      'Use actual values and inspect the correlated accepted receipt. Allowed facets: '+(procedure?.submission?.allowed_facets??[]).join(', ')+'.');
  }
  if (id === 'state-transition') {
    lines.push(...(procedure?.submission?.rules??[]),procedure?.submission?.acceptance,
      'Read receipt.phase and phase_dependency before advancing. An accepted record can remain in the earlier phase when a prerequisite is unresolved. Read the resulting brief.',procedure?.submission?.failure);
  }
  if (id === 'queued-input') {
    lines.push('Decide whether the queued input continues the current request or supersedes it in full.',
      transitions.queued_input.continue.rule,
      'Allowed continuation relations: '+transitions.queued_input.continue.relations.join(', ')+'.',
      'For replacement, close the current request as superseded and open the new request for classification.',
      describe(transitions.queued_input.replace));
  }
  if (id === 'finalization') lines.push(describe(transitions.finalize));
  if (policy?.detailRules) lines.push(...policy.detailRules);
  if (id === 'governed-work') lines.push(...policy.rules);
  if (id === 'ticket-publication' && procedure?.tickets) {
    lines.push('Ticket validator: '+procedure.tickets.validator+'.', procedure.tickets.rule);
    for(const action of actions.ticket??[])lines.push(describe(action));
  }
  if (id === 'response-recovery') lines.push(describe(actions.snapshot),describe(actions.diagnose));
  if (id === 'adoption-readiness') {
    const adoption=input.adoption;
    if(adoption)lines.push('Selected release: '+adoption.target+'. Adoption status: '+adoption.status+'.',adoption.instruction);
    lines.push('Use the applicable adoption procedure: '+(adoption?.procedure??procedure.installation.adoption)+'.',
      'Verify the owned runtime and its current checkpoint before dependent work. If the selected source requires a different controller, load the verified candidate and obtain its current brief.',
      'For affected Operations access or publication, read '+procedure.installation.operations_portability+'.');
  }
  if (id === 'safe-recovery') lines.push('Recover the owned current brief with the snapshot action. Read back actual effects and reconcile their receipts before retrying. Recheck the adopted source, freshness and the affected prerequisites. Resume only the authorized remaining action.',
    'Use the Operations portability procedure when the affected dependency is access, identity, credentials or publication: '+procedure.installation.operations_portability+'.');
  if (id === 'continuity-transfer') {
    const route=actions.continuity;
    if(route?.transfer)lines.push('For an explicit user request outside a reserve decision, submit its actual input reference and attributable evidence.',describe({...route,payload:route.transfer}));
    if(route?.warning){
      lines.push('Use this invocation and submit each actual warning, question and decision separately. After each accepted record use the current request revision.',describe(route),
        JSON.stringify(route.warning),JSON.stringify(route.question),JSON.stringify(route.decision));
    }
    if(actions.handoff)lines.push('Place the workspace-scoped authorized transcript export in the owned handoffs directory. Provide its basename. For a reserve transfer preserve the exact triggering prompt.',describe(actions.handoff),
      'Record verified preparation, accessibility and paired delivery separately under continuity. Use the resulting revision for each receipt.',
      JSON.stringify(route.prepared),JSON.stringify(route.accessible),JSON.stringify(route.delivered));
  }
  if (id === 'destination-intake') lines.push(describe(actions.inspect_handoff),'Use the current destination request and its own snapshot and state transition actions to record the applicable continuation. Record validated and accepted scope in the applicable work evidence. Verify the first permitted action before reporting resumption.',
    'Use '+procedure.installation.adoption+' for destination adoption and '+procedure.installation.operations_portability+' for applicable access and publication checks.');
  if (id === 'input-assessment') lines.push(describe(actions.input_assessment));
  if (id === 'interaction') {
    const interaction=actions.interaction;
    lines.push('When a necessary decision is pending, add one interaction object to an eligible record payload from this brief.',
      'Register the pending question before asking: '+JSON.stringify(interaction.pending)+'. Use an integer expiry in milliseconds after the current time. For in_turn, include a nonempty controls array selected from '+interaction.controls.join(', ')+'.',
      'Record the attributable outcome: '+JSON.stringify(interaction.outcome)+'. Omit input_ref when cancelled. Use the same subject and question correlation. An in-turn response must have a distinct input reference. An answer to a next-turn question must arrive in a later request input.',
      ...(interaction.open_questions.length?['Current pending questions: '+JSON.stringify(interaction.open_questions)+'.']:[]),
      'Inspect the correlated accepted record before relying on the question or its outcome.');
  }
  if (id === 'assertions') {
    lines.push(policy.rule);
    for (const action of actions.assertions??[]) {
      lines.push(describe(action));
      if(action.definitions)lines.push('Current definitions: '+JSON.stringify(action.definitions)+'.');
      if(action.review_outcome)lines.push('Current evaluation: '+action.review_outcome+'.');
    }
  }
  return {lightText,deepText:lines.filter(Boolean).join('\n')};
}
module.exports = {generate};
