import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { join } from 'node:path';

export function mediaBucket(directory) {
  function filename(key) {
    if (!/^[a-f0-9]{32}$/.test(key)) throw Error('Invalid media identifier.');
    return join(directory,key);
  }
  return {
    async put(key,value) {
      await mkdir(directory,{recursive:true});
      await writeFile(filename(key),new Uint8Array(value));
    },
    async get(key,{range}={}) {
      try {
        const bytes=await readFile(filename(key));
        return {body:range?bytes.subarray(range.offset,range.offset+range.length):bytes};
      } catch(e) { if(e.code==='ENOENT') return null; throw e; }
    },
    async delete(key) { await rm(filename(key),{force:true}); }
  };
}
