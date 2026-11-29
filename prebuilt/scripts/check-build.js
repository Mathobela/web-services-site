'use strict';
// "Build" for the prebuilt copy: only checks that the generated files are present.
const fs = require('fs');
const path = require('path');
const required = ['dist/web-services/browser/index.html', 'server/server.mjs', 'server/content.json', 'server.js'];
const missing = required.filter((f) => !fs.existsSync(path.join(__dirname, '..', f)));
if (missing.length) {
  console.error('Missing prebuilt files:', missing.join(', '));
  process.exit(1);
}
console.log('Prebuilt site is ready in dist/web-services/browser');
