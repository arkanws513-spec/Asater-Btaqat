import fs from 'node:fs';
import assert from 'node:assert/strict';
const html=fs.readFileSync('index.html','utf8');
const re=new RegExp('<script[^>]*>','gi');const blocks=[];
let m;while((m=re.exec(html))){const end=html.indexOf('</script>',re.lastIndex);if(end<0)throw new Error('unclosed script');const code=html.slice(re.lastIndex,end);if(code.trim())blocks.push(code);re.lastIndex=end+9;}
assert.ok(blocks.length>0,'no inline scripts found');
for(let i=0;i<blocks.length;i++){try{new Function(blocks[i]);}catch(e){throw new Error('Inline script '+i+' syntax error: '+e.message);}}
console.log('INLINE_SCRIPT_SYNTAX_PASS',blocks.length);
