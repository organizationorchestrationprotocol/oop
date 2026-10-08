'use strict';

function presentationPolicy(configuration) {
  const selection=configuration?.response_language;
  let language;
  if(selection?.basis==='workspace_selection'&&typeof selection.evidence==='string'&&
    selection.evidence.trim().length>0&&selection.evidence.length<=512&&
    typeof selection.tag==='string'&&selection.tag.length<=96) {
    try { [language]=Intl.getCanonicalLocales(selection.tag); } catch {}
  }
  return {
    status:language?'selected':'unresolved',
    ...(language?{language}:{}),
    channels:'Additional context, codes and structured native responses are operational data. Use the effective response language for user-facing explanations. Preserve exact original evidence and literals.',
    style:'Use short plain sentences. Omit the protocol name and rule codes. Explain outcome, reason and next action. Use lists for multiple items, text diagrams for short flows and accessible flat boxes and arrows for complex branches, with a text equivalent.',
    authoring:'Write operational instructions and canonical Operations content in English. Verify language against the exact content before publication.'
  };
}

module.exports={presentationPolicy};
