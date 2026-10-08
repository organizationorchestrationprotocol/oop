'use strict';
const fs=require('node:fs'),path=require('node:path');
function sessionFolder(root,chat='chat') {
  const sessions=path.join(root,'sessions');
  if(fs.existsSync(sessions)){
    for(const entry of fs.readdirSync(sessions,{withFileTypes:true})){
      if(!entry.isDirectory())continue;
      const folder=path.join(sessions,entry.name);
      if(entry.name.slice(20)===chat)return folder;
      const request=currentFile(folder);
      if(fs.existsSync(request)&&JSON.parse(fs.readFileSync(request,'utf8')).session===chat)return folder;
    }
  }
  return path.join(sessions,'missing-'+chat);
}
function currentFile(folder){
  const files=fs.existsSync(folder)?fs.readdirSync(folder):[];
  const latest=Math.max(1,...files.flatMap(file=>{
    const name=/^R([1-9][0-9]*)[.]json$/.exec(file);
    return name?[Number(name[1])]:[];
  }));
  return path.join(folder,'R'+latest+'.json');
}
const sessionFile=(root,chat)=>currentFile(sessionFolder(root,chat));
function fixtureInput() {
  let sequence=0;
  return event=>{
    if(event?.event!=='prompt'||Object.hasOwn(event,'turn_ref'))return event;
    const submission_ref=event.submission_ref??'fixture-input-'+ ++sequence;
    return {...event,submission_ref,turn_ref:'fixture-turn-'+submission_ref};
  };
}
function runtimeDocument(registration,sections={}) {
  const {format,project_root,owned_scope,surface_inventory,native_boundaries,...runtime}=registration;
  return {format:1,runtime,instructions:[],
    ...((surface_inventory||native_boundaries)?{native:{surface_inventory,boundaries:native_boundaries}}:{}),...sections};
}
function instruction(text,authorization) {
  return {id:'fixture-guidance',title:'Scoped guidance',text,applies_to:'Owned integration',status:'active',
    authority:{granted_by:'fixture-owner',evidence_ref:'fixture://guidance',granted_at:'2026-01-01'},author_runtime:'fixture',created_at:'2026-01-01',
    ...(authorization?{authorization}:{})};
}
module.exports={runtimeDocument,instruction,sessionFolder,sessionFile,fixtureInput};
