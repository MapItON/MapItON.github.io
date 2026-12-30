import fs from 'node:fs/promises';
const sources=[
 ['hamilton','6a731296567441b28d85d8c9c2713421','https://services.arcgis.com/rYz782eMbySr2srL/arcgis/rest/services/Libraries/FeatureServer'],
 ['brampton','503bf988a9e24ca6868c4e107a57ec31','https://services3.arcgis.com/rl7ACuZkiFsmDA2g/arcgis/rest/services/Libraries/FeatureServer'],
 ['mississauga','0ef6b00cb09546caa8e9325787916a9a','https://services6.arcgis.com/hM5ymMLbxIyWTjn2/arcgis/rest/services/CITY_POI/FeatureServer'],
 ['peel','2c53a937c0494c2786f01b75d4339f0c','https://services6.arcgis.com/ONZht79c8QWuX759/arcgis/rest/services/Points_of_Interest/FeatureServer'],
 ['burlington','e0b601aeb7e148fba9c9cd48c444d25a','https://mapping.burlington.ca/arcgisweb/rest/services/COB/Municipal_Services/MapServer/1'],
 ['milton','e46b57d9755d4d34ab4beb2b9aa1de28','https://thvs-gisextweb2.milton.ca/tomextweb/rest/services/Datasets/Town_Facilities/MapServer'],
 ['ottawa','a5649df290ce476db96fef45f7df77ab','https://services.arcgis.com/G6F8XLCl5KtAlZ2G/arcgis/rest/services/Ottawa_Public_Library_Locations_2024/FeatureServer'],
 ['waterloo','e20e47591d41407e95f85d73e9b90322','https://utility.arcgis.com/usrsvcs/servers/e20e47591d41407e95f85d73e9b90322/rest/services/OpenData/OpenData/MapServer/0'],
 ['vaughan','765e66b639d5498898289c823479a806','https://services2.arcgis.com/9LnN9037wYhPG904/arcgis/rest/services/Library/FeatureServer'],
];
await fs.mkdir('data/library-sources',{recursive:true});
async function get(url){const response=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw new Error(`${response.status} ${url}`);const data=await response.json();if(data.error)throw new Error(JSON.stringify(data.error));return data;}
const results=await Promise.allSettled(sources.map(async([key,item,url])=>{
 const [metadata,service]=await Promise.all([get(`https://www.arcgis.com/sharing/rest/content/items/${item}?f=json`),get(url+'?f=json')]);
 await fs.writeFile(`data/library-sources/${key}-metadata.json`,JSON.stringify({metadata,service},null,2)+'\n');
 return {key,item,url,title:metadata.title,owner:metadata.owner,licenseInfo:metadata.licenseInfo,layers:service.layers,fields:service.fields?.map(({name,type})=>({name,type}))};
}));
const data=results.map((r,i)=>r.status==='fulfilled'?r.value:{key:sources[i][0],error:String(r.reason)});
await fs.writeFile('data/library-sources/source-catalogue.json',JSON.stringify(data,null,2)+'\n');
for(const entry of data)console.log(JSON.stringify({...entry,licenseInfo:entry.licenseInfo?.replace(/<[^>]+>/g,'').slice(0,280)}));
