'use strict';
// Test fixture for root-first native invocation using synthetic fields.
// The host's official actual-version contract determines the real field names,
// invocation expression/vector, overrides, response channel and consent/restart.
// Active definitions always resolve to the official controller with root-first stable arguments.
const path = require('node:path');

module.exports = function contextBindings(interpreter,controller,registration,adapter=path.join(path.dirname(registration),'oop-runtime-adapter.js')) {
  for (const locator of [interpreter,controller,registration,adapter]) {
    if (typeof locator !== 'string' || !path.isAbsolute(locator) ||
        locator.includes('\0') || locator.includes('${')) throw Error('Unsupported launcher path');
  }
  if(adapter!==path.join(path.dirname(registration),'oop-runtime-adapter.js'))throw Error('Noncanonical active adapter');
  function mapping() {
    return [{"hooks":[{type:'command',command:interpreter,args:[controller,path.dirname(registration),'enforcement'],
      onFailure:'continue',timeout:90}]}];
  }
  return {"hooks":{fixtureOpening:mapping(),fixtureInput:mapping()}};
};
