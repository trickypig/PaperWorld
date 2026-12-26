---
name: publishing-the-site
description: Use when publishing, deploying, uploading, or verifying Paperworld at paper.trickypig.com, or when a change is missing from the live site.
---

# Publishing the Site

`scripts/publish.mjs` publishes the game to https://paper.trickypig.com/, served from `trickypig/paper/` on the `trickypig` ssh host.

```sh
npm run publish:site              # tests, builds, previews; writes nothing to the server
npm run publish:site -- --push    # does the same, then uploads and checks the live site
```

## Steps

1. Run the preview. Tell the user the files it lists and any uncommitted-changes warning.
2. Run `--push` only when the user has asked to publish in this conversation. Each publish needs its own request.
3. Report the result. "Live and verified" means every live file matched the build. If the live check fails, the files are already uploaded, so tell the user straight away.

If tests or the build fail, stop and report it.

## What it changes

- Uploads files in `dist/` that differ from the server, with `index.html` last. `Paperworld.html`, the offline copy, stays local.
- Deletes only stale files in `paper/assets/`. Other remote files, such as `.htaccess`, are left alone.

## Troubleshooting

| Symptom | Cause |
|---|---|
| `Cannot execute command-line and remote command` | A manual ssh command needs `-T -o RemoteCommand=none`. It then starts in the folder above `trickypig/`. |
| `Permission denied (publickey)` | The key in the `trickypig` entry of `~/.ssh/config` isn't available. |
| Live files return 403 or 404 after an upload | Check that the host's paper.trickypig.com subdomain points to `trickypig/paper`. |
| The change is live but not visible | Reload without the browser cache. |
