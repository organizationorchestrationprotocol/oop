'use strict';
// Producer-only extraction. Consumers receive the bound texts in the distribution.
function extractMandatorySource(document) {
  const normalized=document.replace(/\r\n/g,'\n'),texts={};
  const runtime=normalized.indexOf('# Rules for the runtime\n'),maintainer=normalized.indexOf('# Rules for the maintainer\n');
  if(runtime<0||maintainer<=runtime)throw Error('Mandatory source role boundary unavailable');
  const source=normalized.slice(runtime,maintainer);
  for(const key of ['oop','profiles']){
    const begin='<!-- OOP mandatory source: '+key+' begin -->\n',end='\n<!-- OOP mandatory source: '+key+' end -->';
    if(source.split(begin).length!==2||source.split(end).length!==2)throw Error('Missing or duplicate mandatory source: '+key);
    const text=source.split(begin)[1].split(end)[0];
    if(!text.trim()||text!==text.trim())throw Error('Invalid complete mandatory source: '+key);
    texts[key]=text;
  }
  const assertionHeading='**SP-06 assertions — Required verification and history.** ';
  const assertionRules=texts.oop.split('\n').filter(line=>line.startsWith(assertionHeading));
  if(assertionRules.length!==1)throw Error('Missing or duplicate mandatory assertion instructions');
  texts.assertions=assertionRules[0].slice(assertionHeading.length);
  const wordingHeading='**User-facing wording.** ';
  const wordingRules=texts.oop.split('\n').filter(line=>line.startsWith('**R16 — ')&&line.includes(wordingHeading));
  if(wordingRules.length!==1||wordingRules[0].split(wordingHeading).length!==2)throw Error('Missing or duplicate mandatory user wording');
  texts.user_messages=wordingRules[0].split(wordingHeading)[1];
  const delivery=source.split('\n').filter(line=>line.startsWith('R28-10 — '));
  const brief=delivery.length===1&&delivery[0].match(/\*\*Mandatory brief entry\.\*\* (.+) \*\*Brief pointer\.\*\* (.+) \*\*Brief Operations\.\*\* (.+)$/);
  if(!brief)throw Error('Missing mandatory brief rules');
  [,texts.brief_entry,texts.brief_pointer,texts.brief_operations]=brief;
  const lines=source.split('\n');
  const controllerPreambles=lines.filter(line=>line.startsWith('R28-04 — ')).flatMap(line=>line.match(/\*\*Controller message preamble\.\*\* (.+)$/)?.slice(1)??[]);
  if(controllerPreambles.length!==1)throw Error('Missing or duplicate controller message preamble');
  texts.controller_message=controllerPreambles[0];
  const selectLine=(prefix)=>{
    const matches=lines.filter(line=>line.startsWith(prefix));
    if(matches.length!==1)throw Error('Missing or duplicate preamble source: '+prefix);
    return matches[0];
  };
  texts.brief_alignment=selectLine('For every request and continuation, compare its meaning with the applicable project mission, goals and active work objective');
  const kernel=selectLine('R28-11 — Universal kernel.');
  texts.brief_safeguards=[
    'Respect instruction precedence',
    'Distinguish delivery, acquisition',
    'Resolve uncertain effects before retry'
  ].map(prefix=>{
    const clause=kernel.split(/(?<=[.!?]) /).find(item=>item.startsWith(prefix));
    if(!clause)throw Error('Missing recurring safeguard: '+prefix);
    return clause;
  }).join(' ');
  const interaction=source.split('\n').filter(line=>line.startsWith('UX-02 — '));
  if(interaction.length!==1)throw Error('Missing or duplicate structured interaction instructions');
  texts.brief_interaction=interaction[0].slice('UX-02 — '.length);
  const reserve=source.split('### Hard Continuity Reserve\n');
  if(reserve.length!==2)throw Error('Missing or duplicate continuity reserve instructions');
  const [reserveRules,handoff]=reserve[1].split('### Handoff triggers and Continuity Decision Contract\n\n');
  if(!handoff)throw Error('Missing continuity decision instructions');
  texts.brief_continuity=reserveRules.trim()+'\n\n'+handoff.split('\n\n')[0];
  const begin='<!-- OOP upgrade guidance: begin -->',end='<!-- OOP upgrade guidance: end -->';
  if(source.split(begin).length!==2||source.split(end).length!==2)throw Error('Missing or duplicate upgrade guidance');
  const upgrade=source.split(begin)[1].split(end)[0];
  if(!upgrade.trim()||upgrade!==upgrade.trim())throw Error('Invalid upgrade guidance');
  texts.upgrade=upgrade;
  const recurring=['brief_entry','user_messages','brief_interaction','brief_continuity','brief_operations','brief_alignment','brief_safeguards'];
  const additional=recurring.flatMap(key=>texts[key].split(/\n\n/)).filter(text=>!texts.oop.includes(text));
  if(additional.length)texts.oop+='\n\n'+additional.join('\n\n');
  return texts;
}
module.exports={extractMandatorySource};
