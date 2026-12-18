#!/usr/bin/env bun
/**
 * Build the Claude Code plugins from SUMR Playbook output.
 *
 * This repo is a small workspace on top of the published `@sumrco/cli`:
 *
 *   1. `sumr playbook sync --channel claude` renders the bundled module
 *      resources (Playbook, Kontract, Mission) into `.claude/` here
 *      (untracked — Playbook manages those .gitignore entries).
 *   2. This script copies the generated `sumr-*` files into each plugin's
 *      root (`outDir`: `dist/` for the marketplace plugin, `directory/` for
 *      the Claude directory edition; committed — the marketplace serves git
 *      content), strips
 *      the redundant `sumr-` prefix, rewrites provenance markers, and
 *      regenerates `<outDir>/.claude-plugin/plugin.json` +
 *      `.claude-plugin/marketplace.json`.
 *   3. `claude plugin validate` runs on the marketplace and every plugin.
 *
 * Usage:
 *   bun run import                # sync + copy + validate
 *   bun run scripts/import.ts --no-sync
 *   bun run scripts/import.ts --no-validate
 */
import { spawnSync } from 'node:child_process';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

interface PluginSpec {
    name: string;
    displayName: string;
    description: string;
    sourcePackage: string;
    prefixes: string[];
    category: string;
    keywords: string[];
    /** Repo-relative path to the listing icon (PNG); copied to <outDir>/.claude-plugin/icon.png. */
    icon: string;
    /** SPDX id or LicenseRef; the repo-root LICENSE file is copied into <outDir>/. */
    license: string;
    /** Plugin root, repo-relative. Default `dist`. */
    outDir?: string;
    /**
     * Repo-relative README copied to `<outDir>/README.md`. The Claude directory
     * shows a plugin's README as its listing description; without one it falls
     * back to the repository-root README, which describes the marketplace.
     */
    readme?: string;
    /** Manifest author. Default: the marketplace owner. */
    author?: { name: string; url?: string };
    /**
     * `false` keeps the plugin out of marketplace.json: a build that exists
     * only to be submitted to the Claude directory (e.g. a smaller edition
     * under the unverified-organization size limit).
     */
    marketplace?: boolean;
}

interface ImportConfig {
    marketplace: { name: string; description: string; owner: { name: string; url?: string } };
    plugins: PluginSpec[];
}

const REPO_ROOT = resolve(import.meta.dir, '..');
const MARKETPLACE_REPO = 'SUMRco/claude';
const SUMR_BIN = join(REPO_ROOT, 'node_modules', '.bin', 'sumr');
const CLI_PACKAGE_JSON = join(REPO_ROOT, 'node_modules', '@sumrco', 'cli', 'package.json');
const SRC_CLAUDE = join(REPO_ROOT, '.claude');
const SKILL_FILENAME = 'SKILL.md';
const JUNK_FILES = new Set(['.DS_Store', 'Thumbs.db']);
// Playbook stamps generated files with a repo-local regeneration hint; rewrite
// it so plugin consumers get the right provenance.
const SOURCE_MARKER = 'Edit the source doc and run `bun run sync`.';

const args = new Set(process.argv.slice(2));
const runSync = !args.has('--no-sync');
const runValidate = !args.has('--no-validate');

const config: ImportConfig = JSON.parse(readFileSync(join(REPO_ROOT, 'import.config.json'), 'utf8'));

function fail(message: string): never {
    console.error(`✖ ${message}`);
    process.exit(1);
}

function cliVersion(): string {
    if (!existsSync(CLI_PACKAGE_JSON)) fail('@sumrco/cli is not installed — run `bun install` first.');
    const pkg = JSON.parse(readFileSync(CLI_PACKAGE_JSON, 'utf8')) as { version?: string };
    if (!pkg.version) fail('No version in @sumrco/cli package.json');
    return pkg.version;
}

