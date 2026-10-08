'use strict';

const contractAnchors = Object.freeze({release:'release-binding', installation:'installation-contract', enforcement:'enforcement-installation'});
const anchorTag = anchor => '<a id="'+anchor+'"></a>\n';

function renderContract(anchor, title, description, contract) {
  return [anchorTag(anchor).trimEnd(),'## '+title,description,
    '\x60\x60\x60json\n'+JSON.stringify(contract,null,2)+'\n\x60\x60\x60'].join('\n\n');
}

function parseContract(markdown, anchor) {
  const sections = markdown.replace(/\r\n/g,'\n').split('<a id="'+anchor+'"></a>\n');
  if (sections.length !== 2) throw Error('Missing or duplicate bootstrap section '+anchor);
  const payload = /^\n## [^\n]+\n\n[^\n]+\n\n\x60\x60\x60json\n([\s\S]+?)\n\x60\x60\x60(?:\n|$)/.exec(sections[1]);
  if (!payload) throw Error('Missing JSON contract in bootstrap section '+anchor);
  return JSON.parse(payload[1]);
}

module.exports = {contractAnchors, renderContract, parseContract};

