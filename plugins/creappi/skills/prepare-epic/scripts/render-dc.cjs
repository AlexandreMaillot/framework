#!/usr/bin/env node
// Renders one screen of a .dc.html board to static HTML: stubs DCLogic, merges
// the wanted state, calls renderVals(), unrolls sc-if, sc-for and {{...}} over
// the template, strips the event handlers.
//
// Usage: node render-dc.cjs <file.dc.html> [--state '<json>'] [--out <file.html>]
//                           [--screen --size <WxH> [--body-css '<css>']] [--vals <path,path>]
//   --state   state merged over the board's initial state (default: {})
//   --out     output file; omitted, nothing is written (check run)
//   --screen  keep only the screen of --size (e.g. 844x390), with --body-css on body
//   --vals    print these rendered values (dot paths) as JSON, one per line
// Exits 1 on a bad argument, an unreadable file or a logic error, 2 when the
// rendered HTML still holds a {{...}} slot.
'use strict';
const fs = require('fs');

function fail(code, message) {
  process.stderr.write('render-dc: ' + message + '\n');
  process.exit(code);
}

function parseArgs(argv) {
  const args = { file: null, state: '{}', out: null, screen: false, size: null, bodyCss: '', vals: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--screen') args.screen = true;
    else if (a === '--state' || a === '--out' || a === '--vals' || a === '--size' || a === '--body-css') {
      const v = argv[++i];
      if (v === undefined) fail(1, a + ' needs a value');
      if (a === '--state') args.state = v;
      else if (a === '--out') args.out = v;
      else if (a === '--size') args.size = v;
      else if (a === '--body-css') args.bodyCss = v;
      else args.vals = v.split(',');
    } else if (!args.file) args.file = a;
    else fail(1, 'unexpected argument ' + a);
  }
  if (!args.file) fail(1, 'usage: render-dc.cjs <file.dc.html> [--state json] [--out file] [--screen --size WxH [--body-css css]] [--vals a,b]');
  if (args.screen && !/^\d+x\d+$/.test(args.size || '')) fail(1, '--screen needs --size WIDTHxHEIGHT');
  return args;
}

function load(file) {
  const src = fs.readFileSync(file, 'utf8');
  const script = src.match(/<script type="text\/x-dc"[^>]*>([\s\S]*?)<\/script>/);
  if (!script) fail(1, 'no text/x-dc logic script in ' + file);
  const helmet = (src.match(/<helmet>([\s\S]*?)<\/helmet>/) || [null, ''])[1];
  const bodyStart = src.indexOf('</helmet>') >= 0 ? src.indexOf('</helmet>') + 9 : src.indexOf('<x-dc>') + 6;
  const template = src.slice(bodyStart, src.indexOf('<script type="text/x-dc"'));
  class DCLogic {
    constructor(props) { this.props = props || {}; this.state = {}; }
    setState(update) { Object.assign(this.state, typeof update === 'function' ? update(this.state) : update); }
  }
  const noop = () => 0;
  const Component = new Function(
    'DCLogic', 'setTimeout', 'clearTimeout', 'setInterval', 'clearInterval',
    'requestAnimationFrame', 'cancelAnimationFrame', 'window', 'document',
    script[1] + '\nreturn Component;'
  )(DCLogic, noop, noop, noop, noop, noop, noop, {}, {});
  return { helmet, template, Component };
}

function read(path, scopes) {
  const parts = path.trim().split('.');
  let value;
  for (let i = scopes.length - 1; i >= 0; i--) {
    if (parts[0] in scopes[i]) { value = scopes[i][parts[0]]; break; }
  }
  for (let i = 1; i < parts.length && value != null; i++) value = value[parts[i]];
  return value;
}

function unroll(template, scopes) {
  const tag = /<sc-(if|for)\b([^>]*)>|<\/sc-(if|for)>/g;
  const root = { children: [] };
  const stack = [root];
  let pos = 0;
  let m;
  while ((m = tag.exec(template))) {
    const top = stack[stack.length - 1];
    if (m.index > pos) top.children.push(template.slice(pos, m.index));
    if (m[1]) {
      const node = { type: m[1], attrs: m[2], children: [] };
      top.children.push(node);
      stack.push(node);
    } else stack.pop();
    pos = tag.lastIndex;
  }
  root.children.push(template.slice(pos));
  const text = (t, s) => t.replace(/\{\{([^}]*)\}\}/g, (_, p) => {
    const v = read(p, s);
    return v == null || typeof v === 'function' ? '' : String(v);
  });
  const render = (node, s) => node.children.map((child) => {
    if (typeof child === 'string') return text(child, s);
    if (child.type === 'if') {
      return read(child.attrs.match(/value="\{\{([^}]*)\}\}"/)[1], s) ? render(child, s) : '';
    }
    const list = read(child.attrs.match(/list="\{\{([^}]*)\}\}"/)[1], s) || [];
    const name = child.attrs.match(/as="([^"]+)"/)[1];
    return list.map((item) => render(child, s.concat([{ [name]: item }]))).join('');
  }).join('');
  return render(root, scopes);
}

function balancedDiv(html, start) {
  const tag = /<div\b|<\/div>/g;
  tag.lastIndex = start;
  let depth = 0;
  let m;
  while ((m = tag.exec(html))) {
    depth += m[0] === '</div>' ? -1 : 1;
    if (depth === 0) return html.slice(start, tag.lastIndex);
  }
  fail(1, 'unbalanced div around the screen');
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  let state;
  try { state = JSON.parse(args.state); } catch (e) { fail(1, '--state is not JSON: ' + e.message); }
  let loaded;
  let vals;
  try {
    loaded = load(args.file);
    const component = new loaded.Component({});
    Object.assign(component.state, state);
    vals = component.renderVals();
  } catch (e) { fail(1, e.message); }
  let html = unroll(loaded.template, [vals]).replace(/\s(on[A-Z][A-Za-z]*)="[^"]*"/g, '');
  html = html.replace(/<\/?x-dc>/g, '').replace(/<\/body>|<\/html>/g, '');
  if (args.screen) {
    const [width, height] = args.size.split('x');
    const start = html.search(new RegExp('<div[^>]*style="[^"]*width: ' + width + 'px; height: ' + height + 'px'));
    if (start < 0) fail(1, 'no ' + args.size + ' screen in ' + args.file);
    html = balancedDiv(html, start);
  }
  const left = html.match(/\{\{[^}]*\}\}/);
  if (left) fail(2, 'slot left unrendered: ' + left[0]);
  const page = '<!doctype html><html lang="fr"><head><meta charset="utf-8">' + loaded.helmet +
    '<style>html,body{margin:0}body{' + args.bodyCss + '}</style>' +
    '</head><body>' + html + '</body></html>';
  if (args.out) fs.writeFileSync(args.out, page);
  for (const path of args.vals) process.stdout.write(path + ' = ' + JSON.stringify(read(path, [vals])) + '\n');
  process.stdout.write('rendered ' + args.file + ' ' + JSON.stringify(state) + ' ' + page.length + ' bytes\n');
}

main();
