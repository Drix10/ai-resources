import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { register } from 'node:module';

export const blogRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const typescriptUrl = pathToFileURL(path.join(blogRoot, 'node_modules', 'typescript', 'lib', 'typescript.js')).href;

// Node cannot run the blog's own import forms: the "@/" alias, extensionless "./x" imports of .ts
// and .tsx files, JSX, and JSON imports without an attribute. This hook resolves them so real routes load.
const hooks = `
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';
const blogRoot = ${JSON.stringify(blogRoot)};
export async function resolve(specifier, context, next) {
  if (specifier === 'next/server') {
    return { url: pathToFileURL(path.join(blogRoot, 'node_modules', 'next', 'server.js')).href, shortCircuit: true };
  }
  if (specifier === 'next/link' || specifier === 'next/navigation') {
    return { url: pathToFileURL(path.join(blogRoot, 'node_modules', specifier + '.js')).href, shortCircuit: true };
  }
  if (specifier === 'react/jsx-runtime') {
    return { url: pathToFileURL(path.join(blogRoot, 'node_modules', 'react', 'jsx-runtime.js')).href, shortCircuit: true };
  }
  if (specifier === 'next/og') {
    const mock = 'export class ImageResponse { constructor() {} async arrayBuffer() { return new Uint8Array([137, 80, 78, 71]).buffer; } }';
    return { url: 'data:text/javascript,' + encodeURIComponent(mock), shortCircuit: true };
  }
  let base = null;
  if (specifier.startsWith('@/')) base = path.join(blogRoot, specifier.slice(2));
  else if (specifier.startsWith('.') && context.parentURL && context.parentURL.startsWith('file:')) {
    base = path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier);
  }
  if (base) {
    for (const candidate of [base, base + '.ts', base + '.tsx']) {
      if (existsSync(candidate) && statSync(candidate).isFile()) {
        if (candidate.endsWith('.tsx')) {
          const mod = await import(${JSON.stringify(typescriptUrl)});
          const ts = mod.default || mod;
          const out = ts.transpileModule(readFileSync(candidate, 'utf8'), {
            fileName: candidate,
            compilerOptions: { jsx: ts.JsxEmit.ReactJSX, module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
          }).outputText;
          return { url: 'data:text/javascript;base64,' + Buffer.from(out).toString('base64'), shortCircuit: true };
        }
        const isJson = candidate.endsWith('.json');
        return {
          url: pathToFileURL(candidate).href,
          shortCircuit: true,
          ...(isJson ? { format: 'json', importAttributes: { type: 'json' } } : {}),
        };
      }
    }
  }
  return next(specifier, context);
}
`;
register(`data:text/javascript,${encodeURIComponent(hooks)}`);

const testsDir = path.dirname(fileURLToPath(import.meta.url));

/** Load a blog module or API route (relative to the blog root or this tests folder). */
export async function loadRoute(route) {
  const full = path.isAbsolute(route) ? route
    : fs.existsSync(path.resolve(testsDir, route)) ? path.resolve(testsDir, route)
      : path.resolve(blogRoot, route);
  const relative = path.relative(testsDir, full).split(path.sep).join('/');
  return import(relative.startsWith('.') ? relative : `./${relative}`);
}

const { NextRequest } = await import('next/server.js');

/** Build a NextRequest. A bare query string defaults to /api/articles. */
export function req(url, route = '/api/articles') {
  const href = /^https?:/i.test(url) ? url
    : url.startsWith('/') ? `https://api.test${url}`
      : `https://api.test${route}${url}`;
  return new NextRequest(href);
}
