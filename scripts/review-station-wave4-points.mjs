import fs from 'node:fs';
const read=file=>JSON.parse(fs.readFileSync(`data/${file}`,'utf8'));
const file='station-expansion-wave4-draft.json';const groups=read(file);
const sources={
 perth:{file:'perth-wave4-civic.geojson',url:read('station-sources/perth-wave4-query.json').url,fields:['Full_AddNum','Full_Add','Unit','Inc_Muni']},
 westPerth:{file:'west-perth-wave4-address-review.geojson',url:read('station-sources/perth-wave4-query.json').url,fields:['Full_AddNum','Full_Add','Addtl_Loc','Inc_Muni']},
 middlesex:{file:'middlesex-wave4-civic.geojson',url:read('station-sources/middlesex-wave4-query.json').url,fields:['MUNNUMBER','STREET_NAM','STREET_TYP','FULLADDRES']},
 huron:{file:'huron-wave4-civic.geojson',url:read('station-sources/huron-wave4-query.json').url,fields:['FullAddress','StreetNumber','Mun','Status']},
 bruce:{file:'bruce-wave4-civic.geojson',url:read('station-sources/bruce-wave4-query.json').url,fields:['CivicAddress','Municipality','AddrNum','RoadName','Unit']},
};
// IDs were reviewed against the published address, community and physical municipality.
// Identical civic numbers on other streets/in other communities are not accepted.
const decisions={
 'North Perth':{atwood:['perth',534319],listowel:['perth',546991],monkton:['perth',534590]},
 'Perth East':{milverton:['perth',547446],sebringville:['perth',539805],shakespeare:['perth',533051]},
 'West Perth':{mitchell:['westPerth',548799]},
 'Adelaide-Metcalfe':{kerwood:['middlesex',29568]},
 'Lucan Biddulph':{lucan:['middlesex',27590],granton:['middlesex',27028]},
 'Middlesex Centre':{arva:['middlesex',1770],bryanston:['middlesex',2064],coldstream:['middlesex',3784],delaware:['middlesex',3079],ilderton:['middlesex',6377]},
 'North Middlesex':{parkhill:['middlesex',24786]},
 'Southwest Middlesex':{glencoe:['middlesex',14889],wardsville:['middlesex',14890]},
 'Strathroy-Caradoc':{'2':['middlesex',22861],'3':['middlesex',21589]},
 'Thames Centre':{'1':['middlesex',10131],'2':['middlesex',9605]},
 Newbury:{main:['middlesex',26882]},
 Bluewater:{bayfield:['huron',9072],brucefield:['huron',7433],hensall:['huron',6565],zurich:['huron',32882]},
 'South Huron':{exeter:['huron',1481],dashwood:['huron',1005]},
 'Huron East':{brussels:['huron',20759],ethel:['huron',30150],seaforth:['huron',19525]},
 'North Huron':{wingham:['huron',23871],blyth:['huron',35305]},
 Howick:{gorrie:['huron',22731]},Goderich:{main:['huron',10279]},'Central Huron':{clinton:['huron',15016]},
 'Arran-Elderslie':{'90':['bruce',11933],'80':['bruce',12927],'70':['bruce',13859]},
 Brockton:{walkerton:['bruce',16705],elmwood:['bruce',15893]},
 'Huron-Kinloss':{lucknow:['bruce',810],ripley:['bruce',24933]},
 Kincardine:{'11':['bruce',30753],'12':['bruce',29258]},
 'Northern Bruce Peninsula':{'10':['bruce',35875],'20':['bruce',33194]},
 'Saugeen Shores':{southampton:['bruce',41305],'port-elgin':['bruce',37886]},
 'South Bruce':{'170':['bruce',20338],'180':['bruce',19249]},
 'South Bruce Peninsula':{'30':['bruce',8799],'40':['bruce',5445]},
};
for(const group of groups){
 if(group.city==='West Perth'){
  group.stations[0].address='170 Wellington Street';
  group.reviewNote='The department web page gives 160 Wellington Street, but the municipal 2025 Spring Newsletter explicitly distinguishes the municipal office at 160 from the firehall at 170. Current county NG911 records identify 170 as West Perth Fire Department and 160 as West Perth Municipal Office. Publish the physical hall at 170, consistent with the municipal facility report.';
  group.reviewSources=['https://www.westperth.com/media/vzbiex2l/2025-spring-newsletter.pdf'];
 }
 for(const record of group.stations){const decision=decisions[group.city]?.[record.number];if(!decision)continue;
  const [key,id]=decision,spec=sources[key];const matches=read(`station-sources/${spec.file}`).features.filter(x=>x.id===id);if(matches.length!==1||matches[0].geometry?.type!=='Point')throw new Error(`Review ${group.city}/${record.number}`);
  const feature=matches[0];const municipality=feature.properties.Inc_Muni??feature.properties.Mun??feature.properties.Municipality;
  if(municipality&&municipality!==group.city)throw new Error(`Physical municipality mismatch ${group.city}/${record.number}: ${municipality}`);
  record.point={file:spec.file,id,expectedProperties:Object.fromEntries(spec.fields.map(field=>[field,feature.properties[field]]))};
  record.coordinateSource=spec.url;record.coordinatePrecision='address';
 }
}
fs.writeFileSync(`data/${file}`,JSON.stringify(groups,null,2)+'\n');
console.log(JSON.stringify({stations:groups.reduce((n,x)=>n+x.stations.length,0),pendingPins:groups.flatMap(x=>x.stations.filter(s=>!s.point).map(s=>({city:x.city,number:s.number,address:s.address})))},null,2));