// Playbook refuses to overwrite outputs written by an older @sumrco/cli, so
// the untracked .claude/ intermediate is cleared before every sync.
function clearIntermediate(): void {
    for (const dir of ['skills', 'agents', 'commands', 'workflows', 'hooks']) {
        const path = join(SRC_CLAUDE, dir);
        if (!existsSync(path)) continue;
        for (const entry of readdirSync(path)) {
            if (entry.startsWith('sumr-')) rmSync(join(path, entry), { force: true, recursive: true });
        }
    }
}

function playbookSync(): void {
    if (!existsSync(SUMR_BIN)) fail('node_modules/.bin/sumr not found — run `bun install` first.');
    clearIntermediate();
    console.log('↻ sumr playbook sync --channel claude');
    const result = spawnSync(SUMR_BIN, ['playbook', 'sync', '--channel', 'claude'], { cwd: REPO_ROOT, stdio: 'inherit' });
    if (result.status !== 0) fail('playbook sync failed');
}

function matchesPrefix(name: string, prefixes: string[]): boolean {
    return prefixes.some((p) => name.startsWith(p));
}

// The plugin namespaces everything as `<plugin>:<name>`, so the generated
// `sumr-` prefix would read twice (`sumr:sumr-kontract-usage`). Strip it from
// output names and rewrite every internal reference (frontmatter `name`,
// agent `skills` lists, prose mentions) via the rename map.
function strippedName(name: string): string {
    return name.replace(/^sumr-/, '');
}

function markerFor(spec: PluginSpec): string {
    return `Edit the source doc in ${spec.sourcePackage} and re-run scripts/import.ts in ${MARKETPLACE_REPO}.`;
}

function rewriteContent(content: string, spec: PluginSpec, renames: Map<string, string>): string {
    let result = content.split(SOURCE_MARKER).join(markerFor(spec));
    // Longest names first so overlapping prefixes never mis-replace.
    for (const [oldName, newName] of [...renames.entries()].sort((a, b) => b[0].length - a[0].length)) {
        result = result.split(oldName).join(newName);
    }
    return result;
}

function copyMarkdownFile(src: string, dest: string, spec: PluginSpec, renames: Map<string, string>): void {
    writeFileSync(dest, rewriteContent(readFileSync(src, 'utf8'), spec, renames));
}

function copySkillDir(srcDir: string, destDir: string, spec: PluginSpec, renames: Map<string, string>): void {
    mkdirSync(destDir, { recursive: true });
    for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
        if (JUNK_FILES.has(entry.name)) continue;
        const src = join(srcDir, entry.name);
        const dest = join(destDir, entry.name);
        if (entry.isDirectory()) {
            copySkillDir(src, dest, spec, renames);
        } else if (entry.name.endsWith('.md')) {
            copyMarkdownFile(src, dest, spec, renames);
        } else {
            cpSync(src, dest);
        }
    }
}

/** Collect old → stripped names for every artifact this plugin will import. */
function buildRenameMap(spec: PluginSpec): Map<string, string> {
    const renames = new Map<string, string>();
    const add = (name: string): void => {
        const next = strippedName(name);
        if (next === name) return;
        const clash = [...renames.entries()].find(([o, n]) => n === next && o !== name);
        if (clash) fail(`Rename collision: ${name} and ${clash[0]} both map to ${next}`);
        renames.set(name, next);
    };

    const srcSkills = join(SRC_CLAUDE, 'skills');
    if (existsSync(srcSkills)) {
        for (const entry of readdirSync(srcSkills, { withFileTypes: true })) {
            if (entry.isDirectory() && matchesPrefix(entry.name, spec.prefixes)) add(entry.name);
        }
    }
    for (const [dir, ext] of [
        ['agents', '.md'],
        ['commands', '.md'],
        ['workflows', '.js'],
    ] as const) {
        const srcDir = join(SRC_CLAUDE, dir);
        if (!existsSync(srcDir)) continue;
        for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
            if (entry.isFile() && entry.name.endsWith(ext) && matchesPrefix(entry.name, spec.prefixes)) add(entry.name.slice(0, -ext.length));
        }
    }
    return renames;
}

