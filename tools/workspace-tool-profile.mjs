export const workspaceToolProfile = {
  format: 1,
  root: '.priv/common/tools',
  layout: '<tool-id>/<platform>-<architecture>/<target-version>',
  selection_order: ['official', 'de_facto'],
  receipt: {
    file: '.oop-tool.json',
    record_format: 2,
    fields: ['format', 'tool', 'host', 'target_version', 'resolved_version', 'executable', 'version_output', 'origin', 'source_ref', 'release_evidence', 'artifact_digest'],
    executable: 'Path relative to the installed target-version directory, with forward slashes and no aliases or traversal.',
    release_evidence: 'Non-secret reference to evidence linking the resolved build to the exact target release.',
    artifact_digest: 'Verified identity in sha256:<64 lowercase hexadecimal digits> form.',
    de_facto_required_fields: ['official_unavailable_evidence', 'de_facto_evidence'],
  },
  tools: {
    git: {use: 'git_checkout_backend', target_version: '2.56.1'},
    nodejs: {use: 'official_controller_interpreter', target_version: '24.24.0'},
  },
};
