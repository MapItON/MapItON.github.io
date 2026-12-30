import fs from 'node:fs/promises';
const sources=JSON.parse(await fs.readFile('data/library-expansion-imports.json','utf8'));
const requested=process.argv.slice(2);
for(const key of requested)if(!sources.some(x=>x.key===key))throw new Error(`Unknown library source ${key}`);
for(const source of sources.filter(x=>!requested.length||requested.includes(x.key))){
 const url=new URL(source.url+'/query');url.search=new URLSearchParams({where:source.where,outFields:source.outFields.join(','),outSR:'4326',returnGeometry:'true',f:'geojson'});
 const response=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw new Error(`${source.key}: HTTP ${response.status}`);
 const data=await response.json();
 if(data.type!=='FeatureCollection'||data.features?.length!==source.expectedFeatures||data.exceededTransferLimit||data.properties?.exceededTransferLimit){
  await fs.writeFile(`data/library-sources/${source.key}-pending.json`,JSON.stringify(data,null,2)+'\n');
  throw new Error(`Review changed or truncated library source ${source.key} before replacing the snapshot`);
 }
 await fs.writeFile(`data/library-sources/${source.file}`,JSON.stringify(data,null,2)+'\n');
 console.log(`${source.key}: saved ${data.features.length} source records; review operating status and changed fields before building.`);
}
