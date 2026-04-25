#!/usr/bin/env node
// Builds "Lab Tutorial-print.html" from "Lab Tutorial.html" by splicing in the
// print-only CSS and the print-prep <script> from build/print-additions.html.
//
// Usage:  node build/build-print.mjs
//
// The additions file holds two blocks separated by a single <!--BUILD:SPLIT-->
// line. Block 1 is injected verbatim immediately before </style>, block 2
// immediately before </body>. No content in the source file is modified.

import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = resolve(repoRoot, 'Lab Tutorial.html');
const ADDITIONS = resolve(repoRoot, 'build/print-additions.html');
const OUTPUT = resolve(repoRoot, 'Lab Tutorial-print.html');
const SPLIT = '<!--BUILD:SPLIT-->\n';

const source = readFileSync(SOURCE, 'utf8');
const additions = readFileSync(ADDITIONS, 'utf8');

const parts = additions.split(SPLIT);
if (parts.length !== 2) {
  console.error(`Expected exactly one "${SPLIT.trim()}" marker in ${ADDITIONS}, found ${parts.length - 1}.`);
  process.exit(1);
}
const [printCss, printScript] = parts;

if (!source.includes('</style>') || !source.includes('</body>')) {
  console.error(`Source ${SOURCE} is missing </style> or </body> anchor.`);
  process.exit(1);
}

const result = source
  .replace('</style>', printCss + '</style>')
  .replace('</body>', printScript + '</body>');

writeFileSync(OUTPUT, result);
console.log(`✓ Wrote ${OUTPUT} (${result.length} bytes)`);
