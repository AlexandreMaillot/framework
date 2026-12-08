#!/usr/bin/env node
// Applies a list of exact replacements to the files of a folder, so the same
// change set runs on a working copy, then on the repository boards.
//
// Usage: node patch-dc.cjs <root-folder> <replacements.json>
//   replacements.json: [{ "file": "<path from the root>", "find": "<exact text>", "replace": "<text>" }, ...]
// Every "find" must occur exactly once in its file at the time it is applied.
// Exits 1 on a bad argument or an unreadable file, 2 when a "find" does not
// occur exactly once; in both cases no file is written.
'use strict';
const fs = require('fs');
const path = require('path');

function fail(code, message) {
  process.stderr.write('patch-dc: ' + message + '\n');
  process.exit(code);
}

function main() {
  const [root, listFile] = process.argv.slice(2);
  if (!root || !listFile) fail(1, 'usage: patch-dc.cjs <root-folder> <replacements.json>');
  let list;
  try { list = JSON.parse(fs.readFileSync(listFile, 'utf8')); } catch (e) { fail(1, 'cannot read ' + listFile + ': ' + e.message); }
  if (!Array.isArray(list)) fail(1, listFile + ' must hold an array');
  const contents = new Map();
  const counts = new Map();
  list.forEach((entry, index) => {
    if (!entry || typeof entry.file !== 'string' || typeof entry.find !== 'string' || typeof entry.replace !== 'string') {
      fail(1, 'entry ' + index + ' needs the strings "file", "find" and "replace"');
    }
    const file = path.join(root, entry.file);
    if (!contents.has(file)) {
      try { contents.set(file, fs.readFileSync(file, 'utf8')); } catch (e) { fail(1, 'cannot read ' + file + ': ' + e.message); }
    }
    const src = contents.get(file);
    const found = src.split(entry.find).length - 1;
    if (found !== 1) fail(2, 'entry ' + index + ' (' + entry.file + '): ' + found + ' occurrence(s) of "' + entry.find.slice(0, 80) + '"');
    contents.set(file, src.replace(entry.find, () => entry.replace));
    counts.set(file, (counts.get(file) || 0) + 1);
  });
  for (const [file, src] of contents) {
    fs.writeFileSync(file, src);
    process.stdout.write('patched ' + file + ' ' + counts.get(file) + '\n');
  }
}

main();
