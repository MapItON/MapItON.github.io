import fs from 'node:fs/promises';
const manifest=process.argv.includes('--york-durham')?'data/library-york-durham-sources.json':'data/library-roster-sources.json';
let sources=JSON.parse(await fs.readFile(manifest,'utf8'));
if(process.argv.includes('--regional-details'))sources=JSON.parse(await fs.readFile('data/library-sources/waterloo-region-directory-candidates.json','utf8')).records.map(x=>({key:`waterloo-region-${x.id}`,url:x.website}));
await fs.mkdir('.openai/library-html',{recursive:true});
const requested=process.argv.slice(2).filter(x=>!x.startsWith('--'));
const results=await Promise.allSettled(sources.filter(x=>!requested.length||requested.includes(x.key)).map(async source=>{
 const response=await fetch(source.url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw new Error(`${source.key}: HTTP ${response.status}`);
 const html=await response.text();if(!html.includes('<html'))throw new Error(`${source.key}: unexpected HTML`);
 await fs.writeFile(`.openai/library-html/${source.key}.html`,html);
 return {key:source.key,url:response.url,bytes:html.length};
}));
for(const result of results)console.log(JSON.stringify(result.status==='fulfilled'?result.value:{error:String(result.reason)}));
