import fs from 'node:fs/promises';
const catalogue=JSON.parse(await fs.readFile('data/library-sources/source-catalogue.json','utf8'));
const layers={hamilton:1,brampton:0,mississauga:0,peel:0,ottawa:0,vaughan:0};
const queries={
 hamilton:{fields:['OBJECTID','NAME','ADDRESS','COMMUNITY']},
 brampton:{fields:['OBJECTID','ID','FACILITY_NAME','ADDRESS','TYPE','STATUS','AGENCY']},
 mississauga:{where:"UPPER(TYPEDESC) LIKE '%LIBRA%' OR LANDMARKTYPE LIKE '%LIB%'",fields:['OBJECTID','LANDMARKTYPE','TYPEDESC','LANDMARKNAME','LANDMARKWEBSITE','STNO','STNAME','SUFFIX','POSTDIR','STSUB','CITY','SERVSTAT']},
 peel:{where:"LM_TYPE='Library'",fields:['OBJECTID','LM_ID','LM_NAME','STR_ADDR','MUN','POSTAL','WEBSITE','UPDATED']},
 burlington:{fields:['OBJECTID','NAME','FULLADDR','ADDRESS','AGENCYURL']},
 ottawa:{fields:['ObjectId2','Name','Acronym','Street_Address','City','Province','Postal_Code','F_LATITUDE','F_LONGITUDE','F_Precision']},
 waterloo:{fields:['OBJECTID','Name','Municipality','Address','Organization','Website','IN_RMW']},
 vaughan:{fields:['OBJECTID','FACILITYNAME','STREETNUMBER','STREETNAME','STREETSUFFIX','POSTALCODE','RETIRED','FACILITYID','MORE_INFO']},
};
const requested=process.argv.slice(2);
for(const source of catalogue.filter(x=>!x.error&&(!requested.length||requested.includes(x.key)))){
 const base=source.fields?source.url:`${source.url}/${layers[source.key]}`;
 const response=await fetch(base+'?f=json',{signal:AbortSignal.timeout(20000)});if(!response.ok)throw new Error(`${source.key}: ${response.status}`);
 const schema=await response.json();if(schema.error)throw new Error(JSON.stringify(schema.error));
 await fs.writeFile(`data/library-sources/${source.key}-schema.json`,JSON.stringify(schema,null,2)+'\n');
 const query=queries[source.key],where=query.where??'1=1';
 const url=new URL(base+'/query');url.search=new URLSearchParams({where,outFields:query.fields.join(','),outSR:'4326',returnGeometry:'true',f:'geojson'});
 const dataResponse=await fetch(url,{signal:AbortSignal.timeout(20000)});if(!dataResponse.ok)throw new Error(`${source.key}: ${dataResponse.status}`);
 const data=await dataResponse.json();if(data.type!=='FeatureCollection'||!data.features?.length||data.exceededTransferLimit||data.properties?.exceededTransferLimit)throw new Error(`Invalid/truncated ${source.key} candidates: ${JSON.stringify(data.error)}`);
 await fs.writeFile(`data/library-sources/${source.key}-candidates.geojson`,JSON.stringify(data,null,2)+'\n');
 await fs.writeFile(`data/library-sources/${source.key}-query.json`,JSON.stringify({key:source.key,url:base,where,outFields:query.fields,expectedFeatures:data.features.length},null,2)+'\n');
 console.log(JSON.stringify({key:source.key,features:data.features.map(({id,properties,geometry})=>({id,properties,coordinates:geometry?.coordinates}))}));
}
