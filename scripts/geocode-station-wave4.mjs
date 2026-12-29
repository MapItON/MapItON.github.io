import fs from 'node:fs/promises';
import {stationKey} from './reviewed-station-expansion.mjs';
const groups=JSON.parse(await fs.readFile('data/station-expansion-wave4-draft.json','utf8'));
const target='data/station-sources/wave4-address-candidates.json';
const saved=await fs.readFile(target,'utf8').then(JSON.parse).catch(()=>({}));
const key=process.argv.includes('--osm')?'nominatim':'locate';
for(const group of groups)for(const record of group.stations){
 if(record.point)continue;
 if(!process.argv.includes('--all')&&!['Stratford','St. Marys'].includes(group.city))continue;
 const id=stationKey(group.city,record.number);const query=record.geocodeQuery??`${record.address}, ${group.city}, Ontario`;
 if(saved[id]?.[key]?.query===query&&!process.argv.includes('--refresh'))continue;
 const url=new URL('https://geolocator.api.geo.ca/');url.search=new URLSearchParams({q:query,keys:key,lang:'en'});
 const response=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!response.ok)throw new Error(`${id}: HTTP ${response.status}`);
 const candidates=await response.json();saved[id]={...saved[id],address:record.address,[key]:{query,candidates}};
 await fs.writeFile(target,JSON.stringify(saved,null,2)+'\n');
 console.log(JSON.stringify({id,query,candidates:candidates.slice(0,2)}));
 if(key==='nominatim')await new Promise(r=>setTimeout(r,1200));
}
