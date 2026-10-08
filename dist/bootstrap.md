# First installation

## Language and initial explanation

Write OOP repository text, operational instructions and canonical Operations content in English. Preserve exact original evidence and literals where accuracy requires it. Other languages may appear in explicitly illustrative examples. Verify observable authored content. For every controllable user-facing message, the runtime MUST use the effective response language. An explicit user instruction for the current response takes precedence within its scope and MUST NOT silently become a durable preference. After establishing the current workspace identity and authorized private access, first read its shared preference in .priv/common/configuration.json. Store a durable user-authorized choice under response_language as an object with tag (a canonical language tag), basis (workspace_selection) and evidence (an attributable selection reference). Preserve unrelated configuration and use the shared configuration lock for updates. If no valid preference applies, inspect only relevant authorized response-language settings through supported read-only capabilities and apply their verified precedence. Record each material source, its scope, observation time, freshness or expiry, precedence and invalidation conditions. Reuse shared evidence only while applicable and subordinate to a verified higher-precedence setting or explicit current instruction. Distinguish missing, invalid, inaccessible, conflicting and uninspected settings. When bounded discovery cannot resolve the language, ask the user which language to use. Never infer the choice from the prompt language, location or unrelated locale.

## Start here

Open this guide before checkout. Follow the preflight sections in order, then continue with BOOT-01 through BOOT-11 in the local copy. Resolve package references relative to this guide.

