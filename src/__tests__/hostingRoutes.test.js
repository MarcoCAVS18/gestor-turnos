// Every route the app defines must have a Hosting rewrite in firebase.json.
// Anything else gets build/404.html with a real 404 (see scripts/copy-404.js),
// so a route added to App.js but not to firebase.json would 404 in production.

const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..', '..');
const appSource = fs.readFileSync(path.join(root, 'src', 'App.js'), 'utf8');
const hosting = JSON.parse(fs.readFileSync(path.join(root, 'firebase.json'), 'utf8')).hosting;

const appRoutes = [...appSource.matchAll(/path="([^"]+)"/g)].map((m) => m[1]).filter((p) => p !== '*');
const spaSources = hosting.rewrites.filter((r) => r.destination === '/index.html').map((r) => r.source);

// Hosting globs: * is one path segment, ** any number of them
const toRegExp = (glob) => new RegExp(`^${glob.replace(/\*\*/g, '§').replace(/\*/g, '[^/]+').replace(/§/g, '.*')}$`);
const sample = (route) => route.replace(/:[^/]+/g, 'sample-param');

describe('hosting rewrites', () => {
  it('finds the app routes', () => {
    expect(appRoutes.length).toBeGreaterThan(30);
  });

  it.each(appRoutes)('%s has a rewrite', (route) => {
    expect(spaSources.some((src) => toRegExp(src).test(sample(route)))).toBe(true);
  });

  it('has no catch-all, so unknown URLs get a real 404', () => {
    expect(hosting.rewrites.some((r) => r.source === '**')).toBe(false);
  });
});
