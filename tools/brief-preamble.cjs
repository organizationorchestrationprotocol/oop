'use strict';
function renderPreamble({chat,message,responseId,header},rules){
  const instructions=message.instructions;
  const guidance=message.tool_instructions;
  const language=message.presentation?.language;
  const responseLanguageRule=language
    ? 'You MUST use '+language+' in every user-facing message unless an explicit user instruction selects another language for that response.'
    : 'Resolve the user-facing language under the bootstrap policy. Ask the user which language to use if authorized settings do not resolve it.';
  const layer=(title,status,entries,canonical=false)=>{
    const active=(entries??[]).filter(record=>record.status==='active');
    const lines=[title,'Layer status: '+(status??'unavailable')+'.'];
    for(const rule of active){
      lines.push('- '+rule.text+(rule.applies_to?' (Scope: '+rule.applies_to+')':'')+
        (canonical&&rule.canonical_ref?' (Operations reference: '+rule.canonical_ref+')':''));
    }
    if(!active.length)lines.push('No active rules were supplied for this layer.');
    return lines.join('\n');
  };
  return [
    [header,'Session: '+chat+' | Response: '+responseId+
      ' | Adopted source: '+(message.source_binding?.source_identity??'unavailable')].join('\n'),
    'MANDATORY RUNTIME INSTRUCTIONS\n'+rules.brief_entry+'\n'+rules.brief_safeguards,
    ['LANGUAGE AND USER-FACING WORDING',
      responseLanguageRule,
      'Write internal documents, operational instructions and canonical Operations content in English. Preserve exact evidence and technical literals.',
      rules.user_messages].join('\n'),
    'NECESSARY USER INPUT AND ISUIR\n'+rules.brief_interaction,
    'CONTINUITY AND HANDOFF\n'+rules.brief_continuity,
    'OPERATIONS AND ORGANIZATION\n'+rules.brief_operations+'\n'+rules.brief_alignment+'\n'+
      (message.workspace?.operations?'Operations path: '+message.workspace.operations+'.\n':'')+
      layer('Organization rules',instructions?.layers?.organization,instructions?.organization,true),
    layer('WORKSPACE RULES',instructions?.layers?.workspace,instructions?.workspace),
    layer('RUNTIME AND TOOL RULES',guidance?.status,guidance?.instructions)
  ].join('\n\n');
}

module.exports={renderPreamble};
