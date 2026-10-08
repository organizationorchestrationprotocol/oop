'use strict';
// OOP request adapter · source @@SOURCE_IDENTITY@@
// Install as <runtime_root>/oop-runtime-adapter.js. The native event invokes
// <controller> <runtime_root> enforcement. The controller loads this module
// to translate input and read the declared host response templates.
// Keep host selectors, projected fields and ephemeral detection inside the owned adapter.
// Return null for an ephemeral session before the controller receives a request.
// Declare new_session only when the documented native opening event carries the first prompt.
// Declare responses under the OOP route. Forward additionalContext for prompt
// and new_session, and declare release and block responses for finalizing.
// The controller applies character_map before inserting {{additionalContext}}
// into stdout and stderr. It uses silent_quit when decodeEvent returns null.
// Review the applicable installed host contract, mandatory edition, and
// complete bound example before materializing the owned adapter.
// OOP MANDATORY EDITION @@MANDATORY_EDITION@@
// OOP ADAPTER ROUTE AUTHORING @@ADAPTER_ROUTE_GUIDE@@
// OOP ADAPTER EXAMPLE @@ADAPTER_EXAMPLE@@
const manifest =
// OOP-EDIT-BEGIN manifest
null
// OOP-EDIT-END manifest
;

const host =
// OOP-EDIT-BEGIN host
null
// OOP-EDIT-END host
;

function decodeEvent(input) {
  const event = host.project(JSON.parse(input));
  if (event === null) return null;
  if (!event || !Object.hasOwn(manifest.routes, event.event)) throw Error('unsupported_event');
  return event;
}

module.exports = Object.freeze({manifest, decodeEvent});
