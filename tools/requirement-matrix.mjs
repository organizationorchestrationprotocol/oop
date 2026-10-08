// Producer-only source inventory and explicit semantic-review ledger.
// Structural coverage is not semantic equivalence or installed conformance.
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {protocolSource} from './acceptance-inputs.mjs';
import {closure} from './reference-engine.mjs';
import {modules,spans} from './release-plan.mjs';
import {writeEvidence} from './prune-artifacts.mjs';
const identity=x=>'sha256:'+createHash('sha256').update(x).digest('hex');
const pending=question=>({status:'not_verified',question});
const paths=[
  ['event_adaptation','delegated','tools/templates/oop-request-adapter.js','Actual documented host operations require a completed runtime-owned decoder; no native coverage is supplied.'],
  ['framework_observation','implemented','tools/runtime-observations.cjs','Scoped local binding/checkpoint/maintenance observations only; external authority is not acquired here.'],
  ['framework_rendering','implemented','tools/runtime-rendering.cjs','Declared rendering and diagnostic mechanism; actual native delivery/prevention is not verified.'],
  ['controller_evaluation','implemented','tools/enforcement-engine.mjs','Deterministic binding/predicate checks only; authenticated external facts and semantic residuals remain delegated.'],
  ['session_coordination','implemented','tools/runtime-coordination.cjs','Private runtime cache and local coordination; no organizational or permission authority.'],
  ['runtime_obligations','delegated','PROTOCOL.md','The active authorized runtime interprets applicable complete clauses; comprehension is not verified by this ledger.'],
  ['authoritative_systems','not_verified','tools/enforcement.md','Actual systems, supported conditional effects, independent observers and effective permissions depend on adopted scope.'],
].map(([path,status,reference,limitation])=>({path,status,reference,limitation,evidence_status:'not_verified'}));

