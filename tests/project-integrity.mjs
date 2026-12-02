import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const root=process.cwd();
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?(e.name==='.git'?[]:walk(path.join(d,e.name))):[path.join(d,e.name)]);
const files=walk(root).filter(p=>/\.(html|css|js|mjs)$/.test(p)&&!p.includes(path.sep+'.git'+path.sep));
const missing=[];
for(const f of files){const s=fs.readFileSync(f,'utf8');for(const m of s.matchAll(/assets\/[A-Za-z0-9_./-]+\.(?:webp|png|jpg|jpeg|svg|woff2?)/g)){const rel=m[0];if(!fs.existsSync(path.join(root,rel)))missing.push(path.relative(root,f)+' -> '+rel);}}
assert.deepEqual(missing,[],'missing static asset references');
const html=fs.readFileSync('index.html','utf8');
for(const m of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)){const u=m[1];if(!/^(?:https?:|data:|#)/.test(u)&&!fs.existsSync(path.join(root,u.split('?')[0])))missing.push('index.html -> '+u);}
assert.deepEqual(missing,[],'missing referenced files');
console.log('PROJECT_ASSET_REFERENCE_AUDIT_PASS',files.length,'source files scanned');
