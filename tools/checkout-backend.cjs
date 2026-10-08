'use strict';

// The distributed Git backend. The controller supplies verified paths and policy.
function checkoutBackend({fs,path,spawnSync,directory,id,revision}) {
  function verifiedGit(tool, run = spawnSync) {
    if (!tool?.executable || !path.isAbsolute(tool.executable)) return false;
    const result = run(tool.executable,['--version'],{encoding:'utf8',timeout:2000,maxBuffer:4096});
    return result.status===0 && result.stdout.trim()===tool.version_output;
  }
  function gitSynchronize(checkout, source, observed = ()=>{}, tool) {
    if (!id(source.remote) || !/^refs\/(?:heads|tags)\/[a-zA-Z0-9_.\/-]{1,200}$/.test(source.ref)) throw Error('invalid_source');
    if (!verifiedGit(tool)) throw Error('workspace_git_unavailable');
    const metadata = directory(path.join(checkout,'.git'));
    const disabledEvents = fs.mkdtempSync(path.join(metadata,'oop-empty-events-'));
    try {
      const env = {...process.env,GIT_TERMINAL_PROMPT:'0',GCM_INTERACTIVE:'never',GIT_OPTIONAL_LOCKS:'0'};
      for (const key of Object.keys(env)) if (/^GIT_(?:DIR|WORK_TREE|COMMON_DIR|INDEX_FILE|OBJECT_DIRECTORY|ALTERNATE_OBJECT_DIRECTORIES|CONFIG(?:_.*)?)$/i.test(key)) delete env[key];
      function git(...args) {
        const run = spawnSync(tool.executable,['--no-replace-objects','-c','core.hooksPath='+disabledEvents,'-c','protocol.ext.allow=never',
          '-C',checkout,...args],{env,encoding:'utf8',timeout:12000,maxBuffer:1024*1024});
        if (run.status !== 0) throw Error('git_operation_failed');
        return run.stdout.trimEnd();
      }
      if (git('rev-parse','--show-cdup') !== '' ||
          git('rev-parse','--path-format=relative','--git-dir') !== '.git') throw Error('wrong_checkout');
      if(git('status','--porcelain','--untracked-files=all'))throw Error('checkout_local_changes');
      git('check-ref-format',source.ref);
      if (git('remote','get-url',source.remote) !== source.url) throw Error('source_changed');
      git('fetch','--no-tags','--no-recurse-submodules','--refmap=','--',source.remote,source.ref);
      const target = git('rev-parse','--verify','FETCH_HEAD^{commit}');
      if (!revision(target) || /^160000 /m.test(git('ls-tree','-r',target)) ||
          /^160000 /m.test(git('ls-files','--stage'))) throw Error('unsupported_checkout');
      observed(target);
      // Avoid overwriting an embedded repository while replacing or cleaning paths.
      const pending = [checkout];
      while (pending.length) {
        const folder = pending.pop();
        for (const item of fs.readdirSync(folder,{withFileTypes:true})) {
          if (item.name.toLowerCase() === '.git') {
            if (folder !== checkout) throw Error('nested_repository');
          } else if (item.isDirectory() && !item.isSymbolicLink()) pending.push(path.join(folder,item.name));
        }
      }
      if (git('rev-parse','--symbolic-full-name','HEAD') === 'HEAD') {
        const prior = git('rev-parse','--verify','HEAD');
        if (!revision(prior)) throw Error('unresolved_local_revision');
        if (prior !== target && !git('for-each-ref','--contains',prior,'--count=1')) {
          git('update-ref','refs/oop/preserved/'+prior,prior,'0'.repeat(prior.length));
        }
      }
      if(git('status','--porcelain','--untracked-files=all'))throw Error('checkout_local_changes');
      if(git('rev-parse','HEAD')!==target)git('switch','--detach','--no-overwrite-ignore',target);
      if(git('rev-parse','HEAD')!==target)throw Error('checkout_incomplete');
      return target;
    } finally { fs.rmdirSync(disabledEvents); }
  }
  function observeOperations(checkout, recorded, tool, operations, runConfig) {
      const env = {...process.env,GIT_TERMINAL_PROMPT:'0',GIT_OPTIONAL_LOCKS:'0'};
      for (const name of Object.keys(env)) if (/^GIT_(?:DIR|WORK_TREE|COMMON_DIR|CONFIG(?:_.*)?)$/i.test(name)) delete env[name];
      const items = [];
      for (const item of recorded.entries) {
        const run = runConfig(tool.executable,['-C',checkout,'config','--local','--get',item.key],{env,encoding:'utf8',timeout:5000});
        if (run.error) return {status:'unavailable',reason:'configuration_tool_unavailable'};
        if (run.status === 1) items.push({entry:item.entry,expected:'recorded value',observed:'absent'});
        else if (run.status !== 0) return {status:'unavailable',reason:'configuration_unreadable'};
        else if (run.stdout.replace(/\r?\n$/,'') !== (item.entry==='canonical_remote'?operations.repository:item.value)) items.push({entry:item.entry,expected:'recorded value',observed:'different'});
      }
      return items.length ? {status:'drift',items,action:'Restore the listed repository-scoped entries from the recorded binding under current authority before any effect on operations.'} : {status:'verified'};
    }
  return {verifiedGit,gitSynchronize,observeOperations};
}
module.exports={checkoutBackend};
