'use strict';
const fs=require('node:fs');
const {resolve}=require('node:path');
const {syncBuiltinESMExports}=require('node:module');
const linkUnavailable=error=>['EPERM','EACCES','ENOTSUP','EOPNOTSUPP'].includes(error.code);

function hardLinkFixture(t,target,link){
  try {fs.linkSync(target,link);return ()=>{};}
  catch(error){
    if(!linkUnavailable(error))throw error;
    fs.copyFileSync(target,link,fs.constants.COPYFILE_EXCL);
    const lstat=fs.lstatSync,locations=new Set([resolve(link),resolve(target)]);
    const mock=t.mock.method(fs,'lstatSync',(file,options)=>{
      const stat=lstat(file,options);
      if(stat&&typeof file==='string'&&locations.has(resolve(file)))
        stat.nlink=options?.bigint?2n:2;
      return stat;
    });
    t.diagnostic('Native hard links unavailable. The test injects the linked-file stat at the filesystem boundary.');
    return ()=>mock.mock.restore();
  }
}

function observedSymbolicLink(t,path){
  const absolute=resolve(path),lstat=fs.lstatSync;
  const mock=t.mock.method(fs,'lstatSync',(file,options)=>{
    const info=lstat(file,options);
    if(info&&typeof file==='string'&&resolve(file)===absolute)
      info.isSymbolicLink=()=>true;
    return info;
  });
  syncBuiltinESMExports();
  return ()=>{mock.mock.restore();syncBuiltinESMExports();};
}
module.exports={hardLinkFixture,linkUnavailable,observedSymbolicLink};
