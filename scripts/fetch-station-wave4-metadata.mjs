import fs from 'node:fs/promises';
const sources=[
 ['perth','57ce9ab7b1914314ba4918c7725122c5','https://services3.arcgis.com/FkQ7EeWcZFoXIXH7/arcgis/rest/services/NG911_Addresses_and_Roads_Public_View/FeatureServer'],
 ['middlesex','0da3371f31b5478783e9406dc2ffd83d','https://services.arcgis.com/vhh9rYcMiBEBPGYb/arcgis/rest/services/mc_address/FeatureServer'],
 ['huron','55ae362c840344cdb3422d496db10d64','https://services1.arcgis.com/Nl1VlZHemqspPW1n/arcgis/rest/services/Municipal_911_Address/FeatureServer'],
 ['bruce','40dc1f4ccdd542f7b42f54e46a04c28b','https://maps.brucecounty.on.ca/arcgisserver/rest/services/public/bruce_open_data/MapServer'],
];
async function get(url){const r=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!r.ok)throw new Error(`HTTP ${r.status}`);const d=await r.json();if(d.error)throw new Error(JSON.stringify(d.error));return d;}
const results=await Promise.allSettled(sources.map(async([key,item,url])=>{
 const [metadata,service]=await Promise.all([get(`https://www.arcgis.com/sharing/rest/content/items/${item}?f=json`),get(url+'?f=json')]);
 await fs.writeFile(`data/station-sources/${key}-wave4-metadata.json`,JSON.stringify({metadata,service},null,2)+'\n');
 return {key,url,title:metadata.title,licenseInfo:metadata.licenseInfo,description:metadata.description,layers:service.layers};
}));
const data=results.map((r,i)=>r.status==='fulfilled'?r.value:{key:sources[i][0],error:String(r.reason)});
await fs.writeFile('data/station-sources/wave4-source-catalogue.json',JSON.stringify(data,null,2)+'\n');for(const item of data)console.log(JSON.stringify(item));
