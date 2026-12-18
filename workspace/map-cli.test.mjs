import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtemp, mkdir, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { mergeArgument } from './map-cli.mjs';
import { newMap } from './argument.mjs';

const wiki = JSON.parse(await readFile(new URL('../arguments/wiki-research.json', import.meta.url)));
test('headless writing saves in the owning project, preserves detail and rejects stale updates',async t => {
  const root = await mkdtemp(join(tmpdir(),'writing-skill-'));
  t.after(() => rm(root,{recursive:true,force:true}));
  execFileSync('git',['init','-q',root]);
  const cwd = join(root,'reports');
  await mkdir(cwd);
  const cli = fileURLToPath(new URL('./map-cli.mjs',import.meta.url));
  const call = (args,patch) => JSON.parse(execFileSync(process.execPath,[cli,...args],{
    cwd,encoding:'utf8',input:JSON.stringify(patch),stdio:'pipe'
  }));
  const name = 'wiki-research';
  const {version,...first} = wiki;
  assert.deepEqual(call(['list']).names,[]);
  const saved = call(['sync',name,'new'],first);
  assert.equal(saved.status,'created');
  assert.deepEqual(call(['read',name]).map,wiki);
  assert.throws(() => call(['sync',name,'new'],first),/already taken/);
  const delta = {nodes:[{id:'independence',claim:'Check for sources that repeat the same original report.'}]};
  const edited = call(['sync',name,saved.revision],delta);
  assert.equal(edited.status,'updated');
  assert.deepEqual(edited.review.map(n=>n.id),['provenance','maintain',undefined]);
  assert.throws(() => call(['sync',name,saved.revision],delta),/Stale/);
  const before = await stat(edited.path);
  assert.equal(call(['sync',name,edited.revision],{}).status,'unchanged');
  assert.equal((await stat(edited.path)).ino,before.ino);
  const map = call(['read',name]).map;
  assert.equal(map.nodes.length,wiki.nodes.length);
  assert.deepEqual(map.nodes.find(n=>n.id==='quality'),wiki.nodes.find(n=>n.id==='quality'));
  assert.equal(map.nodes.find(n=>n.id==='independence').parent,'provenance');
});
test('changed claims require excerpt review and moves check both branches',()=>{
  assert.throws(()=>mergeArgument(wiki,{nodes:[{id:'quality',claim:'A new point'}]}),/excerpt/);
  const {review} = mergeArgument(wiki,{nodes:[{id:'quality',parent:'growth'}]});
  assert.ok(['growth','maintain'].every(id=>review.some(r=>r.id===id)));
  assert.throws(()=>mergeArgument(wiki,{nodes:[{id:'growth'},{id:'growth'}]}),/Repeated/);
  assert.throws(()=>mergeArgument(newMap(),{title:'Missing answer'}),/answer/);
});
test('writing entry points require one sync and read-only routes stay separate',async()=>{
  for (const skill of ['presentation','long-form','short-form','refine','big-idea','principle-core','audit','source-integrity']) {
    const text = await readFile(new URL('../skills/pyramid-'+skill+'/SKILL.md',import.meta.url),'utf8');
    const expected = ['audit','source-integrity'].includes(skill) ? 0 : 1;
    assert.equal(text.split('sync NAME "$REVISION"').length-1,expected,skill);
  }
});

test('inherited Git checkout settings cannot redirect a skill save',async t => {
  const root = await mkdtemp(join(tmpdir(),'map-owner-'));
  t.after(() => rm(root,{recursive:true,force:true}));
  const owner = join(root,'owner'), other = join(root,'other');
  for (const repo of [owner,other]) execFileSync('git',['init','-q',repo]);
  const cli = fileURLToPath(new URL('./map-cli.mjs',import.meta.url));
  execFileSync(process.execPath,[cli,'sync','ownership','new'],{
    cwd:owner, env:{...process.env,GIT_DIR:join(other,'.git'),GIT_WORK_TREE:other},
    input:JSON.stringify({title:'Ownership',answer:'Save here.'})
  });
  assert.equal(JSON.parse(await readFile(join(owner,'arguments/ownership.json'))).answer,'Save here.');
  await assert.rejects(stat(join(other,'arguments')),{code:'ENOENT'});
});
