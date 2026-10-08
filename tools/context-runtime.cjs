'use strict';
const {runtimePaths}=require('./runtime-paths.cjs');
// Serialized into the official controller; local integration, never policy authority.
function contextRuntime(controller, template) {
  const pathPolicy=runtimePaths();
  const fs=process.getBuiltinModule('node:fs'),path=process.getBuiltinModule('node:path');
  const {createHash}=process.getBuiltinModule('node:crypto');
  const {spawnSync}=process.getBuiltinModule('node:child_process');
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const digest=x=>createHash('sha256').update(x).digest('hex');
  const same=(a,b)=>process.platform==='win32'?a.toLowerCase()===b.toLowerCase():a===b;
  const identifier=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(x);
  const MAX=262144;
  const codes=new Set(['unsupported_invocation','invalid_path','unsafe_path','registration_invalid','registration_missing','adapter_missing','adapter_invalid','adapter_execution_failed','manifest_invalid','native_event_invalid','placeholder_invalid','input_invalid','input_limit','input_timeout','context_unavailable','unsupported_event','invalid_event','invalid_record','unresolved_facets','bootstrap_or_inactive','local_coordination_unavailable','chat_unavailable','subject_capacity_reached','revision_capacity_reached','stale_or_invalid_transition','correlation_conflict','session_migration_required','turn_interrupted','busy','output_invalid','delivery_failed','controller_failure','knowledge_declaration_missing','knowledge_profile_missing_declaration','knowledge_identity_mismatch','knowledge_step_incomplete','knowledge_domain_unknown','knowledge_plan_missing','knowledge_plan_invalid','knowledge_plan_unvalidated','knowledge_incorporation_pending','knowledge_index_incompatible','knowledge_record_mismatch','knowledge_record_historical','knowledge_input_missing','knowledge_event_pending','knowledge_evidence_stale','unsafe_state','session_state_oversized','session_state_compacted','session_state_quarantined']);
  codes.add('wrong_workspace');
  const code=error=>codes.has(error?.message)?error.message:'controller_failure';
  function absolute(target,kind,field='runtime_root',mappings=[]) {
    const resolved=pathPolicy.resolve(target,field,mappings);
    for(let current=resolved;;current=path.dirname(current)){
      pathPolicy.inspect(current,field,current===resolved?kind:'directory');
      if(current===path.dirname(current))break;
    }
    return resolved;
  }
  function pointer(location,delivery={mode:'deep',reason:'current_context_required'}){
    const where=JSON.stringify(location);
    if(delivery.mode==='state_unavailable'){
      const reason=delivery.reason+(delivery.episode?' ('+delivery.episode+')':'');
      if(delivery.reason==='turn_interrupted')return 'OOP — TURN ENDED\nStatus context in: '+where+'\nContinuation ended. Follow only new authorized user input.';
      if(delivery.reason==='session_migration_required')return 'OOP — Verify session layout activation before dependent work. Preserve the observed session.';
      if(delivery.reason==='correlation_conflict')return 'OOP — Verify the attributable turn and submission before classifying this input.';
      if(delivery.reason==='turn_checkpoint_unavailable')return 'OOP — Verify the owned turn checkpoint before relying on this input. Retry the same attributable event after recovery.';
      return 'OOP — CONTEXT DEFERRED\nDiagnostic context in: '+where+'\n'+reason+
        ': Defer only work needing current state. Verify the adopted mandatory_oop via contract before reliance. Group matching notices. Obtain a current snapshot after state is available; inspect receipts before any effect retry.';
    }
    if(delivery.turn_view){
      const {file,turn,revision,target,identity}=delivery.turn_view;
      return 'OOP — CURRENT TURN\nRead '+JSON.stringify(file)+' (T'+turn+'/R'+revision+', '+target+'). '+
        (delivery.complete_review?'Review current kernel, index and knowledge before routing. ':'Use the due notice and routing. Reuse verified instructions and acquire missing dependencies. ')+
        'If it changed, acquire evidence for the exact target and verify a current snapshot. Evidence identity '+identity+'.';
    }
    if(['light','targeted'].includes(delivery.mode)){
      const {turn,version,state,...references}=delivery.reminder;
      const presentReferences=Object.fromEntries(Object.entries(references).filter(([,value])=>value!=null));
      const targeted=delivery.mode==='targeted';
      const correlation='T'+turn+'/R'+version+' '+state+' · continuity '+delivery.continuity+
        (targeted&&delivery.reason!=='continuity_unverified'?' · '+delivery.reason:'');
      return 'OOP — CONTEXT REMINDER\nCurrent context in: '+where+'\n'+correlation+'. '+
        (targeted?'Verify kernel, index and knowledge. ':'')+
        (delivery.opening_review?'Review the complete kernel and index unless verified opening content is current and available. ':'')+
        (delivery.review?'Route this input':'Route next action')+' via Semantic Routing Index (recovery.components.index). '+
        'Verify gaps via recovery.acquisition. '+
        'Apply context.delivery_policy and full mandatory_oop before reliance. Apply R08 per effect.'+
        (Object.keys(presentReferences).length?'\n'+JSON.stringify(presentReferences):'');
    }
    if(delivery.review)return 'OOP — MANDATORY CONTEXT\nCurrent context in: '+where+
      '\nReason: '+delivery.reason+'. Acquire the complete current kernel, index and knowledge procedure through recovery.acquisition or verified current reuse. Apply knowledge before classification and route the request. Verify full mandatory_oop and annex before reliance. Apply context.delivery_policy and continue independently authorized work.';
    return 'OOP — MANDATORY CONTEXT\nBefore a substantive answer or dependent effect, read and apply the complete context in: '+JSON.stringify(location)+
      '\nReason: '+delivery.reason+'. Verify full mandatory_oop and annex before reliance. Apply context.delivery_policy and follow its module-routing instructions. '+
      'If acquisition is incomplete, use the configured bounded recovery route. Report unresolved dependencies and continue only independently authorized work.';
  }
  function store(root,chat,result,eventName,errorCodes,generation){
    try{return controller.deliver(root,chat,result,eventName,errorCodes,generation);}
    catch(error){return {locator:error.locator??'(response storage unavailable: '+code(error)+')'};}
  }
  function errorCodes(result,eventName){
    const found=[];
    if(!['available','record_accepted','bootstrap_or_inactive'].includes(result.context.status)){const detail=result.context.diagnostic?.code;found.push(codes.has(detail)?detail:codes.has(result.context.status)?result.context.status:'controller_failure');}
    else if(result.context.busy_phase)found.push('busy');
    if(['failed','unavailable','source_conflict'].includes(result.context.freshness?.status))found.push('controller_failure');
    // ENF-02/UX-09: a context-free turn end has no instruction-delivery requirement.
    if(eventName!=='turn_stop'&&!found.length&&['incomplete','conflict','unavailable'].includes(result.context.instructions?.status))found.push('context_unavailable');
    if(result.context.migration?.status==='migration_procedures_unavailable')found.push('context_unavailable');
    return found;
  }
  function directOutput(result,event){
    const {delivery,...output}=result;
    const {context}=output;
    if(event?.event==='record'&&event.receipt_basis===context.receipt_basis&&event.receipt_basis&&context.status==='record_accepted'&&
        !context.diagnostic&&!context.session_errors?.length&&!context.knowledge_obligations&&context.instructions?.status==='available'){
      const {status,state,turn,version,receipt,receipt_basis,module_base,module_basis,modules}=context;
      output.context={status,state,turn,version,receipt,assessment:context.assessment,receipt_basis,module_base,module_basis,modules,
        notice_requirement:context.notice_requirement,notice_obligations:context.notice_obligations,
        projection:'receipt',procedure:{interface:context.procedure.interface,identity:context.procedure.identity,availability:context.procedure.availability}};
    }
    if(output.context===context&&context.instructions?.common?.oop&&context.delivery_policy?.mandatory_oop){
      const instructions=context.instructions;
      output.context={...context,instructions:{...instructions,common:{...instructions.common,oop:null},
        mandatory_acquisition:{command:'contract',input:{event:'contract',identity:context.delivery_policy.mandatory_oop.content_identity},
          rule:'Before reliance acquire and verify the full output bytes or reuse the identical currently available verified procedure. Hold only affected reliance on a gap.'}}};
    }
    if(Buffer.byteLength(JSON.stringify(output))>MAX)throw Error('output_invalid');
    return output;
  }
  function loadRegistration(root){
    const file=path.join(root,'oop-context-registration.json');if(!fs.existsSync(file))throw Error('registration_missing');absolute(file,'file','registration');
    if(fs.statSync(file).size>65536)throw Error('registration_invalid');
    const load=process.getBuiltinModule('node:module').createRequire(file);delete load.cache[load.resolve(file)];const r=load(file);
    const mappings=pathPolicy.mappings(r?.path_mappings);
    if(r?.format!==1||r.interface!=='oop-context-1'||!identifier(r.installation_uid)||!same(absolute(r.owned_scope,'directory','registration.owned_scope',mappings),root)||
      !same(path.basename(root),r.installation_uid)||!['active','bootstrapping'].includes(r.lifecycle)||
      r.recap_threshold!==undefined&&(!Number.isInteger(r.recap_threshold)||r.recap_threshold<1||r.recap_threshold>1000))throw Error('registration_invalid');
    const project=absolute(r.project_root,'directory','registration.project_root',mappings);
    if(!['runtimes','tools'].some(name=>{
      const relative=path.relative(path.join(project,'.priv',name),root);
      return relative&&relative!=='..'&&!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative);
    }))throw Error('registration_invalid');
    return r;
  }
  const worker="const {createRequire}=require('node:module');const fs=require('node:fs');let s='';process.stdin.on('data',c=>s+=c);process.stdin.on('end',async()=>{try{const x=JSON.parse(s),load=createRequire(x.file);const box={exports:{}};const Module=require('node:module');Module._extensions['.js']=(mod,file)=>{const bytes=fs.readFileSync(file,'utf8');if(require('node:crypto').createHash('sha256').update(bytes).digest('hex')!==x.identity)throw Error();mod._compile(bytes,file);};const a=load(x.file);if(!a||Object.keys(a).length!==2||typeof a.decodeEvent!=='function'||!a.manifest)throw Error();const decoded=x.enforcement?await a.decodeEvent(x.raw,x.context):null;process.stdout.write(JSON.stringify({manifest:a.manifest,decoded}));}catch{process.exitCode=4;}});";
  function loadAdapter(root,raw,registration,enforcement){
    const file=path.join(root,'oop-runtime-adapter.js');if(!fs.existsSync(file))throw Error('adapter_missing');absolute(file,'file');
    if(fs.statSync(file).size>MAX)throw Error('adapter_invalid');
    const source=fs.readFileSync(file,'utf8'),normalize=s=>s.replace(/\r\n/g,'\n');
    const mask=s=>normalize(s).replace(/(\/\/ OOP-EDIT-BEGIN (\w+))([\s\S]*?)(\/\/ OOP-EDIT-END \2)/g,(_,a,b,c,d)=>a+'\n<'+b+'>\n'+d);
    if(mask(source)!==mask(template)||source.includes('OOP_ADAPTER_NOT_IMPLEMENTED'))throw Error('adapter_invalid');
    let declared;
    try{
      const literal=source.split('// OOP-EDIT-BEGIN manifest')[1].split('// OOP-EDIT-END manifest')[0].split('\n').filter(line=>!line.trim().startsWith('//')).join('\n');
      declared=JSON.parse(literal);const stack=[];
      for(let i=0;i<literal.length;i++){
        const ch=literal[i];if(ch==='"'){let end=i+1;for(;end<literal.length;end++){if(literal[end]==='\\'){end++;continue;}if(literal[end]==='"')break;}
          const top=stack.at(-1);if(top?.keys&&top.key){const key=JSON.parse(literal.slice(i,end+1));if(top.keys.has(key))throw Error();top.keys.add(key);top.key=false;}i=end;
        }else if(ch==='{')stack.push({keys:new Set(),key:true});else if(ch==='[')stack.push({});else if(ch==='}'||ch===']')stack.pop();else if(ch===','&&stack.at(-1)?.keys)stack.at(-1).key=true;
      }
    }
    catch{throw Error('manifest_invalid');}
    validateManifest(declared);
    const child=spawnSync(process.execPath,['-e',worker],{input:JSON.stringify({file,raw,enforcement,identity:digest(source),context:{registration,command:'enforcement'}}),encoding:'utf8',timeout:2000,maxBuffer:MAX,windowsHide:true,env:{}});
    if(child.status!==0||child.error)throw Error('adapter_execution_failed');
    let result;try{result=JSON.parse(child.stdout);}catch{throw Error('adapter_execution_failed');}
    if(JSON.stringify(declared)!==JSON.stringify(result.manifest))throw Error('manifest_invalid');
    return {...result,identity:digest(source)};
  }
  function alternatives(key){const parts=key.split('|');if(parts.some(s=>!s||s!==s.trim())||new Set(parts).size!==parts.length)throw Error('manifest_invalid');return parts;}
  function validateDelivery(delivery){
    if(!object(delivery)||typeof delivery.basis!=='string'||!delivery.basis.trim())throw Error('manifest_invalid');
    const keys=Object.keys(delivery).sort().join(',');
    if(delivery.mode==='preview'){
      if(keys!=='basis,mode,preamble,visible_prefix_bytes'||typeof delivery.preamble!=='string'||!delivery.preamble.trim()||
        !delivery.preamble.isWellFormed()||!Number.isSafeInteger(delivery.visible_prefix_bytes)||delivery.visible_prefix_bytes>MAX||
        Buffer.byteLength(delivery.preamble+'\n')>delivery.visible_prefix_bytes)throw Error('manifest_invalid');
    }else if(keys!=='basis,mode'||!['complete','separate','unavailable','none'].includes(delivery.mode))throw Error('manifest_invalid');
  }
  // UX-09/ENF-02: a turn end carries no context, so its template has no placeholder and mode none.
  function contextFree(response){
    const used=[response.stdout,response.stderr].some(text=>text.replace(/\{\{\{\{|\}\}\}\}/g,'').includes('{{'));
    if(response.context_delivery.mode!=='none'||used)throw Error('manifest_invalid');
  }
  function validateAdmission(spec, manifest) {
    if (!object(spec)||!['basis,hold,proceed','basis,hold,proceed,receipt_basis','basis,hold,proceed,scope_basis','basis,hold,proceed,receipt_basis,scope_basis'].includes(Object.keys(spec).sort().join(','))||
        (Object.hasOwn(spec,'receipt_basis')&&(typeof spec.receipt_basis!=='string'||!spec.receipt_basis.trim()||spec.receipt_basis.length>1024))||
        (Object.hasOwn(spec,'scope_basis')&&(typeof spec.scope_basis!=='string'||!spec.scope_basis.trim()||spec.scope_basis.length>1024))||
        typeof spec.basis!=='string'||!spec.basis.trim()||spec.basis.length>1024) throw Error('manifest_invalid');
    for (const decision of ['hold','proceed']) {
      const response=spec[decision];
      if (!object(response)||Object.keys(response).sort().join(',')!=='context_delivery,exit_code,stderr,stdout'||
          response.context_delivery?.mode!=='complete'||!Number.isInteger(response.exit_code)||response.exit_code<0||response.exit_code>255||
          typeof response.stdout!=='string'||typeof response.stderr!=='string') throw Error('manifest_invalid');
      validateDelivery(response.context_delivery);
      render(response,manifest,{},true);
    }
    if (JSON.stringify(spec.hold)===JSON.stringify(spec.proceed)) throw Error('manifest_invalid');
  }
  function validateManifest(m){
    if(!object(m)||m.schema_version!==1||typeof m.host!=='string'||!m.host.trim()||typeof m.runtime_version!=='string'||!m.runtime_version.trim()||
      !Array.isArray(m.documentation)||!m.documentation.length||m.documentation.some(d=>!object(d)||!['source','section'].every(k=>typeof d[k]==='string'&&d[k].trim()))||
      typeof m.invocation_basis!=='string'||!m.invocation_basis.trim()||typeof m.continuation_basis!=='string'||!m.continuation_basis.trim()||
      !Array.isArray(m.nonblocking_exit_codes)||!m.nonblocking_exit_codes.length||m.nonblocking_exit_codes.some(c=>!Number.isInteger(c)||c<0||c>255)||
      !object(m.supported_commands)||!object(m.placeholders))throw Error('manifest_invalid');
    if(m.context_continuity_basis!==undefined&&(typeof m.context_continuity_basis!=='string'||!m.context_continuity_basis.trim()||
      m.context_continuity_basis.length>1024))throw Error('manifest_invalid');
    if(m.session_lifecycle_basis!==undefined&&(typeof m.session_lifecycle_basis!=='string'||!m.session_lifecycle_basis.trim()||
      m.session_lifecycle_basis.length>1024))throw Error('manifest_invalid');
    if(m.session_migration_basis!==undefined&&(typeof m.session_migration_basis!=='string'||!m.session_migration_basis.trim()||
      m.session_migration_basis.length>1024||!m.session_lifecycle_basis))throw Error('manifest_invalid');
    for(const [command,events]of Object.entries(m.supported_commands)){
      if(!['session_open','prompt','operation_entry','operation_completion','turn_stop','session_end','notice_delivery','continuity_delivery','admission','session_migrate'].includes(command)||!object(events)||!Object.keys(events).length||
          ['session_end','notice_delivery'].includes(command)&&!m.session_lifecycle_basis)throw Error('manifest_invalid');
      const seen=new Set();for(const [key,response]of Object.entries(events)){
        for(const event of alternatives(key)){if(seen.has(event))throw Error('manifest_invalid');seen.add(event);}
        if(command==='admission'){validateAdmission(response,m);continue;}
        if(!object(response)||Object.keys(response).sort().join(',')!=='context_delivery,exit_code,stderr,stdout'||
          typeof response.stdout!=='string'||typeof response.stderr!=='string'||!m.nonblocking_exit_codes.includes(response.exit_code))throw Error('manifest_invalid');
        validateDelivery(response.context_delivery);
        if(['turn_stop','session_end'].includes(command)){contextFree(response);render(response,m,{},true);continue;}
        if(response.context_delivery.mode==='none')throw Error('manifest_invalid');
        // Every variant forwards complete context. Templates cannot discard it.
        const contextUses=[];
        for(const text of [response.stdout,response.stderr])text.replace(/\{\{\{\{|\}\}\}\}|\{\{([A-Za-z][A-Za-z0-9_]*)\}\}/g,(token,name)=>{
          const p=name?m.placeholders[name]:null;
          if(p&&(['additionalContext','response.additionalContext'].includes(p.source)||p.source==='response'&&p.type==='json'&&p.encoding==='json'))contextUses.push(p);
          return token;
        });
        if(contextUses.length!==1||!contextUses[0].required||
          response.context_delivery.mode==='preview'&&contextUses[0].source==='response')throw Error('manifest_invalid');
        render(response,m,{additionalContext:'validation',response:{}},true);
      }
    }
    if(!m.supported_commands.session_open||!m.supported_commands.prompt)throw Error('manifest_invalid');
    const stopEvents=new Set(['turn_stop','session_end'].flatMap(kind=>Object.keys(m.supported_commands[kind]??{}).flatMap(alternatives)));
    if(Object.keys(m.supported_commands.admission??{}).flatMap(alternatives).some(event=>stopEvents.has(event)))
      throw Error('manifest_invalid');
  }
  function render(spec,manifest,values,validation=false){
    if(spec.context_delivery.mode==='preview'&&values.response?.delivery?.mode!=='state_unavailable'){
      if(typeof values.additionalContext!=='string')throw Error('placeholder_invalid');
      const additionalContext=spec.context_delivery.preamble+'\n'+values.additionalContext;
      values={additionalContext,response:{...values.response,additionalContext}};
    }
    const placeholders=manifest.placeholders;
    for(const [name,p] of Object.entries(placeholders))if(!/^[A-Za-z][A-Za-z0-9_]{0,63}$/.test(name)||!object(p)||
      !/^(?:additionalContext|response)(?:\.[A-Za-z][A-Za-z0-9_]*)*$/.test(p.source)||p.source.split('.').some(k=>['constructor','prototype','__proto__'].includes(k))||
      !['string','number','boolean','json'].includes(p.type)||typeof p.required!=='boolean'||!['text','json','json-string'].includes(p.encoding)||
      !p.required&&typeof p.absent!=='string'||p.encoding==='text'&&p.type!=='string'||p.encoding==='json-string'&&p.type!=='string')throw Error('placeholder_invalid');
    const channel=text=>text.replace(/\{\{\{\{|\}\}\}\}|\{\{([A-Za-z][A-Za-z0-9_]*)\}\}|\{\{|\}\}/g,(token,name)=>{
      if(token==='{{{{')return '{{';if(token==='}}}}')return '}}';if(!name||!Object.hasOwn(placeholders,name))throw Error('placeholder_invalid');
      const p=placeholders[name];let v=values;for(const part of p.source.split('.'))v=object(v)&&Object.hasOwn(v,part)?v[part]:undefined;
      if(v===undefined&&validation)v=p.type==='string'?'validation':p.type==='number'?0:p.type==='boolean'?false:{};
      if(v===undefined){if(p.required)throw Error('placeholder_invalid');return p.absent;}
      if(p.type!=='json'&&typeof v!==p.type)throw Error('placeholder_invalid');
      return p.encoding==='json'?JSON.stringify(v):p.encoding==='json-string'?JSON.stringify(v).slice(1,-1):v;
    });
    const stdout=channel(spec.stdout),stderr=channel(spec.stderr);
    if(!stdout.isWellFormed()||!stderr.isWellFormed()||Buffer.byteLength(stdout+stderr)>MAX)throw Error('output_invalid');
    return {stdout,stderr,exitCode:spec.exit_code};
  }
  function nativeValues(text,status,locator,delivery){return {additionalContext:text,response:{additionalContext:text,status,locator,delivery}};}
  async function execute(args,input,failure){
    let root,registration,selected,manifest,command,chat,eventName;const rawArgs=args;
    try{
      if(typeof args[0]==='string')root=absolute(args[0],'directory');
      if(!root)throw Error('unsupported_invocation');
      registration=loadRegistration(root);
      const supported=args.length===2&&['enforcement','session_open','prompt','record','snapshot','assertions','acquire','diagnose','contract'].includes(args[1]);
      command=args[1];
      // Preserve root validation on rejected or direct calls. Only a valid native input is decoded.
      let raw,inputError=supported?(failure??(typeof input!=='string'||Buffer.byteLength(input)>65536?'input_limit':undefined)):'unsupported_invocation';
      if(!inputError)try{raw=JSON.parse(input);}catch{inputError='input_invalid';}
      const native=!inputError&&command==='enforcement';
      const loaded=loadAdapter(root,native?raw:null,registration,native);manifest=loaded.manifest;
      registration={...registration,session_profile:typeof manifest.session_lifecycle_basis==='string'?'dated':'compatible',
        session_writer:loaded.identity,notice_observation_supported:Boolean(manifest.supported_commands.notice_delivery)};
      if(inputError)throw Error(inputError);
      if(command==='contract'){
        const policy=controller.config.delivery_policy;
        if(!object(raw)||raw.event!=='contract'||Object.keys(raw).length!==2||raw.identity!==policy.mandatory_oop.content_identity)throw Error('input_invalid');
        const stdout=controller.contractBytes();
        if('sha256:'+digest(stdout)!==raw.identity||Buffer.byteLength(stdout)>MAX)throw Error('output_invalid');
        return {stdout,stderr:'',exitCode:0};
      }
      if(command==='diagnose'){
        if(!object(raw)||raw.event!=='diagnose'||Object.keys(raw).length!==1)throw Error('input_invalid');
        const result=controller.diagnose(registration,manifest,loaded.identity);
        return {stdout:JSON.stringify(result)+'\n',stderr:'',exitCode:result.binding==='verified'?0:1};
      }
      if(command==='record'){
        const availability=kind=>{
          if(!Array.isArray(registration.admission_paths))return 'unverified';
          const rows=registration.admission_paths.filter(row=>row?.kind===kind);
          return rows.some(row=>row.installed===true&&row.host===manifest.host&&row.version===manifest.runtime_version&&
            row.adapter===loaded.identity&&Object.keys(manifest.supported_commands.admission??{}).some(key=>alternatives(key).includes(row.event))&&
            controller.assessPath(row,manifest.supported_commands).prevention)?'configured':'uncovered';
        };
        registration={...registration,availability:{action:availability('action'),completion:availability('completion')}};
      }
      let event=raw,generation;
      if(command==='enforcement'){
        const {decoded,identity}=loaded;
        if(!object(decoded)||Object.keys(decoded).some(k=>!['native_event','event'].includes(k))||typeof decoded.native_event!=='string'||decoded.native_event.includes('|')||
          !object(decoded.event)||!['session_open','prompt','operation_entry','operation_completion','turn_stop','session_end','notice_delivery','continuity_delivery','admission','session_migrate'].includes(decoded.event.event))throw Error('native_event_invalid');
        if(identifier(decoded.event.chat))chat=decoded.event.chat;eventName=decoded.event.event;
        const entries=Object.entries(manifest.supported_commands[decoded.event.event]??{});
        selected=entries.find(([key])=>alternatives(key).includes(decoded.native_event))?.[1];
        if(!selected)throw Error('native_event_invalid');event=decoded.event;
        if(eventName==='session_migrate')registration={...registration,session_migration_verified:Boolean(manifest.session_migration_basis)};
        if((event.turn_ref!==undefined||event.continuity_destination!==undefined)&&registration.session_profile!=='dated')
          throw Error('native_event_invalid');
        if(eventName==='admission'&&object(event.gate)){
          const paths=registration.admission_paths;
          const matches=Array.isArray(paths)?paths.filter(row=>row?.event===decoded.native_event&&row.kind===event.gate.kind):[];
          const path=matches.length===1?matches[0]:null;
          const evidence=controller.assessPath(path,manifest.supported_commands);
          registration={...registration,uncovered:path?.adapter!==identity||path?.host!==manifest.host||
            path?.version!==manifest.runtime_version||path?.installed!==true||!evidence.coverage||!evidence.prevention};
        }
        if(eventName==='admission'&&object(event.gate)&&!selected.receipt_basis){
          const {context_receipt,...gate}=event.gate;
          event={...event,gate};
        }
        if(eventName==='admission'&&object(event.gate)&&!selected.scope_basis){
          const {effect_scope,...gate}=event.gate;
          event={...event,gate};
        }
        if(chat&&manifest.context_continuity_basis&&selected.context_delivery?.mode==='complete'&&identifier(event.context_generation))
          generation=digest(JSON.stringify([registration.installation_uid,chat,identity,event.context_generation]));
      }else if(!object(raw)||raw.event!==command||['budget','publication','submission_ref','turn_ref','continuity_destination'].some(field=>Object.hasOwn(raw,field)))throw Error('input_invalid');
      if(command==='acquire'){
        const result=controller.acquire(root,event,registration);
        return {stdout:JSON.stringify(result)+'\n',stderr:'',exitCode:['partial','complete'].includes(result.status)?0:1};
      }
      const result=controller.compose(registration,event,undefined,Boolean(selected));
      if(selected&&eventName==='admission'){
        const decision=result.context.status==='available'&&result.context.admission?.decision==='proceed'?'proceed':'hold';
        const {locator,delivery}=registration.session_profile==='dated'&&decision==='proceed'?
          {locator:null,delivery:{mode:'light',reason:'attributed_admission'}}:store(root,chat,result,eventName,errorCodes(result,eventName));
        if(!locator&&decision==='proceed'){
          const values=nativeValues('OOP — Use the verified current closure and exact admission receipt.',result.context.status,locator,delivery);
          values.response.admission=result.context.admission;
          return render(selected.proceed,manifest,values);
        }
        const values=nativeValues(pointer(locator,delivery),result.context.status,locator,delivery);
        values.response.admission=result.context.admission??{decision:'hold',outcome:'UNSUPPORTED',reason:result.context.status};
        return render(selected[decision],manifest,values);
      }
      if(selected&&eventName==='session_end')return render(selected,manifest,{});
      if(selected&&eventName==='notice_delivery'){
        const status=result.context.notice_status??'unverified';
        const values=nativeValues(status==='recorded'?'OOP — Use the attributable message receipt.':
          'OOP — Verify the due message, user presentation and current revision before reliance.',
          result.context.status,null,{mode:'light',reason:'scoped_message_observation'});
        values.response.notice_status=status;
        return render(selected,manifest,values);
      }
      if(selected&&eventName==='turn_stop'){
        // UX-09: the stop is recorded; the declared context-free template is emitted unchanged.
        const errors=errorCodes(result,eventName);
        if(registration.session_profile!=='dated'||errors.length)store(root,chat,result,eventName,errors);
        return render(selected,manifest,{});
      }
      if(selected&&eventName==='session_migrate'){
        const status=result.context.status;
        const verified=status==='available'&&result.context.layout_migration==='verified';
        const text=verified?'OOP — Verified the owned session layout. Apply the current entry procedure.':
          'OOP — Session layout activation requires reconciliation. Preserve the observed writer and withhold affected work.';
        const values=nativeValues(text,status,null,{mode:'state_unavailable',reason:'layout_transition'});
        values.response.layout_migration=verified?'verified':'unverified';
        return render(selected,manifest,values);
      }
      if(selected){
        if(registration.session_profile==='dated'&&['operation_entry','operation_completion'].includes(eventName)&&
            !event.budget&&!event.publication&&!event.outcome&&!generation&&result.context.status==='available'&&
            !result.context.continuity_obligations?.length&&!result.context.continuity?.hold&&!result.context.notice_requirement){
          const text='OOP — Use current verified context. Recover through the owned snapshot if availability is uncertain.';
          return render(selected,manifest,nativeValues(text,result.context.status,null,{mode:'light',reason:'unchanged_operation'}));
        }
        const {locator,delivery}=store(root,chat,result,eventName,errorCodes(result,eventName),generation);
        const pending=result.context.continuity_obligations??[];
        const reserve=pending.filter(item=>item.reason==='reserve');
        const exchanges=pending.filter(item=>item.reason==='exchange');
        const advisory=pending.filter(item=>item.reason==='advisory');
        const warn=pending.some(item=>!item.warning);
        const warningInstruction=warn&&'Generate an explicit, self-contained heading and notice in the user language. Use a standalone user-visible message or the first distinct response block, before ordinary work or recap preparation. State the actual trigger, practical effect, recommended or required action and recap status. Apply UX-08 and the current obligations.';
        const notices=[
          reserve.length&&'Continuity reserve: '+(reserve.some(item=>!item.warning)?
            'warn the user now on the verified measurement or actual exhaustion signal and suspend new non-essential work.':
            'resume the first phase without delivery evidence and keep new non-essential work suspended.'),
          !reserve.length&&result.context.continuity?.hold&&'Continuity: observed capacity currently prevents ordinary work.',
          (result.context.recap||exchanges.length)&&'R27: '+(exchanges.some(item=>!item.warning)?
            'warn the user now that a new session is recommended; request the continuity decision before preparing the recap.':
            'resume the first unevidenced recap phase before further substantive work.'),
          advisory.length&&'Continuity notice: use the observed trigger, acquire the continuity decision and prepare a verified handoff if chosen.',
          warningInstruction,
          pending.some(item=>item.decision_required&&!item.decision)&&'Ask through verified ISUIR using eligible options. Otherwise ask visibly and end the turn before ordinary work. Recover the same pending question until answered.',
          ['publish_now','blocked'].includes(result.context.publication?.disposition)&&'Publication: acquire the current disposition before dependent work.'
        ].filter(Boolean);
        const reference=pointer(locator,delivery);
        if(registration.session_profile==='dated'&&result.context.notice_requirement&&!delivery?.turn_view&&!pending.length)
          notices.push('Present the due notice in the workspace user language. Give the concrete reason, consequence and next action.');
        const text=delivery?.reason==='turn_interrupted'?reference:[reference,...notices].join('\n');
        const values=nativeValues(text,result.context.status,locator,delivery);
        if (result.context.delivery_status) values.response.delivery_status=result.context.delivery_status;
        if(result.context.layout_migration)values.response.layout_migration=result.context.layout_migration;
        return render(selected,manifest,values);
      }
      const output=directOutput(result,event);
      if(command==='record'&&registration.session_profile==='dated'&&result.context.status==='record_accepted'&&!result.context.receipt?.replayed){
        const acquired=store(root,event.chat,result,'record',errorCodes(result,'record'));
        if(acquired.delivery?.turn_view)output.turn_view=acquired.delivery.turn_view;
      }
      if(command==='snapshot'&&event.admission_context===true&&result.context.status==='available'&&result.context.turn_state?.state==='active'){
        const acquired=store(root,event.chat,result,eventName??'snapshot',errorCodes(result,'snapshot'));
        if(acquired.delivery){
          output.acquisition_locator=acquired.locator;
          output.acquisition_delivery=acquired.delivery;
        }else output.acquisition_delivery={mode:'state_unavailable',reason:'response_storage_unavailable'};
      }
      const rejectedAssertion=command==='assertions'&&['stale','plan_unavailable'].includes(result.context.assertion_result?.disposition);
      return {stdout:JSON.stringify(output)+'\n',stderr:'',exitCode:(command==='record'?result.context.status==='record_accepted':result.context.status==='available'&&!rejectedAssertion)?0:1};
    }catch(error){
      const detail=error.session??pathPolicy.diagnostic(error),failed=detail?.code??code(error),result=controller.response({status:'context_unavailable',state:'intake',history:[],freshness:{status:'unavailable'},
        diagnostic:detail??{code:failed,remedy:'Inspect the owned registration, root adapter and session store under current repair authority; present this diagnostic and continue independent authorized work.'},
        busy_phase:failed==='busy'?error.cause:undefined});
      // ENF-02/UX-09: only a decoded session opening or prompt receives context. A turn end or an
      // undecoded native event receives none; its stored outcome is disclosed at the next delivery.
      const silent={stdout:'',stderr:'',exitCode:0};
      if(root&&(command==='enforcement'||rawArgs[1]==='enforcement')){
        const {locator,delivery}=store(root,chat,result,eventName,[failed]);
        if(selected&&eventName==='admission')try{
          const values=nativeValues(pointer(locator,delivery),result.context.status,locator,delivery);
          values.response.admission={decision:'hold',outcome:'HOLD',reason:failed};
          return render(selected.hold,manifest,values);
        }catch{return {...silent,exitCode:1};}
        if(selected&&['turn_stop','session_end'].includes(eventName))try{return render(selected,manifest,{});}catch{return silent;}
        if(selected)try{return render(selected,manifest,nativeValues(pointer(locator,delivery),result.context.status,locator,delivery));}catch{/* No guessed native response or event. */}
        return silent;
      }
      if(rawArgs[1]==='enforcement')return {...silent,stderr:JSON.stringify({code:failed})+'\n'};
      return {stdout:JSON.stringify(directOutput(result))+'\n',stderr:JSON.stringify({code:failed})+'\n',exitCode:1};
    }
  }
  return {execute,validateManifest,render,absolute,pointer};
}
module.exports={contextRuntime};
