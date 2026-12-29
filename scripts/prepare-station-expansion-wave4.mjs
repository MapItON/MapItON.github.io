import fs from 'node:fs';
import {stationKey} from './reviewed-station-expansion.mjs';
const read=file=>JSON.parse(fs.readFileSync(`data/${file}`,'utf8'));
const write=(file,data)=>fs.writeFileSync(`data/${file}`,JSON.stringify(data,null,2)+'\n');
const draft=read('station-expansion-wave4-draft.json');
const candidates=read('station-sources/wave4-address-candidates.json');
// Explicit address/venue review decisions. Never accept a geocoder's first result automatically.
const selections={
 'stratford-1':['nominatim','Stratford Fire Department, 388, Erie Street'],
 'stratford-2':['nominatim','Fire Station Number Two, 44, McCarthy Road West'],
 'st-marys-main':['nominatim','172, James Street South, St. Marys'],
 'north-middlesex-ailsa-craig':['nominatim','North Middlesex Fire Department - Ailsa Craig Station, 159, William Street'],
};
const ready=draft.filter(x=>x.city!=='Strathroy-Caradoc');
const pending=draft.filter(x=>x.city==='Strathroy-Caradoc');
for(const group of pending)group.reviewNote='Do not publish until Station 1 is reconciled: the current municipal page and county directory give 220 East Centre Street, while the municipal facility report and 2023 insurance recognition record give 23 Zimmerman Street. NRCan returns 220 Front Street East for both Centre Street query variants; that different street is rejected. Mount Brydges also differs between 688 on the current page and 686 in the historical facility report. Keep all three draft stations pending rather than claim a complete reviewed municipality.';
const geocodes=read('station-expansion-geocodes.json');
for(const group of ready)for(const record of group.stations){
 if(group.city==='Brockton'&&record.number==='elmwood')record.operator='Elmwood Fire Department (Brockton and West Grey)';
 if(record.point)continue;
 const id=stationKey(group.city,record.number),[key,name]=selections[id]??[];
 const lookup=candidates[id]?.[key];
 const matches=lookup?.candidates.filter(x=>x.name===name&&x.province==='Ontario')??[];
 if(matches.length!==1)throw new Error(`Unreviewed or changed address pin: ${id}`);
 geocodes[id]={address:record.address,accepted:true,query:lookup.query,result:matches[0],reviewedOn:group.reviewedOn,
 reviewNote:'Explicitly reviewed the civic number, street, direction, municipality and returned address/venue against the official municipal station list. Label as an address-based pin; directions use the municipal address.'};
}
const replaced=new Set(ready.map(x=>`${x.area}|${x.city}`));
const reviewed=read('station-expansion-reviewed.json').filter(x=>!replaced.has(`${x.area}|${x.city}`));
const coverage=read('coverage-reviewed.json').filter(x=>!replaced.has(`${x.area}|${x.city}`));
// Research-only lookup hints do not belong in the accepted station manifest.
reviewed.push(...ready.map(group=>({...group,stations:group.stations.map(({addressKeyword,geocodeQuery,...record})=>record)})));
coverage.push(...ready.map(({city,area,areaLabel,source,reviewedOn,stations})=>({city,area,areaLabel,source,reviewedOn,expectedStations:stations.length})));
const notes=read('station-expansion-review-notes.json');
for(const group of [...ready,...pending].filter(x=>x.reviewNote)){
 const note={municipality:group.city,area:group.area,reviewedOn:group.reviewedOn,note:group.reviewNote,sources:[group.source,...(group.reviewSources??[])]};
 const index=notes.findIndex(x=>x.municipality===note.municipality&&x.area===note.area);
 if(index<0)notes.push(note);else notes[index]=note;
}
const westGreyNote=notes.find(x=>x.municipality==='West Grey'&&x.area==='Grey');
if(westGreyNote){westGreyNote.note='West Grey participates in the joint Elmwood Fire Department. The Bruce County civic record places 25 Dirstien Street South in Brockton, matching Brockton’s published Elmwood hall address (Dirstein spelling). The shared physical hall is published once under Brockton, separately from West Grey’s three physical halls.';westGreyNote.reviewedOn='2026-12-29';westGreyNote.sources=[...new Set([...westGreyNote.sources,'https://www.brockton.ca/living-here/about-brockton/communities/elmwood/','https://maps.brucecounty.on.ca/arcgisserver/rest/services/public/bruce_open_data/MapServer/3'])];}
const westGreyGroup=reviewed.find(x=>x.city==='West Grey'&&x.area==='Grey');
if(westGreyGroup&&westGreyNote)westGreyGroup.reviewNote=westGreyNote.note;
// Register the exact filtered source queries, including rejected address candidates.
const imports=read('station-expansion-imports.json');
for(const key of ['perth','middlesex','huron','bruce']){
 const query=read(`station-sources/${key}-wave4-query.json`);
 const spec={key:`${key}-county-civic-stations`,file:`${key}-wave4-civic.geojson`,url:query.url,where:query.where,outFields:query.outFields,expectedFeatures:query.expectedFeatures};
 const index=imports.findIndex(x=>x.key===spec.key);if(index<0)imports.push(spec);else imports[index]=spec;
}
const westPerth={key:'west-perth-civic-hall',file:'west-perth-wave4-address-review.geojson',url:read('station-sources/perth-wave4-query.json').url,
 where:'OBJECTID=548799',outFields:['OBJECTID','Full_AddNum','Full_Add','Unit','Longitude','Latitude','Addtl_Loc','Inc_Muni'],expectedFeatures:1};
const westPerthIndex=imports.findIndex(x=>x.key===westPerth.key);if(westPerthIndex<0)imports.push(westPerth);else imports[westPerthIndex]=westPerth;
write('station-expansion-geocodes.json',geocodes);
write('station-expansion-reviewed.json',reviewed);
write('coverage-reviewed.json',coverage);
write('station-expansion-review-notes.json',notes);
write('station-expansion-imports.json',imports);
write('station-expansion-wave4-pending.json',pending);
write('station-expansion-wave4-summary.json',ready.map(({city,area,source,stations,reviewNote})=>({city,area,source,stations:stations.length,...(reviewNote?{reviewNote}:{})})));
console.log(JSON.stringify({addedStations:ready.reduce((n,x)=>n+x.stations.length,0),municipalities:ready.length,pending:pending.map(x=>x.city)},null,2));