interface ImportedCounts {
    agents: number;
    commands: number;
    skills: number;
    workflows: number;
}

function outDirOf(spec: PluginSpec): string {
    return spec.outDir ?? 'dist';
}

function importPlugin(spec: PluginSpec, version: string): ImportedCounts {
    // The plugin is "built" into its outDir (dist/ by default) like every
    // other SUMR repo — but here it is COMMITTED: the marketplace serves this
    // repo's git content.
    const pluginDir = join(REPO_ROOT, outDirOf(spec));
    const counts: ImportedCounts = { agents: 0, commands: 0, skills: 0, workflows: 0 };
    const renames = buildRenameMap(spec);

    // Reset component dirs so removals in the source propagate.
    for (const dir of ['skills', 'agents', 'commands', 'workflows']) {
        rmSync(join(pluginDir, dir), { force: true, recursive: true });
    }

    // Skills: directory-per-skill with SKILL.md.
    const srcSkills = join(SRC_CLAUDE, 'skills');
    if (existsSync(srcSkills)) {
        for (const entry of readdirSync(srcSkills, { withFileTypes: true })) {
            if (!entry.isDirectory() || !matchesPrefix(entry.name, spec.prefixes)) continue;
            if (!existsSync(join(srcSkills, entry.name, SKILL_FILENAME))) continue;
            copySkillDir(join(srcSkills, entry.name), join(pluginDir, 'skills', strippedName(entry.name)), spec, renames);
            counts.skills += 1;
        }
    }

    // Agents and commands: flat markdown files.
    for (const [dir, key] of [
        ['agents', 'agents'],
        ['commands', 'commands'],
    ] as const) {
        const srcDir = join(SRC_CLAUDE, dir);
        if (!existsSync(srcDir)) continue;
        for (const entry of readdirSync(srcDir, { withFileTypes: true })) {
            if (!entry.isFile() || !entry.name.endsWith('.md') || !matchesPrefix(entry.name, spec.prefixes)) continue;
            mkdirSync(join(pluginDir, dir), { recursive: true });
            copyMarkdownFile(join(srcDir, entry.name), join(pluginDir, dir, strippedName(entry.name)), spec, renames);
            counts[key] += 1;
        }
    }

    // Workflows: generated .js scripts.
    const srcWorkflows = join(SRC_CLAUDE, 'workflows');
    if (existsSync(srcWorkflows)) {
        for (const entry of readdirSync(srcWorkflows, { withFileTypes: true })) {
            if (!entry.isFile() || !entry.name.endsWith('.js') || !matchesPrefix(entry.name, spec.prefixes)) continue;
            mkdirSync(join(pluginDir, 'workflows'), { recursive: true });
            writeFileSync(join(pluginDir, 'workflows', strippedName(entry.name)), rewriteContent(readFileSync(join(srcWorkflows, entry.name), 'utf8'), spec, renames));
            counts.workflows += 1;
        }
    }

    // Listing assets: the plugin root (outDir) must carry its own icon and
    // LICENSE — the Claude directory reads them from the plugin, not the repo.
    const iconSrc = join(REPO_ROOT, spec.icon);
    const licenseSrc = join(REPO_ROOT, 'LICENSE');
    if (!existsSync(iconSrc)) fail(`Icon not found: ${spec.icon}`);
    if (!existsSync(licenseSrc)) fail('LICENSE not found at repo root');
    rmSync(join(pluginDir, 'icon.png'), { force: true });
    mkdirSync(join(pluginDir, '.claude-plugin'), { recursive: true });
    cpSync(iconSrc, join(pluginDir, '.claude-plugin', 'icon.png'));
    cpSync(licenseSrc, join(pluginDir, 'LICENSE'));
    const readmeDest = join(pluginDir, 'README.md');
    if (spec.readme) {
        const readmeSrc = join(REPO_ROOT, spec.readme);
        if (!existsSync(readmeSrc)) fail(`README not found: ${spec.readme}`);
        cpSync(readmeSrc, readmeDest);
    } else {
        rmSync(readmeDest, { force: true });
    }

    if (counts.skills === 0) fail(`Plugin ${spec.name} imported 0 skills — check prefixes ${spec.prefixes.join(', ')} against ${srcSkills}. Did the module activate? (kontract init / mission init)`);

    // Plugin manifest. Plugin content ships bundled with @sumrco/cli, so the
    // CLI version is the content version.
    const manifest = {
        $schema: 'https://json.schemastore.org/claude-code-plugin-manifest.json',
        name: spec.name,
        displayName: spec.displayName,
        version,
        description: spec.description,
        author: spec.author ?? config.marketplace.owner,
        homepage: `https://github.com/${MARKETPLACE_REPO}`,
        repository: `https://github.com/${MARKETPLACE_REPO}`,
        license: spec.license,
        icon: './.claude-plugin/icon.png',
        keywords: spec.keywords,
    };
    mkdirSync(join(pluginDir, '.claude-plugin'), { recursive: true });
    writeFileSync(join(pluginDir, '.claude-plugin', 'plugin.json'), `${JSON.stringify(manifest, null, 4)}\n`);

    return counts;
}

