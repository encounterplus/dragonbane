![Dragonbane Game System Encounter+](banner.jpg)

# Dragonbane game system for Encounter+

An unofficial Dragonbane system: entity types for heroes, NPCs, monsters, kin, professions, abilities, skills, spells, items and tables, with an interactive hero sheet.

**This system contains no game content.** Dragonbane has no free rules reference (SRD), and the [Dragonbane Third-Party License](https://freeleaguepublishing.com/wp-content/uploads/2026/03/Dragonbane-License-Agreement-version-1.1.pdf) doesn't allow copying the rules, so no monsters, spells, abilities, kin, professions or gear from the books are included. Enter your own content from the books you own, or import modules.

This is an unofficial, fan-made system. It isn't affiliated with, sponsored or endorsed by Fria Ligan AB (Free League Publishing). Dragonbane is a trademark of Fria Ligan AB.

## Installation

Install the system from within Encounter+ using the manifest URL:

```
https://github.com/encounterplus/dragonbane/releases/latest/download/manifest.json
```

Alternatively, download `dragonbane.system` from the [latest release](https://github.com/encounterplus/dragonbane/releases/latest) and open it with Encounter+.

## Layout

| Path | Contents |
| --- | --- |
| `system.json` | System metadata shown in Encounter+ (name, author, banner, version) |
| `manifest.json` | Install manifest: id, version, download URL |
| `entities.json`, `types.json`, `filters.json` | Data model: entity definitions, enumerations, and list filters |
| `schemas/` | Entity schemas |
| `config.json` | System configuration |
| `forms/` | Editor forms |
| `views/` | Entity views (HTML) and value transforms |
| `sheets/default/` | The hero sheet: a Svelte app, see its [README](sheets/default/README.md) |
| `styles/`, `themes/`, `fonts/`, `images/`, `icons/` | Presentation assets |
| `lang/` | Localization strings (`en.json`) |
| `migrations/` | Data migrations between versions |
| `scripts/` | Build and release scripts |

## Building

`scripts/build.sh` packs the working tree, uncommitted changes included, into a `.system` archive the same way the release workflow does:

```bash
./scripts/build.sh dragonbane.system
```

The hero sheet's `dist/` is committed and is what ships, so run `npm run build` in `sheets/default/` and commit the result before releasing a sheet change.

## Releasing

Version numbers live in both `manifest.json` and `system.json`, and the `download` URL in `manifest.json` must point at the tag being released. `scripts/bump-version.sh` keeps all three in sync:

```bash
./scripts/bump-version.sh 0.9.1            # edit files only
./scripts/bump-version.sh 0.9.1 --commit   # + git commit
./scripts/bump-version.sh 0.9.1 --tag      # + git commit + annotated tag
git push origin main && git push origin 0.9.1
```

Pushing a `major.minor.patch` tag triggers the [Release workflow](.github/workflows/release.yml), which verifies those versions match the tag, packages the repository as `dragonbane.system`, and publishes it together with `manifest.json` as a GitHub release. The workflow can also be run manually via *workflow_dispatch* to rebuild an existing tag.

If the verification step fails, run `./scripts/bump-version.sh <tag>`, commit the fix, and re-tag.
