import { execFileSync } from 'node:child_process';
import { createHash, randomUUID } from 'node:crypto';
import { lstat, mkdir, readFile, readdir, rename, writeFile, unlink } from 'node:fs/promises';
import { join } from 'node:path';
import { validateMap } from './argument.mjs';

const hash = data => createHash('sha256').update(data).digest('hex');
const valid = /^[a-z0-9][a-z0-9-]{0,79}$/;
export function projectStore(cwd) {
  // A shell launched by Git may still point at another checkout.
  const env = { ...process.env };
  for (const key of ['GIT_DIR','GIT_WORK_TREE','GIT_COMMON_DIR','GIT_IMPLICIT_WORK_TREE']) delete env[key];
  const root = execFileSync('git', ['rev-parse','--show-toplevel'], { cwd, env, encoding:'utf8' }).replace(/\n$/, '');
  const dir = join(root,'arguments');
  async function check(path, type) {
    try {
      if (!(await lstat(path))[type]()) throw Error('Expected a regular project file or directory. Links are disabled.');
      return true;
    } catch (error) {
      if (error.code === 'ENOENT') return false;
      throw error;
    }
  }
  return async ({ action, name, map, revision, project }) => {
    if (project !== hash(root) && action !== "list") throw Error("Project changed. Reload the workspace.");
    const exists = await check(dir,'isDirectory');
    if (action === 'list') {
      const files = exists ? await readdir(dir) : [];
      return { dir, project: hash(root), names: files.filter(f => f.endsWith('.json')).map(f => f.slice(0,-5)).filter(n => valid.test(n)).sort() };
    }
    if (typeof name !== 'string' || !valid.test(name)) throw Error('Use 1–80 lowercase letters, digits or hyphens. Start with a letter or digit.');
    const file = join(dir,name + '.json');
    const read = async () => (await check(file,'isFile')) ? readFile(file,'utf8') : null;
    if (action === 'load') {
      const data = await read();
      if (data === null) throw Error('Map missing. Refresh the list.');
      return { map: validateMap(JSON.parse(data)), revision: hash(data) };
    }
    if (action !== 'save') throw Error('Unknown map action.');
    const data = JSON.stringify(validateMap(map), null, 2) + '\n';
    if (Buffer.byteLength(JSON.stringify(map)) > 1000000) throw Error('Map too large for workspace requests. Split the argument.');
    if (!exists) {
      try { await mkdir(dir); }
      catch (error) {
        if (error.code !== 'EEXIST' || !await check(dir,'isDirectory')) throw error;
      }
    }
    const temp = file + '.' + randomUUID();
    const lock = file + '.lock';
    try { await writeFile(lock,'',{ flag:'wx' }); }
    catch (error) {
      if (error.code === 'EEXIST') throw Error('Map locked. Read it again after the other save completes.');
      throw error;
    }
    try {
      const previous = await read();
      if ((previous === null ? null : hash(previous)) !== revision)
        throw Error('Map changed or name already taken. Save under another name or reload.');
      await writeFile(temp,data,{ flag:'wx', mode:0o600 });
      await rename(temp,file);
      return { revision: hash(data) };
    } finally {
      await unlink(temp).catch(() => {});
      await unlink(lock);
    }
  };
}
