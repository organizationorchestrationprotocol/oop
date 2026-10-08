'use strict';
const {runtimePaths}=require('./runtime-paths.cjs');
// Serialized producer implementation. Acquisition reads owned data; it never executes caller commands.
function contextAcquisition() {
  const pathPolicy=runtimePaths();
  const fs=process.getBuiltinModule('node:fs'),path=process.getBuiltinModule('node:path');
  const {createHash,randomUUID}=process.getBuiltinModule('node:crypto');
  const identity=x=>'sha256:'+createHash('sha256').update(x).digest('hex');
  // One allocation may occupy at most a quarter of the 32 MiB store budget.
  const extent=33554432/4;
  const bounds=Object.freeze({extent,attempts:8,event_depth:2,invalidations:3,segments:64,segment_bytes:8192,contention_ms:2000,episode_ms:1800000});
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  function encode(value) {
    const compact=JSON.stringify(value);let text='',quoted=false,escaped=false,column=0;
    for(const ch of compact){
      text+=ch;column+=Buffer.byteLength(ch);
      if(quoted){if(escaped)escaped=false;else if(ch==='\\')escaped=true;else if(ch==='"')quoted=false;}
      else if(ch==='"')quoted=true;
      else if(column>=512&&',:{}[]'.includes(ch)){text+='\n';column=0;}
    }
    text+='\n';
    if(Buffer.byteLength(text)>extent)throw Error('output_invalid');
    return text;
  }
  function immutable(file,value) {
    const bytes=encode(value);
    function published(){
      try{
        if(safeRead(file)!==bytes)throw Error('context_unavailable');
        return true;
      }catch(error){if(error.code!=='ENOENT')throw error;return false;}
    }
    if(published())return;
    const temporary=path.join(path.dirname(file),'.component-'+randomUUID()+'.tmp');
    try{
      fs.writeFileSync(temporary,bytes,{flag:'wx',mode:0o600});
      for(let attempt=0;attempt<4;attempt++){
        try{
          if(!published())fs.renameSync(temporary,file);
          return;
        }catch(error){
          if(attempt===3||!['ENOENT','EEXIST','EPERM','EACCES','EBUSY'].includes(error.code))throw error;
          Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,4*(attempt+1));
        }
      }
    }finally{
      try{fs.unlinkSync(temporary);}catch(error){if(error.code!=='ENOENT')throw error;}
    }
  }
  // Only immutable response metadata belongs in the shared target. Budgets,
  // offsets and transactions remain private to the individual episode.
  function archiveTarget(folder,target) {
    const ref=identity(encode(target)).slice(7);
    immutable(path.join(folder,'t-'+ref+'.json'),target);
    const stub={response_id:target.response_id,ref};
    resolveTarget(folder,stub);
    return stub;
  }
  function resolveTarget(folder,stub) {
    if(!stub||!Object.hasOwn(stub,'ref'))return stub;
    if(!/^[a-f0-9]{64}$/.test(stub.ref))throw Error('target_archive_invalid');
    const bytes=safeRead(path.join(folder,'t-'+stub.ref+'.json'));
    if(identity(bytes)!=='sha256:'+stub.ref)throw Error('target_archive_invalid');
    const target=JSON.parse(bytes);
    if(target.response_id!==stub.response_id)throw Error('target_archive_invalid');
    return target;
  }
  function safeRead(file, encoding='utf8') {
    const stat=fs.lstatSync(file);
    if(!stat.isFile()||stat.nlink!==1||stat.isSymbolicLink()||!pathPolicy.aliasFree(file)||stat.size>extent)throw Error('context_unavailable');
    return fs.readFileSync(file,encoding);
  }
  const componentPaths={kernel:['kernel'],index:['routing','index'],oop:['instructions','common','oop'],
    knowledge:['instructions','common','profiles'],adoption:['instructions','common','adoption'],
    organization:['instructions','organization'],workspace:['instructions','workspace'],tool:['tool_instructions'],submission:['procedure'],
    diagnostics:['session_errors']};
  const submissionRulesKey='submission_rules';
  const moduleComponent=key=>/^module:[a-z][a-z0-9-]{0,62}$/.test(key);
  const knownComponent=key=>key===submissionRulesKey||Object.hasOwn(componentPaths,key)||moduleComponent(key);
  function readModule(record,key,distribution) {
    const descriptor=record.recovery?.components?.[key];
    if(!descriptor||!distribution)throw issue('component_reference_missing',key);
    const bytes=safeRead(path.join(distribution,'modules',key.slice(7)+'.json'),null);
    if(bytes.length!==descriptor.total_bytes||identity(bytes)!==descriptor.identity)throw issue('component_identity_mismatch',key);
    return bytes;
  }
  function receiptComponents(folder,target) {
    const stored=safeRead(path.join(folder,target.response_id+'.json'));
    if(identity(stored)!==target.content_identity)return null;
    const components=JSON.parse(stored).recovery?.receipt?.components;
    return object(components)&&identity(JSON.stringify(components))===target.receipt_scope?components:null;
  }
  function receiptCoverage(folder,target,keys) {
    const stored=safeRead(path.join(folder,target.response_id+'.json'));
    if(identity(stored)!==target.content_identity)return null;
    const descriptors=JSON.parse(stored).recovery?.components;
    if(!object(descriptors)||keys.some(key=>!Number.isSafeInteger(descriptors[key]?.total_bytes)||descriptors[key].total_bytes<1))return null;
    return Object.fromEntries(keys.map(key=>[key,descriptors[key].total_bytes]));
  }
  function verifyReceived(descriptor,segments) {
    if(!object(descriptor)||!Number.isSafeInteger(descriptor.total_bytes)||descriptor.total_bytes<1||
       !Array.isArray(segments)||descriptor.total_bytes>extent||segments.length>descriptor.total_bytes+bounds.attempts)return null;
    const received=new Map();
    let next=0, transaction;
    for(const segment of segments){
      if(!object(segment)||segment.type!=='oop_context_acquisition'||typeof segment.content!=='string'||
         segment.component!==descriptor.component||segment.response_id!==descriptor.response_id||
         segment.content_identity!==descriptor.identity||segment.total_bytes!==descriptor.total_bytes)return null;
      transaction??=segment.transaction;
      if(typeof transaction!=='string'||segment.transaction!==transaction)return null;
      const bytes=Buffer.from(segment.content,'utf8'),end=segment.offset+bytes.length;
      if(!Number.isSafeInteger(segment.offset)||bytes.length===0||end>descriptor.total_bytes||
         end!==segment.next_offset||identity(bytes)!==segment.segment_identity||
         segment.status!==(end===descriptor.total_bytes?'complete':'partial'))return null;
      if(received.has(segment.offset)){
        if(!received.get(segment.offset).equals(bytes))return null;
        continue;
      }
      if(segment.offset!==next)return null;
      received.set(next,bytes);next=end;
    }
    if(next!==descriptor.total_bytes)return null;
    const bytes=Buffer.concat([...received.values()]);
    return identity(bytes)===descriptor.identity?bytes:null;
  }
  function submissionRules(procedure) {
    const {identity:_identity,availability,submission,snapshot,shared_instructions,next,...rules}=procedure;
    const {invocation:_record,example,subject_states,...recordRules}=submission;
    const {invocation:_snapshot,input,...snapshotRules}=snapshot;
    const {status,...sharedRules}=shared_instructions;
    // Keep the original stable field order so an acquired rules digest is reproducible.
    return Object.fromEntries(Object.keys(procedure).filter(key=>Object.hasOwn(rules,key)||
      ['submission','snapshot','shared_instructions'].includes(key)).map(key=>[key,
      key==='submission'?recordRules:key==='snapshot'?snapshotRules:key==='shared_instructions'?sharedRules:rules[key]]));
  }
  function issue(code,component) {
    return Object.assign(new Error(code),{acquisition_reason:code,component});
  }
  function componentOwner(context, key) {
    const fields=componentPaths[key];
    return fields.slice(0,-1).reduce((value,field)=>value?.[field],context);
  }
  function components(context) {
    return Object.fromEntries(Object.entries(componentPaths).flatMap(([key,fields])=>{
      const value=componentOwner(context,key)?.[fields.at(-1)];
      if(value==null)return [];
      const bytes=encode(value),contentIdentity=identity(bytes);
      return [[key,{identity:contentIdentity,total_bytes:Buffer.byteLength(bytes),locator:'d-'+contentIdentity.slice(7)+'.json'}]];
    }));
  }
  function manifest(context) {
    const {binding,current,source_binding,status}=context;
    const descriptors=Object.fromEntries(Object.entries(components(context)).map(([key,{identity}])=>[key,identity]));
    if (context.procedure?.identity) descriptors[submissionRulesKey]=context.procedure.identity;
    return {format:1,source:source_binding?.source_identity,scope:{installation:binding?.installation_uid,session:binding?.chat},
      current:{turn:current?.turn,version:current?.version},status,components:descriptors};
  }
  function factor(record,folder) {
    const context=JSON.parse(JSON.stringify(record.context));
    const definitions=components(context);
    for(const [key,{locator}] of Object.entries(definitions)){
      const owner=componentOwner(context,key),field=componentPaths[key].at(-1);
      const file=path.join(folder,locator);
      immutable(file,owner[field]);
      // Refresh the retention lease without changing the immutable bytes.
      const now=new Date();
      if(now.getTime()-fs.lstatSync(file).mtimeMs>3600000)fs.utimesSync(file,now,now);
      owner[field]=null;
    }
    return {...record,context,definitions};
  }
  function readComponent(record,folder,key) {
    if(key===submissionRulesKey) {
      const expected=record.context.context_manifest?.components?.[key];
      if(!expected)throw issue('component_reference_missing',key);
      const rules=submissionRules(readComponent(record,folder,'submission'));
      if(identity(encode(rules))!==expected)throw issue('component_identity_mismatch',key);
      return rules;
    }
    if(!knownComponent(key))throw issue('component_reference_missing',key);
    const definition=record.definitions?.[key];
    if(!definition){
      const value=componentOwner(record.context,key)?.[componentPaths[key].at(-1)];
      if(value==null)throw issue('component_reference_missing',key);
      const expected=record.context.context_manifest?.components?.[key];
      if(record.context.context_manifest&&!expected)throw issue('component_reference_missing',key);
      if(expected&&identity(encode(value))!==expected)throw issue('component_identity_mismatch',key);
      return value;
    }
    if(!/^sha256:[a-f0-9]{64}$/.test(definition.identity)||definition.locator!=='d-'+definition.identity.slice(7)+'.json')throw issue('component_reference_invalid',key);
    const expected=record.context.context_manifest?.components?.[key];
    if(record.context.context_manifest&&!expected)throw issue('component_reference_missing',key);
    if(expected&&expected!==definition.identity)throw issue('component_identity_mismatch',key);
    let bytes;
    try { bytes=safeRead(path.join(folder,definition.locator)); }
    catch(error) { throw issue(error.code==='ENOENT'?'component_content_missing':'component_unavailable',key); }
    if(identity(bytes)!==definition.identity)throw issue('component_identity_mismatch',key);
    return JSON.parse(bytes);
  }
  function resolve(record,folder) {
    if(!record.definitions)return record;
    const {definitions,...resolved}=record;
    resolved.context=JSON.parse(JSON.stringify(record.context));
    for(const key of Object.keys(definitions))componentOwner(resolved.context,key)[componentPaths[key].at(-1)]=readComponent(record,folder,key);
    return resolved;
  }
  function dependency(message) {
    const copy=JSON.parse(JSON.stringify(message));
    // Only delivery metadata is excluded. Governing status, scope, content and revisions remain dependencies.
    delete copy.context_manifest;
    if(copy.freshness){delete copy.freshness.attempt_at;if(copy.freshness.last_success)delete copy.freshness.last_success.at;}
    if(copy.session_errors)copy.session_errors=[...new Map(copy.session_errors.filter(e=>e.code!=='index_reconciled')
      .map(({response_id,created_at,event,...e})=>[JSON.stringify(e),e])).values()];
    if(copy.session_errors?.length===0)delete copy.session_errors;
    if(copy.instructions?.mandatory)delete copy.instructions.mandatory.prior;
    // Object order is presentation. Array order and all unclassified fields remain material.
    return identity(JSON.stringify(copy,(_,v)=>object(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v));
  }
  function condition(folder,responseId,component,distribution){
    if(component===submissionRulesKey)component='submission';
    const observed=[];
    try{
      const bytes=safeRead(path.join(folder,responseId+'.json'));observed.push(identity(bytes));
      if(moduleComponent(component)&&distribution){
        try{observed.push(identity(safeRead(path.join(distribution,'modules',component.slice(7)+'.json'),null)));}
        catch(error){observed.push(error.code??'context_unavailable');}
      }
      const definitions=JSON.parse(bytes).definitions??{};
      for(const {locator} of component?[definitions[component]].filter(Boolean):Object.values(definitions)){
        if(!/^d-[a-f0-9]{64}\.json$/.test(locator))return identity('invalid_definition_locator');
        try{observed.push(identity(safeRead(path.join(folder,locator))));}catch(error){observed.push(error.code??'context_unavailable');}
      }
    }catch(error){observed.push(error.code??'context_unavailable');}
    return identity(JSON.stringify(observed));
  }
  function reconcileIndex(folder,input,state) {
    const ordinary=path.join(folder,input.response_id+'.pending-index');
    const deferred=path.join(folder,input.response_id+'.deferred.pending-index');
    if (!fs.existsSync(ordinary) && !fs.existsSync(deferred)) return;
    const file=fs.existsSync(deferred)?deferred:ordinary;
    const pending=JSON.parse(safeRead(file)), entry=pending.entry;
    const bytes=safeRead(path.join(folder,input.response_id+'.json')), record=JSON.parse(bytes);
    if (entry?.response_id!==input.response_id||record.response_id!==input.response_id||record.session!==input.chat||
        identity(bytes)!==entry.content_identity||record.recovery?.dependency_identity!==entry.dependency_identity||
        record.recovery?.refresh_identity!==entry.refresh_identity||record.recovery?.context_generation!==entry.context_generation||
        (record.context.current?.turn??null)!==entry.turn||(record.context.current?.version??null)!==entry.version) throw Error('context_unavailable');
    const files=file===deferred?[ordinary,deferred]:[ordinary];
    const errors=[...(state.errors??[]),...(Array.isArray(pending.errors)?pending.errors:[])];
    state.errors=[...new Map(errors.map(e=>[e.response_id+':'+e.code,e])).values()].slice(-16);
    if (state.responses?.some(item=>item.response_id===entry.response_id&&item.content_identity===entry.content_identity)) return {file,files,entry};
    if (entry.turn!==state.sequence||entry.version!==state.version) return {file,files,status:'context_changed'};
    const responses=[...(state.responses??[]).filter(item=>item.response_id!==entry.response_id),entry];
    state.responses=responses.sort((a,b)=>a.written_at.localeCompare(b.written_at)).slice(-16);
    errors.push({response_id:entry.response_id,code:'index_reconciled',phase:'history',created_at:entry.written_at,
      message:'A saved response awaiting indexing was reconciled.'});
    state.errors=[...new Map(errors.map(e=>[e.response_id+':'+e.code,e])).values()].slice(-16);
    return {file,files,entry};
  }
  function finishIndex(result) {
    if (!result) return;
    for (const file of result.files??[result.file]) {
      try {
        if (result.status) fs.renameSync(file,file+'.'+result.status);
        else fs.unlinkSync(file);
      } catch (error) {
        if (error.code!=='ENOENT') throw error;
      }
    }
  }
  async function recoverHistoryLock(scope, backend) {
    const blocked=reason=>({status:'blocked',reason});
    if (!backend||typeof backend.read!=='function'||typeof backend.proveOwner!=='function'||
        typeof backend.quarantineIfUnchanged!=='function'||typeof backend.verify!=='function') {
      return blocked('recovery_backend_unavailable');
    }
    const target=await backend.read(scope);
    if (target?.authority!=='verified'||target.ownership!=='verified'||!target.identity||!target.owner_instance) {
      return blocked('lock_ownership_unverified');
    }
    const proof=await backend.proveOwner(target.owner_instance);
    if (proof?.status!=='terminated'||proof.owner_instance!==target.owner_instance||!proof.evidence) {
      return blocked('lock_owner_active_or_unknown');
    }
    const receipt=await backend.quarantineIfUnchanged(scope,target.identity,proof);
    if (receipt?.status==='changed') return blocked('lock_identity_changed');
    if (receipt?.status!=='quarantined'||receipt.identity!==target.identity||!receipt.evidence) {
      return {status:'uncertain',reason:'quarantine_unverified'};
    }
    const verified=await backend.verify(scope,receipt);
    if (verified?.state!=='verified'||verified.index!=='verified'||verified.operation!=='verified'||
        verified.lock_identity!==target.identity||!verified.operation_identity) {
      return {status:'uncertain',reason:'recovery_readback_unverified',receipt};
    }
    return {status:'recovered',receipt,verification:verified};
  }
  function contention(location,key,helpers) {
    if (helpers.pendingStop?.(location,key)) return {status:'turn_interrupted'};
    let turn='unknown';
    try {
      const state=JSON.parse(safeRead(helpers.sessionStateFile?.(location,key)??path.join(location,key+'.json')));
      if (state.turn_state?.continuation_permitted===false||
          ['closed','interrupted'].includes(state.turn_state?.state)) return {status:'turn_interrupted'};
      if (Number.isSafeInteger(state.sequence)&&state.sequence>=0) turn=String(state.sequence);
    } catch { /* Unknown session state never authorizes continuation. */ }
    const folder=path.join(location,key);
    try {
      fs.mkdirSync(folder,{recursive:true});
      if (!pathPolicy.aliasFree(folder)||!fs.lstatSync(folder).isDirectory()) return {status:'context_unavailable'};
      const anchor=path.join(folder,'contention-'+turn+'.json');
      try { fs.writeFileSync(anchor,'{}',{flag:'wx',mode:0o600}); }
      catch (error) { if (error.code!=='EEXIST') throw error; }
      const stat=fs.lstatSync(anchor);
      if (!stat.isFile()||stat.nlink!==1||!pathPolicy.aliasFree(anchor)||stat.size!==2) return {status:'context_unavailable'};
      const elapsed=Date.now()-Math.floor(stat.mtimeMs);
      const remaining=elapsed>=-250?bounds.contention_ms-Math.max(0,elapsed):0;
      return remaining>0?{status:'busy',remaining}:{status:'recovery_budget_exhausted'};
    } catch { return {status:'context_unavailable'}; }
  }
  // Retain one reconstruction per controller process. Recheck all immutable inputs
  // on every range so removal, replacement or changed ownership still blocks reuse.
  let cached;
  function reconstructed(record,folder,key,storedIdentity) {
    if(cached?.folder===folder&&cached.record===storedIdentity&&cached.key===key){
      for(const name of cached.parts)readComponent(record,folder,name);
      return cached.bytes;
    }
    const parts=key?[key]:Object.keys(record.definitions??{});
    const bytes=Buffer.from(encode(key?readComponent(record,folder,key):resolve(record,folder)));
    cached={folder,record:storedIdentity,key,parts,bytes};
    return bytes;
  }
  function acquire(root,input,helpers) {
    const fail=(code,{reason,affected_component,diagnostic,...extra}={})=>({format:1,type:'oop_context_acquisition',status:code,...extra,...(reason&&{reason}),
      diagnostic:{code,reason:reason??code,component:affected_component??input?.component??null,
        effect:'Withhold work that depends on the unverified component or current correlation.',
        next_action:extra.target?'Use only the returned target, transaction and next_offset after checking the owned episode.':
          ['stale_turn','stale_revision','current_state_advanced'].includes(reason)?
          'Use the current snapshot and obtain a current target. Retain complete verified stable rules where still applicable.':
          'Inspect the owned target and current snapshot under existing authority. Do not retry unchanged failure or resume a user-stopped turn.',
        resumption_condition:'A changed relevant dependency or an authorized repaired target permits a bounded new acquisition; independent authorized work may continue.',...diagnostic}});
    const evidence=input?.mode==='evidence';
    if(!object(input)||Object.keys(input).some(k=>!['event','chat','response_id','transaction','offset','depth','component','segment_bytes','mode','evidence_identity'].includes(k))||input.event!=='acquire'||
      input.mode!==undefined&&!evidence||input.evidence_identity!==undefined&&(!evidence||!/^sha256:[a-f0-9]{64}$/.test(input.evidence_identity))||
      input.component!==undefined&&(typeof input.component!=='string'||!knownComponent(input.component)||
        moduleComponent(input.component)&&!Object.hasOwn(helpers.modules??{},input.component.slice(7)))||
      input.segment_bytes!==undefined&&(!Number.isSafeInteger(input.segment_bytes)||input.segment_bytes<4||input.segment_bytes>extent)||
      !/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(input.chat)||!/^r-[a-z0-9]+-[a-f0-9-]{8}$/.test(input.response_id)||
      !/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(input.transaction)||!Number.isSafeInteger(input.offset)||input.offset<0||
      !Number.isSafeInteger(input.depth)||input.depth<0)return fail('input_invalid');
    const location=path.join(root,'context'),key=helpers.sessionKey(input.chat);
    const sessionFile=helpers.sessionStateFile?.(location,key)??path.join(location,key+'.json');
    const available=()=>{
      const state=helpers.read(sessionFile);if(!state)return fail('chat_unavailable');
      if(helpers.writer&&!helpers.writer(state))return fail('session_migration_required');
      if(['interrupted','closed'].includes(state.turn_state?.state)||state.turn_state?.continuation_permitted===false||
          state.session_ended||helpers.pendingStop?.(location,key))return fail('turn_interrupted');
      const component=input.component;
      const episodes=!evidence&&component?(state.component_acquisitions??={}):undefined;
      let episode=evidence?state.evidence_acquisition:component?episodes[component]:state.acquisition;
      const generation=evidence?undefined:state.context_refresh?.generation;
      if(!episode||episode.turn!==state.sequence||episode.generation!==generation||episode.complete&&episode.transaction!==input.transaction){
        episode={turn:state.sequence,generation,started_at:Date.now(),transaction:input.transaction,attempts:0,segments:0,invalidations:0,offset:0,complete:false};
      }
      const conflict=()=>fail('correlation_conflict',{transaction:episode.transaction,target:episode.target?.response_id,next_offset:episode.offset});
      if(episode.transaction!==input.transaction||evidence&&episode.target&&episode.component!==(component??null))return conflict();
      if(evidence){episode.component=component??null;state.evidence_acquisition=episode;}
      else if(component)episodes[component]=episode;else state.acquisition=episode;
      let indexed;
      const finish=value=>{
        try { helpers.save(sessionFile,state); }
        catch(error) {
          const primary=helpers.diagnostic?.(error)??{code:error.code==='ENOSPC'?'storage_full':'session_persistence_failed'};
          return fail(primary.code,{transaction:episode.transaction,diagnostic:{...primary,phase:'persistence',
            ...(primary.remedy&&{next_action:primary.remedy}),prior_status:value.status,
            resumption_condition:'Verify the last durable offset and repair storage before retrying this transaction. Never replay a dependent effect.'}});
        }
        finishIndex(indexed);return value;
      };
      // Persist one start time for checkpoints without a timestamp.
      episode.started_at??=Date.now();
      const elapsed=Date.now()-episode.started_at;
      if(!Number.isSafeInteger(episode.started_at)||elapsed<0||elapsed>=bounds.episode_ms){
        episode.failed='recovery_budget_exhausted';
        return finish(fail(episode.failed,{transaction:episode.transaction,reason:'episode_deadline'}));
      }
      if(episode.failed){
        if(episode.failed!=='context_unavailable'||!episode.target||condition(path.join(location,key),episode.target.response_id,component,helpers.distribution)===episode.failure_condition)
          return fail(episode.failed,{...episode.failure_detail,unchanged:true,transaction:episode.transaction});
        if(episode.attempts>=bounds.attempts)return finish(fail(episode.failed='recovery_budget_exhausted'));
        delete episode.failed;
        delete episode.failure_detail;
      }
      if(input.depth>bounds.event_depth)return finish({...fail(episode.failed='recovery_budget_exhausted'),transaction:episode.transaction});
      const folder=path.join(location,key);
      const activeEpisodes=evidence?[state.evidence_acquisition]:[state.acquisition,...Object.values(state.component_acquisitions??{})];
      let target=state.responses?.find(r=>r.response_id===input.response_id)
        ??activeEpisodes.find(item=>item?.turn===state.sequence&&item.generation===generation&&
          item.target?.response_id===input.response_id)?.target;
      if (input.offset===0&&!evidence) {
        try {
          indexed=reconcileIndex(folder,input,state);
          if (indexed?.status) return finish(fail(indexed.status,{transaction:episode.transaction}));
          target??=indexed?.entry;
        }
        catch { return finish(fail('context_unavailable',{transaction:episode.transaction})); }
      }
      if(!target&&evidence&&input.offset===0&&input.evidence_identity)try{
        const stored=safeRead(path.join(folder,input.response_id+'.json'));
        const archived=JSON.parse(stored);
        const age=Date.now()-Date.parse(archived.written_at);
        if(age>=0&&age<=86400000&&identity(stored)===input.evidence_identity&&archived.session===input.chat&&archived.response_id===input.response_id)
          target={response_id:input.response_id,content_identity:input.evidence_identity,turn:archived.context.current?.turn??0,
            version:archived.context.current?.version??0,dependency_identity:archived.recovery?.dependency_identity};
      }catch{/* Unavailable or unreadable evidence has an explicit terminal outcome. */}
      if(!target)return {...fail('context_target_expired'),transaction:episode.transaction};
      try {
        target=resolveTarget(folder,target);
        if(episode.target)episode.target=resolveTarget(folder,episode.target);
      } catch {
        return fail('target_archive_invalid',{transaction:episode.transaction,reason:'missing_or_corrupt_target'});
      }
      const latest=state.responses?.findLast(entry=>!entry.historical);
      const material=entry=>moduleComponent(component)?entry?.module_source:component?entry?.components?.[component]:entry?.dependency_identity;
      if(!evidence&&material(latest)&&(episode.dependency_identity??material(target))!==material(latest)){
        episode.invalidations++;episode.attempts++;episode.segments=0;episode.offset=0;episode.complete=false;delete episode.last_offset;
        episode.target=latest;episode.dependency_identity=material(latest);
        if(episode.invalidations>bounds.invalidations||episode.attempts>bounds.attempts)return finish(fail(episode.failed='recovery_budget_exhausted'));
        const sameTurn=target.turn===latest.turn;
        const stateAdvanced=sameTurn&&target.version<latest.version&&target.refresh_identity===latest.refresh_identity;
        return finish({...fail('context_changed',{reason:stateAdvanced?'current_state_advanced':'dependency_changed'}),
          target:latest.response_id,transaction:episode.transaction,invalidations:episode.invalidations,
          changed:component??'context',dependency_identity:episode.dependency_identity,next_offset:0,
          remaining:{attempts:bounds.attempts-episode.attempts,invalidations:bounds.invalidations-episode.invalidations}});
      }
      if(!evidence&&((target.turn??0)!==state.sequence||(target.version??0)!==state.version)){
        return finish(fail('context_changed',{reason:(target.turn??0)!==state.sequence?'stale_turn':'stale_revision',
          transaction:episode.transaction,current_turn:state.sequence,current_version:state.version}));
      }
      if(!episode.target){episode.target=target;episode.dependency_identity=material(target);}
      if(episode.target.response_id!==input.response_id)return conflict();
      if(evidence&&input.evidence_identity&&episode.target.content_identity!==input.evidence_identity)
        return fail('target_archive_invalid',{transaction:episode.transaction,reason:'response_identity_mismatch'});
      const replay=input.offset===episode.last_offset;
      if(input.offset!==episode.offset&&!replay||episode.complete&&!replay)return conflict();
      if(replay&&++episode.attempts>bounds.attempts)return finish(fail(episode.failed='recovery_budget_exhausted'));
      try {
        let stored;
        try { stored=safeRead(path.join(folder,input.response_id+'.json')); }
        catch(error) { throw issue(error.code==='ENOENT'?'response_content_missing':'response_unavailable'); }
        if(identity(stored)!==episode.target.content_identity)throw issue('response_identity_mismatch');
        const record=JSON.parse(stored);
        if(record.session!==input.chat||record.response_id!==input.response_id||
            (record.context.current?.turn??0)!==(evidence?(target.turn??0):state.sequence))throw Error('context_unavailable');
        const policy=helpers.verifyDeliveryPolicy?.(record.context.delivery_policy);
        if(policy&&policy.status!=='present_and_integral'){
          episode.attempts++;
          episode.failed=episode.attempts>=bounds.attempts?'recovery_budget_exhausted':'context_unavailable';
          episode.failure_condition=condition(folder,input.response_id,component,helpers.distribution);
          return finish(fail(episode.failed,{transaction:episode.transaction,policy_status:policy.status}));
        }
        for(const binding of [record.context.delivery_policy?.mandatory_oop,record.context.delivery_policy?.mandatory_knowledge]) {
          if(binding&&record.definitions?.[binding.component]?.identity!==binding.content_identity)
            throw Error('context_unavailable');
        }
        const bytes=moduleComponent(component)?readModule(record,component,helpers.distribution):
          reconstructed(record,folder,component,episode.target.content_identity);
        const capacity=input.segment_bytes??bounds.segment_bytes;
        const remaining=bytes.length-input.offset;
        // A UTF-8 boundary can move back at most three bytes. Recompute for smaller replays.
        const allowance=Math.ceil(remaining/(capacity-3));
        let end=Math.min(input.offset+capacity,bytes.length);
        while(end<bytes.length&&(bytes[end]&192)===128)end--;
        if(end<=input.offset)return finish(fail(episode.failed='recovery_budget_exhausted'));
        if(!replay)episode.segments++;
        episode.last_offset=input.offset;episode.offset=end;episode.complete=end===bytes.length;
        if(episode.complete&&!evidence){
          const refresh=state.context_refresh;
          if(refresh&&episode.target.context_generation===refresh.generation&&episode.target.refresh_identity===refresh.identity&&
            record.written_at>=refresh.written_at&&(episode.target.turn??0)>=refresh.turn){
            const required=refresh.required_components;
            if(!component){
              if(!required||Object.entries(required).every(([key,expected])=>expected&&record.definitions?.[key]?.identity===expected))
                refresh.acquired=true;
            }else if(required&&Object.hasOwn(required,component)&&required[component]===identity(bytes)){
              const covered=refresh.acquired_components??={};
              covered[component]=required[component];
              if(Object.entries(required).every(([key,expected])=>expected&&covered[key]===expected))refresh.acquired=true;
            }
          }
        }
        if(episode.complete&&!evidence&&(!component||component==='diagnostics')){
          const diagnostics=component?JSON.parse(bytes):record.definitions?.diagnostics?readComponent(record,folder,'diagnostics'):record.context.session_errors;
          const observed=(diagnostics??[]).map(error=>(error.response_id??error.created_at)+':'+error.code);
          state.acquired_context_errors=[...new Set([...(state.acquired_context_errors??[]),...observed])].slice(-16);
        }
        return finish({format:1,type:'oop_context_acquisition',status:episode.complete?'complete':'partial',transaction:episode.transaction,
          response_id:input.response_id,...(component&&{component}),...(evidence&&{mode:'evidence',current_eligibility:'not_granted'}),
          dependency_identity:episode.dependency_identity,content_identity:identity(bytes),offset:input.offset,next_offset:end,total_bytes:bytes.length,
          transfer:{capacity,maximum_ranges_from_offset:allowance,remaining_bytes:bytes.length-end},segment_identity:identity(bytes.subarray(input.offset,end)),content:bytes.subarray(input.offset,end).toString('utf8'),bounds,assurance:'Producer emitted owned bytes. Receiver visibility, current availability, comprehension, admission and task completion require separate evidence.'});
      }catch(error){
        episode.attempts++;episode.failed=episode.attempts>=bounds.attempts?'recovery_budget_exhausted':'context_unavailable';
        episode.failure_detail={reason:error.acquisition_reason??'context_unavailable',affected_component:error.component};
        episode.failure_condition=condition(path.join(location,key),input.response_id,component,helpers.distribution);
        return finish(fail(episode.failed,{...episode.failure_detail,transaction:episode.transaction}));
      }
    };
    const lock=path.join(location,'history.lock');
    let result=helpers.locked(lock,available), delay=8;
    while (result.status==='busy') {
      const episode=contention(location,key,helpers);
      const related={busy_phase:'history',reason:'history_acquisition_busy',transaction:input.transaction,response_id:input.response_id};
      if (episode.status!=='busy') return fail(episode.status,related);
      if (delay>32) return fail('busy',{...related,remaining_ms:episode.remaining,
        diagnostic:{code:'busy',message:'OOP controller diagnostic: history is busy during acquisition.',
          next_action:'Defer only work that needs this acquisition. Group equivalent notices; keep this transaction and do not replay any effect.',
          resumption_condition:'Retry the same acquisition within its remaining budget after observing that the state is available. Inspect correlated receipts before retrying an uncertain effect.'}});
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)),0,0,Math.min(episode.remaining,delay+Math.floor(Math.random()*delay/2)));
      delay*=2;
      if (helpers.pendingStop?.(location,key)) return fail('turn_interrupted',related);
      result=helpers.locked(lock,available);
    }
    return result;
  }
  return {encode,factor,resolve,manifest,dependency,acquire,bounds,identity,verifyReceived,receiptComponents,receiptCoverage,reconcileIndex,finishIndex,recoverHistoryLock,archiveTarget,resolveTarget};
}
module.exports={contextAcquisition};
