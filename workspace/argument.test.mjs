import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm, readFile, symlink, mkdir } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { projectStore } from './argument-store.mjs';
import { fromDraft, validateMap, projectDraft, hierarchy } from './argument.mjs';
import { FORMATS, exampleArtifact, moveCard } from './artifact.mjs';
import { createServer } from './server.mjs';

const sample = JSON.parse(await readFile(new URL('../arguments/shared-writing.json',import.meta.url)));
test('each format uses the same argument and slide moves leave it intact', () => {
  const map = structuredClone(sample);
  map.nodes.push({ id:'test', parent:'brief', claim:'An example', quote:'Exact words' });
  const before = structuredClone(map);
  for (const format of FORMATS) {
    const d = projectDraft(map,format);
    assert.equal(d.answer,map.answer);
    assert.equal(d.cards.find(c => c.headline === map.nodes[3].claim).reasonId,'depth');
    assert.equal(d.sourceText,'Exact words');
    assert.equal(d.prose.includes('An example'),format === 'long-form');
    assert.equal(d.prose.includes(map.nodes[2].claim),format !== 'presentation');
    moveCard(d,d.cards.at(-1).id,d.cards[0].id);
    assert.deepEqual(map,before);
  }
  map.nodes[3].parent = 'structure';
  assert.equal(hierarchy(map).rows.find(r => r.node.id === 'test').reason,'structure');
});
test('draft conversion keeps support IDs and quoted excerpts', () => {
  const draft = exampleArtifact();
  const map = validateMap(fromDraft(draft));
  for (const card of draft.cards.filter(c => c.role === 'support')) {
    assert.equal(map.nodes.find(n => n.id === card.id).parent,card.reasonId);
    assert.deepEqual(hierarchy(map).children(card.id).map(n => n.quote),card.bullets.map(b => b.quote));
  }
});
test('invalid maps fail before projection', () => {
  for (const patch of [{parent:'order'}, {parent:'absent'}, {id:'depth'}, {claim:' '}, {extra:true}]) {
    const map = structuredClone(sample);
    Object.assign(map.nodes[0],patch);
    assert.throws(() => validateMap(map));
  }
});
async function fixture(t) {
  const cwd = await mkdtemp(join(tmpdir(),'pyramid-map-'));
  t.after(() => rm(cwd,{force:true,recursive:true}));
  execFileSync('git',['init','-q'],{cwd});
  return {cwd,store:projectStore(cwd)};
}
test('project API rejects foreign origins, stale edits and writes outside arguments',async t => {
  const {cwd,store} = await fixture(t);
  const server = createServer({store});
  await new Promise(resolve => server.listen(0,'127.0.0.1',resolve));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port;
  const post = (body,origin=url) => fetch(url+'/api/arguments',{method:'POST',headers:{origin,'Content-Type':'application/json'},body:JSON.stringify(body)});
  assert.equal((await post({action:'list'},'https://example.com')).status,403);
  const {project} = await (await post({action:'list'})).json();
  const input = {action:'save',project,name:'brief',revision:null,map:sample};
  for (const patch of [{project:'other'},{name:'../outside'},{map:{}}])
    assert.equal((await post({...input,...patch})).status,400);
  const {revision} = await (await post(input)).json();
  assert.ok(revision);
  assert.deepEqual(JSON.parse(await readFile(join(cwd,'arguments','brief.json'))),sample);
  assert.deepEqual((await store({...input,action:'load'})).map,sample);
  assert.deepEqual((await store({action:'list'})).names,['brief']);
  await store({...input,revision,map:{...sample,title:'Edited'}});
  await assert.rejects(store({...input,revision}),/changed/);
  await symlink('brief.json',join(cwd,'arguments','other.json'));
  await assert.rejects(store({...input,name:'other',action:'load'}),/Links/);
});
test('project storage rejects a redirected arguments directory',async t => {
  const {cwd,store} = await fixture(t);
  await mkdir(join(cwd,'outside'));
  await symlink('outside',join(cwd,'arguments'));
  await assert.rejects(store({action:'list'}),/Links/);
});

test('parallel first saves can create separate topics, while only one stale writer can win',async t => {
  const {store} = await fixture(t);
  const {project} = await store({action:'list'});
  const create = name => store({project,action:'save',name,revision:null,map:sample});
  const [{revision}] = await Promise.all(['shared','independent'].map(create));
  const writes = await Promise.allSettled(Array.from({length:16},(_,i) =>
    store({project,action:'save',name:'shared',revision,map:{...sample,title:'Revision ' + i}})));
  const successes = writes.filter(w => w.status === 'fulfilled');
  assert.equal(successes.length,1);
  for (const w of writes) if (w.status === 'rejected') assert.match(w.reason.message,/locked|changed/);
  const result = await store({project,action:'load',name:'shared'});
  assert.equal(result.revision,successes[0].value.revision);
  assert.equal(result.map.title,'Revision ' + writes.indexOf(successes[0]));
  assert.deepEqual(result.map.nodes,sample.nodes);
  assert.deepEqual((await store({project,action:'load',name:'independent'})).map,sample);
});
