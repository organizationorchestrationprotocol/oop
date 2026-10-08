import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const mode=process.argv[2];
if(process.argv.length>3||mode!==undefined&&mode!=='--candidate')throw Error('Use verify-release.mjs [--candidate]');
const commands=[['tools/accept-release.mjs',...(mode?[mode]:[])],...(mode?[]:[['tools/accept-release.mjs','--check-current']])];
for(const args of commands){
  const result=spawnSync(process.execPath,args,{cwd:root,stdio:'inherit'});
  if(result.error)throw result.error;
  if(result.status!==0)process.exit(result.status??1);
}