function writeMarketplace(version: string): void {
    const marketplace = {
        name: config.marketplace.name,
        description: config.marketplace.description,
        owner: config.marketplace.owner,
        plugins: config.plugins
            .filter((spec) => spec.marketplace !== false)
            .map((spec) => ({
                name: spec.name,
                source: `./${outDirOf(spec)}`,
                description: spec.description,
                author: spec.author ?? config.marketplace.owner,
                category: spec.category,
                keywords: spec.keywords,
                version,
            })),
    };
    mkdirSync(join(REPO_ROOT, '.claude-plugin'), { recursive: true });
    writeFileSync(join(REPO_ROOT, '.claude-plugin', 'marketplace.json'), `${JSON.stringify(marketplace, null, 4)}\n`);
}

function validate(): void {
    const probe = spawnSync('claude', ['--version'], { stdio: 'ignore' });
    if (probe.error) {
        console.warn('⚠ `claude` CLI not found — skipping `claude plugin validate`.');
        return;
    }
    const targets = [REPO_ROOT, ...config.plugins.map((spec) => join(REPO_ROOT, outDirOf(spec)))];
    for (const target of targets) {
        const result = spawnSync('claude', ['plugin', 'validate', target], { stdio: 'inherit' });
        if (result.status !== 0) fail(`Validation failed for ${target}`);
    }
}

// Each plugin is built into its own committed top-level folder, and the build
// resets parts of that folder (component dirs, README.md), so it must be a
// distinct plain folder name — never the repo root or a source folder.
function checkOutDirs(): void {
    const reserved = new Set(['assets', 'docs', 'node_modules', 'scripts']);
    const outDirs = config.plugins.map(outDirOf);
    for (const dir of outDirs) {
        if (!/^[a-z0-9][a-z0-9._-]*$/i.test(dir) || reserved.has(dir)) fail(`Invalid outDir "${dir}": use a top-level folder of its own, such as dist`);
    }
    if (new Set(outDirs).size !== outDirs.length) fail(`Plugins must not share an outDir: ${outDirs.join(', ')}`);
}

checkOutDirs();
if (runSync) playbookSync();
if (!existsSync(SRC_CLAUDE)) fail('.claude not found — run `bun run import` (with sync) first.');

const version = cliVersion();
console.log(`Importing from .claude (content version = @sumrco/cli@${version})`);
for (const spec of config.plugins) {
    const counts = importPlugin(spec, version);
    console.log(`  ✔ ${spec.name}@${version} → ${outDirOf(spec)}/ — ${counts.skills} skills, ${counts.agents} agents, ${counts.commands} commands, ${counts.workflows} workflows`);
}
writeMarketplace(version);
console.log('  ✔ .claude-plugin/marketplace.json');
if (runValidate) validate();
console.log('Done 🎉');
