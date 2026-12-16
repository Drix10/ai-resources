import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

// openapi.yaml lives at the repository root, two levels above blog/tests/.
const specPath = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  '..',
  'openapi.yaml',
);
const spec = parse(fs.readFileSync(specPath, 'utf8'));

/** Resolve a local `#/components/...` reference; pass anything else through. */
function resolve(node) {
  if (!node?.$ref) return node;
  return node.$ref
    .replace(/^#\//, '')
    .split('/')
    .reduce((current, key) => current?.[key], spec);
}

/**
 * The documented query parameter names and 200-response property names
 * for `routePath` (its GET operation) in openapi.yaml.
 */
export function documentedRoute(routePath) {
  const operation = spec.paths?.[routePath]?.get;
  if (!operation) {
    throw new Error(`openapi.yaml does not document GET ${routePath}`);
  }
  const queryParameters = (operation.parameters ?? [])
    .map(resolve)
    .filter((parameter) => parameter.in === 'query')
    .map((parameter) => parameter.name);
  const schema = resolve(
    operation.responses?.['200']?.content?.['application/json']?.schema,
  );
  const responseProperties = Object.keys(schema?.properties ?? {});
  return { queryParameters, responseProperties };
}
