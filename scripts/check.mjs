#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const pagesDir = path.join(rootDir, 'src', 'pages');
const publicDir = path.join(rootDir, 'public');
const distDir = path.join(rootDir, 'dist');
const baseUrl = 'https://pakkawatkh.github.io/public/';
const errors = [];

if (!fs.existsSync(distDir)) {
  console.error('dist/ not found. Run "npm run build" first.');
  process.exit(1);
}

// 1. Dynamically discover all Astro page routes from src/pages/
const requiredRoutes = [];
function collectRoutes(dir, rel = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      collectRoutes(path.join(dir, entry.name), path.join(rel, entry.name));
    } else if (entry.name.endsWith('.astro')) {
      const stem = entry.name.replace(/\.astro$/, '');
      const route = stem === 'index'
        ? (rel ? `${rel}/index.html` : 'index.html')
        : (rel ? `${rel}/${stem}/index.html` : `${stem}/index.html`);
      requiredRoutes.push(route.replace(/\\/g, '/'));
    }
  }
}
collectRoutes(pagesDir);

for (const route of requiredRoutes) {
  const full = path.join(distDir, route);
  if (!fs.existsSync(full)) errors.push(`Missing route: dist/${route}`);
}

// 2. Dynamically discover macOS apps (dirs with version.json) and extensions (dirs with *-v*.zip and no version.json)
const macApps = [];
const extensions = [];
for (const entry of fs.readdirSync(publicDir, { withFileTypes: true })) {
  if (!entry.isDirectory()) continue;
  const slug = entry.name;
  const pubSlugDir = path.join(publicDir, slug);
  if (fs.existsSync(path.join(pubSlugDir, 'version.json'))) {
    macApps.push(slug);
  } else {
    const zips = fs.readdirSync(pubSlugDir).filter((f) => /-v\d+.*\.zip$/i.test(f));
    if (zips.length > 0) extensions.push(slug);
  }
}

for (const slug of macApps) {
  const dir = path.join(distDir, slug);
  const manifestPath = path.join(dir, 'version.json');
  if (!fs.existsSync(manifestPath)) {
    errors.push(`Missing version.json for ${slug}: dist/${slug}/version.json`);
    continue;
  }

  try {
    const json = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    if (!json.latestVersion) errors.push(`${slug}/version.json missing latestVersion`);
    if (!json.releaseDate) errors.push(`${slug}/version.json missing releaseDate`);
    if (!json.pageUrl || !String(json.pageUrl).startsWith(baseUrl)) {
      errors.push(`${slug}/version.json invalid or missing pageUrl: ${json.pageUrl}`);
    }

    for (const key of ['downloadUrl', 'zipUrl']) {
      const val = String(json[key] ?? '');
      if (!val.startsWith(baseUrl)) {
        errors.push(`${slug}/version.json invalid ${key}: ${val}`);
      } else {
        const relArtifact = val.slice(baseUrl.length);
        const artifactPath = path.join(distDir, relArtifact);
        if (!fs.existsSync(artifactPath)) {
          errors.push(`${slug}/version.json ${key} target missing in dist/: ${relArtifact}`);
        }
      }
    }
  } catch (err) {
    errors.push(`${slug}/version.json invalid JSON: ${err.message}`);
  }
}

for (const slug of extensions) {
  const dir = path.join(distDir, slug);
  const zips = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.zip')) : [];
  if (zips.length === 0) errors.push(`Missing extension ZIP in dist/${slug}/`);
}

// 3. Verify sitemap.xml covers every built route
const sitemapPath = path.join(distDir, 'sitemap.xml');
if (!fs.existsSync(sitemapPath)) {
  errors.push('Missing dist/sitemap.xml');
} else {
  const sitemapXml = fs.readFileSync(sitemapPath, 'utf8');
  for (const route of requiredRoutes) {
    const urlPath = route === 'index.html' ? '' : route.replace(/index\.html$/, '');
    const expectedLoc = `<loc>${baseUrl}${urlPath}</loc>`;
    if (!sitemapXml.includes(expectedLoc)) {
      errors.push(`sitemap.xml missing route: ${baseUrl}${urlPath}`);
    }
  }
}

// 4. Verify zero Thai characters in all built HTML files and README.md
const thaiRegex = /[\u0E00-\u0E7F]/;
const filesToScan = [...requiredRoutes.map((r) => path.join(distDir, r)), path.join(rootDir, 'README.md')];
for (const file of filesToScan) {
  if (fs.existsSync(file) && thaiRegex.test(fs.readFileSync(file, 'utf8'))) {
    errors.push(`Thai characters found in ${path.relative(rootDir, file)}`);
  }
}

if (errors.length > 0) {
  console.error('❌ Portal check failed:');
  for (const err of errors) console.error(`  - ${err}`);
  process.exit(1);
}

console.log(`✅ Portal check passed: ${requiredRoutes.length} routes, ${macApps.length} macOS apps, ${extensions.length} extensions, sitemap complete, 0 Thai chars.`);
