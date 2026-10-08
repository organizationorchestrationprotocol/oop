'use strict';
const id = "effect-verification";
const definition = null;
const policy = {"detailRules":["### Execution and verification lifecycle\n\nFor each material action, the executing runtime or responsible human must distinguish intended effect, attempted execution, observed execution result, actually applied state, verification evidence, and verified outcome. Use the general transition rules and the change-set authorization gates; do not treat a successful command or artifact creation as proof of external effect. AI-created version control commits additionally require the per-operation precommit attribution check and postcommit actual-object verification under Machine owner identity and commit attribution before dependent publication; failed or unknown metadata keeps publication blocked without erasing actual effects.\n\n| Phase | Preconditions and observable evidence | Next action or completion |\n| --- | --- | --- |\n| Intended | Objective, target entities, authorized scope, expected effect, and proportionate verification criteria are known | Check authority, capabilities, dependencies, and relevant recovery before attempting effects |\n| Attempted | An action was actually issued, with relevant time and causal reference | Record its observed result; unknown outcome remains unknown |\n| Observed result | Response, artifact, acknowledgment, error, or timeout is recorded | Determine actual applied state using appropriate evidence rather than assuming effect from response alone |\n| Applied, pending verification | Relevant entities or systems show the intended effect, fully or explicitly partially | Verify against criteria; distinguish observed application from verified success |\n| Verified outcome | Evidence confirms the intended or explicitly revised authorized result | Record criteria, evidence, affected entities, and remaining tracked consequences; evaluate the ticket gate |\n| Failed, uncertain, or discrepant | Execution fails, actual effects are unclear, criteria fail, or drift appears | Inspect effects, persist the discrepancy, and select authorized recovery or a blocker |\n| Recovery or reconciliation | Current facts and authorized corrective, rollback, or compensating actions are known | Perform only appropriate recovery, then verify the resulting state before claiming success |\n\nConfirm the intended target with the smallest relevant observation and revalidate changed targets or state. Limit listings, logs, diagnostics and error output before model input and preserve confidentiality. Verify through the supported entry point or a validated equivalent. Distinguish access, tool, verification setup and subject failures. Verification must identify what was checked, the relevant observation time, evidence source, expected result, and actual result at detail proportionate to risk. Evidence that is unavailable, outdated for the current action, or contradicted cannot support a successful transition. For a simple local reversible change, inspecting the result and recording a concise criterion may suffice; do not require a separate elaborate record or indiscriminate human gate.\n\nWhen no reliable observation of an external effect is available, keep verification pending with a follow-up owner and next check condition. A timeout or missing acknowledgment is not proof that the action had no effect. Preserve existing retry-safety safeguards and check actual effects before another attempt. Verification failure returns work to remediation or an explicit blocker, not completed status.\n\nWhen appropriate, apply the principles of Continuous Integration and Continuous Delivery/Deployment to the organization.\n\n**Organizational CI** verifies that a proposed change is coherent with the rest of the organization before it is considered ready for application.\n\n**Organizational CD** governs the transition from approved state to actually applied state across systems, documents, channels, and the physical world.\n\n### Failure propagation and informed retry\n\nApply Core's No Silent Failed Check to execution/verification wrappers and transitions. Failed or uncertain checks require inspection of actual effects, repair/reconciliation where possible and already-authorized autonomous recovery; applied/pending verification remains distinct from verified.\n\nNo Retry Without New Information: before retrying, inspect actual state/effects and establish a materially changed input, observed state, configuration, authority, capability, environment, dependency, previous effect, evidence or external condition. The runtime MUST NOT repeat an identical failed attempt without such new information. Preserve existing external-effect safeguards; a retry-safe identifier does not justify an unchanged retry storm."]};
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