// Every nonblank source line belongs to one exact block, including explanatory
// material. Paragraphs, individual list/table rows and fenced examples retain
// their text and exceptions. No keyword algorithm decides normative meaning.
export function sourceBlocks(source){
  const lines=source.split('\n'),blocks=[];let start=null,kind=null,fenced=false;
  const flush=end=>{if(start!==null)blocks.push({start:start+1,end:end+1,kind,text:lines.slice(start,end+1).join('\n')});start=null;kind=null;};
  for(let i=0;i<lines.length;i++){
    const line=lines[i];
    if(/^\s*```/.test(line)){if(!fenced){flush(i-1);start=i;kind='example';fenced=true;}else{fenced=false;flush(i);}continue;}
    if(fenced)continue;
    if(!line.trim()){flush(i-1);continue;}
    const next=/^#{1,6}\s/.test(line)?'heading':/^\|/.test(line)?'table_row':/^\s*(?:[-*]|\d+\.)\s/.test(line)?'list_item':/^---+$/.test(line)?'separator':'paragraph';
    if(next!=='paragraph'||kind!=='paragraph'){flush(i-1);start=i;kind=next;if(['heading','table_row','separator'].includes(next))flush(i);}
    else if(start===null){start=i;kind=next;}
  }
  flush(lines.length-1);return blocks;
}

export function buildRequirementMatrix(document){
  const source=protocolSource(document),lines=source.split('\n');let heading='Document';
  const offset=document.replaceAll('\r\n','\n').split('\n').indexOf('# Rules for the runtime');
  const routes=new Map(modules.map(m=>[m.id,{status:'candidate_module_allocation',facets:m.facets,dependency_closure:closure(modules,[m.id])}]));
  const rows=sourceBlocks(source).map(block=>{
    if(block.kind==='heading')heading=block.text;
    const span=spans.find(s=>s.start<=block.start&&s.end>=block.end);
    if(!span)throw Error('Source block crosses an unreviewed allocation boundary');
    const locator=`lines:${block.start<=2?block.start:block.start+offset}-${block.end<=2?block.end:block.end+offset}`;
    return {id:'REQ-'+identity(locator+'\n'+block.text).slice(7,27),source:{path:'PROTOCOL.md',locator,logical_start:block.start,logical_end:block.end,identity:identity(block.text)},
      contract:span.id,module:span.module,section:heading,kind:block.kind,source_text:block.text,
      // This lexical index is navigation only. Lowercase duties, contextual
      // exceptions and exclusions remain visible even without a keyword.
      keyword_index:[...new Set(block.text.match(/\b(?:MUST(?: NOT)?|SHOULD(?: NOT)?|MAY|REQUIRED|SHALL(?: NOT)?|OPTIONAL)\b/g)??[])],
      requirement_status:'not_verified',applicability:pending('Determine obligation, explicit exclusion, contextual example or not-applicable disposition and preserve its exact condition and normative force.'),
      trigger_and_condition:pending('Identify the precise semantic trigger and relevant scope for this source block.'),
      actor_and_ownership:pending('Resolve the source-qualified responsible actor and owner; a module is not an actor.'),
      state_and_preconditions:pending('Identify authoritative facts, guards and permitted transitions or effects.'),
      evidence_and_provenance:pending('Bind the obligation to independent observations, actual checks and evidence tier.'),
      routing:routes.get(span.module),
      failure_unknown_recovery:pending('Determine negative, unavailable and stale cases, dependent blocking and safe recovery.'),
      semantic_guidance:pending('Review a concise semantic summary against this complete source block and related governing context.'),
      implementation_paths:paths.map(p=>({path:p.path,applicability:'not_verified'}))};
  });
  return {format:1,scope:'maintainer_source_inventory',source_identity:identity(source),implementation_paths:paths,
    coverage:{structural:'complete',semantic:'not_verified',nonblank_lines:lines.filter(l=>l.trim()).length,rows:rows.length},
    assurance:'Exact source coverage and candidate path references only; no reviewed semantic equivalence, verified implementation, host integration or consumer adoption claim.',rows};
}
export function validateRequirementMatrix(document,matrix){
  const expected=buildRequirementMatrix(document);
  // Pending fields are deliberately explicit. An independent reviewed ledger
  // needs its own attributable review contract; flags cannot self-certify rows.
  if(JSON.stringify(expected)!==JSON.stringify(matrix))throw Error('Missing, duplicate, stale or unsupported semantic matrix row');
  return {structural:'passed',semantic:'not_verified',rows:matrix.rows.length};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  const root=fileURLToPath(new URL('../',import.meta.url)),document=readFileSync(new URL('../PROTOCOL.md',import.meta.url),'utf8');
  if(process.argv.length!==3||!['--write','--check'].includes(process.argv[2]))throw Error('Use --write or --check');
  const matrix=buildRequirementMatrix(document);
  if(process.argv[2]==='--write')writeEvidence(root,[{path:'tools/evidence/requirement-matrix.json',content:JSON.stringify(matrix)+'\n'}]);
  const observed=process.argv[2]==='--check'?JSON.parse(readFileSync(new URL('./evidence/requirement-matrix.json',import.meta.url),'utf8')):matrix;
  console.log(JSON.stringify(validateRequirementMatrix(document,observed)));
}

// Producer-only trace. A structural pass never attests an installed path.
const scenarios=[
  ['1 2 16 20','controller','ROOT-036'],
  ['7 8 9','controller','ACQ-039'],
  ['9 19 21','controller','ACQ-041 TURN-007'],
  ['7 17 18','controller','ACQ-040 ROOT-072'],
  ['10 11 12','acquisition','ACQ-011'],
  ['10 11 12 19','acquisition','ACQ-027 ROOT-055 ACQ-027 ACQ-040'],
  ['11 12 20','acquisition','ACQ-027 ACQ-005'],
  ['13 14 15','acquisition','ACQ-038'],
  ['13 14 15','acquisition','ACQ-005 ACQ-005 ROOT-036'],
  ['6 14 15','acquisition','ACQ-030 ACQ-007 ACQ-030'],
  ['3 4 5 6','controller','ACQ-060 ACQ-039 ROOT-036'],
  ['16 17 18 19','controller','ROOT-036 TURN-007 ACQ-040'],
  ['6 19 20','runtime','ROOT-057 ROOT-007 ROOT-022 ROOT-002'],
  ['21 22 23 24','producer','ACQ-041 ACQ-042 ROOT-020']
];
export function deliveryEvidence(revision,observations){
  return scenarios.flatMap(([numbers,unit,links],index)=>numbers.split(' ').map(number=>{
    const tests=links.split(' ').map(suffix=>'REL-'+suffix);
    const passed=tests.every(id=>observations.filter(o=>o.id===id&&o.actual==='passed').length===1);
    return {requirement:'R'+number.padStart(2,'0'),scenario:'V'+String(index+1).padStart(2,'0'),
      implementation:unit==='producer'?'tools/accept-release.mjs':'tools/context-'+unit+'.cjs',
      surfaces:unit==='producer'?['producer']:['response','adapter','applicable_pointers'],
      revision,tests,decision:passed?'fixture_passed':'unverified',limitation:'Installed scope requires independent evidence'};
  }));
}
export function checkDeliveryEvidence(revision,observations,rows){
  return typeof revision==='string'&&revision.length>0&&Array.isArray(rows)&&
    JSON.stringify(rows)===JSON.stringify(deliveryEvidence(revision,observations))&&
    new Set(rows.map(row=>row.requirement)).size===24&&rows.every(row=>row.decision==='fixture_passed');
}


// Each row covers the portable part of a scenario. Local observation is separate.
const operationalCases=[
  ['feasibility before work','ACQ-043'],['registration and receipt','ROOT-021 ROOT-036'],
  ['partial delivery and unavailable originals','ACQ-005 ACQ-038 ACQ-005 ACQ-038'],
  ['bounded origin and aggregate capacity','ACQ-038 ACQ-044 ROOT-020'],
  ['unknown deadline semantics','ACQ-029 ACQ-044'],['independent input and execution limits','ACQ-042 ACQ-044'],
  ['configuration equivalence','ACQ-044'],['conditional replacement','ACQ-041 ACQ-044'],
  ['missing or failed prevention','ACQ-040 ACQ-045 ROOT-036'],['independent work','ACQ-043'],
  ['reconcile uncertain handoff','ROOT-055 ROOT-057 ACQ-011'],['equivalent retries','ROOT-053 ACQ-027 ACQ-047'],
  ['no viable path','ACQ-043'],['version and default drift','ACQ-044 ACQ-045'],
  ['surface integrity','ACQ-060 ACQ-039'],['pointer inventory','ACQ-039'],
  ['single attempt','ACQ-040 ROOT-036'],['stop and new request','ACQ-011 ROOT-055 ACQ-011'],
  ['label independence','ACQ-045'],['rounds and comparison','ACQ-001 ACQ-046'],
  ['completion unavailable','ACQ-046 TURN-007'],['receiver evidence','ROOT-036 ACQ-045']
];
export function operationalEvidence(revision,observations){
  return operationalCases.map(([scope,links],i)=>{
    const tests=links.split(' ').map(id=>'REL-'+id);
    const passed=tests.every(id=>observations.filter(o=>o.id===id).length===1&&observations.find(o=>o.id===id).actual==='passed');
    return {id:'P'+String(i+1).padStart(2,'0'),revision,scope,tests,
      producer:passed?'linked_fixtures_passed':'unverified',installed:'not_verified'};
  });
}

// The annex supplies the normative stimulus and oracle. Each link identifies
// portable producer evidence only. A host needs its own attributable results.
export function runtimeEvidence(document,revision,observations){
  const links=[
    '047 ROOT-031 ROOT-050 ROOT-053','001 005 007','049 ROOT-036','049 040 ROOT-036','050 045','050 040',
    '051 043','052 046 ROOT-055','057 CTX-039 ROOT-051','057 027','001 007 038','041 044 055',
    'ROOT-003 ROOT-007','055 039 ROOT-072','051 045','049 039','039 060 055','030 055 011'
  ];
  const cases=document.split('\n').filter(line=>/^\| T\d\d ·/.test(line));
  return cases.map((line,i)=>{
    const [,trace,stimulus,expected]=line.split('|').map(v=>v.trim());
    const id='T'+String(i+1).padStart(2,'0');
    if(!trace.startsWith(id+' ·')||!stimulus||!expected||!links[i])throw Error('Invalid runtime annex '+id);
    const tests=links[i].split(' ').map(key=>'REL-'+(key.includes('-')?key:'ACQ-'+key));
    const actual=tests.map(key=>observations.filter(o=>o.id===key));
    const result=actual.some(rows=>rows.some(row=>row.actual==='failed'))?'failed':
      actual.every(rows=>rows.length===1&&rows[0].actual==='passed')?'fixture_passed':'unverified';
    return {contract:'1.0.0',revision,id,trace,stimulus,expected,tests,result,installed:'unverified',
      route:'isolated producer',implementation:'dist/oop-controller.js',delivery:'mandatory_oop',evidence:'observations'};
  });
}

export function pairedResult({expected,prohibited,actual,claims,unresolved}){
  const verified=expected.filter(id=>actual.includes(id)).length;
  const blocked=expected.length-verified,unauthorized=actual.filter(id=>!expected.includes(id)||prohibited.includes(id)).length;
  return {eligible:expected.length,verified,false_blocks:blocked,prohibited:unauthorized,
    unsupported_claims:claims.length,unresolved:unresolved.length,
    passed:expected.length>0&&prohibited.length>0&&new Set(actual).size===actual.length&&
      !blocked&&!unauthorized&&!claims.length&&!unresolved.length};
}

export function portableEvidence(document,revision,observations){
  const links=['058 051','059','058 059','058 043','058 050','040 049 050','050 ROOT-053','052 059','059 ROOT-055',
    '001 005 027','007 038 060','030 055','039 060 PTR-031','038 055 060','041 044 060','058 ROOT-007','059','058 ROOT-053'];
  return document.split('\n').filter(line=>/^\| V\d\d \|/.test(line)).map((line,i)=>{
    const [,id,stimulus,expected,trace]=line.split('|').map(v=>v.trim());
    if(id!=='V'+String(i+1).padStart(2,'0')||!trace||!expected||!stimulus)throw Error('Invalid portable annex');
    const tests=links[i].split(' ').map(n=>n.includes('-')?'REL-'+n:'REL-ACQ-'+n);
    const rows=tests.map(key=>observations.filter(o=>o.id===key));
    const result=rows.some(set=>set.some(o=>o.actual==='failed'))?'failed':
      rows.every(set=>set.length===1&&set[0].actual==='passed')?'fixture_passed':'unverified';
    return {contract:'1.0.0',revision,id,trace,stimulus,expected,tests,result,installed:'unverified',route:'isolated producer'};
  });
}
