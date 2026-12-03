'use strict';

/**
 * Setzt admin/tab-layout-inject.html aus admin/layout-src zusammen.
 * Die Teile bleiben in derselben Reihenfolge und im selben Funktionsrumpf.
 * Aufruf lokal: node tools/build-tab-layout.js
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const srcDir = path.join(root, 'admin', 'layout-src');
const target = path.join(root, 'admin', 'tab-layout-inject.html');

const parts = fs
	.readdirSync(srcDir)
	.filter(name => name.endsWith('.js'))
	.sort();

if (!parts.length) {
	throw new Error('admin/layout-src enthält keine Teile');
}

const body = parts.map(name => fs.readFileSync(path.join(srcDir, name), 'utf8').replace(/\n$/, '')).join('\n');

const html = `<!DOCTYPE html>
<html lang="de">
<head>
<meta charset="utf-8">
<title></title>
<script>
(function () {
${body}
})();
</script>
</head>
<body></body>
</html>
`;

fs.writeFileSync(target, html);
process.stdout.write(`tab-layout-inject.html aus ${parts.length} Teilen geschrieben\n`);
