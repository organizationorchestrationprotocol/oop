'use strict';
const controller=require('./oop-controller.js');
module.exports=controller;
if(require.main===module)controller.runCLI(controller);
