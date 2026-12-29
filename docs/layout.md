# Check a walking path

This is an offline rehearsal for a site review. The [layout example](../examples/illustrative-layout.json) uses fictional data. Changing a file never replaces the visitor map or certifies a route.

Run these commands at the repository root with Node 24 or later.

```sh
node examples/check-route.js examples/illustrative-layout.json north p0
node examples/check-route.js examples/illustrative-layout.json north p0 walking
```

The default step-free path is 36 m via `walk` and `ramp`. Ordinary walking permits `steps` at 20 m. Both exclude `shortcut` because it is closed. Add `walk` to the closure list in a separate copy. Step-free mode should now report no open route.

## File format

Use JSON up to 512 KiB with `version` equal to 1. Each list supports up to 4,096 entries. IDs are 1–64 ASCII letters, digits, hyphens or underscores, starting with a letter or digit.

- **gates** contains unique `id`, decimal latitude `lat` and longitude `lon` for each entrance. Check the entrance location against the survey.
- **junctions** lists other unique node IDs. Keep these distinct from the gates.
- **segments** connects `from` and `to` in both directions. Assign each a unique `id`, positive whole `metres` up to 100,000 and a Boolean `stepFree`. Use false if uncertain. Omit paths that are unsafe for all visitors.
- **closures** lists closed segment IDs. Unknown IDs stop validation. Recheck routes whenever closures change.
- **plots** pairs each plot `id` with its nearest junction or gate `at`. Leave names and contact details out. The CLI uses the fictional public register. In the module, pass only authorized visible plots to `route`. Two people with the same name can have different destinations.

## Before field use

The output always carries `verified: false`. Arrange an on-site comparison with the responsible office. Walk the entire route in both directions, confirm gates, widths, slopes, surfaces, hazards and temporary closures, and check plot signs against the authorized register. Step-free alone does not establish accessibility. Confirm publication permission and a process to withdraw stale directions. Keep evidence private. No claim of verification can be enabled by the file.
