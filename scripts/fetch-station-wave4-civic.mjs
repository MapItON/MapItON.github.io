import fs from 'node:fs/promises';
const groups=JSON.parse(await fs.readFile('data/station-expansion-wave4-draft.json','utf8'));
const catalogue=JSON.parse(await fs.readFile('data/station-sources/wave4-source-catalogue.json','utf8'));
const config={
 Perth:{key:'perth',layer:0,number:'Full_AddNum',street:'Full_Add',fields:['OBJECTID','Full_AddNum','Full_Add','Unit','Longitude','Latitude','Addtl_Loc','Inc_Muni']},
 Middlesex:{key:'middlesex',layer:0,number:'MUNNUMBER',street:'FULLADDRES',fields:['OBJECTID_12','MUNNUMBER','STREET_NAM','STREET_TYP','FULLADDRES']},
 Huron:{key:'huron',layer:0,number:'StreetNumber',street:'FullAddress',fields:['OBJECTID','FullAddress','StreetNumber','StreetName','Mun','FullAddress_Mun','Status']},
 Bruce:{key:'bruce',layer:3,number:'AddrNum',street:'CivicAddress',fields:['OBJECTID','CivicAddress','Municipality','AddrNum','RoadName','Unit']},
};
for(const [area,spec] of Object.entries(config)) {
 if(process.argv.length>2&&!process.argv.slice(2).includes(spec.key))continue;
 const selected=groups.filter(x=>x.area===area).flatMap(x=>x.stations);if(!selected.length)continue;
 const source=catalogue.find(x=>x.key===spec.key);if(!source?.url)throw new Error(`Missing source ${area}`);
 const where=[...new Set(selected.map(item=>`(${spec.number}='${item.address.match(/^\d+/)?.[0]}' AND UPPER(${spec.street}) LIKE '%${item.addressKeyword.replaceAll("'","''")}%')`))].join(' OR ');
 const base=`${source.url}/${spec.layer}`;const url=new URL(base+'/query');url.search=new URLSearchParams({where,outFields:spec.fields.join(','),outSR:'4326',returnGeometry:'true',f:'geojson'});
 const response=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw new Error(`${area} HTTP ${response.status}`);const data=await response.json();
 if(data.error||data.exceededTransferLimit||data.properties?.exceededTransferLimit||data.type!=='FeatureCollection')throw new Error(`${area}: ${JSON.stringify(data.error??'incomplete query')}`);
 await fs.writeFile(`data/station-sources/${spec.key}-wave4-civic.geojson`,JSON.stringify(data,null,2)+'\n');
 await fs.writeFile(`data/station-sources/${spec.key}-wave4-query.json`,JSON.stringify({url:base,where,outFields:spec.fields,expectedFeatures:data.features.length,fetchedOn:'2026-12-29'},null,2)+'\n');
 console.log(JSON.stringify({area,features:data.features.map(({id,properties,geometry})=>({id,properties,coordinates:geometry?.coordinates}))}));
}
