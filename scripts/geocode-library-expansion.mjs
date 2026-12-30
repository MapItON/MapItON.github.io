import fs from 'node:fs/promises';
const yorkDurham=process.argv.includes('--york-durham');
const groups=JSON.parse(await fs.readFile(yorkDurham?'data/library-york-durham-draft.json':'data/library-expansion-draft.json','utf8'));
const file=yorkDurham?'data/library-sources/york-durham-address-candidates.json':'data/library-sources/address-candidates.json';
const saved=await fs.readFile(file,'utf8').then(JSON.parse).catch(()=>({}));
const key=process.argv.includes('--osm')?'nominatim':'locate';
const requested=process.argv.slice(2).filter(x=>!x.startsWith('--'));
for(const group of groups)for(const item of group.branches){
 if(item.point||item.coordinatesFromDirectory||(requested.length&&!requested.includes(item.id)))continue;
 const address=item.address.replace(/,\s*2nd floor/i,'');
 const query=item.geocodeQuery??`${address}, ${item.city}, Ontario`;
 if(saved[item.id]?.[key]?.query===query&&!process.argv.includes('--refresh'))continue;
 const url=new URL('https://geolocator.api.geo.ca/');url.search=new URLSearchParams({q:query,keys:key,lang:'en'});
 const response=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!response.ok)throw new Error(`${item.id}: HTTP ${response.status}`);
 const candidates=await response.json(),previous=saved[item.id]?.[key];
 const pastLookups=previous&&previous.query!==query?[...(saved[item.id]?.pastLookups??[]),{provider:key,...previous}]:saved[item.id]?.pastLookups;
 saved[item.id]={...saved[item.id],...(pastLookups?{pastLookups}:{}),address:item.address,[key]:{query,candidates}};
 await fs.writeFile(file,JSON.stringify(saved,null,2)+'\n');
 console.log(JSON.stringify({id:item.id,query,candidates:candidates.slice(0,2)}));
 if(key==='nominatim')await new Promise(r=>setTimeout(r,1200));
}
