'use strict';
const id = "external-delivery";
const definition = null;
const policy = {"detailRules":["### Organizational Continuous Delivery / Deployment\n\nAfter validating a change set, determine which effects must be applied.\n\nBefore application, also verify that deployment does not introduce avoidable recurring cost and that a free, local, open, or self-hosted alternative has been considered where appropriate.\n\nEffects may include:\n\n- merging documents;\n- updating repositories;\n- publishing websites;\n- changing configurations;\n- updating external systems;\n- communications;\n- activating processes;\n- organizational changes;\n- procurement or operational actions;\n- interventions in the physical world.\n\nAlways distinguish between:\n\n- `approved`;\n- `applied`;\n- `verified`.\n\nA change that is approved but not yet applied must not appear as the organization's actual state.\n\nA change that has been applied but not verified must remain explicitly pending verification.\n\n### Risk-based gates and approvals\n\nDo not require the same review level for every change.\n\nClassify change sets based at least on:\n\n- impact;\n- reversibility;\n- risk;\n- domain;\n- external exposure;\n- legal consequences;\n- financial consequences;\n- security consequences;\n- reputational consequences;\n- initial and recurring cost introduced;\n- ability to maintain or reduce operating cost toward zero.\n\nLow-risk, reversible, internal changes may be automatically validated and applied when policy allows.\n\nHigh-impact changes must require appropriate approvers.\n\nThe objective is to avoid both:\n\n- lack of governance;\n- **PR fatigue** caused by unnecessary human review.\n\n### Rollback and compensating actions\n\nDo not assume that every organizational change can be reversed with a simple rollback.\n\nFor purely documentary elements or controlled configurations, rollback may restore a previous state.\n\nFor actions that have already produced effects in the external world, **compensating actions** may be required.\n\nExamples of effects that cannot be undone by a simple repository revert include:\n\n- an email already sent;\n- a public communication already published;\n- a completed payment;\n- a signed contract;\n- an HR decision already applied;\n- a placed order;\n- a physical modification;\n- data already transmitted to a third party.\n\nFor each significant change set, evaluate:\n\n- reversibility;\n- rollback strategy;\n- possible compensating action;\n- restoration cost;\n- irreversible data or effects.\n\n### Drift detection and reconciliation\n\nAfter applying a change, verify when possible that actual state matches desired state.\n\nIf drift is detected:\n\n1. record it;\n2. identify the cause;\n3. determine whether the desired state remains valid;\n4. create or update the required ticket;\n5. reconcile the state when appropriate.\n\nOrganizational CI/CD does not end with merge or approval.\n\nIt ends when applied state has been verified or remaining discrepancies are explicitly tracked.\n\n---"]};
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