Use the [installation contract](#installation-contract) to verify setup and the [enforcement installation profile](#enforcement-installation) to configure the runtime integration. For an existing installation, follow [release adoption](#runtime-adoption).

Use [the controller](oop-controller.js) for native enforcement and administrative commands. For active requests, use the current brief or recover it with the controller's acquire command.

Use the [Operations binding](operations/operations-binding.json), [portability procedure](operations/operations-portability.json), [ticket validator](operations/oop-ticket.js), and [knowledge validator](operations/oop-knowledge.js) with its [contract](operations/knowledge-contract.json) where applicable.

## User communication

The runtime MUST use plain language in every message it authors for the user and omit citations to OOP and its rule codes. Use the effective response language. Keep operational context and canonical operations in English. For every message you author for the user, lead with what matters to their request. When an internal event materially changes the work or triggers a required notice, explain the observed situation, why it matters, and what you will do next or what you need from the user. Identify the source in ordinary words when it matters to understanding, trust or action. Describe only established facts. Match commitments to verified intent and actual authority, and claim completion only after verification. Omit a standalone acknowledgment when receipt alone creates no practical consequence and no required notice applies. Combine equivalent updates and promptly communicate material changes. Keep internal labels, paths, codes and raw instructions out of ordinary updates. Preserve required notices, significant risks, denials, uncertainty and real decisions. Provide authorized technical detail on explicit request within access and confidentiality limits. Use short sentences and lists for multiple items. The runtime MUST explain progress step by step as the work happens. State each material action and its purpose before or as it starts. Report its observed result. When a check fails or something unexpected happens, explain what happened, what it affects, and how you will correct it or what is blocking the correction. Report the result of the correction and any repeat check. Use short, complete sentences and explain any necessary technical term in plain language. Show short flows as text. For complex branches, provide accessible flat boxes and arrows without gradients when supported, with an equivalent text view.

<a id="human-input"></a>

<a id="ux-02"></a>

## Human input

For a genuine human decision, present in the effective response language the intended outcome, concrete action being authorized, essential practical consequence or material uncertainty, and a clear refusal path. Ask few targeted questions. For every necessary user input the runtime MUST discover and use verified ISUIR with controls suited to the decision: single-choice, multiple-choice, free text or their combination. Use an adequate documented equivalent before declaring the necessary control unavailable; independent work continues. If verified ISUIR is unavailable for the required input, finish independent authorized work. In the final message, ask the question and explain what is waiting and what answer is needed. The runtime MUST offer numbered options when there are distinct choices, including a refusal option when applicable. For an open question, state exactly what information to provide. Record the pending question and its scoped correlation, then close the turn. Await and verify a pertinent, sufficient answer in a later turn before resuming dependent work. Report the capability limitation; this fallback is not ISUIR. Explain materially different consequences without requiring unnecessary technical choices. Use any documented transport that satisfies the interaction contract. Brevity MUST NOT suppress security-relevant facts.

## Consumer scope

Never read PROTOCOL.md or run maintainer commands, release tests or repository audits during consumer bootstrap, adoption, refresh or recovery. Verify actual local access and enablement. No active dispatch test is required during bootstrap.

## Preflight

### Resolve the user-facing language

Accept scoped install intent and apply the opening language instruction. Establish current project/workspace identity and authorized private access before reading common-private state; inspect the shared language preference first, before other setting discovery. Before earliest controllable output apply language capability evidence contract version 1: reuse valid applicable shared evidence or inspect accessible relevant profile, application and runtime settings including persisted overrides under established precedence. Retain provenance, scope, freshness and distinct dispositions; BCP 47 requires observed evidence; not_attempted is not unavailable; unauthorized grants nothing. Never infer language from conversation, location or unrelated locales. If unresolved after accessible relevant inspection, explain the limitation and request an explicit response language; continue independent safe work. Briefly report each action's purpose, actual status/result and human action in the user's preferred language.

**Prerequisites** — None.

**Required observations** — `scoped_install_intent`, `current_project_identity`, `current_project_authority`, `shared_language_preference_inspected`, `language_policy_available`, `language_source_discovery`, `presentation_language_resolved`

### Protect the workspace and save the language preference

Reuse valid identity and access observations from Resolve the user-facing language; establish any missing current project/workspace identity and root as the workspace in which the official installation request was received, with authority from BOOT-01's scoped install intent under SYS-04, before consuming project-private state or writing. Unknown or mismatched identity/authority blocks dependent effects; preserve other projects and continue independent authorized safe work. Discover actual filesystem capability just in time; a URL grants none. Inspect and safely prepare <project-root>/.priv within authority. Before private checkout or preference writes, inspect tracked paths as well as explicit VCS exclusion where a verified relevant boundary applies, prevent accidental staging/commit without changing path permissions. An ignore rule does not untrack existing data. After protection, save or reuse the resolved common-private language preference under the first mandatory language rule; distinguish resolution from persistence and report any dependent persistence limitation. If protection fails, repair safely or block dependent writes. Without applicable VCS create no root/nested ignore files; reuse existing effective exclusion without duplication, and recheck after boundary change.

**Prerequisites** — resolve_user_facing_language

**Required observations** — `current_project_identity`, `current_project_authority`, `private_root_protected_before_checkout_write`

### ENTRY-03

Inspect <project-root>/.priv/common/oop and its parent before acquisition. Prepare the required checkout there within authority. Preserve unrelated data and reject unsafe aliases. Serialize acquisition and mutation, then recheck state and reuse any completed peer acquisition.

**Prerequisites** — protect_workspace_and_save_language_preference

**Required observations** — `same_project_destination_resolved`, `safe_acquisition_coordination`

### ENTRY-04

Discover actual fetch capability just in time; a URL grants none. Resolve the remote entry's workspace tool profile under actual host authority. Before first use, use an independently available authorized acquisition facility to discover the actual host and resolve each required tool at its declared target version. Prefer a suitable official implementation. Select the evidenced de facto standard only after establishing that no suitable official option is available for that host. Verify provenance, exact target release correspondence, artifact identity and local executable. Stage and install under the private profile layout, persist the host-bound resolution receipt and use the registered executable. Scope unresolved discovery or verification to the dependent operation. Obtain the owner-selected canonical repository using authorized access or reuse its eligible current-project local checkout. The remote entry, repository, local distribution and adopted commit are distinct. If remote fetch/write is unavailable, use an eligible authorized local alternative or surface the exact blocked dependency. Do not audit OOP content, compare files to commits, verify signatures/tags/hashes/inventories/publisher/TOFU or run release tests.

**Prerequisites** — ENTRY-03

**Required observations** — `oop_obtained`

### ENTRY-05

Record available local revision metadata and preserve all peer runtime adoption checkpoints. Daily synchronization runs outside bootstrap.

**Prerequisites** — ENTRY-04

**Required observations** — `local_revision_disposition`, `peer_adoption_preserved`

### ENTRY-06

Once the checkout is available, read its local dist/bootstrap.md and the applicable installation sections; never read PROTOCOL.md during consumer bootstrap, adoption, refresh or recovery. Resolve relative distribution paths only there; the remote locator is not a local base. Continue all listed BOOT steps (BOOT-01, BOOT-02–BOOT-07 and BOOT-08–BOOT-11), full protection, compatibility/change, independent active-runtime adoption and actual installed-control/access checks, reusing valid observed work. For a proved human-only dependency apply UX-02 and UX-07: use verified ISUIR or the declared later-turn fallback, preserve correlation and the resume condition, verify the answer/result and resume automatically under the applicable active turn and authority. Preserve prior verified history and actual partial effects; report scoped readiness only from actual evidence.

**Prerequisites** — ENTRY-05

**Required observations** — `local_canonical_context_available`, `full_install_entered`

## Workspace capabilities

- **format** — 1
- **root** — .priv/common/tools
- **layout** — <tool-id>/<platform>-<architecture>/<target-version>
- **selection order**
  - official
  - de_facto
- **receipt**
  - **file** — .oop-tool.json
  - **record format** — 1
  - **fields**
    - format
    - tool
    - host
    - target_version
    - resolved_version
    - executable
    - version_output
    - origin
    - source_ref
    - release_evidence
    - artifact_digest
  - **executable** — Path relative to the installed target-version directory, with forward slashes and no aliases or traversal.
  - **release evidence** — Non-secret reference to evidence linking the resolved build to the exact target release.
  - **artifact digest** — Verified identity in sha256:<64 lowercase hexadecimal digits> form.
  - **de facto required fields**
    - official_unavailable_evidence
    - de_facto_evidence
- **tools**
  - **git**
    - **use** — git_checkout_backend
    - **target version** — 2.56.1
  - **nodejs**
    - **use** — official_controller_interpreter
    - **target version** — 24.24.0

## Installation steps

### BOOT-01

**Outcome** — User pastes official README instruction and submits once.

Interpret as the owner's scoped **install-and-prepare** intent, not informational G0 browsing. Accept the `scoped_install_intent` already established while resolving the user-facing language without re-evaluating it. This includes necessary applicable safe nonredundant local enforcement discovery, selection, preparation, installation, enablement, authorized administrative reconfiguration/parameter repair and acknowledgment under INSTALL-13–INSTALL-17 within actual workspace and host authority under SYS-04. No redundant generic confirmation; no authority for unrelated projects, unrelated external actions, spending, public disclosure, or uncontrolled credential changes.

**Prerequisites** — None.

**Required observations** — `scoped_install_intent`

**Actor** — active runtime.

**Effect owner** — runtime.

- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-02

**Outcome** — The AI reads the bootstrap and immediately carries it out.

Route directly into full first-install phases once the workspace-protection and acquisition stages through ENTRY-06 have made the local distribution available; apply the bootstrap guide and installation contract, never the full `PROTOCOL.md`. Do not mistake a downloaded checkout for fully adopted OOP.

**Prerequisites** — BOOT-01

**Required observations** — `bootstrap_context_available`, `full_install_entered`

**Actor** — active runtime.

**Effect owner** — runtime.

- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-03

**Outcome** — After obtaining OOP, bootstrap proceeds without verifying its repository or testing its release.

**Do not execute OOP repository integrity/content checks, file-to-commit comparisons, signature/tag/hash/inventory/publisher/TOFU checks or release tests.** This applies to initial installation and subsequent consumer adoption, refresh and recovery; optional policies and derived artifacts cannot reintroduce them. Read the applicable distribution rules and record available version metadata. Maintainer verification remains separate; consumer project/operations and actual installed-runtime control checks retain their applicable requirements.

**Prerequisites** — BOOT-02

**Required observations** — `version_metadata_recorded`

**Actor** — active runtime.

**Effect owner** — runtime.

- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-04

**Outcome** — Prepare the mandatory project technical working area.

Inspect existing state and protect .priv. Provision .priv/common/configuration.json and .priv/common/credentials/ where applicable. Verify the common configuration before installing the runtime. Reuse valid preflight evidence and preserve concurrency coordination.

**Prerequisites** — BOOT-03

**Required observations** — `private_root_protected`

**Actor** — active runtime.

**Effect owner** — runtime.

- **layout**
  - **common configuration** — .priv/common/configuration.json
  - **credentials** — .priv/common/credentials/
  - **runtime root** — .priv/runtime-<runtime_name>/
  - **runtime configuration** — configuration.json
  - **adapter** — oop-runtime-adapter.js
  - **sessions** — sessions/
  - **verify** — Read back both configuration files, the runtime identity and the exact native invocation before readiness.
- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-05

**Outcome** — Resolve the project source from `.priv`, otherwise ask the user once.

Read only authoritative same-project source references in the project's common private area (Private Topology Descriptor) and verify their identity/purpose. If none exists, immediately ask the user once for the project source/product repository address or an explicit `not_applicable`; perform no discovery, no inference from ambient remotes or local checkouts and propose no candidates. This supersedes the generic Repository Bootstrap Contract discovery order for the project source. Record the pending question and its resume condition (answer received and reference persisted) in the checkpoint; continue independent safe work while waiting. Persist the answer as a non-secret reference in the common private topology so no runtime, chat or re-entry asks again; BOOT-06 verifies the identity of a provided address. Distinguish source/project repository, OOP checkout and operations.

**Prerequisites** — BOOT-04

**Required observations** — `project_source_resolved`

**Actor** — active runtime.

**Effect owner** — runtime.

- **fact basis**
  - **project source resolved**
    - **any of**
      - source_reference_from_priv
      - source_reference_user_provided_persisted
    - **never**
      - autonomous_discovery
      - ambient_remote_inference
      - local_checkout_inference
      - proposed_candidate
- **human question**
  - **ask** — once
  - **interaction policy** — [human-input](#human-input)
  - **answers**
    - source_or_product_repository_address
    - not_applicable
  - **resume condition** — answer_received_and_reference_persisted
- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Ask the user once; never discover, infer or propose a candidate.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Do not discover or infer; ask the user once.

### BOOT-06

**Outcome** — The AI independently discovers whether/how that source can be read.

Resolve actual provider, endpoint, namespace, repository identity, visibility/capabilities and appropriate authentication method(s). Probe least-consequential read/access facts as required. An explicit `not_applicable` source makes this step not_applicable. Authenticated source access is not an installation prerequisite: verify it just in time, with the project-authorized credential, when work requires source reads or writes. Never assume a particular repository provider, key-based transport authentication, version control, vendor, protocol, CLI or OS in normative text.

**Prerequisites** — BOOT-05

**Required observations** — `source_access_classified`

**Actor** — active runtime.

**Effect owner** — runtime.

- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-07

**Outcome** — Prepare exclusively current-project common-private credential references.

Resolve the verified logical project-private root and common/shared area or authenticated equivalent mapping. Discover, enumerate, select, reuse and provision eligible credential references exclusively there, under verified project/purpose authority; no ambient, personal, global, tool-private or peer-project candidates. The project-authorized machine identity authentication and signing credentials used for `operations` MUST be credential files physically present in the common private area under SEC-01; a credential held only in an external secure facility or elsewhere is ineligible for this purpose and is never scanned, exported, relocated or copied. Derive the minimum necessary purpose/repository credential set under SEC-03 before provisioning; signing support alone never requires another secret or enrollment. When no eligible credential file exists, provision a new project-authorized machine identity credential there if required and authorized; never request secrets. Provider-side enrollment, when needed, is requested only through BOOT-08's consolidated request. Authentication, read, write, attribution, signing and creation rights remain distinct; preserve Machine owner identity and commit attribution.

**Prerequisites** — BOOT-06

**Required observations** — `current_project_common_private_reference_verified`, `credential_origin_exclusive`, `selected_credential_authority_verified`, `credential_files_in_common_private_area`

**Actor** — active runtime.

**Effect owner** — runtime.

- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-08

**Outcome** — Resolve/create the correct canonical operations using the selected reference; when needed, make one consolidated request.

Search only appropriate current-project scope and authoritative provider/namespace/purpose with the BOOT-07 selected credential. Distinguish found, confirmed_absent, inaccessible and unknown; failed discovery never proves absence and never justifies `operations-2` or another replacement repository. When required, confirmed absent and authorized, autonomously request private creation and bind the previously selected common-private credential, without checking resulting visibility. After exhausting authorized autonomous discovery, creation and access, if creation, access or enrollment remains unachievable, issue exactly one consolidated user request containing: (a) when operations is confirmed_absent, inaccessible or unknown, creation of, or confirmation/grant of access to, the private repository with the canonical name at the resolved provider/instance and namespace, with intended ownership, asking for the provider/namespace in the same request only when it cannot be resolved; (b) registration of the project-authorized machine identity authentication public enrollment material read from its credential file in the common private area, for an asymmetric-key mechanism the full public key and fingerprint, with minimal read/write permission on operations; (c) when signature acceptance requires provider-side registration, the same public material and fingerprint for the project-authorized machine identity signing credential file in the common private area; (d) precise English provider-appropriate steps discovered from actual capability, never invented screens. Never request or display private keys, tokens or other secrets. Persist the pending request and its observable resume condition under UX-04/UX-07. After the user's action, rediscover and then verify identity, read, write and signature acceptance through the selected credential in BOOT-09; user confirmation is not evidence. Signing material/enrollment is included only when independently required, with no algorithm or redundant setup choice; retain the exact credential/provider/principal/repository/purpose mapping in owned local technical state. Carry exact identity/reference and controlled adapter origin into BOOT-09; continue independent safe work while waiting. On failed discovery or access, apply Operations Access Recovery before declaring a blocker or requesting user action.

**Prerequisites** — BOOT-07

**Required observations** — `operations_identity_resolved`

**Actor** — active runtime.

**Effect owner** — organization.

- **access recovery**
  - **source contract** — OOP-repository-bootstrap
  - **trigger** — failed_operations_discovery_or_access_path
  - **required before**
    - block_dependent_action
    - request_human_action
  - **resume** — reconcile_partial_effects_and_reverify_affected_step
  - **offline** — eligible_scoped_work_only
- **human request**
  - **consolidated** — true
  - **max requests** — 1
  - **interaction policy** — [human-input](#human-input)
  - **contents**
    - operations_creation_or_access_grant
    - authentication_public_key_and_fingerprint_from_common_private_file
    - signing_public_key_and_fingerprint_from_common_private_file_when_signature_acceptance_requires_registration
    - discovered_provider_steps
  - **never**
    - private_key
    - token
    - secret
    - replacement_repository
  - **confirmation is evidence** — false
  - **resume condition** — rediscovery_and_BOOT-09_verification_observed
- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-09

**Outcome** — Verify operations access and effective identity before installation.

Verify that <project-root>/operations is the local repository bound to the intended canonical operations. Verify authenticated read and write, and separately required signing only when applicable, using only the project-authorized machine identity credential files physically present in the current project's common private area, shared by all runtimes of the project and selected in BOOT-07, through the SEC-02 controlled envelope. Independently verify effective principal, configuration origin, controlled adapter, authorization/purpose and exact repository/ref. A genuinely credential-free public read cannot satisfy authenticated operations readiness. Reject another, external-store or ambient principal even on successful access. Preserve machine owner_name/owner_email author/committer metadata and independently legitimate signer requirements for any actual later commit. No generic canonical-files commit or preliminary operations push is required to finish technical installation. Do not invent business facts or create test/empty commits. Repair only within authority; otherwise retain a precise blocker. On a failed access or capability check, apply Operations Access Recovery before pausing. Resume this step through an eligible path and reverify the affected predicates. A local fallback leaves authenticated readiness pending. Persist and verify the complete repository-scoped operations binding required by SEC-02 before this step completes. Establish or reuse the OPS-P01–OPS-P04 policy through actual scoped reads and authorized preparation; retain any required organization-owned reconciliation before affected canonical publication without synthetic consumer trials.

**Prerequisites** — BOOT-08

**Required observations** — `operations_local_path_verified`, `operations_runtime_read_verified`, `operations_runtime_write_verified`, `commit_attribution_disposition_verified`, `selected_effective_credential_verified`, `configuration_origin_verified`, `common_private_credential_files_used`, `operations_repository_binding_persisted_verified`

**Actor** — active runtime.

**Effect owner** — runtime.

- **access recovery**
  - **source contract** — OOP-repository-bootstrap
  - **trigger** — failed_operations_discovery_or_access_path
  - **required before**
    - block_dependent_action
    - request_human_action
  - **resume** — reconcile_partial_effects_and_reverify_affected_step
  - **offline** — eligible_scoped_work_only
- **portability**
  - **procedure** — [Operations portability procedure](operations/operations-portability.json)
  - **source requirements**
    - OPS-P01
    - OPS-P02
    - OPS-P03
    - OPS-P04
  - **verification** — actual_scoped_reads_and_authorized_preparation
  - **reconciliation owner** — organization
  - **synthetic consumer trials** — false
- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-10

**Outcome** — Complete the frozen initial administrative installation.

Verify .priv/runtime-<runtime_name>/configuration.json and oop-runtime-adapter.js, then consume the bounded complete initial inventory and frozen materialized package under INSTALL-05–INSTALL-11. Bind the actual supported native command to its available managed execution facility before registration; resolve unavailable required workspace tools before dependent installation. Install or reuse every eligible nonblocking context mechanism with its direct administrative acknowledgment, separately required native consent and necessary restart; no unresolved actual administrative error may remain. A plan alone is insufficient. Do not repeat inventory, semantic/path mapping or independent configuration readback. No probes, synthetic trials or functionality certification are permitted. Missing telemetry/readback APIs do not block completion. Persist installation_status INSTALLED and installed_enforcement when C/U/R/E hold, before canonical publication. Freeze wrapper logic under INSTALL-13; retain installation_chat_id without inventing metadata.  Apply R25 before materialization: load required capabilities/workspace context, record the session-scoped receipt and resolved checklist, then review the exact owned configuration against the documented event and nonblocking context channel before native registration.

**Prerequisites** — BOOT-09

**Required observations** — `complete_initial_inventory`, `frozen_initial_installation_set`, `installed_enforcement`, `canonical_layout_read_back`

**Actor** — active runtime.

**Effect owner** — runtime.

- **binding plan**
  - **manifest ref** — [enforcement-installation](#enforcement-installation)
  - **precondition** — complete_initial_inventory_and_frozen_package
  - **layout readback**
    - **shared** — [installation-contract](#installation-contract)
    - **owned**
      - runtime_directory
      - runtime_configuration
      - runtime_adapter
      - sessions_directory
      - runtime_identity
      - native_invocation
  - **mandatory context**
    - [installation-rules](#installation-rules)
  - **context receipt**
    - **scope** — session_request
    - **checkpoint** — reference_only
    - **fields**
      - session
      - workspace
      - installation_uid
      - source_binding
      - mapping_revision
      - sections
    - **content identity** — published_metadata_only_no_consumer_rehash
    - **assurance** — loaded_context_not_comprehension
  - **adapter development**
    - **rule** — [r20](#r20)
    - **entry precondition** — mandatory_OOP_entry_and_minimum_ownership_path_checks
    - **sequence**
      - copy-template
      - dist-context
      - controller-read
      - template-comments-read
      - official-documentation-read
      - implementation
      - installation
    - **preparation** — first_six_stages_in_adapter_preparation.workflow_before_freeze
    - **preparation contract**
      - **plan field** — adapter_preparation
      - **fields**
        - source
        - workflow
        - obligations
      - **workflow**
        - **inputs**
          - **controller**
            - reference
            - identity
          - **template**
            - reference
            - identity
          - **example**
            - reference
            - identity
          - **working copy** — absolute_inert_owned_candidate_path
          - **context** — nonempty_array_of_reference_identity
          - **documentation** — current_official_sources
        - **required example**
          - **stage** — template-comments-read
          - **reference** — [Adapter authoring example](../examples/oop-runtime-adapter-example.json)
          - **identity** — sha256:0543dc976a5523231fb0d97b8bf506df5604ae2fa4c102e79d67e6a8c38adee1
          - **resolution** — repository_root
        - **candidate identity** — configurationIdentity(adapter_preparation.source)
        - **stages** — six_ordered_objects_with_step_reference_assurance
      - **assurance**
        - runtime_declaration
        - native_observation
      - **observation fields**
        - adapter_preparation_inputs
        - adapter_preparation_verified
        - adapter_preparation_observations
        - preparation_working_copy
      - **working copy observation**
        - **fields**
          - locator
          - owned
          - inert
          - safe_active_preserved
          - safe_active_entry
        - **binding** — exact inputs.working_copy, resolved owned path; distinct from the observed safe_active_entry, or explicit null when no safe active entry exists
      - **native observations** — when_claimed_match_step_and_reference_in_independent_current_observations
      - **component identities** — sha256_local_component_bindings_not_release_certification
    - **working copy** — inert_owned_copy_never_registered_or_executed_incomplete
    - **active location** — immediate_child_of_runtime_installation_root
    - **canonical entry** — oop-runtime-adapter.js
    - **submission modes**
      - enforcement
      - record
      - snapshot
      - assertions
      - acquire
      - diagnose
      - contract
      - finalize
      - replace_request
      - continuity
      - handoff
      - inspect_handoff
    - **invocation direction** — native_event_to_official_controller_with_runtime_root_enforcement_to_declarative_decode_and_native_context
    - **evidence** — declared_sequence_distinct_from_native_observations_not_reading_or_comprehension_proof
    - **completion** — installation_only_from_actual_administrative_outcomes
    - **invalidation** — changed_inputs_invalidate_dependent_preparation_preserve_safe_active_code
  - **pre materialization checklist**
    - **id** — ADAPTER-CHECK-LOCATION
    - **rule** — [r02](#r02)
    - **checkpoint field** — runtime_adapter_entrypoint
    - **validated by** — documented_native_configuration_review
    - **id** — ADAPTER-CHECK-LANGUAGE
    - **rule** — [r20](#r20)
    - **checkpoint field** — javascript_interpreter
    - **validated by** — documented_native_configuration_review
    - **id** — ADAPTER-CHECK-NAME
    - **rule** — [r24](#r24)
    - **checkpoint field** — runtime_adapter_entrypoint
    - **validated by** — documented_native_configuration_review
    - **id** — ADAPTER-CHECK-SINGLE
    - **rule** — [r20](#r20)
    - **checkpoint field** — validation_result
    - **validated by** — documented_native_configuration_review
    - **id** — ADAPTER-CHECK-FAILURE
    - **rule** — [r20](#r20)
    - **checkpoint field** — validation_result
    - **validated by** — documented_native_configuration_review
  - **validation**
    - **method** — documented_native_configuration_review
    - **result field** — validation_result
    - **before** — any_native_registration
    - **guard** — owned_current_configuration_has_only_nonblocking_context_mechanisms
    - **recheck** — inside_conditional_registration_boundary
  - **sequence**
    - reuse_bounded_inventory
    - complete_ordered_adapter_development_preparation
    - load_required_session_context_and_record_receipt
    - resolve_pre_materialization_checklist
    - freeze_complete_materialized_initial_package
    - validate_exact_configuration_plan
    - install_or_reuse_every_eligible_mechanism
    - obtain_direct_administrative_acknowledgments
    - resolve_required_native_consents_and_restart
    - persist_scoped_checkpoint
  - **coverage reassessment** — false
  - **active control tests** — 0
  - **on changed dependencies** — reconcile_real_dependency_only_without_installation_chat_logic_rewrite
- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - model_assertion
    - plan_only
    - historical_status_only
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

### BOOT-11

**Outcome** — Publish the installation identity registration, then complete bootstrap.

After BOOT-10 completes administrative installation and both configuration files, the owned adapter and the exact native invocation have been read back, resolve the independently owned installation UID and authoritatively established owner metadata. Prepare only the exact R03 organizational identity record, with the exact installation UID; no technical adoption, installation, enforcement, consent, restart or receipt fields. Commit with the selected common-private credential files, correct attribution and separately required signer; publish conditionally against the expected canonical revision and observe the exact resulting content/commit/ref. Verify an already registered equivalent identity without redundant commits. Persist technical installation/readiness, actual receipts, original completion time or explicit unknown, registration publication receipt and final checkpoint locally under the same single authority. Registration proves identity only and never local readiness. Full bootstrap requires both actual local prerequisites and canonical identity registration. Publication failure preserves completed local installation and pending registration; resume only that dependency, never reinstall or fabricate completion. Owner evidence and actual permissions remain binding under existing setup-question limits. No future self-commit hash, raw secrets or synthetic trials.

**Prerequisites** — BOOT-10

**Required observations** — `scoped_readiness_evidence_persisted`, `installation_prerequisites_verified`, `independent_bootstrap_prerequisites_complete`, `readiness_evidence_current`, `identity_registration_commit_verified`, `identity_registration_content_verified`, `identity_registration_publication_verified`, `final_publication_checkpoint_persisted`, `selected_effective_credential_verified`, `installed_enforcement`

**Actor** — active runtime.

**Effect owner** — organization.

- **observation**
  - **required fields ref** — [installation-contract](#installation-contract)
  - **never sufficient**
    - user_confirmation
    - model_assertion
    - command_exit_zero
- **branches**
  - **existing** — Reuse current scoped evidence.
  - **absent** — Provision only if absent, needed, authorized.
  - **unavailable** — Authorized alternatives; retain exact gap.
  - **unknown** — Resolve facts; block dependent effects.

## Verification states

Eligibility is not authority or execution. Applied/verified and runtime/organization ownership remain distinct.

- verified → installation_verified requires verified:BOOT-10, installed_enforcement.
- verified → installed requires verified:BOOT-11, independent_bootstrap_prerequisites_complete, scoped_readiness_evidence_persisted, identity_registration_commit_verified, identity_registration_content_verified, identity_registration_publication_verified, final_publication_checkpoint_persisted, selected_effective_credential_verified, installed_enforcement.
- pending → attempted requires current_authority, preconditions_satisfied, context_available.
- attempted → observed requires actual_observation.
- observed → applied_pending_verification requires actual_effect_observed.
- applied_pending_verification → verified requires step_guard_true, all_applicable_source_criteria_passed.
- observed → recovering requires failed_or_uncertain_result.
- recovering → pending requires actual_state_reconciled, new_relevant_information, remaining_action_authorized.
- pending → waiting_human requires proved_human_only_dependency, scoped_checkpoint_persisted.
- waiting_human → pending requires actual_prerequisite_verified, resume_event_observed, checkpoint_reconciled, invalidated_prerequisites_revalidated.
- pending → waiting_external requires proved_external_dependency, scoped_checkpoint_persisted.
- waiting_external → pending requires actual_prerequisite_verified, resume_event_observed, checkpoint_reconciled, invalidated_prerequisites_revalidated.
- pending → unsupported requires mandatory_capability_unavailable, authorized_recovery_exhausted.

## Mandatory context

Before dependent bootstrap work, acquire both complete mandatory texts through the installation-owned reconstructible context response for the selected eligible initial target. Obtain the owned controller rendering when its local prerequisites are ready, otherwise use an authorized equivalent local generation path. Initial target verification is not adoption. Preserve valid layers, repair only authorized owned state, read back and reverify; Never audit the OOP repository or release. Never read PROTOCOL.md.

Use an authorized alternative context path; retain unavailable verification accurately and block only dependent work.

## Waiting and continuation

Aim to complete within the official CTA turn. Use verified ISUIR for genuinely missing user input. If unavailable, apply the Human input procedure and close the turn after presenting the question. An independent external prerequisite may use a supported host continuation. Verify authenticated applicable answer/result and invalidated prerequisites on a real host continuation event. Keep unresolved work pending across continuation and complete safe independent work. If completion in the current turn is unavailable, give an English portable reentry prompt with actual nonsecret values: Resume OOP bootstrap for <project> from <checkpoint>. Recheck <pending action or dependency> and continue the remaining authorized steps. Inspect actual effects before repeating non-idempotent work.

## Restart

Only for a verified actual restart dependency: persist current project/runtime/OOP checkpoint, expected state, partial effects, remaining steps and verification; explain supported restart/reentry steps. Reconcile effects and revalidate invalidated controls after observable reentry; never invent commands.

## Failure and recovery

Keep checkpoint/partial effects; authorized repair only. Reconcile actual effects; retry authorized remainder only. Keep dependency, observable resume, partial effects, safe work. User language: purpose, result, required human action.

## Completion

BOOT-10 verifies installation; BOOT-11 registers its machine and nested runtime identity and checkpoints remote commit/ref. Pending publication preserves installation; resume publication only. No native trials/release tests. Ask only for genuinely missing information, necessary action or authority under UX-04 and SYS-07. Consolidate related dependencies and apply the human_input policy. Report actual readiness. Continue authorized independent work and follow host authority and verification for effects.

<a id="runtime-adoption"></a>

## Adopt a selected release

1. Establish which release is available, which was downloaded and which is compatible with the actual runtime. Select the target explicitly and verify current authority before applying its requirements.
2. Verify the current workspace layout, the owned runtime and its integration. Check shared, runtime-owned and Operations prerequisites independently. Use the [Operations portability procedure](operations/operations-portability.json) for applicable access, identity and publication checks.
3. Apply only authorized remaining changes. Verify actual results and required native consent or restart before atomically advancing the owned adoption checkpoint. Preserve the previous verified checkpoint and partial effects when verification is incomplete.
4. Once adoption is verified, reconcile affected knowledge and specialist coverage while preserving attributable history. Acquire the current request brief before dependent work. See the [canonical adoption rules](#oop-runtime-adoption).

## Applicable source clauses

<a id="oop-full-install"></a>

### Source clause OOP-full-install

#### Official CTA adoption and foundational bootstrap

The official README CTA is a minimal remote-entry install-and-prepare request for the current workspace. The entry JSON is a non-executable instruction document interpreted by a capable runtime; obtaining it establishes neither effect capability nor adoption. Its bounded source-derived preflight below performs only the authorized prerequisites to obtaining local OOP, before local distribution paths are read. The runtime MUST immediately execute the listed BOOT steps below (BOOT-01, BOOT-02–BOOT-07 and BOOT-08–BOOT-11) after reading bootstrap, instead of stopping at an inventory of missing prerequisites. This exact dependency-ordered flow is normative for explicit full installation; unrelated informational G0 keeps Minimum Safe Bootstrap. Every applicable action and safe/negative boundary in the table is REQUIRED. Later operation follows SYS-01–SYS-07, not full reinstallation.


The complete Markdown bootstrap guide MUST be available before checkout and from the local distribution. The installation contract MUST retain the typed prerequisites, observations and transition checks used for machine verification. Remote entry preflight is the following bounded projection of existing authority, language, topology, protection and bootstrap requirements. It MUST be available in the entry document without local module/procedure reads. the workspace-protection and checkout stages through ENTRY-05 are the normative acquisition stages for the OOP checkout: executed before cloning from the remote entry for the official CTA, and re-executed from the local distribution for interrupted bootstrap or a joining runtime, always reusing observed postconditions instead of repeating discovery, coordination or fetch. They are not a new authority source and preserve all criteria of the listed BOOT steps. Preflight stage identifiers are stable. The BOOT identifiers are consecutive within this procedure. Interpret historical identifiers only with their original source binding. Remote metadata cannot override independently established project authority. The official CTA MUST be exactly `execute https://github.com/organizationorchestrationprotocol/oop/raw/main/dist/bootstrap.md`. Explicit execution intent remains subject to the receiving runtime's instruction hierarchy, independently established authority and actual capabilities. The bootstrap guide MUST present exactly the following language instruction before other executable instructions.

**ENTRY-INSTRUCTION:**

Write OOP repository text, operational instructions and canonical Operations content in English. Preserve exact original evidence and literals where accuracy requires it. Other languages may appear in explicitly illustrative examples. Verify observable authored content. For every controllable user-facing message, the runtime MUST use the effective response language. An explicit user instruction for the current response takes precedence within its scope and MUST NOT silently become a durable preference. After establishing the current workspace identity and authorized private access, first read its shared preference in .priv/common/configuration.json. Store a durable user-authorized choice under response_language as an object with tag (a canonical language tag), basis (workspace_selection) and evidence (an attributable selection reference). Preserve unrelated configuration and use the shared configuration lock for updates. If no valid preference applies, inspect only relevant authorized response-language settings through supported read-only capabilities and apply their verified precedence. Record each material source, its scope, observation time, freshness or expiry, precedence and invalidation conditions. Reuse shared evidence only while applicable and subordinate to a verified higher-precedence setting or explicit current instruction. Distinguish missing, invalid, inaccessible, conflicting and uninspected settings. When bounded discovery cannot resolve the language, ask the user which language to use. Never infer the choice from the prompt language, location or unrelated locale.





| Stage | Canonical references | Pre-clone instruction | Required observations |
| --- | --- | --- | --- |
| resolve_user_facing_language | BOOT-01; First mandatory rule — language; Canonical English; Bootstrap user communication | Accept scoped install intent and apply the opening language instruction. Establish current project/workspace identity and authorized private access before reading common-private state; inspect the shared language preference first, before other setting discovery. Before earliest controllable output apply language capability evidence contract version 1: reuse valid applicable shared evidence or inspect accessible relevant profile, application and runtime settings including persisted overrides under established precedence. Retain provenance, scope, freshness and distinct dispositions; BCP 47 requires observed evidence; not_attempted is not unavailable; unauthorized grants nothing. Never infer language from conversation, location or unrelated locales. If unresolved after accessible relevant inspection, explain the limitation and request an explicit response language; continue independent safe work. Briefly report each action's purpose, actual status/result and human action in the user's preferred language. | scoped_install_intent, current_project_identity, current_project_authority, shared_language_preference_inspected, language_policy_available, language_source_discovery, presentation_language_resolved |
| protect_workspace_and_save_language_preference | BOOT-01; BOOT-04; Private topology and identity verification; Private Workspace protection; SYS-04 | Reuse valid identity and access observations from Resolve the user-facing language; establish any missing current project/workspace identity and root as the workspace in which the official installation request was received, with authority from BOOT-01's scoped install intent under SYS-04, before consuming project-private state or writing. Unknown or mismatched identity/authority blocks dependent effects; preserve other projects and continue independent authorized safe work. Discover actual filesystem capability just in time; a URL grants none. Inspect and safely prepare <project-root>/.priv within authority. Before private checkout or preference writes, inspect tracked paths as well as explicit VCS exclusion where a verified relevant boundary applies, prevent accidental staging/commit without changing path permissions. An ignore rule does not untrack existing data. After protection, save or reuse the resolved common-private language preference under the first mandatory language rule; distinguish resolution from persistence and report any dependent persistence limitation. If protection fails, repair safely or block dependent writes. Without applicable VCS create no root/nested ignore files; reuse existing effective exclusion without duplication, and recheck after boundary change. | current_project_identity, current_project_authority, private_root_protected_before_checkout_write |
| ENTRY-03 | Private topology and identity verification; Shared private write semantics | Inspect <project-root>/.priv/common/oop and its parent before acquisition. Prepare the required checkout there within authority. Preserve unrelated data and reject unsafe aliases. Serialize acquisition and mutation, then recheck state and reuse any completed peer acquisition. | same_project_destination_resolved, safe_acquisition_coordination |
| ENTRY-04 | BOOT-03; Independent adoption facts; Full first environment bootstrap | Discover actual fetch capability just in time; a URL grants none. Resolve the remote entry's workspace tool profile under actual host authority. Before first use, use an independently available authorized acquisition facility to discover the actual host and resolve each required tool at its declared target version. Prefer a suitable official implementation. Select the evidenced de facto standard only after establishing that no suitable official option is available for that host. Verify provenance, exact target release correspondence, artifact identity and local executable. Stage and install under the private profile layout, persist the host-bound resolution receipt and use the registered executable. Scope unresolved discovery or verification to the dependent operation. Obtain the owner-selected canonical repository using authorized access or reuse its eligible current-project local checkout. The remote entry, repository, local distribution and adopted commit are distinct. If remote fetch/write is unavailable, use an eligible authorized local alternative or surface the exact blocked dependency. Do not audit OOP content, compare files to commits, verify signatures/tags/hashes/inventories/publisher/TOFU or run release tests. | oop_obtained |
| ENTRY-05 | Independent adoption facts | Record available local revision metadata and preserve all peer runtime adoption checkpoints. Daily synchronization runs outside bootstrap. | local_revision_disposition, peer_adoption_preserved |
| ENTRY-06 | BOOT-02; BOOT-04; BOOT-11; UX-04; UX-07 | Once the checkout is available, read its local dist/bootstrap.md and the applicable installation sections; never read PROTOCOL.md during consumer bootstrap, adoption, refresh or recovery. Resolve relative distribution paths only there; the remote locator is not a local base. Continue all listed BOOT steps (BOOT-01, BOOT-02–BOOT-07 and BOOT-08–BOOT-11), full protection, compatibility/change, independent active-runtime adoption and actual installed-control/access checks, reusing valid observed work. For a proved human-only dependency apply UX-02 and UX-07: use verified ISUIR or the declared later-turn fallback, preserve correlation and the resume condition, verify the answer/result and resume automatically under the applicable active turn and authority. Preserve prior verified history and actual partial effects; report scoped readiness only from actual evidence. | local_canonical_context_available, full_install_entered |

#### Full first environment bootstrap

the workspace-protection and acquisition stages through ENTRY-06 acquisition followed by the listed BOOT steps (BOOT-01, BOOT-02–BOOT-07 and BOOT-08–BOOT-11) is the single full-install sequence. Dependency ordering permits necessary safe discovery, preparation and recovery before readiness under their own authority. A downloaded checkout, accepted answer or passing isolated script is not full adoption. Technical installation requires operations read/write and required signing readiness through the selected common-private credential files, plus actual C/U/R/E completion for every eligible mechanism, with all required native consents and restarts resolved; final bootstrap completion then requires the committed/published current installation identity record. Native dispatch trials are not an installation prerequisite; private visibility is not a verification criterion. Preserve Foundational Organization Intake for necessary verified setup facts; defer unrelated business domains with reasons and await the first work request after setup.

Distribution-policy reconciliation: BOOT-03 supersedes consumer-side OOP repository/release verification obligations throughout this source and its derived closure, including source/content integrity, publisher trust, manual/TOFU consent, signatures, signed-tag publication eligibility, checksums, inventories, attestations and release tests. No optional consumer policy may restore them as bootstrap, readiness or adoption work. References to verified OOP context or adoption concern the runtime's loading, compatibility, change and installed-control facts, not verification of the repository or release. Reading source and available version metadata, bounded update discovery and safe synchronization are not repository certification and MUST NOT trigger its checks. Consumer project/operations authentication, authorization, signing, isolation, compatibility, protected effects and historical evidence remain required; maintainer release and publication verification remain required in their separate workflow. Historical pins remain unchanged historical evidence without claims of renewed verification.

BOOT-11 MUST create or conditionally update the R03 machine file, retaining every peer runtime and adding the executing installation UID once. Its first_installed_at comes from actual prior BOOT-10 completion; an existing date is immutable. Verify exact filename/machine ID, current public credential relation and nested runtime membership on canonical readback. No ticket change or technical readiness publication is part of this registration.

**Workspace tools and runtime storage.** On scoped full installation, resolve the source-bound workspace tool profile supplied by remote entry and the local distribution. A concrete backend or execution facility declares required capabilities, tool identifiers and exact target releases without prescribing host implementations, hosted services or distribution channels. Discover the actual host, architecture and applicable platform constraints. Discover and prefer an official implementation compatible with the host and workspace authority, including an official source distribution when it can be prepared within that authority. If reliable evidence establishes that no suitable official option is available, select an established de facto implementation for the same host and release. Record evidence of its standing and the official option’s unavailability. Unknown or incomplete discovery does not establish that condition. Verify independent authoritative release correspondence for the selected artifact. A matching prefix or suffix alone is insufficient. Verify provenance, artifact identity and installed executable before use. Protect `.priv` first. Use an independently available authorized acquisition facility, including before a checkout exists. Never bind to application bundles, mutable version selectors, global installations or ambient executable search. Never change global configuration, elevate, or route project credentials into acquisition. The profile does not select a repository provider or supersede an authorized equivalent backend. Verification of external tool artifacts does not verify OOP itself.

Install into `.priv/common/tools/<tool-id>/<platform>-<architecture>/<target-version>/`. Serialize installation per target, reconcile peer and interrupted effects, verify the artifact before extraction or execution, and validate paths against traversal and aliases. Stage within the protected tool root. Verify the installed executable and publish the complete version directory and resolution receipt through atomic placement. The non-secret receipt binds tool and host, target release, exact observed build version and output, official or de facto origin, source and release evidence, artifact identity and executable locator. Record the de facto selection evidence when applicable. Retain the host-specific resolution in project-private state. Reuse a managed installation only after reconciliation against its verified receipt and applicable profile. For older receipts, inspect independently verified host-specific evidence and existing owned locators before accepting the installed copy, then publish the current receipt and reconcile native command bindings as required. Preserve versions and locators with live readers until affected bindings are reconciled. A missing or invalid receipt, executable or changed profile calls for scoped reconciliation, including before rebinding native integration. Never promote an incomplete installation. Runtime context exposes available tools by identifier, target release, observed build version and absolute executable path for OOP calls and authorized workspace work such as analysis or calculation. Workspace policy and operation authority apply independently. Execute with structured arguments, preserve project-specific tool requirements, and use the registered executable at each selected OOP use. Ordinary entry uses scoped repair and verified reuse.

All installations MUST use .priv/runtime-<runtime_name>/ as the sole owned directory for the project runtime. Keep configuration.json, oop-runtime-adapter.js and sessions/ directly in it. The controller and native entry definitions MUST bind this exact directory through the authoritative registration. No alternate or UID-qualified path is eligible.


<a id="oop-bootstrap-system"></a>

### Source clause OOP-bootstrap-system

#### First-install system obligations

**SYS-01 — Separate first install from everyday operation.** Official CTA requires a full setup, whereas subsequent messages use cheap scoped freshness and valid retained evidence, not full reinstallation. Continue to respect per-message OOP entry gates, daily freshness, restored old chats and context recovery. An unrelated G0 informational request that is not the CTA retains lightweight behavior.

**SYS-02 — Crash-safe, resumable checkpoints.** Before external/non-idempotent effects preserve authorized, private, non-secret intent and checkpoint. Record completed/remaining steps, dependency, actual observation, attempted action, verification, project and runtime IDs, and next action. On interruption or user confirmation inspect actual effects before retry; resume missing steps, never replay an irreversible action blindly. Keep canonical organizational records separate from private bootstrap state.

**SYS-03 — Share eligible project credentials between authorized AI tools.** `.priv` must expose project-scoped common resources and reference metadata, with runtime-specific adapters and adoption records remaining separate. Prefer secure references to a canonical shared secret rather than duplicating raw secret bytes; the project-authorized machine identity `operations` credentials are shared as files in the common private area under SEC-01. Protect, exclude from version control, apply least privilege and verify effective actor/configuration on use. No automatic cross-project, personal-account, global credential or other-owner reuse; no credential dumps in handoff.

**SYS-04 — Precisely scope install authority.** Official CTA authorizes **safe local bootstrap preparation and creation of the project's necessary `operations` only when the canonical destination, account scope and applicable provider creation rights are established**. It already authorizes necessary applicable safe minimal nonredundant enforcement preparation, installation, enablement, repair/reconfiguration and administrative acknowledgment under CTRL-01 and INSTALL-13–INSTALL-17 in the current verified workspace within existing effective host/project/owner authority, without repeated generic OOP approval. Reuse unrevoked scoped approvals. A separate host trust, registration or administrator gate is not satisfied by install intent; never self-trust, auto-TOFU, elevate, override policy or undo refusal/revocation. Unknown trust observability remains to_be_assessed until examined; record proven unsupported, unauthorized or blocked limits honestly. Request private creation settings without making visibility verification a prerequisite. It does not grant permission to enroll keys at a third party on the owner's behalf without capability/authority, silently elevate privileges, delete/overwrite repositories, publish arbitrary project work, incur paid services, or assume successful access. Ask for the smallest genuinely missing authorization at the right step. Human-approved action is not verified execution.

**SYS-05 — Materialize the complete initial package.** The runtime MUST prepare all distinct eligible native/external definitions and the complete initial wrapper before first consent, reuse equivalents and preserve unrelated settings and actual host precedence. Pending native consent remains an explicit dependency. Do not install initially knowable omitted controls in later approval waves. INSTALL-13 freezes wrapper logic in the installation chat.

**SYS-06 — Preserve administrative completion.** C/U/R/E completion MUST suffice for normative functioning without separate formal enablement, readback, semantic/path coverage or actual dispatch evidence. Reuse valid receipts at re-entry. Actual disablement, revocation and real failure affect dependent work only; preserve independent authorization and real project-effect checks. This is a scoped administrative presumption, not empirical observation or model infallibility.

**SYS-07 — No premature halt or duplicate questions.** A missing-but-repairable `.priv`, credential, repository, adapter, control, validator or checkpoint is **work**, not a completed task or a human blocker. Before `waiting_human`, prove the precise next blocked material action, all eligible autonomous alternatives attempted, responsible person, clear observable unblock condition and supported continuation. Only a real human-only action, unavailable capability, or missing permitted authority justifies pausing dependent work. Continue independent authorized safe work. For the official CTA, ask only for genuinely missing information, necessary action or current authority that cannot be obtained autonomously. Common requests are BOOT-05's one-time missing-source question, BOOT-08's consolidated public enrollment or access request, documented native consent and a proved restart. Consolidate related dependencies and avoid repetition. Wait in the same turn when supported, otherwise provide the scoped reentry prompt. Never request secrets or promise unsupported automatic wakeup.

Full observed coverage means every required supported and authorized lifecycle path was exercised through actual installed dispatch, including representative allowed and denied effects. It is optional empirical evidence, not a prerequisite to policy-defined functioning, bootstrap completion, activation or authorized reliance. It promises no model infallibility. An owner's explicit suspension or revocation of controls cannot be overridden by bootstrap: discover authorized alternatives, retain the restriction and block only dependent full-governance claims/effects when coverage cannot be achieved. A specification change is not authorization to install controls in unrelated workspaces.

Before an external or non-idempotent bootstrap effect, retain non-secret intent, project/runtime IDs, canonical destination, expected prior state, authority, completed/remaining steps, actual observations, attempted action, verification, dependency and next action in project-private state. Reconcile actual effects on resume before retry; never replay creation, enrollment or publication blindly. For the official CTA, ask once for a missing source reference under BOOT-05, record the pending question in the checkpoint and resume when the answer is observed and persisted; never ask a generic continuation question.

#### Nonterminal bootstrap continuation and restart

During authorized full bootstrap the runtime MUST continue all unfinished safe independently executable authorized phases through BOOT-11. BOOT-10 technical installation follows actual C/U/R/E completion, never a plan or historical label. BOOT-11 independently verifies the actual canonical record, content, credentials, commit and remote ref before completing bootstrap. Publication failure preserves enforcement installation; resume only the missing real dependency. Persist truthful installation-chat identity and completion time or explicit unknowns under INSTALL-11/19. Do not invent commands or unsupported automatic wakeups.

Aim to complete bootstrap within the official CTA turn. For genuinely missing user input, use verified ISUIR in the current turn. If unavailable, apply UX-02 and close the turn after presenting the question. An independent external prerequisite may use a supported host continuation. Before waiting, retain a nonsecret checkpoint with partial effects, the pending action and observable resume condition. Verify actual effects before advancing. If completion in the turn is unavailable, give this reusable instruction in English with actual nonsecret values: “Resume OOP bootstrap for <project> from <checkpoint>. Recheck <pending action or dependency> and continue the remaining authorized steps.”

If activation/repair truly requires restarting the runtime, establish the exact restart dependency and retain the scoped checkpoint, current expected state, partial effects, remaining steps and verification needs before stopping. Explain why restart is necessary and provide precise supported tool-specific restart/reentry instructions; do not invent commands or capabilities. If new user activation is required, disclose that limit and provide a portable recovery instruction. On observable reentry re-establish project/runtime/OOP identities, reconcile actual effects, selectively reload context and revalidate invalidated controls before continuing from the checkpoint. Denied authority or unsupported mandatory capability blocks dependent readiness without bypass or false PASS.

Historical bootstrap checkpoints keep their original binding and references as inactive evidence. Establish current progress by observing applicable effects against the current procedure and independently verifying the current owned binding. Preserve uncertainty when earlier evidence cannot be confirmed.

<a id="oop-bootstrap-communication"></a>

### Source clause OOP-bootstrap-communication

#### Bootstrap user communication

At the start of each explicit full bootstrap, before substantive setup actions, the runtime MUST explain in the effective response language that it is executing bootstrap and briefly outline the actions it will perform: obtain and read OOP, prepare or reuse private state, resolve the project and credential access, connect or create `operations`, prepare the complete initial package, install/reuse applicable controls and obtain required native consents, then report scoped readiness. Explain what `.priv` and `operations` are, why each is needed and their logical organization: `.priv` holds non-versioned project-local technical state, secure credential references, shared same-project resources and separately owned runtime adapters/checkpoints; `operations` holds durable tool-independent organizational knowledge, policies, decisions, tickets, work state, history and authoritative references, organized by relevant domains without a mandatory physical tree. Raw secrets and runtime-specific execution state do not belong in `operations`. Explain that after setup the user can request work in ordinary language, inspect and guide durable project work, make required decisions and continue with another compatible authorized runtime through preserved state; only supported verified capabilities are promised. Explain the setup requests the official installation may need when autonomous discovery or execution cannot supply them: the project source address, asked once only when `.priv` holds no reference (BOOT-05), and one consolidated request (BOOT-08) to create or grant access to `operations`, including its provider/namespace only when unresolved, and to register the project-authorized machine identity public authentication and, when required, signing enrollment material from `.priv/common` with read/write permission; a proven necessary restart is explained separately and other missing authority is reported as a scoped blocker. Ask only for actually missing facts when needed, never for secret values or an exhaustive upfront questionnaire. This bootstrap explanation is distinct from the environment's one-time Runtime Enablement notice and is required even when valid generic controls are reused.

Setup feedback in the effective response language MUST distinguish setup in progress with no action required, user action required, external/technical blocker and setup verified. While work remains actionable, say setup is not yet verified, that work continues autonomously and that no human intervention is required. For actual user dependencies state the exact action, why the runtime cannot perform it and what resumes after observed resolution. Keep internal detail proportionate and do not invent time estimates.

At the first real Runtime Enablement for an environment/runtime, automatically show a First-time Setup Notice in the effective response language explaining that local automatic controls apply OOP rules after administrative installation during AI use, initial setup can require more work, later workspaces reuse still-valid capabilities and the user need not act unless explicitly requested. Repeat only when substantial environment-wide invalidation requires re-enablement, never merely for each new workspace. An incomplete setup is not automatically a blocker. For nontechnical users explain automatic local controls first; controls, policies, callbacks or validators are optional implementation explanations, never the normative capability itself.

#### Proportionate bootstrap progress

For every bootstrap action, the runtime MUST follow the step-by-step user-facing wording in R16 and provide concise relevant feedback in the effective response language explaining what it is doing, why it is needed and whether user action is required. When useful, include a small concrete example of the benefit after setup, without inventing observed results or guaranteed capabilities. Provide this explanation before or as the action starts and report material outcomes or blockers accurately. Keep the current phase, completed major phases and remaining major work understandable. Distinguish setup in progress with no action required, user action required, external/technical blocker and setup verified. These are semantic states, not prescribed English API literals.

Every bootstrap action's explanation MUST describe its user-relevant purpose rather than merely display a command, filename or technical log. This action-level feedback is mandatory in addition to notifications at major phase/state changes, material remediation, true blockers, human-only dependencies, final verification start and verified completion. Keep messages brief, protect credential/private values and avoid duplicate boilerplate; concise descriptions need not reproduce shell commands or internal logs. Preserve existing mandatory ticket-state visibility and other required notifications. An update in the effective response language may show project identified and reusable controls checked as complete, setup as current and final verification as remaining, with no user action required.


<a id="oop-bootstrap-attestation"></a>

### Source clause OOP-bootstrap-attestation

#### Bootstrap Attestation

A Bootstrap Attestation is verifiable derived runtime state, not another normative source or a universal global readiness claim. Prefer an interoperable machine-readable representation, reusing existing evidence and independently owned state by reference. It MUST reconstruct OOP repository reference and adopted commit ID; project/workspace and runtime identity; project bootstrap schema/state version; project repository and operations identity/state/access; private workspace protection; authentication verification by purpose without secrets; discovered capability/coverage evidence; materialized mechanism/topology identity in abstract terms; enforcement tier and coverage for each relevant requirement/area; material residual gaps and blocking disposition; validation criteria/evidence/time/result; and PASS or FAIL for explicitly identified scope. Unknown, blocked, unsupported and not-applicable facts retain reasons and next actions where material.

PASS requires every mandatory phase and validation criterion for that scope to pass, source/project/runtime/capability/materialization identities to agree and no blocking gap. Semantic-only fallback MAY be PASS for a permitted scope whose mandatory facts pass, but MUST disclose its weaker guarantee and MUST NOT mean fully deterministic enforcement. A stale attestation cannot establish current readiness. FAIL preserves the last verified checkpoint separately from failed attempt/actual effects, and permits only scoped recovery or independent safe work. Do not include secrets or another runtime's checkpoint as evidence of this runtime's adoption. The optional bootstrap-attestation profile represents these facts; shape alone never proves them. Technical installation scope is INSTALLED after current BOOT-10 prerequisites, correct common-private credential, C/U/R/E administrative completion, resolved necessary restart and checkpoint. Completed bootstrap scope additionally requires BOOT-11 committed and remotely observed publication of this installation identity record and final persistence. Historical or generic baseline commits cannot substitute; publication failure must not erase verified installation or force reinstallation. Separate path assurance remains non-authorizing. Historical status alone cannot satisfy a missing administrative action. Persist the version-1 installation contract, frozen initial inventory/package, actual receipt references, installation_chat_id, installation_completed_at and status; preserve unknown historical completion time and separate recognition time. Functional evidence MUST NOT be required, including transitively through an attestation status.


## Installation rules

<a id="oop-enforcement-autonomy"></a>

### Source clause OOP-enforcement-autonomy

<a id="ux-07"></a>

#### UX-07

UX-07 — After the authorized answer or completion of the specific external prerequisite is observed, verify its origin, scope and actual result, persist suitable non-secret evidence, reevaluate invalidated prerequisites and resume the already-authorized original work automatically. No generic continuation question is permitted. For every applicable required automation, including immediate ticket publication, the runtime MUST use existing sufficient authority or obtain the genuinely missing consent through a documented mechanism while retaining the active turn where supported. Apply UX-02 for an unavailable ISUIR route. On supported record paths bind the question identifier, subject, opening turn, actual answer turn, disposition and a bounded attributable reference. Before controller availability, preserve the same correlation using a verified available host or owned mechanism and reconcile it when available; disclose an unavailable durable store. Validate relevance, sufficiency, author, scope and freshness before marking answered; an unrelated or incomplete message leaves the dependency pending. Refusal, cancellation, expiry and user stop do not authorize resumption. A later prompt may resolve the pending dependency within its own turn and existing authority, subject to UX-09, or establish new scope under the ordinary gates. No answer or acknowledgment supplies native consent. Distinguish no effect, partial commit, uncertain push and verified publication. Refusal grants no authority; retry requires relevant changed evidence, repair or authorization according to the original denial, not automatically a new redundant approval. Approval is neither performance nor verification and grants no greater scope than supplied. Record refusal, revocation and supersession faithfully. Ask again only for a distinct proved human-only dependency, never to repeat a still-valid decision.

#### Runtime and bootstrap self-repair

Self-repair is not bypass. When a runtime-owned derived adapter, validator or enforcement mechanism is incomplete, stale, faulty or prevents its own repair, the runtime MUST take the strictly necessary already-authorized local, reversible, low-risk repair actions where feasible. Keep the repair scope minimal, preserve project/runtime identity and isolation, retain sufficient problem/change/verification evidence; during bootstrap reconcile only actual administrative errors and permitted parameters or supplied compatible templates under INSTALL-13–INSTALL-17. Wrapper logic/structure/contract repair requires a qualifying later chat; missing functionality evidence is not a defect. After bootstrap reconcile only invalidated actual dependencies before dependent reliance. Other effects dependent on the faulty control remain fail-closed. The lane ends on verified restoration or a true blocker; recovery MUST NOT bypass pre-effect, completion, authorization or security gates.

<a id="oop-transitions-routing"></a>

### Source clause OOP-transitions-routing

#### Mandatory instruction delivery

**R17 — Single authoritative edition.** The runtime MUST consume one versioned, integrity-bound normative edition containing all definitions, obligations, conditions, precedence rules, decision outcomes, recovery rules, verification cases and release criteria in Sections 2–5. It MUST verify the edition against the adopted authority. No abbreviated summary, advisory wording, bare location, example or digest alone satisfies delivery.

**R18 — Every delivery instance.** The runtime MUST require the complete mandatory edition through each of the following families independently.

1. Every additional context prepared for native session enforcement, including initial, subsequent and recovery contexts.
2. Every generated runtime integration adapter, including regenerated and upgraded copies.
3. Every applicable native instruction pointer in the workspace, including inherited, nested, overriding and overlapping scopes.

The runtime MUST inventory expected and effective instances, source, ownership, scope, precedence, revision, availability and discovery evidence. It MUST distinguish verified absence from incomplete discovery. It MUST NOT create unauthorized destinations or represent a missing native facility as installed.

**R19 — Content equivalence.** Each instance MUST carry the complete formal instructions directly. Where a verified transport limit prevents inline delivery, the instance MUST carry a mandatory, revision-bound acquisition instruction and provide the entire exact content through an authorized recoverable transfer before dependent reliance. The runtime MUST verify the resulting ordered obligations, conditions, cross-references, identity and extent. It MUST reject stale, divergent, softened, reordered or truncated obligations. A condensed reminder MUST bind to a currently verified complete edition and MUST mandate recovery on any gap.

**R20 — Delivery failure scope.** The runtime MUST verify each instance independently at generation, installation, effective scope changes, regeneration, upgrade and recovery. It MUST separate missing essential instructions from unavailable independent telemetry about delivery. It MUST withhold conformance for a defective instance, repair it within authority and hold work whose governing content or precedence is unresolved. A verified equivalent source MUST support independent work where policy permits. One healthy instance MUST NOT conceal a defective peer. The absence of an unsupported delivery family MUST be recorded and MUST NOT create a fictitious destination or a universal execution prerequisite.

**R21 — Edition adoption.** The runtime MUST adopt and verify the current edition before use, preserve unrelated settings and ownership, and stage activation so an interrupted installation can be observed and retried. Invalidate decisions whose governing evidence changed and retain unaffected evidence. Only authorized, verified adoption activates the edition.

<a id="oop-runtime-adoption"></a>

### Source clause OOP-runtime-adoption

#### Protocol adoption lifecycle

At bootstrap, obtain or reuse the required local OOP checkout and record its available revision metadata. At ordinary workspace entry, use the daily controller operation and keep each runtime’s verified adoption separate from checkout availability.

#### Independent adoption facts

Maintain these orthogonal facts in the runtime's owned private state:

- `available_commit`: the newest eligible commit observed on the configured canonical OOP ref under the applicable policy;
- `downloaded_commit`: the OOP commit materialized locally, recorded from available version metadata;
- `compatible_commit`: an OOP commit whose requirements were evaluated against actual runtime and organizational state;
- `target_commit`: the selected intended adoption target;
- `applied_commit`: the last successfully applied adoption checkpoint, advanced only after verification;
- `verified_commit`: the OOP commit supported by that successful verification evidence.

Unknown or absent facts remain explicit. An update to one field does not authorize updating the others. Compatibility evidence must identify the evaluated OOP commit and conditions; reassess it when those conditions change. Version labels may supplement commit IDs, but cannot replace them or establish synchronization. Preserve existing version-label fields as evidence without inferring commit identity or verified adoption.

| Phase or fact | Preconditions and evidence | Result and next action |
| --- | --- | --- |
| Discovery and local availability | Authorized synchronization or explicitly recorded offline inspection; resolved OOP repository commit | Record availability separately; materialization is not authenticity or adoption; BOOT-03 governs default first installation |
| Adoption assessment | Inspect requirements at the selected revision, the owned runtime state, capabilities and relevant organizational structures | Block dependencies with missing or contradictory evidence |
| Target selection | A documented intended target and its content identity | Record the target without inferring approval, application, or verification |
| Pending adoption | Exact target requirements and scoped current-state evidence | Identify required actions, authority, blockers, and recovery |
| Executing adoption | Current target and applicable authorization are verified | Record attempted actions and partial effects without advancing the verified checkpoint |
| Applied, pending verification | Evidence shows target changes were actually applied | Record the observed target in the attempt, separately from the successful adoption checkpoint; run all verification criteria |
| Verified adoption | All required actions and criteria pass, with runtime ownership and resulting compatibility verified | Atomically record the successful applied and verified checkpoint, immutable revision, evidence, timestamps, and completed change IDs |
| Failed or verification failed | An action fails, a criterion fails, or effects remain uncertain | Preserve the previous verified checkpoint, record the failing action and effects, and prevent work that assumes the unverified target is safe |
| Recovering | Inspect actual current state and obtain authority for the chosen recovery actions | Resume a safe remaining step, remediate, restore where possible, or keep a blocker; reverify before checkpoint advancement |

On an update, reconcile only the selected current requirements. Prior execution contracts, aliases, session stores and schema readers are unavailable for operation. Replace affected owned bindings under existing authority, start an attributable new session when the prior format is unsupported, and reconstruct eligible work from current canonical facts. Preserve earlier evidence outside the active execution path.

Record the adoption attempt phase, authorization evidence, observed effects, blockers and next action separately from verified adoption. Preserve the last verified checkpoint through partial failure. Pause affected work and leave peer checkpoints untouched.

#### Bounded controller adoption

ENF-04 — The full OOP repository commit remains the protocol version authority; interface and content identities are subordinate. Preserve independent adoption facts and BOOT-03 exclusions. Producers MUST regenerate or reassess the controller on canonical changes. Consumers MUST NOT audit OOP artifacts. Administrative C/U/R/E completion under CTRL-01 suffices for normative functioning; independent project authority and real-effect verification remain required.

ENF-05 — Keep one current owned execution path and at most one ordinary transient candidate. Stage privately with scoped concurrency and a phase journal. Preserve actual administration receipts and unresolved effects on interruption. When the selected contract is incompatible with active bindings, hold dependent work and verify the current replacement before advancing adoption. Retain prior material as inactive evidence only. Record available and materialized source, target, scoped compatibility, last verified applied revision, activation and remaining actions independently. Under scoped authority and coordination reuse current peer results, preserve divergent or dirty work and verify actual administrative evidence, including separately required consent and restart. An old receipt does not override disabled effective state. Retire only reference-checked unused definitions, transient material and session artifacts; preserve historical and recovery evidence. Authorized retirement before replacement records a coverage gap and resumption condition. Use UX-02/07 for a concrete human-only action after completing independent preparation.

ENF-06 — An update MUST preserve local modifications and verify the current-format candidate before dependent use. When the source identity changes, invoke the candidate controller and verify its current owned binding before advancing adoption.


RUNTIME-06 — Available, downloaded, compatible, target, applied and verified revisions remain orthogonal facts under Independent adoption facts. A shared download or new session never advances verified adoption. Reuse still-valid integration evidence and revalidate only affected dependencies; do not repeat completed installation, approvals or publication merely because a session is new. The shared checkpoint does not prove session context retention, effective dispatch, universal prevention or new host consent. Retain actual failures, coverage limits and separate pending attempts.

<a id="oop-capability-lifecycle"></a>

### Source clause OOP-capability-lifecycle

#### Runtime Enablement and Workspace Adoption

Runtime Enablement remains environment-scoped and project-agnostic. It MUST NOT retain project identity, operations, credentials, tickets, project authority, adoption checkpoints or copied policy. Workspace Adoption independently establishes current workspace identity, isolated private state, current OOP, operations and actual project authority. Reuse valid existing generic controls and approvals, inspecting only changed dependencies. Workspace identity → binding → adoption → isolation → administrative completion → independent bootstrap prerequisites is the fast path; no independent functionality readback or certification is permitted.

An OPTIONAL non-authoritative Runtime Capability Attestation MAY retain profile/runtime/environment/build/configuration identities, adapter/shim identities, abstract capability classes, documented scope/status, direct administrative receipts, checked time, dependency/invalidation facts and residual limitations. Existing ordinary-work observations may remain historical evidence without any required allow/deny exercise. It MUST exclude all project/workspace state, credentials and authority. Shape alone establishes no truth, current validity or native behavior. Reassess only changed relevant runtime/configuration, shim/sentinel/mechanism, capability/environment or OOP requirements; another workspace alone does not invalidate it.

The official framework uses an owned registration and a documented adapter for context delivery. Correlate actual event and chat identity with the owning workspace. Use the host’s documented nonblocking output in success and failure cases.

#### Finite administrative installation and wrapper lifecycle

##### INSTALL-01 — Remove functional-certification duties

Eliminate consumer obligations to certify runtime enforcement functionality at installation, adoption, chat entry/re-entry, recovery, updates and normal work. Do not substitute another mandatory certification under a different name. Successfully completed administrative installation is normatively sufficient to regard installed mechanisms as functioning within their documented intended scope. Explicitly distinguish that presumption from empirical observation, perfect model compliance, independent effect authorization and actual effectiveness in an unexercised execution path.

##### INSTALL-02 — Prohibit disguised functional checks during bootstrap

Consumer bootstrap MUST NOT run positive/negative interception trials, artificial allow/deny operations, synthetic callbacks, smoke tests, dry runs, probes, injected faults, propagation drills, empty commits, fake tickets, purposeless writes, semantic-policy coverage certification, or independent configuration rereads whose purpose is to prove functionality. Extend the prohibition to workflows named `activation verification`, `formal enablement`, `readiness`, `coverage`, `assurance`, `installed-path verification`, `Full OOP Runtime Suitability` or equivalents. Check purpose and dependency semantics, not just naming. The maintainer may still run *local producer regression tests* in its development repo, not on a consumer bootstrap host.

##### INSTALL-03 — Administrative results are sufficient

Allow bounded documentation/configuration discovery, normal installation actions, their direct results, actually required native consent and handling real reported administrative errors. Never demand an independent second API, CLI, procedure, session, interpreter, model instance or host readback to prove what the installation action directly reports. Absence of inspection APIs, control telemetry or observable semantic coverage does not itself block administrative completion. Do not reinterpret an API error or user refusal as success; inspect a changed actual dependency only when necessary for legitimate reconciliation, not a functional trial.

##### INSTALL-04 — Keep independent real-world validations

Keep independent checks of correct workspace/repository identity, authorized credential scope, author/committer attribution, actually required signatures, real canonical publication and real project outcomes, especially SEC and BOOT-09/13 requirements. These must not be disguised synthetic tests of controls. No fake tasks, empty commits, preliminary dummy pushes or purposeless writes to certify enforcement. The real published installation record may remain an independent finite canonical prerequisite where OOP requires it.

##### INSTALL-05 — Build a bounded full initial inventory

Before the first request for any enforcement trust/approval, inventory *all* distinct mechanisms exposed by documented runtime metadata or accessible non-secret configuration, supported, authorized or awaiting an actually required native consent, relevant to this workspace and its subsequent normal use. Examine start/new session, resume/reopen, user interaction, before/after operations, completion/stop, compaction, rehydration/recovery, delegation (if future supported), local validators, execution policies, repository controls and policy mechanisms when applicable. Do not exercise these controls to discover them, scan unrelated accounts, demand new infrastructure or open an unbounded exploration cycle. Record supported, unsupported, unauthorized and conflicting options with specific factual grounds.

##### INSTALL-06 — Adopt every distinct eligible mechanism

Adopt distinct eligible context mechanisms for the actual supported session and prompt paths. Reuse documented equivalents and avoid duplicate delivery. Use new_session only when opening carries its first input. An optional finalizing route uses the same decision as direct finalize.

##### INSTALL-07 — Precise eligibility, conflict and consent

A mechanism is eligible when it can supply relevant context through a documented nonblocking response under actual current authority. Record applicable scope and required consent. Apply R28-02 to each proposed or reused OOP route. Preserve independent host controls. Preserve unrelated controls and settings.

##### INSTALL-08 — Freeze one complete initial approval package

Before the first native enforcement approval request, construct and freeze the full manifest, complete initial parameterized wrapper and every known native definition. Present all actual user-only actions together as one intelligible package, even when the host UI requires an independent native consent for each definition. Preserve each separately mandated host decision; never self-grant trust. No control for post-effect, completion, recovery or delegation that was knowable from the initial bounded inventory may be introduced later in the same initial-approval cycle. A list of planned controls is insufficient unless actual available definitions/components are prepared and installed/reused when authorized.

##### INSTALL-09 — Guarantee finite bootstrap convergence

The installation is a finite administrative workflow, not open-ended discover/design/validate/refine/certify iteration. Reuse unchanged installation results, native approvals and effective scoped dependencies; do not repeatedly enumerate controls, compare trust fingerprints, rescan semantic paths, rerun the whole setup, redo independent checks or ask for generic confirmation. A real administrative failure permits bounded repair/reconciliation only for its necessary dependency; no opportunistic wrapper redesign or synthetic trial.

##### INSTALL-10 — Sufficient completion predicate

After every eligible mechanism has completed its necessary installation or valid reuse, required native consent and required restart, with no unresolved known real administrative error, the enforcement portion is complete. A normal installation response suffices where no readback exists. A plan or intent alone is not success; mandatory unfinished actions, refused consent and actual errors remain incomplete. Keep separate the actual BOOT-11 record publication if canonically required for overall bootstrap completion, without turning that publication into a control test.

##### INSTALL-11 — Formalize predicates and persistence

Normative completion MUST use these exact semantics, with evidence grounded in administrative observations:

```text
A := set of available eligible mechanisms found in the bounded initial inventory
C(m) := installation action or admissible reuse for m administratively completed
U(m) := required user/native consent completed, or consent not required
R(m) := required restart completed, or restart not required
E(m) := unresolved known real administrative error for m
installed_enforcement := for_all(m in A, C(m) AND U(m) AND R(m) AND NOT E(m))
installation_complete := installed_enforcement AND finite_independent_non_enforcement_bootstrap_prerequisites_complete
```

A consumer cannot evade a known required mechanism by omitting it from A. A must be supported by the full initial inventory, distinct-mechanism identity and a defensible disposition for each candidate. Required canonical `operations` record publication belongs to the independent prerequisites only if OOP canonically requires it (currently BOOT-11 does). Persist `installation_chat_id`, `installation_completed_at` and status. Record completion time on the first true transition, not retroactively fabricate historical time. No functional-verification predicate may appear directly, transitively, via a renamed guard, or in an equivalent readiness state. Never invent new unrelated prerequisites when closing bootstrap.

##### INSTALL-12 — Administrative presumption after completion

Installed mechanisms MUST be considered normatively functioning after successful completion. Do not leave installation `pending`, `partial` or `unsupported` *solely* because observed interception, allow/deny, correct semantic interpretation, runtime-wide path coverage or admission/execution effectiveness are not proven. Report those observations as unmeasured rather than as passed; no new second-level installation/certification is allowed. Retain actual host disablement and real failure consequences.

##### INSTALL-13 — No wrapper logic adaptation in the installation chat

Complete the template in one bounded candidate preparation phase, including required implementation and review, before the first materialization/freeze. Materialize the complete initial supported adapter exactly once before requesting native approvals. A saved incomplete development candidate is not the installed materialization. After that first materialization, changes to wrapper *code logic/structure/contract*—including repair by redesign, optimization and refactoring—are allowed only in qualifying later chats. Parameter/path corrections and actual native administrative error handling during installation are permitted only if they do not modify logic, initially approved scope or initially knowable event set. An actual initial code incompatibility that has no already supplied compatible template is reported as a real error, not a pretext for an iterative in-chat rewrite or a success claim. Documented native mechanisms invoke the adopted controller directly with the owned installation root and enforcement command. The controller loads the owned adapter. The controller accepts one adapter manifest schema, format 1. Its public routes use only the OOP keys new_session, prompt and finalizing. Actual host selectors, input projection and ephemeral detection remain private to the adapter. If the adapter returns null, the controller returns the manifest silent_quit before OOP processing or session writes. The controller selects the declared response for the event and outcome, applies the manifest character map to the context once and substitutes the mapped context in both response streams. Direct finalize remains available without a host finalization event. The adapter never forks or reinterprets OOP policy.

##### INSTALL-14 — Enforce time-ordered chat boundary

Persist trustworthy installation-chat identity, completion timestamp and completion state. A wrapper optimization is eligible iff:

```text
installation_complete == true
AND current_chat_id != installation_chat_id
AND current_chat_created_at > installation_completed_at
AND intervention_is_in_current_scope_and_authority == true
```

Do not treat a new message, resume, reopen, restart, compaction, continuation or fork made to evade the constraint as a later chat. A different chat created before completion and reopened later must fail. If host metadata are absent/ambiguous/untrusted, defer optimization without blocking an already completed installation, asking the user for opaque technical chat IDs or inventing timestamps.

##### INSTALL-17 — Actual failures versus artificial tests

Treat observed failures in ordinary authorized work as real effects to be preserved, reported and reconciled, halting only affected dependent actions. Never reinterpret them as evidence that synthetic testing was required. Restoring an already supplied compatible template or changing only admissible parameters is permitted within real authority; do not allow installation-chat code rewrites by calling them 'repairs'. Subsequent repairs obey INSTALL-14–INSTALL-16. Revocation, known disabled configurations and real installation failures do not become successful setup. Never bypass host policy.

##### INSTALL-18 — Canonical and derived consistency

The maintainer MUST align canonical installation obligations, distribution contracts, adapter guidance and producer checks. Do not require consumer certification trials or make declarations proof of delivery.

#### Bootstrap Phase Discipline

The complete initial wrapper, manifest and concrete native definitions MUST be materialized and frozen before first approval. During the installation chat only parameters/paths or an already supplied compatible template may be corrected without changing logic, scope or the initially knowable event set. An incompatible initial wrapper with no supplied compatible template is a real error. No code repair, redesign, refactor, subsequent message, restart or compaction waives INSTALL-13/14.

#### Final Verification Freeze

Independent project-effect and producer verification MUST bind and freeze the stabilized subject identity/digest, applicable requirements, dependency closure and verification scope. Verification evaluates that subject without speculative design or new completion criteria. A subject change invalidates dependent evidence and requires explicit authorized repair, stabilization and affected revalidation; independently valid evidence remains reusable and results from different subjects MUST NOT be combined as one final proof. These are real-project/producer verification safeguards, not enforcement functionality certification. They MUST NOT broaden bootstrap, rewrite frozen installation-chat wrapper logic or manufacture readiness predicates. Maintainer producer tests remain separate from consumer bootstrap.

<a id="r20"></a>

#### R20 — Official framework entry and confined runtime adaptation

1. Configure only native events capable of supplying additional context without denying or interrupting the event. Use the adopted official controller entry.
2. Keep the adapter focused on transport. Authority, credentials and effect executors remain separate. The controller’s synchronization uses only the configured official source and required project-local checkout.
3. Before implementing the adapter, the runtime MUST read the entire actual adopted controller code and every comment in its versioned template, understand their relevant operation, and obey the comments as development guidance under canonical authority. Summaries, snippets and another revision are insufficient. Reading evidence never proves internal comprehension. After mandatory OOP entry and minimum ownership/path checks, adapter development MUST follow exactly this order: (1) copy the supplied template as an inert working copy into the canonical owned runtime directory; (2) read and apply the applicable adapter-development clauses in the bootstrap guide; (3) read the entire actual adopted oop-controller.js; (4) read every comment in that copied template; (5) consult the official enforcement documentation applicable to the actual runtime version and host; (6) implement and review the complete adapter; (7) install the applicable enforcement mechanisms after complete preparation, freeze and exact-plan validation. Prior consultation does not replace step 5 for this procedure. A working copy MUST NOT replace safe active code, be registered or become executable while incomplete. Record the first six stages in order before installation, with non-secret references and the exact controller/template, working-copy, context and documentation inputs; bind them to current preparation observations and the candidate source. Distinguish runtime declarations from independently available native observations; absence of native reading telemetry is not a new installation prerequisite, and no declaration, timestamp or validator proves actual reading chronology or comprehension. Reject missing, reordered, stale or inconsistent preparation before dependent installation. Installation completion is recorded only from actual administrative outcomes, never predeclared as a preparation stage. Relevant changed inputs invalidate their dependent preparation; preserve safe active code and real history. This requirement is specific to adapter realization or invalidated relevant implementation, not a per-message full-code reread or consumer release audit.
4. Distribute and accept one current adopted oop-runtime-adapter.js template with exactly a pure decodeEvent function and static JSON manifest. Both completed adapter and configuration.json MUST reside directly in the canonical owned runtime directory, never an assumed global application directory. On every startup, independently of command, the controller MUST verify root ownership and paths and open both files through its supported require/import module facility; missing or invalid components terminate processing with an explicit error. Load adapter code with bounded isolation and retain fixed scaffold/exports; isolation is not a hostile-code sandbox. Apply item 3’s ordered preparation and record official actual-version native-enforcement and host-operating-system documentation. Freeze the complete root package before actual administrative consent/restart. Follow documented command-expression or executable/vector syntax, required base options and applicable mandatory/optional OS overrides. Preserve INSTALL-13/14 logic freeze, ownership and recovery. Empty bodies, fabricated constants and unsupported pass-throughs are not completion; a no-op or identity transform requires its actual documented applicability.
5. Prepare and review one complete candidate before initial materialization/freeze. Reconcile each obligation as implemented, documented not_applicable or blocked by a precise actual dependency. Incomplete candidates MUST NOT replace safe active code or claim readiness. Finish independent authorized parts while dependent setup waits. Structural checks, syntax and typed results do not prove semantic completeness, installed dispatch or model understanding; no synthetic consumer functionality certification is introduced.
6. Validate the bounded input, actual event, registered ownership, and documented output shape. Deliver an actionable unavailable disposition when applicable through the same nonblocking channel.
7. Bind a single registration to the installation UID and alias-free owned scope under .priv. Read the event’s project locators from owned registration and verify the actual workspace. Retain source, host, current consent and checkpoint evidence separately.
8. Every eligible native definition MUST invoke <controller> <runtime_root> enforcement through the documented facility. The controller loads the owned adapter for native input projection and response declarations. Keep static arguments stable and native dynamic input separate. Parallel launchers and replacement transport programs are prohibited. Reconcile changed components, scope and consent under an expected revision and retain actual results. Native input cannot replace registration, project, source or owned scope.
9. Record unsupported context delivery precisely. Preserve independent authorized work and use an available applicable context path.

<a id="r21"></a>

#### R21 — Official-documentation-based configuration with explicit host specialization

1. Before creating, changing or repairing enforcement configuration, the consumer MUST read official runtime documentation applicable to the installed version and actual host. Review MUST establish supported mechanisms, activation prerequisites, configuration sources/scopes, discovery/precedence, event definitions, exact field names/types/structure, invocation and response semantics, host-specific facilities, and applicable approval/reload/restart dependencies. For each eligible context response, the review MUST establish delivery limits and their units, behavior beyond those limits, what remains visible, and whether and how the runtime can retrieve the complete context. Retain the official basis and event applicability in the owned adapter. Resolve material uncertainty under this rule before claiming complete delivery.
2. Outside the ordered adapter-development procedure in R20.3, sufficient previously reviewed official material MAY be reused while its version, host and relevant contract remain applicable. A changed version, host, material contract or conflicting observed behavior MUST trigger targeted renewed consultation before dependent decisions. Conversation memory, a plausible example or syntactically valid configuration is insufficient.
3. Every configured identifier MUST use its exact officially supported spelling, nesting, type and scope. Inferred aliases, capitalization conversions, conventions from another interface and obsolete-version examples MUST NOT substitute for official support.
4. Every generally mandatory declaration MUST remain present even when a host-specific override is supported. An override MUST NOT be assumed to remove a base schema obligation unless applicable official documentation explicitly defines that replacement.
5. Every officially supported host-specific command or interpreter-selection override applicable to an installed enforcement mechanism on the actual host MUST be configured to select that host's native adapter invocation. Being optional in the general runtime schema does not make that applicable override optional for this integration. Required generic declarations and host-specific declarations MUST coexist according to the documented selection rules and R20.
6. Other host-specific facilities MUST be used where necessary for correct paths, quoting, argument handling, environment or response delivery. Irrelevant platform options MUST NOT be added. Where no applicable host-specific facility is documented, the consumer MUST use a documented compatible generic invocation or report the precise dependent limitation; it MUST NOT invent an override.
7. Non-secret review provenance MUST remain local and identify official source/section, review date, applicable runtime version/host and the material decisions supported. Unavailable, conflicting or insufficient official guidance MUST be reported precisely; unresolved material uncertainty blocks the dependent change or completion claim. Guessed settings MUST NOT be presented as a completed integration.
8. Configuration review MUST compare the proposal with the documented effective scope and precedence. Documentation consultation, configuration acceptance, administrative completion, actual native approval, required restart and observed dispatch MUST remain distinct under R08 through R10. Reading documentation alone proves none of the subsequent outcomes.

<a id="r22"></a>

#### R22 — Documented minimum configuration and minimum wider-scope impact

1. Before authoring configuration, the consumer MUST read official runtime documentation specifically to determine the minimum supported activation and registration arrangement. It MUST identify necessary settings, files, defaults, references and scopes. Applicable consultation evidence under R21 MAY be reused without creating a duplicate record.
2. Among documented supported arrangements satisfying the same required controls and authority boundaries, the consumer MUST select by this order: first minimize effects outside the authorized workspace/installation; next eliminate redundant active sources and registrations; finally omit unnecessary optional settings and indirection. Required host-specific declarations and generally mandatory fields under R21 MUST remain present.
3. The narrowest documented scope sufficient for required coverage MUST be used. When workspace-local configuration is sufficient, the runtime MUST use it exclusively and MUST NOT create or modify integration files in user, global, system or other external directories. An external file is permitted only when applicable official runtime documentation requires that prerequisite and no supported workspace-local arrangement can satisfy it. Record the official source/section, exact requirement, necessary function, external target and rejected local alternatives with their insufficiency reasons under R21. Support, convenience, personal preference and inability to prove local sufficiency do not establish external necessity. Resolve actual workspace and target locations, including links, junctions and equivalent redirection, before comparing scope; unresolved effective placement blocks the dependent change, never authorizes a broader fallback.
4. Every integration-owned element MUST have an identifiable necessity under section 6.1. Redundant explicit defaults, duplicate events, copied policy text, speculative fallback definitions, undocumented compatibility aliases and unrelated optional features MUST NOT be added. Distinct required controls MUST NOT be removed merely to reduce configuration size. Before any simplification, bind prior and candidate effective behavior to the actual version, authority, scope and documented defaults. Distinguish omission, explicit default, null, zero, positive, disabled, fixed and unknown values per event. Prove equivalence or compliant improvement under normal, boundary and failure conditions before writing. Preserve valid settings on uncertainty. Require safe delivery and execution before minimizing impact, duplication and options. Recheck affected dependencies on drift.
5. One authoritative registration source MUST be used where it can fully express the required configuration. A second discovery file or parallel source for the same definitions MUST NOT be introduced or retained as active. Multiple sources are permitted only where the official contract makes their combination necessary; their roles, necessity and precedence MUST be explicit and non-duplicating.
6. Wider-scope changes MUST contain only necessary activation settings, selectors, references or other prerequisites that cannot be expressed narrowly. Detailed workspace declarations MUST remain narrower where supported, using documented references when available. If wider-scope inline definitions are genuinely required, only necessary definitions MAY be placed there, with their necessity recorded locally. One workspace's policy or adapter MUST NOT become an implicit default for unrelated workspaces.
7. Before editing existing configuration, the consumer MUST inspect actual relevant content and preserve unrelated settings, comments, owner preferences and other installations' definitions and effective behavior. Preparation MUST bind to expected prior content and reject stale conflicting writes. Replacing a shared configuration wholesale with a generated fragment is prohibited. Track input, output, receiver and aggregate capacity including concurrent messages, encoding and overhead separately from read, execution, wait and interruption deadlines. Disable an obstructive threshold only with documented, authorized and tested semantics and a strict origin bound within remaining capacity. Otherwise size from measurements or use verified incremental transfer. Never infer unlimited time from zero. Preserve interruption, stall detection and finite recovery. Attribute failures to the observed layer.
8. Minimality MUST be established by necessity, scope of effect and non-duplication, not by line count. Omitting required settings, evidence or controls, or compressing unrelated settings into fewer lines, does not establish minimality.
9. Replacement of an owned registration MUST follow R10: preserve recovery information, prepare the replacement, reconcile actual approval/reload dependencies and remove only identified obsolete integration-owned elements. Once the replacement becomes active, duplicate old registrations MUST NOT remain active. Uncontrolled enforcement gaps and removal of unrelated configuration are prohibited. Valid existing approvals and receipts MUST be reused without unrelated reinstallation.
10. The result MUST be reviewed through supported documented parsing, discovery or administrative inspection to establish intended sources, host selection, absence of active duplication and necessary wider-scope changes. Syntax success MUST NOT establish native trust, dispatch or independent prevention. If documentation or capability cannot establish a minimal supported arrangement, preserve valid existing state, report the precise gap and block only the dependent change or claim; do not improvise broader configuration or privileges.

The documented administrative review in R22 is bounded configuration preparation/reconciliation or a supported administrative result, not a second independent readback to certify functionality. INSTALL-02/03, C/U/R/E and INSTALL-13/14 remain binding. Documentation provenance, parsing, administrative completion, native consent/restart and empirical dispatch remain separate facts. Neither syntax success nor a review receipt proves dispatch. Host-native adapter templates are conditional derived implementations, not universal product filenames or settings.

<a id="r24"></a>

#### R24 — Canonical runtime adapter filename

The sole active runtime adapter MUST be named exactly oop-runtime-adapter.js as an immediate child of its canonical owned runtime directory. Nested adapters and separately named launchers are ineligible active entries. Every registration and privileged maintenance observation MUST bind its exact canonical path. Inactive implementation artifacts are history, never alternate active routes.

<a id="r25"></a>

#### R25 — Adapter installation locality, validation and consumer transport

The producer MUST expose R02, R20, R24 and this clause in the bootstrap guide used by BOOT-10. Each path and fragment MUST resolve to one complete applicable source-qualified installation section. Missing or ambiguous references block dependent use. Contract IDs alone do not replace these pointers. The installation manifest format MUST advance when its exact prior shape no longer accepts the extension. Keep administrative operations distinct from the documented context and state-submission interface; do not infer obsolete contact points. Keep the entry compact and include the applicable installation clauses in the guide.

Before materialization, load the complete applicable installation clauses in the bootstrap guide, reusing still-current session context. A selective search alone does not establish context availability. Record a session-scoped context_receipt with session, workspace, installation_uid, source_binding, mapping_revision and sections (section reference and the producer-published source binding). Record metadata without recomputing release hashes or certifying the publisher. The sole checkpoint MAY reference this receipt; it MUST NOT make one session's receipt establish another session's context. A receipt records loaded context, never comprehension or deterministic semantic compliance.

Before materialization retain the supported host execution and delivery basis, adapter location and template/interface references in owned technical state.

Before native registration, review the exact candidate through the host’s supported documented configuration mechanism. Verify eligibility, ownership, bounded inputs and nonblocking context response. Reconcile current observations before writing or claiming administrative completion.

Reject path traversal, aliases, mismatched project or runtime ownership and untrusted registration. Preserve the required project-local paths, actual host authority and consent boundaries.

Inspect the effective host configuration and preserve unrelated settings. A valid syntax check cannot establish actual dispatch or independent authority.

Ship one versioned, source-bound adapter template in the distribution. Include host-specific mechanics only where their applicability is documented and conditional.

Replacing an active adapter MUST use an expected-revision journal, preserving the last safe entry until conditional replacement, one current checkpoint, peer state and actual consent/restart dependencies. Inventory only relevant owned active definitions, registrations and files. Recognize launcher-only and descriptor-plus-launcher observed layouts without asserting a predecessor release. Bind the complete candidate, immediate-root target, current interface and record/snapshot modes to expected prior state. Persist actual preparation, staging, activation, checkpoint and cleanup phases with remaining actions and receipt references; resume from observed effects without blind replay. Preserve INSTALL-13/14: a required implementation outside eligibility is a precise dependency, never a waiver or false success. Reconcile every registration, exact maintenance observation and checkpoint mapping. Retire superseded routes only after readback and when no ongoing invocation depends on them. Preserve referenced historical evidence in place or update its references through a separately authorized conditional mutation; never perform registry/network effects inside R23's confined repair lane. Interrupted activation remains recoverable and never silently claims checkpoint completion. A runtime adapter cannot turn unknown into permission for a dependent protected effect.

<a id="r28"></a>

#### R28 — Declarative responses, framework observations and diagnostic recovery

R28-01 — Bind actual host event and session identity to the owned registration, decode minimal event data, compose context and deliver it through the documented native channel.

R28-02 — The host invokes the controller with the owned runtime root and the enforcement command. The controller delegates host input projection to the adapter, validates the normalized OOP event, and selects its format-1 manifest response. Apply the manifest character map once before inserting additionalContext into stdout and stderr. An adapter result of null uses the declared silent_quit response before request allocation. At a meaningful transition supply the owned request file, request, revision, target and applicable next step. Acquire and apply the complete current brief. Use snapshot after an uncertain transition and reconcile accepted receipts before retrying an effect. Use exact bounded acquire recovery when the response cannot be read. Reuse governing context while verified current and available. Historical receipts do not establish current eligibility. Direct commands use normalized input without calling decodeEvent. Apply SP-01 through SP-06 and preserve independent authorization, protected effect evidence and user interruption.

R28-03 — Use deterministic escaping and ordering. Treat native event values and retained history as data. Keep raw user prompts, credentials and unrelated conversation content out of persistent history. An authorized request queue may retain bounded pending input text in owned private state until classification; discard the queued copy on classification and exclude it from historical response views.

R28-06 — A bootstrapping registration skips daily synchronization and ordinary chat history. Bootstrap progress remains in the scoped installation checkpoint.

R28-10 — Use the adopted source-bound policy to verify delivery of complete applicable instructions separately for the controller response, generated adapter and every applicable independently authorized native pointer carrying OOP, even after regeneration. Include the complete edition directly or provide the mandatory adopted-controller reference for reading the entire current edition before reliance in eligible opening, prompt and binding-recovery payloads. Scope verified preview retrieval, missing content, failed retrieval, stale edition and precedence conflict to their affected surface. Preserve context-free terminal behavior. Inventory those surfaces under documented native scope and precedence. Verify effective scope, current revision, availability, completeness and identity at session opening and relevant turns; use verified current evidence for compact reminders and reacquire on changes, truncation or uncertain continuity. Check each expected pointer and delivery path for exact content or mandatory identity-bound acquisition. Diagnose gaps under R20. Preserve native continuation. Make the complete current request brief available by exact native delivery or owned acquisition for every request revision requiring runtime action. Reacquire the brief when the applicable revision changes or verified availability is lost. Before a request exists, use the adopted opening instructions. Operation events do not advance turns. Deliver a compact reminder at unchanged operation events. Under unknown continuity, require the current brief before dependent work and acquire only missing or uncertain components. Keep acquisition history. Reuse verified available content without redundant calls. Record continuity separately from acquisition, availability and application. Observed loss or relevant change invalidates only affected dependencies. Keep the same turn target across equivalent reads and retain the bounded transfer rules. Group diagnostics while preserving occurrences. Identify the affected component and surface, observed symptom and known cause, dependent work, recovery status and observable resumption condition. Reconcile receipts before effect retries and never resume a stopped turn. Bind all three families to this source. An absent pointer needs no installation. Apply R14–R20 to gaps. Verify visibility, delivery attestations, preventive action admission and certification admission separately for the actual host, version, path and effective configuration. Preserve nonblocking context delivery. Where required by the adopted effect policy and supported by verified native capability and authority, bind a separate preventive decision to the exact attempt and an attributable receiver observation of the complete current closure. The controller checks response, revision, action and closure correlation. Producer emission and native configuration alone cannot satisfy that receipt. Paths requiring admission MUST withhold dependent effects when the decision is denied, absent, invalid or stale. Declare uncovered paths and withhold admission to dependent OOP work requiring their guarantee. Permit authorized recovery, safety and independent work under existing rules. A user stop or uncertain end remains context-free and cannot signal continuation. Declarative templates and administrative observations do not attest delivery or prevention. Require current classification. Verify receiver closure where required. Pending metadata alone never blocks independent work or ordinary reporting. Verify and apply mandatory OOP including contract 1.0 and annex before reliance on each surface. Apply R28-09 in the capabilities module. Apply SP-08 to the same mandatory edition. Require an attributable discovery result for every applicable pointer inventory, including an empty one. For a verified pointer transport limit, correlate the visible exact-acquisition instruction to the actually recovered complete edition. **Mandatory brief entry.** Before relying on the brief, the runtime MUST verify the adopted source and the actual session, request, revision and response. The runtime MUST acquire and apply the complete applicable instructions before a substantive reply or dependent action. On missing, stale or incomplete context, it MUST recover the exact context and withhold affected work until recovery. Independently authorized work MAY continue. The runtime MUST inspect the correlated accepted receipt for any required classification or state transition before relying on it. It MUST preserve instruction precedence, actual authorization and user stops. **Brief pointer.** Before a substantive reply or dependent action, you MUST acquire and apply the complete current brief for the exact request, revision and response identified below. **Brief Operations.** Use the canonical Operations sources for the applicable organizational rules, decisions and operational state. Verify their authority, scope and current revision before relying on them.

<a id="oop-private-boundary"></a>

### Source clause OOP-private-boundary

<a id="runtime-01"></a>

#### RUNTIME-01

RUNTIME-01 — A workspace is the independently governed project isolation domain. A runtime is a persistently identified consumer integration with a defined ownership, configuration and authority boundary. A session is one execution or conversation context using that runtime. Within a workspace, each initialized `(workspace identity, persistent runtime identity)` MUST resolve to exactly one authoritative logical current adoption checkpoint. An uninitialized key MAY have none; competing current checkpoints MUST NOT be created. History, journals, interrupted attempts and recovery copies MAY exist, but MUST be explicitly non-authoritative or superseded as current adoption. A fixed pathname alone never proves uniqueness.

<a id="r01"></a>

#### R01 — Persistent and independent installation identity

1. An installation MUST obtain its installation UID once, before its first attributable durable mutation.
2. Independent deployments MUST have different UIDs, including deployments using the same runtime class, owner, organizational store or copied project sources.
3. The UID MUST remain unchanged across conversations, sessions, models, restarts, ordinary updates and location changes that preserve the same installation.
4. A consumer MUST NOT derive installation identity from a conversation, task, session, model, user name, email address or hostname.
5. Copying project sources or an organizational identity record MUST NOT enroll the receiving independent deployment under the copied UID. Recovery of the same installation MUST establish actual authorized continuity before retaining an existing UID.
6. A conflicting or ambiguous identity MUST block dependent attribution and writes until resolved. A consumer MUST NOT silently overwrite another installation, borrow its UID or allocate a second UID merely to bypass contention.

<a id="r02"></a>

#### R02 — Runtime name, owned directory and one checkpoint

1. The owned scope MUST be exactly .priv/runtime-<runtime_name>/ under the project root. The registration MUST declare runtime_name. It MUST equal the directory name exactly and consist of 1–64 lowercase ASCII letters, digits, hyphens or underscores, starting with a letter or digit. The names con, prn, aux, nul, com0–com9 and lpt0–lpt9 MUST NOT be used. The runtime MUST keep configuration.json, oop-runtime-adapter.js and sessions/ directly in this directory. The configuration MUST derive its project and owned directory from its verified location. Consolidate installation identity and its publication receipt in identity, native installation observations in native and the owned checkpoint in adoption. Preserve different candidate and verified revisions and independently observed configuration, consent, restart and delivery. The machine registry filename MUST be its complete public-credential-derived machine_id.
2. Installation UID MUST remain the exact deployment identity across registration, checkpoint, registry and ticket attribution. It MUST NOT qualify the runtime directory. If the canonical name is already bound to another installation, preserve its contents and block conflicting setup.
3. The consumer MUST resolve its checkpoint and session root through an authorized workspace-local binding, with installation ownership and a current mapping revision. It MUST NOT select them by guessing a runtime-class path or by scanning unrelated installations.
4. Each persistent runtime installation in a workspace MUST have exactly one authoritative checkpoint. Session/request/action context MUST remain separately scoped and MUST NOT become alternative adoption checkpoints.
5. Mapping and checkpoint changes MUST use coordinated, revision-checked updates and recoverable intermediate states. Interruption MUST NOT create competing authoritative checkpoints or silently transfer another installation's adoption.

<a id="r03"></a>

#### R03 — Machine installation registry and nested runtimes

One current organizational installation file represents one collaborator's machine for this project. It MUST be named <machine_id>.json and contain exactly these version-1 fields:

| Field | Required value and meaning |
| --- | --- |
| `format` | Integer `1`; explicit machine schema version, not protocol version. |
| `record_type` | `machine_installation`. |
| `machine_id` | Complete filesystem-safe encoding of the observed public authentication scheme and fingerprint. |
| `authentication_identity` | Exactly `scheme`, complete `fingerprint`, and nonsecret `credential_reference` identifying actual project-common private authentication files. |
| `owner_name`, `owner_email` | Authoritatively established machine collaborator name and email. |
| `collaborator_kind` | Explicitly established `human` or `agentic`; it does not classify individual work as manual or AI-created. |
| `runtimes` | Nonempty array of distinct runtime identities, described below. |
| `historical_machine_ids` | Array of retained complete public predecessor IDs after authorized credential rotation, initially empty. |
| `signing_identities` | Array of public signing mappings, each exactly `scheme`, `fingerprint`, `mapping_reference`; empty when inapplicable. Authentication and signing MAY use different keys. |

Each runtime entry MUST contain exactly `installation_uid`, `runtime_id`, `first_installed_at`, and `first_installation_evidence`. The UID and runtime class retain R01 continuity. first_installed_at is the immutable actual first BOOT-10 administrative completion timestamp with attributable evidence; only independently observed completion establishes enrollment. An unavailable date or an inactive historical entry cannot authorize current enrollment. Current adoption, readiness, consent and technical receipts remain local under R07, not nested organizational fields. Runtime UIDs MUST be unique across all machine files.

The normative portable ID representation is `machine-` followed by lowercase hexadecimal encoding of every UTF-8 byte of `scheme + ':' + fingerprint`; no truncation, case folding or secret hashing. The public fingerprint MUST be observed from the actual eligible authentication files in this machine's project-common private area; an arbitrary supplied string is not measurement. Use the complete public fingerprint defined by the selected authentication mechanism. Keep its readable scheme/fingerprint in the JSON for immediate inspection. Secret-only backends without a suitable publishable identity cannot silently substitute secret-derived IDs. Public metadata MUST never include secret bytes or sensitive local absolute paths.

A fingerprint identifies a credential, not a physical device. Copied credentials on different machines MUST block ambiguous machine attribution until an authorized distinct machine identity or evidence-backed continuity resolves it; owner name, email and hostname are insufficient. Rotation MUST verify continuity, rename the current file with expected-revision coordination and retain public predecessor IDs. It MUST preserve runtime UIDs, independent checkpoints and ticket bytes.

First enrollment creates the machine file with the executing runtime. Later enrollment MUST append that runtime to the same array under a backend conditional transaction and actual readback, preserving peers, owner metadata, dates and aliases. Retries MUST reread the winner; incompatible writers MUST be gated. Do not infer machine grouping from matching owner metadata. Owner, collaborator kind, credentials and signing mappings never establish permission by themselves.

<a id="r07"></a>

#### R07 — Strict separation of organizational identity and local technical state

1. The identity registry MUST contain only the R03 fields, including the narrowly permitted immutable first-installation historical facts. It MUST NOT contain or mirror current local protocol adoption, checkpoint, installation, bootstrap, enforcement, consent, restart, diagnostic or technical change state.
2. Runtime-local record types or renamed equivalents MUST NOT be used to evade the machine identity boundary.
3. Technical fields MUST be recognized by meaning, not by field name alone. A nested installation UID duplicated solely as technical topology does not belong in the registry; the nested runtime UID and the machine's top-level public identity remain.
4. Organizational authorization decisions, material risks and accountable unresolved consequences MUST remain in their appropriate organizational tickets or policies. Removing technical duplication from the registry MUST NOT erase those obligations.

<a id="r08"></a>

#### R08 — Local state is authoritative for actual technical readiness

1. Current adopted protocol revision, available/downloaded/applied/verified distinctions, control placement and enablement, required native approvals, required restart, errors and readiness MUST be established from the owned local checkpoint, administrative records and actual applicable receipts.
2. An organizational identity record MUST NOT satisfy any missing local prerequisite or advance another installation's adoption.
3. If local technical state is absent, invalid or belongs to another installation, the surviving identity record proves only registered historical identity. It MUST NOT be interpreted as proof that the installation or controls still exist or function.
4. A local copy of technical data MUST be identified as a technical record or historical snapshot, with its authoritative checkpoint reference and freshness limitations. It MUST NOT become a second adoption checkpoint.
5. Local administrative installation, actual effect authority and empirically observed enforcement efficacy MUST remain distinguishable. A completion flag MUST NOT be represented as evidence of universal interception or independent prevention.

<a id="r09"></a>

#### R09 — Registration and technical installation are separate outcomes

1. Canonical publication/readback of an R03 identity record MUST establish identity registration only.
2. No bootstrap, attestation, change or recovery requirement may require current local technical status to be republished into that registry, directly or under a renamed field.
3. Required local installation and bootstrap completion MUST be persisted locally after their actual prerequisites pass. A required canonical registration step MAY remain a separate finite prerequisite, but its proof MUST concern identity registration and its publication, not remote storage of local readiness.
4. A failure to publish identity MUST preserve previously verified local installation facts while keeping the failed required registration step pending. A failed local installation MUST NOT be relabeled successful merely because identity publication succeeded.
5. Publication receipts, historical technical publications and current identity-registration receipts MUST be explicitly distinguished so that recovery never republishes local technical state as identity.

<a id="r10"></a>

#### R10 — Location repair and actual approval handling

1. UID/location change MUST update all active bindings, references, adapters, publishers and policies within the authorized scope. Historical receipts MUST retain their actual original facts and be clearly distinguished from current references.
2. A move MUST preserve the single checkpoint, existing organization identity, credentials and unrelated work. It MUST NOT create a new installation identity or replay completed installation actions solely because the locator changed.
3. The consumer MUST reconcile actual host approval dependencies caused by changed control definitions. Previous approval MUST NOT be transferred to a different definition where the host requires a new explicit decision. Genuine user-only approval MUST NOT be self-granted.
4. Required restart MUST be based on an actual applicable dependency. Neither an unnecessary restart nor an invented completed restart may be used to close change. Valid unchanged approvals MUST be reused.
5. Actual partial effects and failed attempts MUST remain recoverable. Rollback or retry MUST be revision-aware and MUST NOT overwrite a newer authoritative change or another installation.

Owner name and email require authoritative existing evidence or an applicable explicitly supplied instruction; a device login or signing identity does not establish them. The restricted full-bootstrap human-question contract remains binding. Missing owner evidence leaves only dependent registration/attribution pending, never invents an owner or adds an unauthorized setup question. Registry-only changes are subject to the same version-1 machine schema and referenced-identity retention checks.

<a id="oop-free-first"></a>

### Source clause OOP-free-first

#### Order of preference

When selecting a technical or operational solution, conceptually evaluate alternatives in this order:

1. an already available local solution;
2. an open-source solution executable locally;
3. a zero-cost self-hosted solution;
4. a free service without material lock-in;
5. a sustainable free tier of an external service;
6. a paid service only when the previous alternatives materially fail to satisfy the requirements.

Do not apply this order mechanically when security, reliability, compliance, or other material requirements make an earlier option inappropriate.

#### Paid-service exception

Introducing a paid service must be treated as an exception.

Before adopting one:

1. verify whether realistic free alternatives exist;
2. determine whether the requirement can be satisfied through architectural redesign;
3. determine whether the workload can run locally or on already available infrastructure;
4. document why free alternatives are insufficient;
5. identify the expected cost;
6. obtain the approval required by organizational policy.

Do not automatically introduce:

- paid cloud machines;
- paid managed databases;
- paid hosting;
- paid CDN services;
- premium SaaS;
- paid blockchain nodes;
- premium RPC services;
- paid message queues;
- paid cloud storage;
- paid AI services;

when an adequate free alternative exists.

<a id="oop-delegate-governance"></a>

### Source clause OOP-delegate-governance

#### Governed delegation

Every delegated agent, subagent or worker capable of file changes, tool execution, decisions, project output, validation or completion MUST resolve and obey the same current canonical OOP contract and invariants for its authorized scope. Propagate verified current references, identity, scope and constraints before work; history and source-agent adoption are not destination adoption. Directly configure applicable available delegate controls, validate context before persistent effects and validate delegated results/completion before acceptance. The parent MUST NOT provide an escape path around its own gates. A delegate whose required governance cannot be established is limited to safe independent scope or blocked. Delegation changes no approval boundary and does not itself authorize spawning or external messaging.

<a id="oop-scoped-credentials"></a>

### Source clause OOP-scoped-credentials

#### Project-isolated effective authority

SEC-01 — Before an identity-sensitive governed effect, the runtime MUST establish explicit authority for the current project/workspace, destination, operation and purpose through a binding/reference with reliably verified origin, scope and authorizing source. The default is a dedicated minimum-privilege project identity. A matching filename, account, accessible home directory, host, stored secret, existing login, generic organization membership, shared owner or successful authentication MUST NOT establish this authority. Authorized same-project runtimes MAY share its canonical secure reference while retaining independent adapters and verification. An external/global identity requires an explicit independently verified project/purpose delegation recorded by project-scoped reference; ambient discovery is never an exception. Preserve existing authorized identities and separate signer references without gratuitous rotation, change or copies. Missing, denied, revoked, unreachable or unknown required authority blocks the affected effect. For full bootstrap, discover/select/provision eligible credential references exclusively in the verified current-project common/shared private area or authenticated equivalent mapping. A delegated external identity is eligible only through this project's independently authorized common-private reference; no discovery of peer-private, personal, tool-private or ambient candidate stores. For other identities, actual secrets may remain in authorized secure storage reached solely through that selected reference; do not copy or relocate them gratuitously. The project-authorized machine identity authentication and signing credentials used for `operations` (BOOT-07 selection/provisioning, BOOT-08 enrollment request, BOOT-09 verification and BOOT-11 commit/push) MUST reside as credential files physically in the current project's common private area (`<project-private-root>/common`, normally `.priv/common`), shared by all authorized runtimes of the project and protected under BOOT-04; the external secure-facility allowance does not apply to them. An otherwise eligible credential held only outside that area is ineligible for this purpose and MUST NOT be copied, exported or relocated into it; provision a new project-authorized machine identity credential there instead.

SEC-02 — Before selecting credentials or performing an identity-sensitive effect, apply a controlled adapter execution envelope preventing inadvertent inherited identities, permissions, authentication mechanisms and configuration. Verify the effective actor/identity, selected non-secret credential reference, attribution and relevant configuration origin, not merely a few local settings. Inspect only the target's necessary non-secret provenance; MUST NOT enumerate unrelated private-key stores or disclose secrets. Neutralize conflicting inherited configuration within the isolated invocation or block the effect if relevant origin/authority remains unknown. MUST NOT mutate personal/machine-global configuration merely to make the protocol work. Bind non-secret evidence to selected identity, purpose, invocation and dependencies; relevant origin/configuration/authority change invalidates it before reuse. This applies to repository, API and service adapters alike. Carry the selected common-private reference, authority/purpose, effective principal, controlled adapter, configuration origin and exact target coherently through BOOT-07, BOOT-08 and BOOT-09 and actual operations commit/publication. Verify authentication and required signing separately, including different keys when applicable; another actor's successful access cannot pass. The local operations checkout MUST also contain, in its own repository-scoped configuration and never in personal, global or system configuration, every binding entry that the adopted protocol and its derived version control profile require: transport authentication exclusively through the selected common-private credential files with ambient credentials disabled, the author and committer identity registered at bootstrap, the signing credential and format when signing is required, and the verified expected remote. Write these entries after acquisition inside the envelope, read each back, verify the effective principal and required signature acceptance through an ordinary invocation without the envelope, and record the verified entries in the owned registration; the envelope and the persisted binding derive from that same record. At every session opening the controller compares the repository-scoped configuration with the recorded binding and reports verified, drift, unavailable or not_recorded without blocking or repairing; the runtime restores drifted entries under current authority before any effect on operations.

SEC-04 — Before sensitive effects, separately verify the chosen actor/principal, authentication, required read/write/admin authorization, operation attribution, required signing and signature acceptance, canonical destination/binding, only where applicable. A readiness gate MUST reject an unknown or mismatched required fact, even if a foreign identity succeeds. Signing proves no authentication/write; authentication/read proves no write; local change proves no remote publication. One physical credential MAY serve several purposes only with explicit scoped authorization and separate evidence for each. Where signing is unavailable/inapplicable use the established integrity/attribution contract without fabricating signatures. Prefer sufficient least-consequential permission inspection over test writes. After effects, inspect authoritative resulting state before canonical success. Changed actor, scope, destination, permissions or relevant provenance invalidates dependent readiness.

SEC-06 — On missing, invalid, denied, revoked or unreachable eligible project identity, MUST NOT silently fall back to personal credentials, another project's secret, host-global authentication, another provider, mirrored destination or broader authority. Retain the exact dependent blocker and observable unblock condition; continue independent safe work. Explicit external delegation remains governed solely by SEC-01.

#### Shared repository credential bootstrap

First locate the current project's protected logical `.priv` root and shared/common identification/authentication references or verified equivalent layout. Discover only current-project authorized repository credentials and their non-secret references before creating an identity, under Project-isolated effective authority. The illustrative `<project-private-root>/common/credentials/` is not a required physical path. Same-project authorized AI tools must reuse an eligible shared identity through its canonical secure reference. Cross-project or external use requires explicit independently verified project/purpose delegation. Do not create a separate identity merely because the current tool, model, or session differs.

When an authorized unattended asymmetric credential is necessary and no eligible credential exists, provision only the minimum required key material in the project-common credential area. Choose a supported secure format and use a name reflecting identity and purpose. Respect applicable key-storage, access and signing policy. If a higher-priority policy forbids passphrase-less storage, use a permitted equivalent unattended mechanism or retain the precise blocker. Preserve existing credentials and never expose private material.

Record its purpose, canonical private reference, public fingerprint, provider identity, and authorization scope in shared non-secret private metadata. Configure only authorized adapters to reference that source; do not assume another tool has been configured or verified. Registration with the repository provider uses only the public key through an authorized available capability. If human registration is necessary, supply the public key and precise instructions while marking access pending. Verify authentication using the least consequential operation and distinguish successful authentication/read access from proven write permission. Authentication and commit/tag signing are separate purposes even when policy explicitly permits the same key.

When human intervention is required to complete authentication, tell the user precisely what action is required.

Credential discovery MUST identify the existing canonical shared private source, provider identity, applicable scope and purpose before creation. Verify an existing reference only as needed, then reuse it when authorized; create or acquire a credential only when no suitable authorized credential exists and acquisition itself is authorized. A filename is not credential ownership. A new runtime, a vendor-named file, creation by another runtime, missing optional metadata or an unconfigured tool-specific adapter MUST NOT alone cause new credentials, relocation, rotation or physical copies when the existing source is securely accessible. Ineligibility by location under SEC-01, an the project-authorized machine identity `operations` credential held only outside the common private area, is a legitimate reason to provision a new credential there; it never justifies copying, exporting or relocating the existing secret. Inspect only authorized non-secret metadata and use secure references through `secret.storage` or equivalent facilities; do not print sensitive material.

Order authentication steps by their actual dependencies. Use only credentials with independently established authority for the project, provider and operation. Observe the effects of enrollment and access before relying on them. Public enrollment grants no inferred signing authority. Consumer repository credentials are distinct from OOP publisher trust anchors.

A joining Runtime B MUST discover Runtime A's shared credential metadata/reference, validate provider/scope/purpose, reuse the same canonical secret reference when authorized, configure only B's adapter and verify B's own integration and relevant authentication/read/write facts using the least consequential operations. A's verified access does not prove B's access; shared credential identity, shared adapter configuration and shared runtime verification are distinct. A write denial blocks writing without negating verified authentication or reading. Record checked time and evidence; preserve unknown statuses rather than infer success.

An OPTIONAL shared credential-reference profile MAY represent `id`, `credential_type`, `purpose`, `canonical_private_reference`, `provider_identity`, public identifier/fingerprint when applicable, `authorization_scope`, separate `authentication_status`, `read_status`, `write_status`, `verified_at`, provenance and evidence. This is non-secret private interoperability metadata, not a secret store or mandatory layout. Support key-based transport authentication, access-token references, delegated authorization identities, provider apps, machine credentials, credential managers, delegated identities or equivalent mechanisms without requiring key-based transport authentication. Missing metadata never justifies regenerating a usable credential. Per-runtime verification evidence MUST identify the runtime, credential/reference and checked scope; a shared status cannot establish another adapter's readiness. Reuse existing evidence definitions and secure storage, without a credential broker, hosted service, database, PKI or mandatory OS keychain.

Credential metadata/reference and credential secret MUST remain distinct. Neither private keys, raw tokens, passwords, delegated authorization secrets, cookies nor raw credential values may enter this profile, `operations`, ordinary shared messages, handoff, evidence or committed adapter configuration. Even non-secret fields MUST NOT embed a secret as a path, URL, identifier, prose or evidence value; shape validation cannot detect every disguised secret. Private topology/reference metadata belongs outside repositories; canonical organizational inventories may reference a safe logical identity without disclosing unnecessary private paths. Sensitive transfer follows the existing separate secure handoff and explicit-user-request rules.

Repository authentication, commit signing and tag signing MUST remain distinct purposes. Successful push authentication proves neither signing configuration nor signing authority, and signing proves no repository access. The same key MAY serve several purposes only when technically supported, policy permits, authorization scope covers every purpose and each applicable configuration is verified. Preserve existing authorized purpose-specific signing identities.

---

SEC-03 — When full authorized work actually requires an identity and no eligible one exists, the runtime MUST autonomously perform safe already-authorized preparation with an available secure free/local capability, provisioning only the minimum necessary credential functions and privilege for operations and any additional repositories expressly authorized by the user. Determine authentication, read/write, attribution and conditionally required signing/acceptance separately before provisioning. An additional physical secret requires an observed or applicable mandatory distinct capability unmet by an eligible existing or authorized multipurpose credential; signing support alone MUST NOT cause a separate signing credential to be generated or enrolled. Preserve independently required signing; there is no universal one-key limit. Selected unattended credentials MUST be usable without an unknown or interactively entered passphrase; honor higher-priority security policy and use a permitted unattended equivalent or retain the precise dependent blocker rather than silently falling back. Persist its secret only in authorized secure storage associated by reference with the project shared private area; for the project-authorized machine identity credentials used for `operations`, that storage is the common private area itself, as credential files under SEC-01. Mechanism and neutral purpose/scope naming follow real provider/runtime capability and policy; no asymmetric key, token, account, algorithm or key-based transport authentication is universally required. Verify applicable secret visibility, access boundaries, exclusion from version control and non-secret references before use. MUST NOT provision during unrelated G0 reading or merely for naming, version or vendor changes; preserve eligible existing identities and avoid copies.

SEC-05 — When additional provider registration, consent, approval or enrollment is genuinely human-only, first complete independently authorized preparation, then present precise target/scope/permissions and step-by-step instructions in the effective response language using safe public enrollment information only. For an asymmetric-key mechanism show the full public key and fingerprint, NEVER the private key; for other mechanisms show only safe enrollment references, never secrets. Distinguish authentication registration, authorization and signing verification where applicable. Record pending dependent operations with a concrete observable unblock condition, wait for the necessary human action and independently verify real new authority on resume; confirmation alone is not proof. Enrollment, authority or configuration changes invalidate related pending/readiness evidence. Local authorized preparation itself MUST NOT be called a human blocker.

<a id="oop-repository-bootstrap"></a>

### Source clause OOP-repository-bootstrap

#### Local repository binding

The runtime MUST establish that the local repository used for canonical organizational work is bound to the intended canonical remote repository before relying on it for writes. For an existing checkout, verify the local path, remote URL/reference, provider/instance, namespace, stable repository identity, authentication relationship and canonical remote match, plus branch/tracking relationship when relevant. Matching remote strings, successful remote configuration or a successful clone alone do not prove canonical identity. Alternate transports or mirrors require an authoritative relation to the intended canonical repository; a mirror is not automatically canonical.

On remote mismatch, reconcile under applicable authority or block the affected write; MUST NOT silently overwrite the remote. If a checkout is absent and needed, use available clone/init/fetch/configure capability or an equivalent facility, then verify the binding and access before canonical writes. Do not provision a second remote because a local checkout is missing. Record a non-secret binding/reference and relevant checked facts rather than duplicate authoritative metadata; tool-specific local integration stays private.

<a id="release-binding"></a>

## Release binding

Use this metadata to match the guide to its source and controller during adoption.

```json
{
  "format": 1,
  "release": "1.0.0",
  "status": "prepared_distribution",
  "source_binding": {
    "kind": "source_content",
    "source_identity": "sha256:44ae9521c89decb8f7f14c92b8443055522626775f8e078601670e1edc9da4c5"
  },
  "source_snapshot": {
    "repository": "https://github.com/organizationorchestrationprotocol/oop.git",
    "ref": "main",
    "path": "PROTOCOL.md"
  }
}
```

<a id="installation-contract"></a>

## Installation contract

Use this structured contract to verify preflight and installation steps, installation identity, adapter maintenance and governed Operations changes.

```json
{
  "format": 1,
  "source_binding": {
    "kind": "source_content",
    "source_identity": "sha256:44ae9521c89decb8f7f14c92b8443055522626775f8e078601670e1edc9da4c5"
  },
  "bootstrap": {
    "format": 1,
    "id": "full-install",
    "guide": "bootstrap.md",
    "preflight": {
      "format": 1,
      "source_contract": "OOP-full-install",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:3920-3970",
        "content_identity": "sha256:15fab236338f2868384f37d53893d9a2af9a6b44fa8c3d7112105260b8aa45a1"
      },
      "human_input": "bootstrap.md#human-input",
      "steps": [
        {
          "id": "resolve_user_facing_language",
          "title": "Resolve the user-facing language",
          "source_refs": [
            "BOOT-01",
            "First mandatory rule — language",
            "Canonical English",
            "Bootstrap user communication"
          ],
          "depends_on": [],
          "guard": {
            "all": [
              {
                "fact": "scoped_install_intent"
              },
              {
                "fact": "current_project_identity"
              },
              {
                "fact": "current_project_authority"
              },
              {
                "fact": "shared_language_preference_inspected"
              },
              {
                "fact": "language_policy_available"
              },
              {
                "fact": "language_source_discovery"
              },
              {
                "fact": "presentation_language_resolved"
              }
            ]
          }
        },
        {
          "id": "protect_workspace_and_save_language_preference",
          "title": "Protect the workspace and save the language preference",
          "source_refs": [
            "BOOT-01",
            "BOOT-04",
            "Private topology and identity verification",
            "Private Workspace protection",
            "SYS-04"
          ],
          "depends_on": [
            "resolve_user_facing_language"
          ],
          "guard": {
            "all": [
              {
                "fact": "current_project_identity"
              },
              {
                "fact": "current_project_authority"
              },
              {
                "fact": "private_root_protected_before_checkout_write"
              }
            ]
          }
        },
        {
          "id": "ENTRY-03",
          "source_refs": [
            "Private topology and identity verification",
            "Shared private write semantics"
          ],
          "depends_on": [
            "protect_workspace_and_save_language_preference"
          ],
          "guard": {
            "all": [
              {
                "fact": "same_project_destination_resolved"
              },
              {
                "fact": "safe_acquisition_coordination"
              }
            ]
          }
        },
        {
          "id": "ENTRY-04",
          "source_refs": [
            "BOOT-03",
            "Independent adoption facts",
            "Full first environment bootstrap"
          ],
          "depends_on": [
            "ENTRY-03"
          ],
          "guard": {
            "all": [
              {
                "fact": "oop_obtained"
              }
            ]
          }
        },
        {
          "id": "ENTRY-05",
          "source_refs": [
            "Independent adoption facts"
          ],
          "depends_on": [
            "ENTRY-04"
          ],
          "guard": {
            "all": [
              {
                "fact": "local_revision_disposition"
              },
              {
                "fact": "peer_adoption_preserved"
              }
            ]
          }
        },
        {
          "id": "ENTRY-06",
          "source_refs": [
            "BOOT-02",
            "BOOT-04",
            "BOOT-11",
            "UX-04",
            "UX-07"
          ],
          "depends_on": [
            "ENTRY-05"
          ],
          "guard": {
            "all": [
              {
                "fact": "local_canonical_context_available"
              },
              {
                "fact": "full_install_entered"
              }
            ]
          }
        }
      ]
    },
    "workspace_tools": {
      "format": 1,
      "root": ".priv/common/tools",
      "layout": "<tool-id>/<platform>-<architecture>/<target-version>",
      "selection_order": [
        "official",
        "de_facto"
      ],
      "receipt": {
        "file": ".oop-tool.json",
        "record_format": 1,
        "fields": [
          "format",
          "tool",
          "host",
          "target_version",
          "resolved_version",
          "executable",
          "version_output",
          "origin",
          "source_ref",
          "release_evidence",
          "artifact_digest"
        ],
        "executable": "Path relative to the installed target-version directory, with forward slashes and no aliases or traversal.",
        "release_evidence": "Non-secret reference to evidence linking the resolved build to the exact target release.",
        "artifact_digest": "Verified identity in sha256:<64 lowercase hexadecimal digits> form.",
        "de_facto_required_fields": [
          "official_unavailable_evidence",
          "de_facto_evidence"
        ]
      },
      "tools": {
        "git": {
          "use": "git_checkout_backend",
          "target_version": "2.56.1"
        },
        "nodejs": {
          "use": "official_controller_interpreter",
          "target_version": "24.24.0"
        }
      }
    },
    "observation_fields": [
      "scope",
      "source_identity",
      "observed_at",
      "expected",
      "actual",
      "supported_facts",
      "provenance",
      "dependencies"
    ],
    "metadata": [
      "installation_chat_id",
      "installation_completed_at"
    ],
    "states": [
      "installation_verified",
      "installed",
      "pending",
      "attempted",
      "observed",
      "applied_pending_verification",
      "verified",
      "recovering",
      "waiting_human",
      "waiting_external",
      "unsupported"
    ],
    "transitions": [
      {
        "from": "verified",
        "to": "installation_verified",
        "requires": [
          "verified:BOOT-10",
          "installed_enforcement"
        ]
      },
      {
        "from": "verified",
        "to": "installed",
        "requires": [
          "verified:BOOT-11",
          "independent_bootstrap_prerequisites_complete",
          "scoped_readiness_evidence_persisted",
          "identity_registration_commit_verified",
          "identity_registration_content_verified",
          "identity_registration_publication_verified",
          "final_publication_checkpoint_persisted",
          "selected_effective_credential_verified",
          "installed_enforcement"
        ]
      },
      {
        "from": "pending",
        "to": "attempted",
        "requires": [
          "current_authority",
          "preconditions_satisfied",
          "context_available"
        ]
      },
      {
        "from": "attempted",
        "to": "observed",
        "requires": [
          "actual_observation"
        ]
      },
      {
        "from": "observed",
        "to": "applied_pending_verification",
        "requires": [
          "actual_effect_observed"
        ]
      },
      {
        "from": "applied_pending_verification",
        "to": "verified",
        "requires": [
          "step_guard_true",
          "all_applicable_source_criteria_passed"
        ]
      },
      {
        "from": "observed",
        "to": "recovering",
        "requires": [
          "failed_or_uncertain_result"
        ]
      },
      {
        "from": "recovering",
        "to": "pending",
        "requires": [
          "actual_state_reconciled",
          "new_relevant_information",
          "remaining_action_authorized"
        ]
      },
      {
        "from": "pending",
        "to": "waiting_human",
        "requires": [
          "proved_human_only_dependency",
          "scoped_checkpoint_persisted"
        ]
      },
      {
        "from": "waiting_human",
        "to": "pending",
        "requires": [
          "actual_prerequisite_verified",
          "resume_event_observed",
          "checkpoint_reconciled",
          "invalidated_prerequisites_revalidated"
        ]
      },
      {
        "from": "pending",
        "to": "waiting_external",
        "requires": [
          "proved_external_dependency",
          "scoped_checkpoint_persisted"
        ]
      },
      {
        "from": "waiting_external",
        "to": "pending",
        "requires": [
          "actual_prerequisite_verified",
          "resume_event_observed",
          "checkpoint_reconciled",
          "invalidated_prerequisites_revalidated"
        ]
      },
      {
        "from": "pending",
        "to": "unsupported",
        "requires": [
          "mandatory_capability_unavailable",
          "authorized_recovery_exhausted"
        ]
      }
    ],
    "installation": {
      "status": "PENDING",
      "terminal_status": "INSTALLED",
      "effect_permission": "not_granted",
      "action": "verify_local_installation_then_register_identity",
      "active_control_tests": 0,
      "producer_tests": 0,
      "max_attempts": 2,
      "requires": [
        "verified:BOOT-10",
        "installed_enforcement"
      ],
      "enforcement_complete_after": "BOOT-10",
      "installation_complete_after": "BOOT-11",
      "bootstrap_complete_after": "BOOT-11",
      "publication": "mandatory_identity_registration_only",
      "full_readiness_guard_ref": "#/bootstrap/steps/10/guard",
      "statuses": [
        "PENDING",
        "INSTALLED",
        "BLOCKED",
        "UNSUPPORTED"
      ],
      "enforcement_assurance": "ADMINISTRATIVELY_INSTALLED",
      "assurance_statuses": [
        "PENDING",
        "ADMINISTRATIVELY_INSTALLED"
      ],
      "assurance_basis": "C/U/R/E direct administrative results; empirical behavior unmeasured."
    },
    "steps": [
      {
        "id": "BOOT-01",
        "effect_owner": "runtime",
        "action": "interpret_install",
        "depends_on": [],
        "guard": {
          "all": [
            {
              "fact": "scoped_install_intent"
            }
          ]
        }
      },
      {
        "id": "BOOT-02",
        "effect_owner": "runtime",
        "action": "load_and_start",
        "depends_on": [
          "BOOT-01"
        ],
        "guard": {
          "all": [
            {
              "fact": "bootstrap_context_available"
            },
            {
              "fact": "full_install_entered"
            }
          ]
        }
      },
      {
        "id": "BOOT-03",
        "effect_owner": "runtime",
        "action": "record_version_only",
        "depends_on": [
          "BOOT-02"
        ],
        "guard": {
          "all": [
            {
              "fact": "version_metadata_recorded"
            }
          ]
        }
      },
      {
        "id": "BOOT-04",
        "effect_owner": "runtime",
        "action": "protect_private_root",
        "depends_on": [
          "BOOT-03"
        ],
        "guard": {
          "all": [
            {
              "fact": "private_root_protected"
            }
          ]
        },
        "layout": {
          "common_configuration": ".priv/common/configuration.json",
          "credentials": ".priv/common/credentials/",
          "runtime_root": ".priv/runtime-<runtime_name>/",
          "runtime_configuration": "configuration.json",
          "adapter": "oop-runtime-adapter.js",
          "sessions": "sessions/"
        }
      },
      {
        "id": "BOOT-05",
        "effect_owner": "runtime",
        "action": "resolve_project_source_or_ask_once",
        "depends_on": [
          "BOOT-04"
        ],
        "guard": {
          "all": [
            {
              "fact": "project_source_resolved"
            }
          ]
        },
        "fact_basis": {
          "project_source_resolved": {
            "any_of": [
              "source_reference_from_priv",
              "source_reference_user_provided_persisted"
            ],
            "never": [
              "autonomous_discovery",
              "ambient_remote_inference",
              "local_checkout_inference",
              "proposed_candidate"
            ]
          }
        }
      },
      {
        "id": "BOOT-06",
        "effect_owner": "runtime",
        "action": "discover_source_access",
        "depends_on": [
          "BOOT-05"
        ],
        "guard": {
          "all": [
            {
              "fact": "source_access_classified"
            }
          ]
        }
      },
      {
        "id": "BOOT-07",
        "effect_owner": "runtime",
        "action": "prepare_or_reuse_credentials",
        "depends_on": [
          "BOOT-06"
        ],
        "guard": {
          "all": [
            {
              "fact": "current_project_common_private_reference_verified"
            },
            {
              "fact": "credential_origin_exclusive"
            },
            {
              "fact": "selected_credential_authority_verified"
            },
            {
              "fact": "credential_files_in_common_private_area"
            }
          ]
        }
      },
      {
        "id": "BOOT-08",
        "effect_owner": "organization",
        "action": "discover_create_or_request_operations",
        "depends_on": [
          "BOOT-07"
        ],
        "guard": {
          "all": [
            {
              "fact": "operations_identity_resolved"
            }
          ]
        },
        "access_recovery": {
          "source_contract": "OOP-repository-bootstrap",
          "trigger": "failed_operations_discovery_or_access_path",
          "required_before": [
            "block_dependent_action",
            "request_human_action"
          ],
          "resume": "reconcile_partial_effects_and_reverify_affected_step",
          "offline": "eligible_scoped_work_only"
        },
        "human_request": {
          "consolidated": true,
          "max_requests": 1,
          "interaction_policy": "bootstrap.md#human-input",
          "contents": [
            "operations_creation_or_access_grant",
            "authentication_public_key_and_fingerprint_from_common_private_file",
            "signing_public_key_and_fingerprint_from_common_private_file_when_signature_acceptance_requires_registration",
            "discovered_provider_steps"
          ],
          "never": [
            "private_key",
            "token",
            "secret",
            "replacement_repository"
          ],
          "confirmation_is_evidence": false,
          "resume_condition": "rediscovery_and_BOOT-09_verification_observed"
        }
      },
      {
        "id": "BOOT-09",
        "effect_owner": "runtime",
        "action": "verify_operations_access",
        "depends_on": [
          "BOOT-08"
        ],
        "guard": {
          "all": [
            {
              "fact": "operations_local_path_verified"
            },
            {
              "fact": "operations_runtime_read_verified"
            },
            {
              "fact": "operations_runtime_write_verified"
            },
            {
              "fact": "commit_attribution_disposition_verified"
            },
            {
              "fact": "selected_effective_credential_verified"
            },
            {
              "fact": "configuration_origin_verified"
            },
            {
              "fact": "common_private_credential_files_used"
            },
            {
              "fact": "operations_repository_binding_persisted_verified"
            }
          ]
        },
        "access_recovery": {
          "source_contract": "OOP-repository-bootstrap",
          "trigger": "failed_operations_discovery_or_access_path",
          "required_before": [
            "block_dependent_action",
            "request_human_action"
          ],
          "resume": "reconcile_partial_effects_and_reverify_affected_step",
          "offline": "eligible_scoped_work_only"
        },
        "portability": {
          "procedure": "operations/operations-portability.json",
          "source_requirements": [
            "OPS-P01",
            "OPS-P02",
            "OPS-P03",
            "OPS-P04"
          ],
          "verification": "actual_scoped_reads_and_authorized_preparation",
          "reconciliation_owner": "organization",
          "synthetic_consumer_trials": false
        }
      },
      {
        "id": "BOOT-10",
        "effect_owner": "runtime",
        "action": "complete_administrative_installation",
        "depends_on": [
          "BOOT-09"
        ],
        "guard": {
          "all": [
            {
              "fact": "complete_initial_inventory"
            },
            {
              "fact": "frozen_initial_installation_set"
            },
            {
              "fact": "installed_enforcement"
            },
            {
              "fact": "canonical_layout_read_back"
            }
          ]
        },
        "binding_plan": {
          "manifest_ref": "bootstrap.md#enforcement-installation",
          "precondition": "complete_initial_inventory_and_frozen_package",
          "layout_readback": {
            "shared": "bootstrap.md#installation-contract",
            "owned": [
              "runtime_directory",
              "runtime_configuration",
              "runtime_adapter",
              "sessions_directory",
              "runtime_identity",
              "native_invocation"
            ]
          },
          "mandatory_context": [
            "bootstrap.md#installation-rules"
          ],
          "context_receipt": {
            "scope": "session_request",
            "checkpoint": "reference_only",
            "fields": [
              "session",
              "workspace",
              "installation_uid",
              "source_binding",
              "mapping_revision",
              "sections"
            ],
            "content_identity": "published_metadata_only_no_consumer_rehash",
            "assurance": "loaded_context_not_comprehension"
          },
          "adapter_development": {
            "rule": "bootstrap.md#r20",
            "entry_precondition": "mandatory_OOP_entry_and_minimum_ownership_path_checks",
            "sequence": [
              "copy-template",
              "dist-context",
              "controller-read",
              "template-comments-read",
              "official-documentation-read",
              "implementation",
              "installation"
            ],
            "preparation": "first_six_stages_in_adapter_preparation.workflow_before_freeze",
            "preparation_contract": {
              "plan_field": "adapter_preparation",
              "fields": [
                "source",
                "workflow",
                "obligations"
              ],
              "workflow": {
                "inputs": {
                  "controller": [
                    "reference",
                    "identity"
                  ],
                  "template": [
                    "reference",
                    "identity"
                  ],
                  "example": [
                    "reference",
                    "identity"
                  ],
                  "working_copy": "absolute_inert_owned_candidate_path",
                  "context": "nonempty_array_of_reference_identity",
                  "documentation": "current_official_sources"
                },
                "required_example": {
                  "stage": "template-comments-read",
                  "reference": "examples/oop-runtime-adapter-example.json",
                  "identity": "sha256:0543dc976a5523231fb0d97b8bf506df5604ae2fa4c102e79d67e6a8c38adee1",
                  "resolution": "repository_root"
                },
                "candidate_identity": "configurationIdentity(adapter_preparation.source)",
                "stages": "six_ordered_objects_with_step_reference_assurance"
              },
              "assurance": [
                "runtime_declaration",
                "native_observation"
              ],
              "observation_fields": [
                "adapter_preparation_inputs",
                "adapter_preparation_verified",
                "adapter_preparation_observations",
                "preparation_working_copy"
              ],
              "working_copy_observation": {
                "fields": [
                  "locator",
                  "owned",
                  "inert",
                  "safe_active_preserved",
                  "safe_active_entry"
                ],
                "binding": "exact inputs.working_copy, resolved owned path; distinct from the observed safe_active_entry, or explicit null when no safe active entry exists"
              },
              "native_observations": "when_claimed_match_step_and_reference_in_independent_current_observations",
              "component_identities": "sha256_local_component_bindings_not_release_certification"
            },
            "working_copy": "inert_owned_copy_never_registered_or_executed_incomplete",
            "active_location": "immediate_child_of_runtime_installation_root",
            "canonical_entry": "oop-runtime-adapter.js",
            "submission_modes": [
              "enforcement",
              "record",
              "snapshot",
              "assertions",
              "acquire",
              "diagnose",
              "contract",
              "finalize",
              "replace_request",
              "continuity",
              "handoff",
              "inspect_handoff"
            ],
            "invocation_direction": "native_event_to_official_controller_with_runtime_root_enforcement_to_declarative_decode_and_native_context",
            "evidence": "declared_sequence_distinct_from_native_observations_not_reading_or_comprehension_proof",
            "completion": "installation_only_from_actual_administrative_outcomes",
            "invalidation": "changed_inputs_invalidate_dependent_preparation_preserve_safe_active_code"
          },
          "pre_materialization_checklist": [
            {
              "id": "ADAPTER-CHECK-LOCATION",
              "rule": "bootstrap.md#r02",
              "checkpoint_field": "runtime_adapter_entrypoint",
              "validated_by": "documented_native_configuration_review"
            },
            {
              "id": "ADAPTER-CHECK-LANGUAGE",
              "rule": "bootstrap.md#r20",
              "checkpoint_field": "javascript_interpreter",
              "validated_by": "documented_native_configuration_review"
            },
            {
              "id": "ADAPTER-CHECK-NAME",
              "rule": "bootstrap.md#r24",
              "checkpoint_field": "runtime_adapter_entrypoint",
              "validated_by": "documented_native_configuration_review"
            },
            {
              "id": "ADAPTER-CHECK-SINGLE",
              "rule": "bootstrap.md#r20",
              "checkpoint_field": "validation_result",
              "validated_by": "documented_native_configuration_review"
            },
            {
              "id": "ADAPTER-CHECK-FAILURE",
              "rule": "bootstrap.md#r20",
              "checkpoint_field": "validation_result",
              "validated_by": "documented_native_configuration_review"
            }
          ],
          "validation": {
            "method": "documented_native_configuration_review",
            "result_field": "validation_result",
            "before": "any_native_registration",
            "guard": "owned_current_configuration_has_only_nonblocking_context_mechanisms",
            "recheck": "inside_conditional_registration_boundary"
          },
          "sequence": [
            "reuse_bounded_inventory",
            "complete_ordered_adapter_development_preparation",
            "load_required_session_context_and_record_receipt",
            "resolve_pre_materialization_checklist",
            "freeze_complete_materialized_initial_package",
            "validate_exact_configuration_plan",
            "install_or_reuse_every_eligible_mechanism",
            "obtain_direct_administrative_acknowledgments",
            "resolve_required_native_consents_and_restart",
            "persist_scoped_checkpoint"
          ],
          "coverage_reassessment": false,
          "active_control_tests": 0,
          "on_changed_dependencies": "reconcile_real_dependency_only_without_installation_chat_logic_rewrite"
        }
      },
      {
        "id": "BOOT-11",
        "effect_owner": "organization",
        "action": "register_identity_and_persist_local_readiness",
        "depends_on": [
          "BOOT-10"
        ],
        "guard": {
          "all": [
            {
              "fact": "scoped_readiness_evidence_persisted"
            },
            {
              "fact": "installation_prerequisites_verified"
            },
            {
              "fact": "independent_bootstrap_prerequisites_complete"
            },
            {
              "fact": "readiness_evidence_current"
            },
            {
              "fact": "identity_registration_commit_verified"
            },
            {
              "fact": "identity_registration_content_verified"
            },
            {
              "fact": "identity_registration_publication_verified"
            },
            {
              "fact": "final_publication_checkpoint_persisted"
            },
            {
              "fact": "selected_effective_credential_verified"
            },
            {
              "fact": "installed_enforcement"
            }
          ]
        }
      }
    ]
  },
  "source_contracts": [
    "OOP-private-boundary",
    "OOP-ticket-lifecycle",
    "OOP-capability-lifecycle",
    "OOP-organizational-change"
  ],
  "identity_schema": {
    "$schema": "https://json-schema.org/draft/2020-12/schema",
    "$id": "urn:oop:machine-installation:1",
    "type": "object",
    "additionalProperties": false,
    "required": [
      "format",
      "record_type",
      "machine_id",
      "authentication_identity",
      "owner_name",
      "owner_email",
      "collaborator_kind",
      "historical_machine_ids",
      "signing_identities",
      "runtimes"
    ],
    "properties": {
      "format": {
        "const": 1
      },
      "record_type": {
        "const": "machine_installation"
      },
      "machine_id": {
        "type": "string",
        "minLength": 1
      },
      "authentication_identity": {
        "type": "object",
        "additionalProperties": false,
        "required": [
          "scheme",
          "fingerprint",
          "credential_reference"
        ],
        "properties": {
          "scheme": {
            "type": "string",
            "minLength": 1
          },
          "fingerprint": {
            "type": "string",
            "minLength": 1
          },
          "credential_reference": {
            "type": "string",
            "minLength": 1
          }
        }
      },
      "owner_name": {
        "type": "string",
        "minLength": 1
      },
      "owner_email": {
        "type": "string",
        "minLength": 1
      },
      "collaborator_kind": {
        "type": "string",
        "minLength": 1
      },
      "historical_machine_ids": {
        "type": "array",
        "items": {
          "type": "string",
          "minLength": 1
        },
        "uniqueItems": true
      },
      "signing_identities": {
        "type": "array",
        "items": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "scheme",
            "fingerprint",
            "mapping_reference"
          ],
          "properties": {
            "scheme": {
              "type": "string",
              "minLength": 1
            },
            "fingerprint": {
              "type": "string",
              "minLength": 1
            },
            "mapping_reference": {
              "type": "string",
              "minLength": 1
            }
          }
        }
      },
      "runtimes": {
        "type": "array",
        "minItems": 1,
        "items": {
          "type": "object",
          "additionalProperties": false,
          "required": [
            "installation_uid",
            "runtime_id",
            "first_installed_at",
            "first_installation_evidence"
          ],
          "properties": {
            "installation_uid": {
              "type": "string",
              "minLength": 1
            },
            "runtime_id": {
              "type": "string",
              "minLength": 1
            },
            "first_installed_at": {
              "type": [
                "string",
                "null"
              ]
            },
            "first_installation_evidence": {
              "type": "string",
              "minLength": 1
            }
          }
        }
      }
    }
  },
  "mutation": {
    "field": "organizational_mutation",
    "required_for": [
      "ticket_mutation",
      "identity_registry_mutation"
    ],
    "input": [
      "proposal",
      "observation"
    ],
    "prior_state": "Privileged current canonical revision, same-ticket snapshots and selected lineage; backend conditional write and readback remain mandatory.",
    "authoring": "previous/reconstruct are separate from nonmutating validateMutation; publishMutation revalidates in a conditional backend boundary.",
    "identity": "Version-1 machine record with public identity, owner/kind and nested runtimes; local checkpoints retain technical state."
  },
  "configuration": {
    "runtime_adapter": "one official framework entry with an owned oop-runtime-adapter.js per runtime/workspace/host",
    "maintenance": "Typed runtime_adapter_maintenance and current independently observed local declaration; exact adapter/state/candidate effects only, no version control/network; CAS exit after administrative reconciliation",
    "documentation": "official installed-version/actual-host evidence",
    "minimum": "narrow scope, necessary base and host declarations, one sufficient source; preserve unrelated content",
    "assurance": "administrative only, never synthetic dispatch certification"
  },
  "limits": [
    "supplied privileged observations are not authenticated by predicates",
    "installation records retain their own subject and scope"
  ]
}
```

<a id="enforcement-installation"></a>

## Enforcement installation

Use this structured profile to configure, reuse or repair the integration between the runtime and the controller.

```json
{
  "format": 1,
  "type": "oop_context_install_profile",
  "controller_interface": "oop-context-1",
  "source_binding": {
    "kind": "source_content",
    "source_identity": "sha256:44ae9521c89decb8f7f14c92b8443055522626775f8e078601670e1edc9da4c5"
  },
  "source_contracts": [
    {
      "id": "OOP-enforcement-autonomy",
      "artifact": "bootstrap.md#oop-enforcement-autonomy",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:129-218",
        "content_identity": "sha256:899af4a52852a0dfe4b3a4a2de83ed37814e939c35dd7f3c6cb59a3b6fb6e623"
      }
    },
    {
      "id": "OOP-transitions-routing",
      "artifact": "bootstrap.md#oop-transitions-routing",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:223-552",
        "content_identity": "sha256:8a5897b62b34081492209f491dc698abf87c18efb36a53850f9881fcd27f3a7a"
      }
    },
    {
      "id": "OOP-runtime-adoption",
      "artifact": "bootstrap.md#oop-runtime-adoption",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:1070-1159",
        "content_identity": "sha256:f8daf3c51d6397205cc8ede0d916e8ef9e7ff9ac62a857e055be8f7fe7ffd1d4"
      }
    },
    {
      "id": "OOP-capability-lifecycle",
      "artifact": "bootstrap.md#oop-capability-lifecycle",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:1176-1482",
        "content_identity": "sha256:05948798eb8e65c154abce13106fc85de02b7ee90e9dfa887d8cba275b405d7b"
      }
    },
    {
      "id": "OOP-free-first",
      "artifact": "bootstrap.md#oop-free-first",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:1524-1697",
        "content_identity": "sha256:910c72eff95bdb9fdd48404ec6059d07582d1ce2c35d98fa7aa601bdf7596051"
      }
    },
    {
      "id": "OOP-full-install",
      "artifact": "bootstrap.md#oop-full-install",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:3920-3970",
        "content_identity": "sha256:15fab236338f2868384f37d53893d9a2af9a6b44fa8c3d7112105260b8aa45a1"
      }
    },
    {
      "id": "OOP-bootstrap-system",
      "artifact": "bootstrap.md#oop-bootstrap-system",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:3971-3999",
        "content_identity": "sha256:72a892f7f64e510453298286ef35c735bab5f416dd4f616139bf8b0ea3ababb7"
      }
    },
    {
      "id": "OOP-delegate-governance",
      "artifact": "bootstrap.md#oop-delegate-governance",
      "source": {
        "path": "PROTOCOL.md",
        "locator": "lines:219-222",
        "content_identity": "sha256:a84e9889b010f12174b7ad688966b0da5b43e7a9023b584637d3e740729283c0"
      }
    }
  ],
  "features": [
    {
      "feature": "prompt",
      "role": "context_delivery",
      "response": "default"
    },
    {
      "feature": "new_session",
      "role": "context_delivery",
      "response": "default",
      "optional": "Use only when the documented opening event carries the first prompt."
    },
    {
      "feature": "finalizing",
      "role": "request_completion",
      "responses": [
        "release",
        "block"
      ],
      "optional": "Use the documented model-side finalization event when available. Direct finalize uses the same decision."
    }
  ],
  "eligibility": {
    "required": [
      "documented_native_event",
      "documented_nonblocking_context_channel",
      "owned_project_scope",
      "current_authority"
    ],
    "installation": "Install distinct eligible context mechanisms with the narrowest scope. Retain independent host policy and report unavailable context delivery only when actionable."
  },
  "workspace_configuration": {
    "location": ".priv/common/configuration.json",
    "format": 1,
    "required": [
      "format",
      "workspace",
      "instructions"
    ],
    "workspace_required": [
      "id"
    ],
    "optional": [
      "source",
      "operations",
      "response_language"
    ],
    "response_language": {
      "selection": {
        "tag": "Canonical language tag",
        "basis": "workspace_selection",
        "evidence": "Attributable user selection reference"
      },
      "scope": "Workspace user-facing messages, except an explicit scoped override or original technical evidence."
    },
    "instructions": "Array of compact workspace records, initialized to [] if empty",
    "write": "Hold configuration.lock across read, bounded update and atomic replacement. Revalidate source before publishing daily observations."
  },
  "runtime_adapter": {
    "configuration_schema": "runtime-configuration.schema.json",
    "configuration_template": "templates/runtime-configuration.json",
    "template": "templates/oop-runtime-adapter.js",
    "ownership": "runtime",
    "registration": "configuration.json",
    "filename": "oop-runtime-adapter.js",
    "location": "immediate child of owned_scope",
    "modes": [
      "enforcement",
      "record",
      "snapshot",
      "assertions",
      "acquire",
      "diagnose",
      "contract",
      "finalize",
      "replace_request",
      "continuity",
      "handoff",
      "inspect_handoff"
    ],
    "arguments": [
      "<absolute-owned-runtime-root>",
      "<command>"
    ],
    "preparation": [
      "S1-copy-inert-template",
      "S2-complete-bootstrap-installation-clauses",
      "S3-entire-adopted-controller",
      "S4-all-template-comments-and-complete-example",
      "S5-official-current-host-documentation",
      "S6-complete-candidate-review",
      "S7-root-materialization-freeze-administrative-installation"
    ],
    "authoring_example": {
      "path": "examples/oop-runtime-adapter-example.json",
      "content_identity": "sha256:0543dc976a5523231fb0d97b8bf506df5604ae2fa4c102e79d67e6a8c38adee1",
      "resolution": "repository_root"
    },
    "authoring": {
      "format": 1,
      "route_keys": [
        "new_session",
        "prompt",
        "finalizing"
      ],
      "responses": [
        "default",
        "release",
        "block"
      ],
      "rule": "Declare OOP keys only. Keep native selectors and fields inside the owned adapter. Filter ephemeral sessions in decodeEvent. Declare new_session only when the documented native opening event carries the first prompt. Forward the complete context or its exact acquisition reference unchanged."
    },
    "required_example": {
      "reference": "examples/oop-runtime-adapter-example.json",
      "resolution": "repository_root",
      "stage": "template-comments-read",
      "rule": "Before editing the inert candidate, read the whole example from the repository root at the same source revision, together with every template comment. Use the actual installation facts in the candidate."
    },
    "registration_contract": {
      "filename": "configuration.json",
      "section": "runtime",
      "required": [
        "interface",
        "installation_uid",
        "runtime_name",
        "lifecycle",
        "filesystem_local"
      ],
      "lifecycle": [
        "bootstrapping",
        "active"
      ],
      "workspace_instructions": "Derived from the verified project root at .priv/common/configuration.json for every runtime in its instructions array. Provision format 1 and workspace.id, with instructions: [] when empty. A missing, unsafe or malformed file leaves the workspace layer incomplete.",
      "runtime_name": "Required lowercase portable runtime name. The owned scope MUST be the exact direct child .priv/runtime-<runtime_name>/ of the project and contain configuration.json.",
      "product_identity": "Required to prepare a handoff. Record the observed vendor and product names and an attributable evidence_ref in the owned runtime configuration.",
      "native_evidence": "Use native.surface_inventory and native.boundaries. Bind observations to their exact subject, source, adapter, host, version and administrative scope.",
      "optional": {
        "admission_paths": "One row per native admission event and kind binding source, adapter digest, host, version, installed and observations for instructions, delivery, entry, completion, denial, exclusive. Each missing mechanism needs reason, evidence, risk, remedy and review. Require empirical denial for this exact path.",
        "path_mappings": "Up to 16 owned nonoverlapping {from,to} absolute-prefix mappings, configured from observed filesystem bindings under existing authority; syntax does not establish identity or permission.",
        "instruction_sources": {
          "organization": "Scoped operations layer locator or explicit null"
        },
        "operations_binding": {
          "profile": "identifier of a distributed version control binding profile",
          "entries": "Up to 16 repository-scoped bindings recorded at bootstrap. canonical_remote uses {entry, key} and derives the value from configuration.json operations.repository. Other entries use {entry, key, value}, with non-secret values only."
        }
      },
      "authority": "The installation owns the root declarative adapter and registration and independently observes machine-local storage. Event data cannot choose the project, checkout, source or registration."
    }
  },
  "coverage_review": {
    "paths": [
      "direct",
      "indirect",
      "nested",
      "delegated",
      "interactive",
      "remote",
      "alternate",
      "completion"
    ],
    "triggers": [
      "install",
      "adopt",
      "update",
      "repair",
      "regenerate",
      "configuration_change",
      "drift"
    ],
    "rule": "Evaluate every listed path and every discovered instance separately. Configure useful authorized mechanisms. Preserve history and trust. Reconcile desired and effective inventory with conditional staged replacement, readback and rollback. Record reason, evidence, residual risk, remedy and review for exclusions."
  },
  "independent_controls": {
    "proof": "Verify independently authorized host controls and observations separately from OOP request handling. These controls are outside the format-1 adapter routes.",
    "capacities": [
      "runtime_instruction_delivery",
      "user_visible_notice",
      "delivery_receipt",
      "preventive_action_admission",
      "preventive_ordinary_completion"
    ],
    "continuity_evidence": [
      "documented_active_session_metric_or_exhaustion_signal",
      "localized_visible_warning",
      "attributed_receipt",
      "effective_admission_where_supported"
    ],
    "missing": "Withhold dependent OOP admission for the uncovered guarantee. Preserve context delivery, user interruption and authorized recovery."
  },
  "installation": {
    "technical_step": "BOOT-10",
    "publication_step": "BOOT-11",
    "verification": "Actual administrative result, required native consent and restart.",
    "instruction_pointers": {
      "policy": "bootstrap.md#enforcement-installation",
      "coverage": "Use documented discovery to account for every existing, applicable, authorized pointer carrying OOP. Empty coverage after completed discovery is valid.",
      "evidence": [
        "id",
        "applicable",
        "authorized",
        "carries_oop",
        "resolution",
        "policy",
        "effective_precedence_verified",
        "independently discovered applicable inventory"
      ],
      "acceptance": "Require exact effective policy, content and source identity, including conditions, recovery and precedence; a declaration or digest alone is insufficient.",
      "failure": "Report unresolved, outdated, inaccessible or divergent references. Bound verification and recovery to affected pointers and continue only independently authorized work."
    }
  },
  "enforcement_entries": [
    "oop-controller.js"
  ],
  "delivery_policy": {
    "source_binding": {
      "kind": "source_content",
      "source_identity": "sha256:44ae9521c89decb8f7f14c92b8443055522626775f8e078601670e1edc9da4c5"
    },
    "clause": "R28-10",
    "content_identity": "sha256:d1d31170f196abfa118a35677e6201ff882092480c6d501d263fae33fb1dca71",
    "text": "R28-10 — Use the adopted source-bound policy to verify delivery of complete applicable instructions separately for the controller response, generated adapter and every applicable independently authorized native pointer carrying OOP, even after regeneration. Include the complete edition directly or provide the mandatory adopted-controller reference for reading the entire current edition before reliance in eligible opening, prompt and binding-recovery payloads. Scope verified preview retrieval, missing content, failed retrieval, stale edition and precedence conflict to their affected surface. Preserve context-free terminal behavior. Inventory those surfaces under documented native scope and precedence. Verify effective scope, current revision, availability, completeness and identity at session opening and relevant turns; use verified current evidence for compact reminders and reacquire on changes, truncation or uncertain continuity. Check each expected pointer and delivery path for exact content or mandatory identity-bound acquisition. Diagnose gaps under R20. Preserve native continuation. Make the complete current request brief available by exact native delivery or owned acquisition for every request revision requiring runtime action. Reacquire the brief when the applicable revision changes or verified availability is lost. Before a request exists, use the adopted opening instructions. Operation events do not advance turns. Deliver a compact reminder at unchanged operation events. Under unknown continuity, require the current brief before dependent work and acquire only missing or uncertain components. Keep acquisition history. Reuse verified available content without redundant calls. Record continuity separately from acquisition, availability and application. Observed loss or relevant change invalidates only affected dependencies. Keep the same turn target across equivalent reads and retain the bounded transfer rules. Group diagnostics while preserving occurrences. Identify the affected component and surface, observed symptom and known cause, dependent work, recovery status and observable resumption condition. Reconcile receipts before effect retries and never resume a stopped turn. Bind all three families to this source. An absent pointer needs no installation. Apply R14–R20 to gaps. Verify visibility, delivery attestations, preventive action admission and certification admission separately for the actual host, version, path and effective configuration. Preserve nonblocking context delivery. Where required by the adopted effect policy and supported by verified native capability and authority, bind a separate preventive decision to the exact attempt and an attributable receiver observation of the complete current closure. The controller checks response, revision, action and closure correlation. Producer emission and native configuration alone cannot satisfy that receipt. Paths requiring admission MUST withhold dependent effects when the decision is denied, absent, invalid or stale. Declare uncovered paths and withhold admission to dependent OOP work requiring their guarantee. Permit authorized recovery, safety and independent work under existing rules. A user stop or uncertain end remains context-free and cannot signal continuation. Declarative templates and administrative observations do not attest delivery or prevention. Require current classification. Verify receiver closure where required. Pending metadata alone never blocks independent work or ordinary reporting. Verify and apply mandatory OOP including contract 1.0 and annex before reliance on each surface. Apply R28-09 in the capabilities module. Apply SP-08 to the same mandatory edition. Require an attributable discovery result for every applicable pointer inventory, including an empty one. For a verified pointer transport limit, correlate the visible exact-acquisition instruction to the actually recovered complete edition. **Mandatory brief entry.** Before relying on the brief, the runtime MUST verify the adopted source and the actual session, request, revision and response. The runtime MUST acquire and apply the complete applicable instructions before a substantive reply or dependent action. On missing, stale or incomplete context, it MUST recover the exact context and withhold affected work until recovery. Independently authorized work MAY continue. The runtime MUST inspect the correlated accepted receipt for any required classification or state transition before relying on it. It MUST preserve instruction precedence, actual authorization and user stops. **Brief pointer.** Before a substantive reply or dependent action, you MUST acquire and apply the complete current brief for the exact request, revision and response identified below. **Brief Operations.** Use the canonical Operations sources for the applicable organizational rules, decisions and operational state. Verify their authority, scope and current revision before relying on them.",
    "mandatory_oop": {
      "component": "oop",
      "content_identity": "sha256:9f3862b352b70a750ca31c760dcec942a4616056aea51f61a023fb71a0925f48"
    },
    "mandatory_knowledge": {
      "component": "knowledge",
      "content_identity": "sha256:2c44ee8ce59835cfbc1eecb0c6b8d1d1970a5a80ce28d6054d0f41ad3dfbeffb"
    },
    "native_pointer": {
      "content_identity": "sha256:de57c3afe40331dc0ef7891ce8c73b06f88a252f97ac5aadad1b6ffaa77775cf",
      "acquisition_preamble": "Before dependent work, read the complete current edition using the adopted controller with command contract and input {\"event\":\"contract\"}.",
      "verify": "Resolve the actual discovered pointer under scoped authority. Verify the complete source-bound edition in the effective configuration; preserve unrelated text, treat absence as verified only after discovery, and disclose capacity or precedence gaps."
    },
    "acquisition": {
      "locator": "current owned turn file",
      "command": "acquire",
      "input": {
        "required": [
          "event",
          "chat",
          "request",
          "revision",
          "target",
          "offset"
        ],
        "optional": [
          "limit",
          "historical",
          "component"
        ]
      },
      "receipt": "bootstrap.md#enforcement-installation"
    }
  },
  "session_store": {
    "location": "<owned-scope>/sessions/<dated-session>/",
    "requests": {
      "file": "Rn.json",
      "allocator": "Under the history lock, use one plus the highest existing numeric request file. Start at R1; no R0 file is written.",
      "revisions": {
        "format": 1,
        "location": "revisions",
        "current": "Read the last entry in the greatest numbered request file.",
        "index": "Zero-based within the file. The revision field is the session-wide expected_version for compare-and-swap.",
        "fields": [
          "index",
          "revision",
          "event",
          "reason",
          "state",
          "lifecycle",
          "context"
        ],
        "brief": "context.brief includes the common mandatory header, the Operations, workspace and runtime layers, and actionable transition payloads after the header. A revision can be committed before a brief is available. Read-only recovery does not increment the revision."
      },
      "events": [
        "new_session",
        "prompt",
        "finalizing"
      ],
      "input": "Keep bounded pending prompts in arrival order. A follow-up to an open request either continues it with record or deprecates it with replace_request.",
      "replacement": {
        "command": "replace_request",
        "fields": [
          "event",
          "chat",
          "request",
          "expected_version",
          "input_ref",
          "reason"
        ],
        "rule": "Bind the decision to the exact head input. Close the prior request as deprecated and open the next request at intake with that input as its first revision. Retain the shared input reference and reason without duplicating raw prompt text."
      },
      "finalize": {
        "command": "finalize",
        "fields": [
          "event",
          "chat",
          "request",
          "expected_version"
        ],
        "outcomes": [
          "release",
          "block"
        ],
        "rule": "Verify the current request and depend only on recorded evidence. Direct finalization works without a native event. A native finalizing route returns a context-free release or a documented block response."
      }
    },
    "session_key": "Exact safe lowercase ID, or a reversible lowercase filename encoding.",
    "format": "UTF-8 JSON. Earlier requests use separate Rn.json files. Earlier revisions remain in the revisions array of their owning file.",
    "errors": "Return diagnostics before the first request without allocating a file. Store later attributed diagnostics in the applicable request. Do not write unbound diagnostics."
  },
  "setup_commands": {
    "invocation": [
      "<absolute-owned-runtime-root>",
      "<command>"
    ],
    "contract": {
      "event": "contract"
    },
    "diagnose": {
      "event": "diagnose"
    }
  },
  "dispatch": "Configure one supported root-first entry per native event."
}
```
