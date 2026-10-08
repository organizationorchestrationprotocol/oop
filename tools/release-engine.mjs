// Producer reference implementation of the abstract selection/context contract.
// It performs local payload reads only, never effects, adoption or authority verification.
import { readFileSync } from 'node:fs';
import { contractAnchors, parseContract } from './bootstrap-contracts.cjs';
import { referenceRoot } from './acceptance-inputs.mjs';
import { route, assemble, closure } from './reference-engine.mjs';
const distribution = new URL('../dist/',import.meta.url);
const reference=new URL('../'+referenceRoot,import.meta.url);
export const readReferenceJSON = path => JSON.parse(readFileSync(new URL(path,reference),'utf8'));
export const readJSON = path => JSON.parse(readFileSync(new URL(path,distribution),'utf8'));
export const readBootstrapGuide=()=>readFileSync(new URL('bootstrap.md',distribution),'utf8');
export const readInstallationContract=()=>parseContract(readBootstrapGuide(),contractAnchors.installation);
export const readEnforcementInstallation=()=>parseContract(readBootstrapGuide(),contractAnchors.enforcement);
export const readBootstrap=()=>readInstallationContract().bootstrap;
export const readBootstrapLanguage=()=>readBootstrapGuide().split('## Language and initial explanation\n\n')[1].split('\n\n## Start here')[0];
export function readPreflightInstruction(id) {
  const step=readBootstrap().preflight.steps.find(step=>step.id===id);
  if(!step)return;
  return readBootstrapGuide().split('\n### '+(step.title??id)+'\n\n')[1]?.split('\n\n')[0];
}
export const readBootstrapRelease=()=>parseContract(readBootstrapGuide(),contractAnchors.release);
export const routing = readReferenceJSON('routing.json');
export function select(facts,index=routing) {
  const normalized={...facts,request:[...(facts.request??[]),'interaction']};
  return route(index.modules,index,normalized);
}
export function contextSession(workspace,runtime,identity) {
  if (![workspace,runtime,identity].every(x=>typeof x==='string'&&x)) throw new Error('Explicit session scope required');
  const loaded = new Map();
  let bytes=0,reads=0;
  return {
    scope:{workspace,runtime,identity},
    metrics(){return {reads,loaded_bytes:bytes};},
    load(selection) {
      const ordered=closure(routing.modules,selection.modules);
      for (const id of ordered) {
        if (loaded.has(id)) continue;
        const path=routing.modules.find(x=>x.id===id).context;
        const text=readFileSync(new URL(path,reference),'utf8');
        loaded.set(id,JSON.parse(text)); bytes+=Buffer.byteLength(text); reads++;
      }
      const governing=assemble([...loaded.values()].map(item=>({...item,
        dependencies:routing.modules.find(x=>x.id===item.id).dependencies})),ordered);
      return {contracts:governing,classification_resolved:selection.classification_resolved,
        authority_granted:false,reads,loaded_bytes:bytes,modules:ordered};
    },
    loseContext(){loaded.clear();},
    retire(selection){const keep=new Set(closure(routing.modules,selection.modules));for(const id of loaded.keys())if(!keep.has(id))loaded.delete(id);},
  };
}
