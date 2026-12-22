// scripts/copy-404.js
// Firebase Hosting answers any URL that matches no file and no rewrite with
// build/404.html and a real 404 status. Copying the app shell there (before
// prerender replaces build/index.html with the landing) lets the SPA show
// its own "not found" page while crawlers get the 404 they need.

const fs = require('fs');
const path = require('path');

const build = path.join(__dirname, '..', 'build');
fs.copyFileSync(path.join(build, 'index.html'), path.join(build, '404.html'));
console.log('build/404.html written from the app shell');
