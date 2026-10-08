'use strict';
const {runtimePaths}=require('./runtime-paths.cjs');
const {runtimeOperationalRules}=require('./runtime-instructions.cjs');
const {runtimeGuidance}=require('./runtime-guidance.cjs');
function sessionProvenance(pathPolicy) {
  const path=process.getBuiltinModule('node:path');
  const id=value=>typeof value==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(value);
  const reasonActions={
    evidence_invalid:'Verify the adapter session identity and event mapping.',
    evidence_scope_conflict:'Reconcile the observed workspace and authorized installation.',
    conversation_mapping_conflict:'Reconcile the current native-to-logical mapping and preserve existing checkpoints.'
  };
  function binding({event,chat,native,cwd:observedWorkspace},registration) {
    const subject={event,chat,native};
    const result=(status,details={})=>({...subject,status,...details});
    const normalize=value=>pathPolicy.resolve(value,'event_workspace',pathPolicy.mappings(registration.path_mappings));
    const within=(root,location)=>{
      const relative=path.relative(root,location);
      return relative!=='..'&&!relative.startsWith('..'+path.sep)&&!path.isAbsolute(relative);
    };
    if(!event||!id(native)||!id(chat))return result('evidence_invalid');
    try {
      const cwd=normalize(observedWorkspace);
      if(!within(normalize(registration.project_root),cwd)||!pathPolicy.aliasFree(cwd))
        return {...result('evidence_scope_conflict'),identityConflict:true};
      subject.cwd=cwd;
    } catch {return {...result('evidence_scope_conflict'),identityConflict:true};}
    return result('adapter_bound');
  }
  return {binding,reasonActions};
}

