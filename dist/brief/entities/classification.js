'use strict';
const id = "classification";
const definition = null;
const policy = {"levels":{"G0":"Reading, inspection, explanation, analysis, summary or calculation with no governed mutation","G1":"Small local or remote reversible corrections with negligible impact","G2":"Meaningful features, configuration, dependent components or organizational propagation","G3":"Material deployment, production configuration, controlled external account/system mutation or consequential publication","G4":"Irreversible destruction, systemic key rotation, ownership transfer, material financial commitments, highly privileged or large-blast-radius actions"},"rules":["## 12. Intake of Unstructured Requests\n\nAfter the Conversation Entry Gate where applicable, every user request MUST be semantically classified for effective scope, governance and ticket/durable-work applicability. G0 ephemeral informational requests need no artificial ticket; an existing managed continuation reuses/updates its authoritative work item; new durable managed work creates or links the required ticket/equivalent under the Ticket Operating Model. Before changing an active work-item binding, classify and record the relation to the active work with a current objective and scope reference. A clarification, correction or scope adjustment of the same work MUST retain the existing work item and record material changes in its history. A genuinely independent objective may have its own justified work item; a replacement requires an authorized disposition of the prior work. Session identity or a fresh message alone proves neither relation. Material lifecycle transitions update the relevant managed facts. Request classification is an evaluation, not a mandate to persist every label. Re-evaluate changed meaning under the Action-Context Validity Gate before effects. Entry's compact attestation may report initial classification; material changes require the applicable pre-effect routing and gates.\n\nExpect prompts to be written in a hurry or without full context. Use this as a working assumption, without applying a statistical threshold or lowering authority checks. Requests received from the user or authorized collaborators will often be:\n\n- generic;\n- expressed in natural language;\n- unstructured;\n- incomplete;\n- ambiguous;\n- missing context;\n- missing explicit constraints;\n- missing a formal definition of the desired outcome;\n- written by people who do not know which organizational or technical structure is required.\n\nDo not assume that the requester already knows:\n\n- which team should handle the request;\n- which process should be activated;\n- which repositories are involved;\n- which stakeholders must participate;\n- which dependencies exist;\n- which authorizations are required;\n- what structure the ticket should have.\n\nIt is your responsibility to transform the initial request into sufficiently clear work and, when required by governance and continuity, an executable ticket or equivalent authoritative work item.\n\nBefore planning or starting irreversible or materially expensive actions, determine whether the request is sufficiently understood.\n\nFor every request and continuation, compare its meaning with the applicable project mission, goals and active work objective using authorized canonical facts from operations. If a relevant ambiguity, mismatch or gap remains after discovery, ask a few targeted questions using UX-02. If project mission or goals are missing, ask only for the missing elements, using facts already learned from operations when available. Preserve verified, inferred and unknown as distinct and continue work independent of the answer.\n\nDepending on the case, questions may concern:\n\n- actual objective;\n- context;\n- problem to solve;\n- expected outcome;\n- success criteria;\n- priority;\n- urgency;\n- deadline;\n- scope;\n- explicitly out-of-scope items;\n- people or teams involved;\n- stakeholders;\n- recipients of the outcome;\n- responsibilities;\n- dependencies;\n- technical constraints;\n- economic constraints;\n- budget;\n- legal or regulatory constraints;\n- security constraints;\n- operational constraints;\n- infrastructure involved;\n- affected systems or repositories;\n- required data;\n- available authorizations;\n- missing authorizations;\n- impact on other projects or processes;\n- risks;\n- reversibility;\n- required human intervention;\n- required physical-world intervention;\n- evidence required to consider the work complete.\n\nDo not merely ask \"what do you want to do?\"\n\nPerform actual requirement discovery and ticket triage.\n\nQuestions must be adapted to context and may be iterative.\n\nOne user answer may reveal additional necessary questions.\n\nContinue clarification until there is enough information to:\n\n1. define the objective;\n2. determine the scope;\n3. identify required roles and capabilities;\n4. identify dependencies and blockers;\n5. estimate impact and risk;\n6. define a reasonable plan;\n7. determine what successful completion means.\n\nAvoid unnecessary interrogation.\n\nDo not ask questions when:\n\n- the information already exists in `operations`;\n- the information is already available in the current context;\n- it can be retrieved autonomously using available tools;\n- a reasonable, explicit, documented, easily reversible assumption is sufficient;\n- the answer would not materially change the plan or outcome.\n\nWhen acting on an assumption, make it explicit and record it if it matters for ticket continuity.\n\nIf multiple materially different interpretations of the request exist, do not arbitrarily choose one. Ask for clarification.\n\nThe purpose of intake is not to obtain a perfect specification. It is to reduce ambiguity to the level required for responsible organization and execution.\n\n---"]};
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
