'use strict';
// Implementation policy for local filesystem paths, not protocol authority.
function validRuntimeName(name) {
  return typeof name==='string'&&/^[a-z0-9][a-z0-9_-]{0,63}$/.test(name)&&!/^(?:con|prn|aux|nul|com[0-9]|lpt[0-9])$/.test(name);
}
function portableRuntimeLocation(locator,name,project) {
  if(typeof locator!=='string'||!validRuntimeName(name))return false;
  const parts=locator.replaceAll('\\','/').replace(/\/+$/,'').split('/');
  if(parts.some(part=>part==='.'||part==='..')||parts.slice(-2).join('/')!=='.priv/runtime-'+name)return false;
  return project===undefined||typeof project==='string'&&parts.slice(0,-2).join('/')===project.replaceAll('\\','/').replace(/\/+$/,'');
}
function runtimePaths(style) {
  const path=process.getBuiltinModule('node:path'),fs=process.getBuiltinModule('node:fs');
  const api=style===undefined?path:style==='drive'?path.win32:path.posix;
  const drivePaths=api.sep==='\\';
  const equal=(a,b)=>drivePaths?a.toLowerCase()===b.toLowerCase():a===b;
  const inside=(root,target,strict=false)=>{
    const relative=api.relative(root,target);
    return relative===''?!strict:relative!=='..'&&!relative.startsWith('..'+api.sep)&&!api.isAbsolute(relative);
  };
  function failure(code,field,rule,received='string') {
    const error=Error(code);
    const expected=rule==='mapping_shape'?(field==='registration.path_mappings'?'array of at most 16 {from,to} absolute-prefix mappings':'object with exactly from and to'):rule==='overlapping_prefixes'?'distinct nonoverlapping source prefixes':'unambiguous absolute path in the owned workspace; no aliases or dot segments';
    error.pathDiagnostic={code,items:[{field,rule,expected,received}],
      remedy:'Correct the identified event field or repair the owned registration under existing authority. Use a complete native absolute path or an explicitly registered path mapping; never infer acceptance.'};
    return error;
  }
  function spelling(raw,field,driveSyntax) {
    if(typeof raw!=='string'||!raw.length||raw.length>1024||/[\0-\x1f\x7f]/.test(raw))
      throw failure('invalid_path',field,'malformed',typeof raw==='string'?'string(length '+raw.length+')':typeof raw);
    if(driveSyntax&&/^[/\\]{2}[?.][/\\]/.test(raw)&&
      !/^\\\\\?\\(?:[A-Za-z]:[\\/]|UNC\\[^\\/]+[\\/][^\\/]+(?:[\\/]|$))/i.test(raw))
      throw failure('invalid_path',field,'device_namespace');
    if(raw.split(driveSyntax?/[\\/]/:'/').some(part=>part==='.'||part==='..'))
      throw failure('invalid_path',field,'dot_segment');
    return raw;
  }
  function absolute(raw,field,grammar) {
    const driveSyntax=grammar.sep==='\\';
    let value=spelling(raw,field,driveSyntax);
    if(driveSyntax) {
      value=value.replace(/^\\\\\?\\UNC\\/i,'\\\\').replace(/^\\\\\?\\(?=[A-Za-z]:[\\/])/,'');
      if(!/^[A-Za-z]:[\\/]/.test(value)&&!/^[/\\]{2}[^/\\?.:]+[/\\][^/\\]+(?:[/\\]|$)/.test(value))
        throw failure('invalid_path',field,/^[A-Za-z]:/.test(value)?'drive_relative':/^[/\\]/.test(value)?'root_relative':'not_absolute');
    } else {
      if(/^[A-Za-z]:|^\\/.test(value))throw failure('invalid_path',field,'foreign_platform');
      if(!grammar.isAbsolute(value))throw failure('invalid_path',field,'not_absolute');
    }
    return grammar.resolve(value);
  }
  function native(raw,field='path') {
    return absolute(raw,field,api);
  }
  function wirePath(raw,field,driveSyntax) {
    if(!driveSyntax)return absolute(raw,field,path.posix);
    const value=absolute(raw,field,path.win32).replace(/\\/g,'/');
    return value.replace(/^[a-z]:/i,drive=>drive.toUpperCase());
  }
  function mappings(value) {
    if(value===undefined)return [];
    if(!Array.isArray(value)||value.length>16)throw failure('registration_invalid','registration.path_mappings','mapping_shape',typeof value);
    const result=value.map((entry,index)=>{
      const field='registration.path_mappings['+index+']';
      if(!entry||typeof entry!=='object'||Array.isArray(entry)||Object.keys(entry).sort().join(',')!=='from,to')throw failure('registration_invalid',field,'mapping_shape',entry===null?'null':Array.isArray(entry)?'array':typeof entry);
      const source=entry.from;
      const driveSource=typeof source==='string'&&/^(?:[A-Za-z]:|[/\\]{2}[^/\\]|\\)/.test(source);
      let from=wirePath(source,field+'.from',driveSource);
      from=from.replace(/\/+$/,'')+'/';
      return {from,to:native(entry.to,field+'.to')};
    });
    for(let i=0;i<result.length;i++)for(let j=0;j<i;j++)
      if(result[i].from.startsWith(result[j].from)||result[j].from.startsWith(result[i].from))throw failure('registration_invalid','registration.path_mappings','overlapping_prefixes');
    return result;
  }
  function resolve(raw,field='path',entries=[]) {
    // A valid native path keeps its native meaning; mappings cannot redirect it.
    try{return native(raw,field);}catch(error){
      const foreign=typeof raw==='string'&&(drivePaths?/^\/(?!\/)/.test(raw):/^[A-Za-z]:[\\/]|^\\\\[^\\]/.test(raw));
      if(!entries.length||!foreign)throw error;
    }
    const wire=wirePath(raw,field,!drivePaths);
    const entry=entries.find(item=>wire===item.from||wire===item.from.slice(0,-1)||wire.startsWith(item.from));
    if(!entry)throw failure('invalid_path',field,'mapping_required');
    const suffix=wire.slice(entry.from.length);
    if(drivePaths&&/\\/.test(suffix))throw failure('invalid_path',field,'unrepresentable_path');
    const target=native(api.join(entry.to,suffix),field);
    if(!inside(entry.to,target))throw failure('invalid_path',field,'mapping_scope');
    return target;
  }
  const aliasFree=target=>equal(native(fs.realpathSync.native(target)),native(target));
  function inspect(target,field,kind) {
    try {
      const stat=fs.lstatSync(target);
      if(stat.isSymbolicLink()||!aliasFree(target)||(kind==='directory'?!stat.isDirectory():!stat.isFile()||stat.nlink!==1))
        throw failure('unsafe_path',field,'alias_or_type');
      return stat;
    }catch(error){
      if(error.pathDiagnostic)throw error;
      throw failure('invalid_path',field,['ENOENT','ENOTDIR'].includes(error.code)?'not_found':'filesystem_unavailable');
    }
  }
  function diagnostic(error) {
    if(error?.pathDiagnostic)return error.pathDiagnostic;
    return undefined;
  }
  function runtimeLocation(project,owned,name) {
    return validRuntimeName(name)&&
      api.relative(api.join(project,'.priv'),owned)==='runtime-'+name&&api.basename(owned)==='runtime-'+name;
  }
  return {native,mappings,resolve,equal,inside,aliasFree,inspect,failure,diagnostic,runtimeLocation};
}
module.exports={runtimePaths,validRuntimeName,portableRuntimeLocation};