// Serialized into the official controller; local integration, never policy authority.
function contextRuntime(controller) {
  const guidance=runtimeGuidance();
  const pathPolicy=runtimePaths();
  const fs=process.getBuiltinModule('node:fs'),path=process.getBuiltinModule('node:path');
  const {createHash}=process.getBuiltinModule('node:crypto');
  const {spawnSync}=process.getBuiltinModule('node:child_process');
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const digest=x=>createHash('sha256').update(x).digest('hex');
  const provenance=sessionProvenance(pathPolicy);
  const requestEvents=['new_session','prompt','finalizing'];
  const contextToken='{{additionalContext}}';
  const {equal:same}=pathPolicy;
  const identifier=x=>typeof x==='string'&&/^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(x);
  const MAX=262144;
  const codes=new Set(['unsupported_invocation','invalid_path','unsafe_path','registration_invalid','registration_missing','adapter_missing','adapter_invalid','adapter_execution_failed','manifest_invalid','native_event_invalid','placeholder_invalid','input_invalid','input_limit','input_timeout','context_unavailable','unsupported_event','invalid_event','invalid_record','managed_planning_required','unresolved_facets','bootstrap_or_inactive','local_coordination_unavailable','chat_unavailable','subject_capacity_reached','revision_capacity_reached','stale_or_invalid_transition','correlation_conflict','session_binding_required','turn_interrupted','busy','output_invalid','delivery_failed','controller_failure','knowledge_declaration_missing','knowledge_profile_missing_declaration','knowledge_identity_mismatch','knowledge_step_incomplete','knowledge_domain_unknown','knowledge_plan_missing','knowledge_plan_invalid','knowledge_plan_unvalidated','knowledge_incorporation_pending','knowledge_index_incompatible','knowledge_record_mismatch','knowledge_input_missing','knowledge_event_pending','knowledge_evidence_stale','unsafe_state','session_state_oversized','session_state_compacted','session_state_quarantined']);
  codes.add('wrong_workspace');
  codes.add('handoff_evidence_invalid');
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
      if(delivery.reason==='turn_interrupted')return 'Controller context — TURN ENDED\nStatus context in: '+where+'\nContinuation ended. Follow only new authorized user input.';
      if(delivery.reason==='session_binding_required')return 'Controller context — Update the active session binding before dependent work. Preserve earlier evidence separately.'+
        (delivery.binding_reason?' Check: '+delivery.binding_reason+'. '+(provenance.reasonActions[delivery.binding_reason]??'Verify the session identity and registered workspace on the next eligible event.'):'');
      if(delivery.reason==='correlation_conflict')return 'Controller context — Submission conflict. Verify the attributable turn and submission before classifying this input.';
      if(delivery.reason==='turn_checkpoint_unavailable')return 'Controller context — Verify the owned turn checkpoint before relying on this input. Retry the same attributable event after recovery.';
      return 'Controller context — CONTEXT DEFERRED\nDiagnostic context in: '+where+'\n'+reason+
        ': Defer only work needing current state. Verify the adopted mandatory_oop via contract before reliance. Group matching notices. Obtain a current snapshot after state is available; inspect receipts before any effect retry.';
    }
    if(delivery.turn_view){
      const {file,turn,revision,target}=delivery.turn_view;
      return 'Controller context — CURRENT TURN\nRead '+JSON.stringify(file)+' (T'+turn+'/R'+revision+', '+target+'). '+
        (turn===0?'Use opening_context. ':'Use the top-level target when it matches, otherwise select its entry in revisions. ')+
        (turn===0?'Resolve the bootstrap or adoption instructions from the opening context. ':'Read the complete context.brief.text before dependent work. ')+
        'If the target changed, obtain a current snapshot before relying on it. Use historical entries only as evidence. '+
        (delivery.chat?'If direct reading is unavailable, use the same controller and installation root with command acquire and JSON input '+
          JSON.stringify({event:'acquire',chat:delivery.chat,turn,revision,target,offset:0})+'. Continue at next_offset until complete.':'');
    }
    return 'Controller context — CURRENT CONTEXT\nRead the current context at '+where+' before dependent work. '+
      'If it is unavailable, obtain a current snapshot. Continue independently authorized work.';
  }
  function store(root,chat,result,eventName,errorCodes,generation,registration){
    try{return controller.deliver(root,chat,result,eventName,errorCodes,generation,registration);}
    catch(error){return {locator:error.locator??'(response storage unavailable: '+code(error)+')',
      delivery:{mode:'state_unavailable',reason:'turn_context_write_failed'}};}
  }
  function briefPointer(delivery,root){
    const intro='This workspace is managed by OOP. ';
    if(delivery?.reason==='turn_interrupted')return intro+'The turn has ended. Wait for new authorized input.';
    const view=delivery?.turn_view;
    if(!delivery?.brief||!view)return intro+'The current brief is unavailable ('+(delivery?.reason??'unverified context')+'). Recover a snapshot before dependent work.';
    const {file,turn,revision,target}=view;
    const request=/[\\/]R[1-9]\d*\.json$/.test(file);
    return intro+(delivery.brief_header??delivery.brief)+'\n'+runtimeOperationalRules('brief_pointer')+'\nRead '+
      (request?'context.brief.text in the matching entry of revisions':'context.brief.text')+' in '+file+' ('+(request?'request=':'turn=')+turn+', revision='+revision+
      ', response_id='+target+').'+
      '\nIf you cannot read the file, invoke the controller acquire command in '+JSON.stringify(root)+' with '+
      JSON.stringify({event:'acquire',chat:delivery.chat,[request?'request':'turn']:turn,revision,target,offset:0})+'. Continue from next_offset until complete.'+
      (delivery.brief_header?'\n'+delivery.brief:'');
  }
  function errorCodes(result,eventName){
    const found=[];
    const diagnostic=result.context.diagnostic?.code;
    if(['stop_check_unverified','g1_assertion_completion_unverified'].includes(diagnostic))found.push(diagnostic);
    if(!['available','record_accepted','bootstrap_or_inactive'].includes(result.context.status)){const detail=result.context.diagnostic?.code;found.push(codes.has(detail)?detail:codes.has(result.context.status)?result.context.status:'controller_failure');}
    else if(result.context.busy_phase)found.push('busy');
    if(['failed','unavailable','source_conflict'].includes(result.context.freshness?.status))found.push('controller_failure');
    // ENF-02/UX-09: a context-free turn end has no instruction-delivery requirement.
    if(!['turn_stop','turn_interrupted','session_end'].includes(eventName)&&!found.length&&['incomplete','conflict','unavailable'].includes(result.context.instructions?.status))found.push('context_unavailable');
    if(['adoption_procedure_unavailable','controller_reload_required'].includes(result.context.adoption?.status))found.push('context_unavailable');
    return found;
  }
  function message(text=''){
    return runtimeOperationalRules('controller_message')+(text?'\n'+text:'');
  }
  function jsonResponse(output,exitCode,stderr=''){
    const stdout=JSON.stringify({...output,additionalContext:message(output.additionalContext)})+'\n';
    if(Buffer.byteLength(stdout)+Buffer.byteLength(stderr)>MAX)throw Error('output_invalid');
    return {stdout,stderr,exitCode};
  }
  function directOutput(result){
    const {delivery,...output}=result;
    const {context}=output;
    if(output.context===context&&context.instructions?.common?.oop&&context.delivery_policy?.mandatory_oop){
      const instructions=context.instructions;
      output.context={...context,instructions:{...instructions,common:{...instructions.common,oop:null},
        mandatory_acquisition:{command:'contract',input:{event:'contract'},
          rule:message('Before reliance read the complete current procedure through the adopted controller or reuse the current complete procedure if available. Hold only affected reliance on a gap.')}}};
    }
    if(Buffer.byteLength(JSON.stringify(output))>MAX)throw Error('output_invalid');
    return output;
  }
  function loadRegistration(root, configuration){
    const r=configuration.document?.runtime;
    if(configuration.status==='missing')throw Error('registration_missing');
    if(!object(r)||Object.keys(r).some(key=>!['interface','runtime_name','installation_uid','lifecycle','filesystem_local','path_mappings','instruction_sources','operations_binding','admission_paths','product_identity'].includes(key))||
      r.interface!=='oop-context-1'||!identifier(r.installation_uid)||!['active','bootstrapping'].includes(r.lifecycle)||typeof r.filesystem_local!=='boolean')throw Error('registration_invalid');
    const identity=r.product_identity;
    if(identity!==undefined&&(!object(identity)||Object.keys(identity).length!==3||!identifier(identity.evidence_ref)||
        ![identity.vendor,identity.product].every(value=>typeof value==='string'&&value.length<=128&&
          value.trim()===value&&value.length>0&&value.isWellFormed()&&!/[\x00-\x1f\x7f]/.test(value))))throw Error('registration_invalid');
    pathPolicy.mappings(r.path_mappings);
    const project=absolute(path.dirname(path.dirname(root)),'directory','registration.project_root');
    if(!pathPolicy.runtimeLocation(project,root,r.runtime_name))throw Error('registration_invalid');
    const native=configuration.document.native;
    const turnBrief=configuration.document.guidance?.turn_brief==='english';
    return {...r,format:1,project_root:project,owned_scope:root,surface_inventory:native?.surface_inventory,native_boundaries:native?.boundaries,
      turn_brief:turnBrief,request_storage:true};
  }
  function decodeAdapterSnapshot(){
    const fs=require('node:fs'),vm=require('node:vm'),{createHash}=require('node:crypto');
    let input='';
    process.stdin.setEncoding('utf8');
    process.stdin.on('data',chunk=>{input+=chunk;});
    process.stdin.on('end',async()=>{
      try{
        const {file,identity,raw}=JSON.parse(input);
        const bytes=fs.readFileSync(file,'utf8');
        if(createHash('sha256').update(bytes).digest('hex')!==identity)throw Error();
        const argument=JSON.stringify(JSON.stringify(raw));
        const source="'use strict';const module={exports:{}};\n"+bytes+
          "\nJSON.stringify({decoded:module.exports.decodeEvent(JSON.parse("+argument+"))})";
        const output=vm.runInNewContext(source,Object.create(null),{timeout:1000,contextCodeGeneration:{strings:false,wasm:false}});
        process.stdout.write(output);
      }catch{process.exitCode=4;}
    });
  }
  const worker='('+decodeAdapterSnapshot.toString()+')();';
  function readAdapter(root){
    const file=path.join(root,'oop-runtime-adapter.js');if(!fs.existsSync(file))throw Error('adapter_missing');absolute(file,'file');
    if(fs.statSync(file).size>MAX)throw Error('adapter_invalid');
    const source=fs.readFileSync(file,'utf8'),normalize=s=>s.replace(/\r\n/g,'\n');
    const mask=s=>normalize(s).replace(/(\/\/ OOP-EDIT-BEGIN (\w+))([\s\S]*?)(\/\/ OOP-EDIT-END \2)/g,(_,a,b,c,d)=>a+'\n<'+b+'>\n'+d);
    if(source.includes('OOP_ADAPTER_NOT_IMPLEMENTED'))throw Error('adapter_invalid');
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
    const identity=digest(source);
    const scaffold=mask(source);
    const template=controller.config.adapter_template;
    if(typeof template!=='string'||scaffold!==mask(template))throw Error('adapter_invalid');
    validateRequestManifest(declared);
    return {file,manifest:declared,identity};
  }
  function decodeEvent(adapter,raw){
    const child=spawnSync(process.execPath,['-e',worker],{
      input:JSON.stringify({file:adapter.file,identity:adapter.identity,raw}),encoding:'utf8',
      timeout:2000,maxBuffer:MAX,env:{}
    });
    if(child.status!==0||child.error)throw Error('adapter_execution_failed');
    try{return JSON.parse(child.stdout).decoded;}catch{throw Error('adapter_execution_failed');}
  }
  function validateRequestManifest(manifest){
    if(!object(manifest)||manifest.schema_version!==1||
        Object.keys(manifest).sort().join(',')!=='character_map,routes,schema_version,silent_quit'||
        !object(manifest.character_map)||!object(manifest.routes)||
        Object.entries(manifest.character_map).some(([character,replacement])=>
          [...character].length!==1||!character.isWellFormed()||
          typeof replacement!=='string'||!replacement.isWellFormed())||
        !['new_session','prompt'].some(event=>Object.hasOwn(manifest.routes,event)))
      throw Error('manifest_invalid');
    function response(spec){
      if(!object(spec)||Object.keys(spec).sort().join(',')!=='exit_code,stderr,stdout'||
          typeof spec.stdout!=='string'||typeof spec.stderr!=='string'||
          !spec.stdout.isWellFormed()||!spec.stderr.isWellFormed()||
          !Number.isInteger(spec.exit_code)||spec.exit_code<0||spec.exit_code>255)throw Error('manifest_invalid');
    }
    response(manifest.silent_quit);
    if(manifest.silent_quit.stdout||manifest.silent_quit.stderr)throw Error('manifest_invalid');
    for(const [event,route] of Object.entries(manifest.routes)){
      if(!requestEvents.includes(event)||!object(route)||Object.keys(route).join(',')!=='responses'||
          !object(route.responses))throw Error('manifest_invalid');
      const {responses}=route;
      const required=event==='finalizing'?['release','block']:['default'];
      if(!required.every(variant=>Object.hasOwn(responses,variant))||
          Object.keys(responses).some(variant=>!['default','release','block'].includes(variant)))
        throw Error('manifest_invalid');
      for(const spec of Object.values(responses))response(spec);
      const contextResponse=responses[event==='finalizing'?'block':'default'];
      if(!contextResponse.stdout.includes(contextToken)&&!contextResponse.stderr.includes(contextToken))
        throw Error('manifest_invalid');
    }
  }
  function requestResponse(manifest,event,{variant,additionalContext=''}){
    const spec=manifest.routes[event].responses[variant];
    let escapedContext='';
    for(const character of additionalContext?message(additionalContext):''){
      escapedContext+=manifest.character_map[character]??character;
      if(escapedContext.length>MAX)throw Error('output_invalid');
    }
    const contextBytes=Buffer.byteLength(escapedContext);
    const channel=text=>{
      const parts=text.split(contextToken);
      const bytes=Buffer.byteLength(text)+(parts.length-1)*(contextBytes-contextToken.length);
      if(bytes>MAX)throw Error('output_invalid');
      return parts.join(escapedContext);
    };
    const stdout=channel(spec.stdout),stderr=channel(spec.stderr);
    if(Buffer.byteLength(stdout)+Buffer.byteLength(stderr)>MAX)throw Error('output_invalid');
    return {stdout,stderr,exitCode:spec.exit_code};
  }
  function silentResponse(manifest){
    const {stdout,stderr,exit_code}=manifest.silent_quit;
    return {stdout,stderr,exitCode:exit_code};
  }
  function enforceRequest(root,registration,configuration,manifest,event){
    if(!object(event)||!requestEvents.includes(event.event)||!Object.hasOwn(manifest.routes,event.event)||
        !identifier(event.chat)||!identifier(event.session_ref)||typeof event.cwd!=='string'||
        (event.turn_ref!==undefined&&!identifier(event.turn_ref)))
      throw Error('input_invalid');
    const opening=event.event==='new_session';
    const finalizing=event.event==='finalizing';
    const fields=['event','chat','session_ref','cwd','turn_ref'];
    if(!finalizing)fields.push('prompt_text','submission_ref','durable_transcript');
    if(Object.keys(event).some(key=>!fields.includes(key))||
        !finalizing&&(typeof event.prompt_text!=='string'||!event.prompt_text.trim()||
          event.submission_ref!==undefined&&!identifier(event.submission_ref)||
          event.durable_transcript!==undefined&&typeof event.durable_transcript!=='boolean'))
      throw Error('input_invalid');
    const {chat,cwd,session_ref,turn_ref}=event;
    const session=provenance.binding({event:event.event,chat,native:session_ref,cwd},registration);
    registration={...registration,session_event:session};
    if(finalizing){
      const result=controller.compose(registration,{event:'finalize',chat,turn_ref,cwd},undefined,true,configuration);
      const reason=result.context.finalization?.reason??result.context.status??'finalization_unverified';
      if(result.context.finalization?.decision==='release'||reason==='request_unavailable')return {variant:'release'};
      const {delivery}=store(root,chat,result,'snapshot',[],undefined,registration);
      return {variant:'block',additionalContext:'Finalization blocked: '+reason+'.\n'+briefPointer(delivery,root)};
    }
    const inputDigest=digest(event.prompt_text);
    const submission_ref=event.submission_ref??(opening?'opening-'+digest(session_ref):
      turn_ref?'prompt-'+digest(JSON.stringify([turn_ref,inputDigest])):undefined);
    const prompt={event:'prompt',chat,cwd,turn_ref,submission_ref,prompt_text:event.prompt_text,input_identity:'sha256:'+inputDigest,
      ...(event.durable_transcript!==undefined&&{durable_transcript:event.durable_transcript})};
    const result=controller.compose(registration,prompt,undefined,true,configuration);
    const replay=result.context.input_replay;
    if(replay?.historical)return {variant:'default',additionalContext:'This workspace is managed by OOP. Input already recorded'+
      (replay.turn?' in request '+replay.turn+', revision '+replay.revision:'')+'. Use the historical view as evidence only. Wait for new input.'};
    const {locator,delivery}=store(root,chat,result,'prompt',errorCodes(result,'prompt'),undefined,registration);
    const currentDelivery=delivery?.mode==='state_unavailable'?
      {...delivery,reason:result.context.diagnostic?.reason??result.context.diagnostic?.code??delivery.reason}:delivery;
    return {variant:'default',additionalContext:currentDelivery?.brief?
      briefPointer(currentDelivery,root):pointer(locator,currentDelivery)};
  }
  function prepareEnforcement(args){
    if(args.length!==2||args[1]!=='enforcement')return;
    let root,registration,configuration,error,disabled;
    try{
      if(typeof args[0]!=='string')throw Error('unsupported_invocation');
      root=absolute(args[0],'directory');
      configuration=guidance.readConfiguration(root);
      registration=loadRegistration(root,configuration);
      disabled=guidance.enforcementDisabled(configuration);
    }catch(cause){error=cause;}
    if(disabled){
      try{
        const {manifest}=readAdapter(root);
        return {output:silentResponse(manifest)};
      }catch{
        // A disabled invocation cannot fall through to decoding or state writes.
        return {output:{stdout:'',stderr:'',exitCode:1}};
      }
    }
    return {execute:(input,failure)=>executeInvocation(args,input,failure,{root,registration,configuration,error})};
  }
  async function execute(args,input,failure){
    const prepared=prepareEnforcement(args);
    if(prepared)return prepared.output??prepared.execute(input,failure);
    return executeInvocation(args,input,failure);
  }
  async function executeInvocation(args,input,failure,prepared){
    let {root,registration,configuration}=prepared??{};
    let command;
    try{
      if(prepared?.error)throw prepared.error;
      if(!prepared){
        if(typeof args[0]==='string')root=absolute(args[0],'directory');
        if(!root)throw Error('unsupported_invocation');
        configuration=guidance.readConfiguration(root);
        registration=loadRegistration(root,configuration);
      }
      const supported=args.length===2&&['enforcement','record','snapshot','assertions','acquire','diagnose','contract','finalize','replace_request','continuity','handoff','inspect_handoff'].includes(args[1]);
      command=args[1];
      // Preserve root validation on rejected or direct calls. Only a valid native input is decoded.
      let raw,inputError=supported?(failure??(typeof input!=='string'||Buffer.byteLength(input)>65536?'input_limit':undefined)):'unsupported_invocation';
      if(!inputError&&command!=='enforcement')try{raw=JSON.parse(input);}catch{inputError='input_invalid';}
      const native=!inputError&&command==='enforcement';
      const loaded=readAdapter(root),{manifest}=loaded;
      if(!native&&registration.request_storage&&object(raw)&&raw.request!==undefined&&['record','assertions','acquire'].includes(command)){
        if(raw.turn!==undefined)throw Error('input_invalid');
        const {request,...fields}=raw;
        raw={...fields,turn:request};
      }
      registration={...registration,session_writer:loaded.identity};
      if(inputError)throw Error(inputError);
      if(native){
        const decoded=decodeEvent(loaded,input);
        if(decoded===null)return silentResponse(manifest);
        const outcome=enforceRequest(root,registration,configuration,manifest,decoded);
        return requestResponse(manifest,decoded.event,outcome);
      }
      if(command==='contract'){
        const policy=controller.config.delivery_policy;
        if(!object(raw)||raw.event!=='contract'||Object.keys(raw).length!==1)throw Error('input_invalid');
        const stdout=controller.contractBytes();
        if('sha256:'+digest(stdout)!==policy.mandatory_oop.content_identity||Buffer.byteLength(stdout)>MAX)throw Error('output_invalid');
        return {stdout,stderr:'',exitCode:0};
      }
      if(command==='diagnose'){
        if(!object(raw)||raw.event!=='diagnose'||Object.keys(raw).length!==1)throw Error('input_invalid');
        const result=controller.diagnose(registration,manifest,loaded.identity);
        result.session_provenance={profile:manifest.schema_version,
          acquisition:'adapter_normalized',
          native_dispatch:'unverified'};
        result.request_adapter={format:manifest.schema_version,events:Object.keys(manifest.routes)};
        return jsonResponse(result,result.binding==='verified'?0:1);
      }
      const event=raw;
      if(!object(event)||event.event!==command&&!(command==='record'&&event.event==='input_assessment')||
          ['publication','submission_ref','turn_ref','continuity_destination','conversation','terminal','event_order','operation_route','stop_check','interruption_ref']
            .some(field=>Object.hasOwn(event,field))||event.event!=='continuity'&&Object.hasOwn(event,'budget'))throw Error('input_invalid');
      if(command==='inspect_handoff'){
        const inspected=controller.inspectHandoff(registration,event);
        return jsonResponse(inspected,0);
      }
      if(command==='acquire'){
        const result=controller.acquire(root,event,registration);
        return jsonResponse(result,['partial','complete'].includes(result.status)?0:1);
      }
      const result=controller.compose(registration,event,undefined,false,configuration);
      const output=directOutput(result);
      if(registration.request_storage&&Number.isSafeInteger(result.context.turn))output.context={...output.context,request:result.context.turn};
      if(command==='record'&&result.context.status==='record_accepted'){
        const acquired=store(root,event.chat,result,'record',errorCodes(result,'record'),undefined,registration);
        if(acquired.delivery?.turn_view)output.turn_view=acquired.delivery.turn_view;
        else output.acquisition_delivery=acquired.delivery??{mode:'state_unavailable',reason:'history_state_unverified'};
        if(acquired.delivery?.brief)output.additionalContext=briefPointer(acquired.delivery,root);
        if(registration.request_storage&&output.turn_view){const {turn,...view}=output.turn_view;output.request_view={...view,request:turn};}
      }
      if(command==='record'&&event.event==='input_assessment'&&result.context.input_assessment_status==='recorded'){
        const acquired=store(root,event.chat,result,'snapshot',[],undefined,registration);
        if(acquired.delivery?.turn_view)output.turn_view=acquired.delivery.turn_view;
        else output.acquisition_delivery=acquired.delivery??{mode:'state_unavailable',reason:'history_state_unverified'};
        if(acquired.delivery?.brief)output.additionalContext=briefPointer(acquired.delivery,root);
      }
      const assertionChanged=command==='assertions'&&['prepared','retired','correct_or_replan','evidence_required','eligible_to_propose_completion']
        .includes(result.context.assertion_result?.disposition)&&!result.context.assertion_result?.replayed;
      if((['snapshot','replace_request','continuity'].includes(command)||assertionChanged||command==='finalize'&&result.context.finalization?.decision==='release')&&
          result.context.status==='available'&&Number.isSafeInteger(result.context.turn)&&result.context.turn>0){
        const acquired=store(root,event.chat,result,command,errorCodes(result,command),undefined,registration);
        if(acquired.delivery){
          output.acquisition_locator=acquired.locator;
          output.acquisition_delivery=acquired.delivery;
          if(acquired.delivery.brief)output.additionalContext=briefPointer(acquired.delivery,root);
        }else output.acquisition_delivery={mode:'state_unavailable',reason:'response_storage_unavailable'};
      }
      const rejectedAssertion=command==='assertions'&&['stale','plan_unavailable'].includes(result.context.assertion_result?.disposition);
      const accepted=command==='record'&&event.event!=='input_assessment'?
        result.context.status==='record_accepted':result.context.status==='available'&&!rejectedAssertion;
      return jsonResponse(output,accepted?0:1);
    }catch(error){
      const detail=error.session??pathPolicy.diagnostic(error),failed=detail?.code??code(error),result=controller.response({status:'context_unavailable',state:'intake',history:[],freshness:{status:'unavailable'},
        diagnostic:detail??{code:failed,remedy:'Inspect the owned registration, root adapter and session store under current repair authority; present this diagnostic and continue independent authorized work.'},
        busy_phase:failed==='busy'?error.cause:undefined});
      if(args[1]==='enforcement')return {stdout:'',stderr:JSON.stringify({code:'session_id_unavailable',cause:failed,additionalContext:message()})+'\n',exitCode:1};
      return jsonResponse(directOutput(result),1,JSON.stringify({code:failed,additionalContext:message()})+'\n');
    }
  }
  return {execute,prepareEnforcement,validateManifest:validateRequestManifest,absolute,pointer};
}
module.exports={contextRuntime,sessionProvenance};
