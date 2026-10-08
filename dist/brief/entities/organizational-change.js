'use strict';
const id = "organizational-change";
const definition = null;
const policy = {"detailRules":["### Canonical organizational change state\n\nEach organizational change plan MUST state which existing canonical data or workflows it affects, who owns those changes and what evidence verifies their actual effects. Installation alone grants no authority to transform organizational state.\n\nMigration action ownership MUST be unambiguous whenever replay behavior depends on whether an effect belongs to the organization or to the active runtime. Use `scope: runtime` or `scope: organization`, without duplicate ownership synonyms. When `organizational_state_change` is true, the descriptor profile MUST require explicit scope on every action, covering mutations, verification, reconciliation, dependencies and possible organizational effects rather than trying to infer relevant actions from free text. Organization scope owns the shared effect/requirement; runtime scope owns the active runtime's integration/checkpoint, even when it inspects canonical facts. Scope never grants authority. For false descriptors, relevant replay-sensitive actions still need explicit ownership under this rule. Verify/reconcile already-applied organization actions without blind replay and execute only unsatisfied actions owned by the active runtime under the independent adoption gates.\n\nOrganizational-state change is an organization-level fact, not a runtime-level fact. When a release changes required organizational interpretation, representation, fields, invariants, lifecycle or compatibility, its descriptor MUST explicitly define whether organizational change is required and how affected state is inspected, transformed or grandfathered, verified and recovered. Declare affected scope/domains, reader/writer compatibility before and after effects, policies for existing and new state, prior-application detection, organization versus runtime action ownership, verification criteria and partial-failure behavior. A descriptor requiring no organizational transformation MUST say so with its rationale; the presence of affected organizational structures alone is not a claim that data must be rewritten. Missing required policy is unknown, not permission to execute.\n\nThe canonical change record MUST reside in `operations` or in an authoritative source of record identified from `operations`. A reference to runtime-owned or shared non-canonical private notes is insufficient. Discover existing equivalent representations before creating records. Use a stable change identity bound to the descriptor/content identity and affected organizational scope; link scoped instances or successor/recovery attempts causally rather than creating independent completion claims for the same effects. A new optional organizational-change schema is an interoperability profile, not a mandatory physical path, event store or second change framework.\n\nThe record or its authoritative references MUST make reconstructible: organization identity; change/descriptor identity; source and target protocol semantics; previous verified organizational state reference (explicitly absent when none exists); target state; phase; affected domains/scope; actual observed state; applied/completed, pending and failed actions; actor/runtime references and application time when effects are known; verification status, time and evidence; blockers, unsafe scope, remaining work and next permitted action; recovery; compatibility and preservation/grandfathering decisions. Unknown actors/times remain explicitly unknown rather than invented. Source/target semantics describe this change, not a required global organization version. Reuse existing transition, event, change-set and execution records by reference without duplicating their facts.\n\n| Organizational phase | Meaning and permitted next step |\n| --- | --- |\n| Not migrated / pending | Required inspection or actions are outstanding; establish facts, compatibility and authority before effects |\n| Executing | An authorized actor controls the current revision/claim; record observed effects without claiming target verification |\n| Partially applied | Some effects occurred and required work or verification remains unresolved; show mixed actual state, unsafe scope and recovery |\n| Applied, pending verification | Relevant intended effects are observed; verify criteria before claiming the target |\n| Verified | Applicable target criteria and policy dispositions pass with current attributable evidence; only the covered scope is verified |\n| Failed / verification failed | Record failing actions, unknown or partial effects and recovery; prior verified history does not describe restored current state |\n| Recovering / blocked | Reconcile actual effects under authority or retain the specific blocker; reverify before affected work resumes |\n\nEquivalent phases are permitted if these facts remain distinct. Grandfathering is a policy disposition, not a claim that untouched historical records were transformed. A partial organizational change MUST NOT be represented as either the prior fully verified current state or the target verified state. If one domain is verified and another unresolved, retain separate scoped evidence; do not infer global completion. Version skew MUST NOT hide partial change.\n\n### Current organizational state gate\n\nBefore version-sensitive organizational access, establish the exact current canonical representation, the observed owned execution contract and access authority. Discover materially relevant evidence just in time. Keep read and write authority distinct within the current representation.\n\nRecord current, unsupported or unknown for the affected scope with canonical revision, runtime identity, observation and actual evidence. Inspect unresolved effects and dependencies. Revalidate invalidated facts before dependent work.\n\nHold affected governed reads, writes and dependent effects when the runtime or active representation uses an earlier or unverified contract. Independently authorized recovery may inspect original evidence and establish eligible present facts under the current contract. Earlier representations are inactive evidence.\n\nAbsence of change records is normal when initial adoption has no organizational transformation and inspection supports that fact. It MUST NOT infer an old clean state, no prior effects or completed future change. Required missing change evidence stays unknown/pending; inspect current facts and obtain sufficient canonical evidence before affected access or adoption. Records lacking fields required by the current contract remain readable, but missing fields never establish current safety.\n\n### Organizational change policies and historical preservation\n\nDescriptors MUST distinguish policies equivalent to the following when relevant:\n\n| Disposition | Existing and future state treatment |\n| --- | --- |\n| Preserve | Existing state remains valid; do not transform it merely for uniformity |\n| Migrate | Transform affected active state and verify current applicable invariants before its next governed action |\n| Preserve historical evidence | Retain original attributed bytes separately from active state and record any authorized current interpretation separately |\n| Invalidate / rebuild | Stop reliance on an unreliable representation; reconstruct from canonical evidence/source under authority and verify before use |\n| Verify | Keep compatible representation and check the newly applicable invariant without unnecessary transformation |\n| Current representation | Create new state under the single applicable current verified representation and authority |\n\nPreserve original historical evidence and distinguish it from verified current facts. Reconstruct only materially relevant present state under current authority. Never use an earlier interpretation, schema or runtime as an active alternative.\n\n### Idempotent detection, concurrency and recovery\n\nOrganizational changes MUST be idempotently detectable. Before executing or retrying an action, inspect the canonical change phase/revision and actual facts, including effects outside version control. Already verified requirements are satisfied for a joining runtime only after relevant resulting facts and evidence are checked; already applied actions awaiting verification are verified or reconciled without replay. Reconcile discrepancy, missing records and unknown outcomes before repeating a non-idempotent effect. A canonical record or version label alone cannot prove unchanged actual state.\n\nConcurrent runtimes MUST NOT independently replay the same non-idempotent organizational effect. Before such effects, establish authoritative ownership/claim for the change and affected scope using an expected canonical revision plus conflict-safe publication, serialized execution or equivalent exclusive authority. Bind the actor, relevant action/scope and expected revision; recheck preconditions before effects. A claim file, atomic rename, isolated version control branch or local unmerged commit alone does not establish exclusive authority over shared external effects. Use existing version control/ref compare-and-swap or equivalent source-of-record controls where sufficient; no distributed lock manager, consensus, central service or scheduler is required. If exclusive authority cannot be established, block the contested effect.\n\nA losing stale revision/claim MUST fail without overwriting current facts. Preserve conflicting observations, inspect current state and reconcile ownership before retry or takeover. Distinct scopes may proceed concurrently only when independence and shared prerequisites are established. Abandoned claims require authorized recovery based on current effects, not timeout-based blind replay. Non-idempotent external effects require actual-state inspection or established retry-safe identity; unknown outcomes remain blocked. Link recovery/successor attempts to the same canonical change identity.\n\nAfter partial failure, the responsible actor MUST preserve previous verified organizational history and independent runtime checkpoints while canonically recording completed/failed actions, mixed observed state, unsafe domains and dependencies, remaining work, verification pending, blockers and recovery. A joining older or newer runtime reads this state, determines interpretation/compatibility and follows authorized reconciliation rather than assuming either clean version. Recovery inspects actual organizational facts, evaluates genuine restoration versus remediation/compensation, performs only authorized remaining actions, verifies resulting scope and updates canonical phase/evidence before affected work resumes. A private checkpoint rollback or repository revert alone does not establish organizational restoration.\n\nMigration evidence follows Evidence Compression and the existing evidence sufficiency gates: reuse durable commits, PRs, snapshots, test results and authoritative external observations for the precise facts they prove. One proof may support the change, ticket, transition and runtime satisfaction reference. Preserve a minimal identity-bound projection only when access, volatility or recovery requires it. Application evidence cannot stand in for target verification, and shape validation cannot prove authority, freshness, criterion truth or concurrency implementation.\n\n---\n\n### Installation identity, history and native configuration\n\nCurrent mutations require the applicable identity, origin and exact prior-state contract. Detect already-satisfied effects before replay. Serialize contested changes and recover only missing effects. A joining runtime verifies shared effects and updates its own local state. Missing required evidence blocks only dependent actions."]};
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
