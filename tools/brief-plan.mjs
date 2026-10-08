import {readFileSync} from 'node:fs';
import {renderPreamble} from './brief-preamble.cjs';

const states = {
  intake:['request-input'], inquiry:['inquiry'], planning:['planning'],
  execution:['execution'], verification:['verification'], recovery:['recovery']
};

const definitions = {
  'request-input':['The request has an accepted input.', 'Interpret the current input and establish the objective, effective scope and authority.'],
  inquiry:['The request has a recorded inquiry phase.', 'Verify the relevant facts and answer within the recorded scope.'],
  planning:['The request has a recorded planning phase.', 'Identify the work item, scope, dependencies and authorization. For G2 through G4, record the Super KP and specialist meeting, draft and review the plan, then ask for the owner decision on that exact version. Record the decision separately from the request for approval. Retain revision feedback and revisit the meeting when scope, risk or applicable perspectives change.'],
  execution:['The request has a recorded execution phase.', 'Carry out authorized steps and record the actual effects and evidence.'],
  verification:['The request has a recorded verification phase.', 'Compare the actual outcome with the agreed criteria and independently observe required published results.'],
  recovery:['The request has a recorded recovery phase.', 'Reconcile attempted actions, partial effects and missing evidence before choosing how to continue.']
};

function entitySource(id, definition, policy) {
  return "'use strict';\nconst id = "+JSON.stringify(id)+";\nconst definition = "+JSON.stringify(definition ?? null)+";\nconst policy = "+JSON.stringify(policy ?? null)+";\n"+generate.toString()+"\nmodule.exports = {generate};\n";
}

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

export function briefArtifacts({document, contracts, sourceBinding, preamble, hash}) {
  const rows = [...document.matchAll(/^\| (G[0-4]) — [^|]+\| ([^|]+) \|/gm)];
  if (rows.length!==5) throw Error('Incomplete canonical governance gradient');
  const previous = Object.fromEntries(rows.map(([,level,text])=>[level,text.trim().split(/\. (?:Before|Use) /)[0].replace(/;.*$/,'')]));
  const rules = (...ids) => ids.map(id=>{
    const clause=contracts.find(entry=>entry.contract.id===id);
    if (!clause) throw Error('Missing brief clause: '+id);
    return clause.contract.semantic_clause.trim();
  });
  const entities = {
    ...definitions,
    classification:{levels:previous,rules:rules('OOP-request-discovery')},
    'governed-work':{rules:rules('OOP-knowledge-procedure','OOP-knowledge-profiles')},
    'effect-verification':{detailRules:rules('OOP-effect-verification')},
    'ticket-publication':{detailRules:rules('OOP-ticket-lifecycle')},
    'safe-recovery':{detailRules:rules('OOP-asynchronous-recovery')},
    'external-delivery':{detailRules:rules('OOP-controlled-delivery')},
    'credential-boundary':{detailRules:rules('OOP-scoped-credentials')},
    'adoption-readiness':{detailRules:rules('OOP-installation-layout')},
    'organizational-change':{detailRules:rules('OOP-organizational-change')},
    'continuity-transfer':{detailRules:rules('OOP-portable-transfer','OOP-handoff-durability')},
    'destination-intake':{detailRules:rules('OOP-destination-intake','OOP-continuation-entry')},
    'state-transition':null,
    'response-recovery':null,
    'input-assessment':null,
    interaction:null,
    'queued-input':null,
    finalization:null,
    assertions:{rule:preamble.assertions}
  };
  const path = 'dist/brief/';
  const generated = Object.entries(entities).map(([id,value])=>{
    const content=entitySource(id, Array.isArray(value)?value:null, Array.isArray(value)?null:value);
    return {path:path+'entities/'+id+'.js',content};
  });
  const renderer=readFileSync(new URL('./brief-render.cjs',import.meta.url),'utf8').replace(/\r\n/g,'\n');
  const preambleClauses={
    brief_entry:['capability-lifecycle'],
    user_messages:['transitions-routing'],
    brief_interaction:['enforcement-autonomy'],
    brief_continuity:['continuity-reserve','portable-transfer'],
    brief_operations:['capability-lifecycle'],
    brief_alignment:['request-discovery'],
    brief_safeguards:['universal-kernel'],
    assertions:['transitions-routing']
  };
  if(Object.keys(preamble).length!==Object.keys(preambleClauses).length)
    throw Error('Incomplete reviewed preamble source map');
  const sources=Object.fromEntries(Object.entries(preamble).map(([key,text])=>{
    const clauses=preambleClauses[key].map(id=>{
      const clause=contracts.find(entry=>entry.contract.id==='OOP-'+id)?.contract;
      if(!clause)throw Error('Missing preamble clause: '+id);
      return clause;
    });
    const referenced=clauses.map(clause=>clause.semantic_clause).join('\n');
    for(const sentence of text.split(/(?<=[.!?])\s+/))
      if(sentence&&!referenced.includes(sentence))throw Error('Preamble text outside the reviewed source: '+key);
    return [key,clauses.map(({id,source})=>({contract:id,...source}))];
  }));
  const preambleContent=["'use strict';",'const source_binding = '+JSON.stringify(sourceBinding)+';',
    'const rules = '+JSON.stringify(preamble)+';', 'const sources = '+JSON.stringify(sources)+';',
    renderPreamble.toString(), 'function generate(input) { return renderPreamble(input.preambleInput,rules); }',
    'module.exports = {generate,source_binding,rules,sources};',''].join('\n');
  generated.push({path:path+'entities/preamble.js',content:preambleContent});
  const index={format:1,source_binding:sourceBinding,states,renderer:hash(renderer),
    entities:Object.fromEntries(generated.map(({path,content})=>[path.split('/').at(-1).slice(0,-3),hash(content)]))};
  return [{path:path+'index.json',content:JSON.stringify(index)+'\n'},
    {path:path+'render.js',content:renderer},...generated];
}
