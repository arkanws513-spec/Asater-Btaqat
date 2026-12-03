import fs from "node:fs";
import assert from "node:assert/strict";
for(const file of ["index.html","realtime.html"]){
 const html=fs.readFileSync(file,"utf8");
 const ids=[...html.matchAll(/\bid=["']([^"']+)["']/g)].map(m=>m[1]);
 const duplicates=[...new Set(ids.filter((id,i)=>ids.indexOf(id)!==i))];
 assert.deepEqual(duplicates,[],file+" contains duplicate element IDs");
 assert.match(html,/<meta name="viewport" content="[^"]*viewport-fit=cover/,"viewport must respect device safe areas");
 assert.doesNotMatch(html,/user-scalable=no|maximum-scale=1/,"players must retain pinch zoom accessibility");
}
const html=fs.readFileSync("index.html","utf8");
for(const match of html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))(?:\?[^"]*)?"/g)){
 const file=match[1];if(!/^(?:https?:|data:|#)/.test(file))assert.ok(fs.existsSync(file),"missing entrypoint asset "+file);
}
console.log("SOURCE_STRUCTURE_AUDIT_PASS: unique DOM IDs, accessible viewport and valid local entrypoint references");