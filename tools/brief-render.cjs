'use strict';
const path = require('node:path');
const fs = require('node:fs');
const {createHash} = require('node:crypto');
function render(directory, index, input) {
  const {visited, state, transitions, lifecycle} = input;
  const facets = new Set(input.facets);
  const recap = new Set(visited.flatMap(value => index.states[value] ?? []));
  const deep = new Set();
  const next = [];
  const orientation = [
    'Request ' + input.request + '.',
    'Recorded path: ' + (visited.length ? visited.join(' → ') : state) + '.',
    'Current state: ' + state + ' (' + lifecycle + ').'
  ];
  const rendered = new Map();
  function entityText(id,depth) {
    if(!rendered.has(id))rendered.set(id,renderEntity(id));
    const result=rendered.get(id);
    return typeof result==='string'?result:result[depth];
  }
  const renderEntity = id => {
    if (!/^[a-z][a-z0-9-]*$/.test(id) || !Object.hasOwn(index.entities,id)) throw Error('unknown_brief_entity');
    const file = path.join(directory, 'entities', id + '.js');
    const identity = 'sha256:' + createHash('sha256').update(fs.readFileSync(file)).digest('hex');
    if (identity !== index.entities[id]) throw Error('brief_entity_mismatch');
    const result=require(file).generate(input);
    if(typeof result!=='string'&&(!result||typeof result.lightText!=='string'||typeof result.deepText!=='string'))
      throw Error('brief_entity_result_invalid');
    return result;
  };
  const preamble=entityText('preamble','deepText');
  if(!preamble)throw Error('brief_preamble_unavailable');
  if (input.receipts.length) recap.add('classification');
  for (const id of recap) {
    const lightText = entityText(id,'lightText');
    if (lightText) orientation.push(lightText);
  }
  function add(label, ids) {
    for (const id of ids) deep.add(id);
    next.push(label + ' → ' + ids.join(', '));
  }
  if (transitions.queued_input) add('Queued prompt disposition', ['queued-input']);
  for (const subject of transitions.subjects) {
    for (const destination of subject.destinations) {
      if (destination.command !== 'record') continue;
      const ids = [...(index.states[destination.payload.state]??[]), 'state-transition'];
      if (subject.state === 'intake') ids.unshift('classification');
      if (destination.payload.knowledge) ids.push('governed-work');
      if (destination.prerequisites || destination.state === 'verification') ids.push('assertions');
      add((subject.subject ?? 'Initial classification') + ' → ' + destination.state + (destination.payload.phase && destination.payload.phase!==destination.state?' · '+destination.payload.phase:'') + ' · '+destination.payload.level, [...new Set(ids)]);
    }
  }
  if (state==='execution'||state==='verification'||transitions.finalize) add('Effect and completion evidence', ['effect-verification']);
  if (input.relatedTicket||input.publication||input.actions.ticket||facets.has('ticket_mutation')) add('Ticket validation and publication', ['ticket-publication']);
  add('Recover current state or an uncertain response', ['response-recovery']);
  if (state==='recovery') add('Reconcile interrupted or uncertain work', ['safe-recovery']);
  if (input.actions.interaction) add('Record a necessary user decision', ['interaction']);
  if (input.actions.input_assessment) add('Reconcile the current input across retained subjects', ['input-assessment']);
  if (['external_effect','repository_publication','deployment'].some(facet=>facets.has(facet))) add('External publication', ['external-delivery']);
  if (['credential_change','identity_sensitive','sensitive_effect'].some(facet=>facets.has(facet))) add('Credential scope and access', ['credential-boundary']);
  if (input.adoption||facets.has('technical_adoption')) add('Verify runtime adoption', ['adoption-readiness']);
  if (facets.has('destination_entry')) add('Validate the handoff on this installation before resuming', ['destination-intake']);
  if (facets.has('organizational_change')) add('Authorize the organizational change', ['organizational-change']);
  if (input.continuityDue||facets.has('handoff')) add('Preserve continuation and handoff', ['continuity-transfer']);
  if (input.pendingAssertions || input.actions.assertions?.length) add('Current assertion checks', ['assertions']);
  if (transitions.finalize && lifecycle === 'active' && !transitions.queued_input) add('Completion when eligible', ['finalization']);
  const details = [];
  for (const id of deep) {
    const deepText = entityText(id,'deepText');
    if (deepText) details.push(id + '\n' + deepText);
  }
  return {preamble,orientation:orientation.join('\n'),next:next.join('\n') || 'No direct transition is available. The next eligible prompt is an input event.',details};
}
module.exports = {render};
