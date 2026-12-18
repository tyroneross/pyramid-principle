// Run from the writing project's checkout. Never infer the target from the plugin path.
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { projectStore } from './argument-store.mjs';
import { newMap, validateMap } from './argument.mjs';

function fields(value, allowed) {
  if (!value || typeof value !== 'object' || Array.isArray(value) ||
      Object.keys(value).some(key => !allowed.includes(key))) throw Error('Invalid argument update fields.');
}

// Omission means "keep". A shorter deliverable must never erase detailed research.
export function mergeArgument(previous, patch) {
  fields(patch, ['title','answer','audience','question','nodes']);
  const {nodes = [], ...metadata} = patch;
  if (!Array.isArray(nodes)) throw Error('Expected a list of changed points.');
  const points = new Map(previous.nodes.map(n => [n.id,n]));
  const touched = new Set();
  const parents = new Set();
  for (const change of nodes) {
    fields(change, ['id','parent','claim','quote']);
    if (touched.has(change.id)) throw Error('Repeated point ID in update.');
    touched.add(change.id);
    const old = points.get(change.id);
    const next = { ...(old ?? { parent:null, quote:'' }), ...change };
    if (old && old.claim !== next.claim && old.quote && !Object.hasOwn(change,'quote'))
      throw Error('Recheck the excerpt for ' + change.id + '. Supply the confirmed quote or an empty string.');
    if (!old || old.claim !== next.claim || old.parent !== next.parent || old.quote !== next.quote) {
      parents.add(next.parent);
      if (old) parents.add(old.parent);
    }
    points.set(next.id,next);
  }
  const map = validateMap({ ...previous, ...metadata, nodes:[...points.values()] });
  for (const id of parents) if (id !== null) parents.add(points.get(id).parent);
  const review = [...parents].map(id => id === null ? { answer:map.answer } : { id, claim:points.get(id).claim });
  return { map, review };
}

export async function run(cwd, args, input) {
  const [action,name,base] = args;
  if (!({list:1,read:2,sync:3}[action] === args.length))
    throw Error('Usage: node map-cli.mjs list | read NAME | sync NAME new|REVISION < patch.json');
  const store = projectStore(cwd);
  const {project,dir,names} = await store({action:'list'});
  if (action === 'list') return {dir,names};
  const load = () => store({action:'load',project,name});
  if (action === 'read') return load();
  const {map:previous,revision} = base === 'new' ? {map:newMap(),revision:null} : await load();
  if (revision !== null && base !== revision) throw Error('Stale revision. Read the map and reconcile changes.');
  const {map,review} = mergeArgument(previous, JSON.parse(input));
  const path = join(dir,name + '.json');
  if (JSON.stringify(map) === JSON.stringify(previous)) return {path,status:'unchanged',revision,review};
  const saved = await store({action:'save',project,name,revision,map});
  const verified = await load();
  if (verified.revision !== saved.revision) throw Error('Map changed after saving. Read it again.');
  return {path,status:revision ? 'updated' : 'created',revision:saved.revision,review};
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    let input = '';
    if (process.argv[2] === 'sync') {
      process.stdin.setEncoding('utf8');
      for await (const chunk of process.stdin) {
        input += chunk;
        if (Buffer.byteLength(input) > 1024 * 1024) throw Error('Update exceeds 1 MiB.');
      }
    }
    console.log(JSON.stringify(await run(process.cwd(),process.argv.slice(2),input),null,2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
