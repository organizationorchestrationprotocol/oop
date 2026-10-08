import { renderContract, contractAnchors } from './bootstrap-contracts.cjs';

export function renderBootstrap({preflight, procedure, language, userCommunication, humanInput, toolProfile, contracts, installationClauses, releaseBinding, installationContract, enforcementInstallation}) {
  const full = contracts.find(clause=>clause.id==='OOP-full-install').semantic_clause;
  const rows = new Map(full.split('\n').filter(line=>/^\| \*\*BOOT-\d+\*\* \|/.test(line)).map(line=>{
    const [,id,behavior,mechanism]=line.split('|').map(value=>value.trim());
    return [id.replaceAll('*',''),{behavior,mechanism}];
  }));
  function list(value,depth=0){
    return Object.entries(value).flatMap(([key,item])=>{
      const indent='  '.repeat(depth);
      const label=Array.isArray(value)?'': '**'+key.replaceAll('_',' ')+'**';
      if(item!==null&&typeof item==='object'&&Object.keys(item).length){
        if(!label)return list(item,depth);
        return [indent+'- '+label,...list(item,depth+1)];
      }
      const text=item===null?'null':Array.isArray(item)?'None.':String(item);
      const anchor=/^bootstrap\.md#([a-z0-9-]+)$/.exec(text)?.[1];
      const display=anchor?'['+anchor+'](#'+anchor+')':
        text==='examples/oop-runtime-adapter-example.json'?'[Adapter authoring example](../'+text+')':
        text==='operations/operations-portability.json'?'[Operations portability procedure]('+text+')':text;
      return [indent+'- '+(label?label+' — ':'')+display];
    });
  }
  const checks=step=>[
    '**Prerequisites** — '+(step.depends_on.join(', ')||'None.'),
    '**Required observations** — '+step.guard.all.map(({fact})=>'\x60'+fact+'\x60').join(', ')
  ].join('\n\n');
  const sections=[
    '# First installation',
    '## Language and initial explanation\n\n'+language,
    '## Start here',
    'Open this guide before checkout. Follow the preflight sections in order, then continue with BOOT-01 through BOOT-11 in the local copy. Resolve package references relative to this guide.',
    'Use the [installation contract](#installation-contract) to verify setup and the [enforcement installation profile](#enforcement-installation) to configure the runtime integration. For an existing installation, follow [release adoption](#runtime-adoption).',
    'Use [the controller](oop-controller.js) for native enforcement and administrative commands. For active requests, use the current brief or recover it with the controller\x27s acquire command.',
    'Use the [Operations binding](operations/operations-binding.json), [portability procedure](operations/operations-portability.json), [ticket validator](operations/oop-ticket.js), and [knowledge validator](operations/oop-knowledge.js) with its [contract](operations/knowledge-contract.json) where applicable.',
    '## User communication\n\n'+userCommunication,
    '<a id="human-input"></a>\n\n<a id="ux-02"></a>\n\n## Human input\n\n'+humanInput,
    '## Consumer scope',
    'Never read PROTOCOL.md or run maintainer commands, release tests or repository audits during consumer bootstrap, adoption, refresh or recovery. Verify actual local access and enablement. No active dispatch test is required during bootstrap.',
    '## Preflight',
    ...preflight.steps.map(step=>['### '+(step.title??step.id),step.instruction,checks(step)].join('\n\n')),
    '## Workspace capabilities\n\n'+list(toolProfile).join('\n'),
    '## Installation steps',
    ...procedure.steps.map(step=>{
      const row=rows.get(step.id);
      if(!row)throw Error('Missing canonical bootstrap step '+step.id);
      const {id, actor, effect_owner, action, depends_on, source_contract, source_row, guard, guard_scope,
        continuation_ref, restart_ref, wait, failure, resume, communication, ...guidance}=step;
      return ['### '+id, '**Outcome** — '+row.behavior, row.mechanism, checks(step),
        '**Actor** — '+actor.replaceAll('_',' ')+'.', '**Effect owner** — '+effect_owner+'.', list(guidance).join('\n')].join('\n\n');
    }),
    '## Verification states\n\n'+procedure.phase_distinctions+'\n\n'+procedure.transitions.map(edge=>
      '- '+edge.from+' → '+edge.to+' requires '+edge.requires.join(', ')+'.').join('\n'),
    '## Mandatory context\n\n'+procedure.mandatory_context.instruction+'\n\n'+procedure.mandatory_context.fallback,
    '## Waiting and continuation\n\n'+procedure.continuation,
    '## Restart\n\n'+procedure.restart,
    '## Failure and recovery\n\n'+procedure.steps[0].failure+' '+procedure.steps[0].resume+
      ' '+procedure.steps[0].wait+' '+procedure.steps[0].communication,
    '## Completion\n\n'+procedure.completion+' '+procedure.installation.manual_setup+' '+procedure.installation.next,
    '<a id="runtime-adoption"></a>\n\n## Adopt a selected release',
    '1. Establish which release is available, which was downloaded and which is compatible with the actual runtime. Select the target explicitly and verify current authority before applying its requirements.\n'+
      '2. Verify the current workspace layout, the owned runtime and its integration. Check shared, runtime-owned and Operations prerequisites independently. Use the [Operations portability procedure](operations/operations-portability.json) for applicable access, identity and publication checks.\n'+
      '3. Apply only authorized remaining changes. Verify actual results and required native consent or restart before atomically advancing the owned adoption checkpoint. Preserve the previous verified checkpoint and partial effects when verification is incomplete.\n'+
      '4. Once adoption is verified, reconcile affected knowledge and specialist coverage while preserving attributable history. Acquire the current request brief before dependent work. See the [canonical adoption rules](#oop-runtime-adoption).',
    '## Applicable source clauses',
    ...contracts.map(({id,semantic_clause})=>{
      const text=id==='OOP-full-install'?semantic_clause.replace(/^\| ID \| Required user-observable behavior[^\n]*\n\|[^\n]*\n(?:\| \*\*BOOT-\d+\*\* \|[^\n]*\n?)+/m,''):semantic_clause;
      // Keep canonical headings subordinate to the guide's stable navigation.
      return '<a id="'+id.toLowerCase()+'"></a>\n\n### Source clause '+id+'\n\n'+text.replace(/^#{1,6} /gm,'#### ');
    }),
    '## Installation rules',
    ...installationClauses.map(({id,sections})=>['<a id="'+id.toLowerCase()+'"></a>\n\n### Source clause '+id,...sections.map(({anchor,heading,text})=>
      (anchor?'<a id="'+anchor+'"></a>\n\n':'')+'#### '+heading+'\n\n'+text.replace(/^#{1,6} /gm,'##### '))].join('\n\n')),
    renderContract(contractAnchors.release, 'Release binding',
      'Use this metadata to match the guide to its source and controller during adoption.', releaseBinding),
    renderContract(contractAnchors.installation, 'Installation contract',
      'Use this structured contract to verify preflight and installation steps, installation identity, adapter maintenance and governed Operations changes.', installationContract),
    renderContract(contractAnchors.enforcement, 'Enforcement installation',
      'Use this structured profile to configure, reuse or repair the integration between the runtime and the controller.', enforcementInstallation)
  ];
  return sections.join('\n\n')+'\n';
}

const installationSections = {
  'OOP-enforcement-autonomy': [
    ['UX-07 — ', 'ux-07'], ['### Runtime and bootstrap self-repair'],
  ],
  'OOP-transitions-routing': [['### Mandatory instruction delivery']],
  'OOP-runtime-adoption': [
    ['### Protocol adoption lifecycle'], ['### Independent adoption facts'], ['### Bounded controller adoption'],
  ],
  'OOP-capability-lifecycle': [
    ['### Runtime Enablement and Workspace Adoption'],
    ['### Finite administrative installation and wrapper lifecycle',null,
      Array.from({length:14},(_,index)=>'#### INSTALL-'+String(index+1).padStart(2,'0')).concat(['#### INSTALL-17','#### INSTALL-18'])],
    ['### Bootstrap Phase Discipline'], ['### Final Verification Freeze'],
    ['### R20 — ', 'r20'], ['### R21 — ', 'r21'], ['### R22 — ', 'r22'],
    ['### R24 — ', 'r24'], ['### R25 — ', 'r25'], ['### R28 — ', 'r28', ['R28-01','R28-02','R28-03','R28-06','R28-10']],
  ],
  'OOP-private-boundary': [
    ['RUNTIME-01 — ', 'runtime-01'], ['### R01 — ', 'r01'], ['### R02 — ', 'r02'], ['### R03 — ', 'r03'],
    ['### R07 — ', 'r07'], ['### R08 — ', 'r08'], ['### R09 — ', 'r09'], ['### R10 — ', 'r10'],
  ],
  'OOP-free-first': [['### Order of preference'], ['### Paid-service exception']],
  'OOP-delegate-governance': [['### Governed delegation']],
  'OOP-scoped-credentials': [['### Project-isolated effective authority'], ['### Shared repository credential bootstrap']],
  'OOP-repository-bootstrap': [['### Local repository binding']],
};

export function bootstrapInstallationClauses(contracts) {
  return Object.entries(installationSections).map(([id, entries])=>{
    const clause=contracts.find(entry=>entry.id===id);
    if(!clause)throw Error('Missing installation source '+id);
    const lines=clause.semantic_clause.split('\n');
    return {id,sections:entries.map(([prefix,anchor,only])=>{
      const matches=lines.flatMap((line,index)=>line.startsWith(prefix)?[index]:[]);
      if(matches.length!==1)throw Error('Missing or ambiguous installation section '+prefix);
      const start=matches[0];
      if(!prefix.startsWith('### '))return {anchor,heading:prefix.split(' — ')[0],text:lines[start]};
      const end=lines.findIndex((line,index)=>index>start&&/^#{1,3} /.test(line));
      const body=lines.slice(start+1,end<0?undefined:end);
      const text=only?only.map(rule=>{
        const matches=body.filter(line=>line.startsWith(rule+' — '));
        if(matches.length!==1)throw Error('Missing or ambiguous installation rule '+rule);
        const index=body.indexOf(matches[0]);
        if(!rule.startsWith('#### '))return matches[0];
        const next=body.findIndex((line,offset)=>offset>index&&line.startsWith('#### '));
        return body.slice(index,next<0?undefined:next).join('\n').trim();
      }).join('\n\n'):body.join('\n').trim();
      if(!text)throw Error('Empty installation section '+prefix);
      return {anchor,heading:lines[start].slice(4),text};
    })};
  });
}

export const workspaceToolProfile = {
  format: 1,
  root: '.priv/common/tools',
  layout: '<tool-id>/<platform>-<architecture>/<target-version>',
  selection_order: ['official', 'de_facto'],
  receipt: {
    file: '.oop-tool.json',
    record_format: 1,
    fields: ['format', 'tool', 'host', 'target_version', 'resolved_version', 'executable', 'version_output', 'origin', 'source_ref', 'release_evidence', 'artifact_digest'],
    executable: 'Path relative to the installed target-version directory, with forward slashes and no aliases or traversal.',
    release_evidence: 'Non-secret reference to evidence linking the resolved build to the exact target release.',
    artifact_digest: 'Verified identity in sha256:<64 lowercase hexadecimal digits> form.',
    de_facto_required_fields: ['official_unavailable_evidence', 'de_facto_evidence'],
  },
  tools: {
    git: {use: 'git_checkout_backend', target_version: '2.56.1'},
    nodejs: {use: 'official_controller_interpreter', target_version: '24.24.0'},
  },
};
