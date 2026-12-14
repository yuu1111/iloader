# Windows fork maintenance

All PRs and releases belong to yuu1111/iloader or yuu1111/isideload. Never target the parent repositories. Merge upstream sync PRs with a merge commit so the next sync recognizes their ancestry. Review changes to workflow files and signing configuration before merging. If GitHub blocks a workflow change on the sync branch, review it locally and push only to the fork; do not add a personal token to CI.

The isideload Git revision and Cargo lockfile are updated by the dedicated workflow. Renovate must not update that dependency. Verify missing checks manually on token-generated PRs.

## Windows release

1. Choose a version greater than the last fork release. For upstream X.Y.Z use X.Y.(1000 × Z + N), where N is the fork build number 1–999. Windows Installer requires X and Y ≤ 255 and the last component ≤ 65535. Stop and reconsider versioning rather than wrap on overflow.
2. Keep package.json, src-tauri/Cargo.toml, src-tauri/Cargo.lock and src-tauri/tauri.conf.json in sync. Run the tests and check the Windows MSI before tagging the fork's main tip. Do not advance main during publication.
3. Push only the new annotated vX.Y.P tag to yuu1111/iloader. Do not reuse an existing tag. The Windows workflow signs the MSI on a separate runner using the windows-updater environment (v* tags only), validates the version and signature, and publishes the MSI, its .sig, and latest.json. This is not an Authenticode signature.
4. Verify the published assets against the public key in the tagged updater configuration. For future releases keep the same signing key; a new public key requires a migration signed with the current key.
