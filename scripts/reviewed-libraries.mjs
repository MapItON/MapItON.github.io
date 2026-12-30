import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=file=>JSON.parse(fs.readFileSync(path.join(root,'data',file),'utf8'));
export function reviewedLibraries(groups=read('library-expansion-reviewed.json'),geocodes=read('library-expansion-geocodes.json'),reviews=read('library-coverage-reviewed.json')){
 const cache=new Map(),libraries=[];
 function source(file){
  if(path.basename(file)!==file||!/^[-a-z0-9]+\.(json|geojson)$/.test(file))throw new Error(`Invalid library source path: ${file}`);
  if(!cache.has(file))cache.set(file,read(`library-sources/${file}`));return cache.get(file);
 }
 function sameFields(actual,expected){return expected&&Object.keys(expected).length&&Object.entries(expected).every(([key,value])=>actual[key]===value);}
 for(const group of groups){
  const review=reviews.find(x=>x.key===group.key);
  if(!review||review.system!==group.system||review.expectedLocations!==group.branches.length||review.reviewedOn!==group.reviewedOn||review.source!==group.source)throw new Error(`Library system review mismatch: ${group.key}`);
  for(const branch of group.branches){
   if(source(branch.directory.file).records.length!==group.expectedSourceRecords)throw new Error(`Library directory count changed; review ${group.key}`);
   const matches=source(branch.directory.file).records.filter(x=>String(x.id)===String(branch.directory.id));
   if(matches.length!==1||!sameFields(matches[0],branch.directory.expectedProperties))throw new Error(`Library directory changed; review ${branch.id}`);
   let coordinates,coordinatePrecision=branch.coordinatePrecision??'address',coordinateSource=branch.coordinateSource;
   if(branch.point){
    const point=source(branch.point.file).features.filter(x=>String(x.id)===String(branch.point.id));
    if(point.length!==1||point[0].geometry?.type!=='Point'||!sameFields(point[0].properties,branch.point.expectedProperties))throw new Error(`Library map source changed; review ${branch.id}`);
    const properties=point[0].properties;
    const municipality=properties.MUNICIPALITY??properties.MUN??properties.CITY??properties.Municipality;
    if(municipality&&municipality.trim().toLowerCase()!==branch.city.toLowerCase())throw new Error(`Library physical municipality mismatch: ${branch.id}`);
    coordinates=point[0].geometry.coordinates.slice(0,2);
   }else if(branch.coordinatesFromDirectory){
    coordinates=matches[0].coordinates;
   }else{
    const accepted=geocodes[branch.id];
    if(!accepted?.accepted||accepted.address!==branch.address||accepted.result.province!=='Ontario')throw new Error(`Unreviewed library address pin: ${branch.id}`);
    coordinates=[accepted.result.lng,accepted.result.lat];coordinatePrecision='address';
    coordinateSource=accepted.result.key==='nominatim'?'https://geolocator.api.geo.ca/ (OpenStreetMap source)':'https://geolocator.api.geo.ca/';
   }
   if(!Array.isArray(coordinates)||coordinates.length!==2||coordinates.some(x=>!Number.isFinite(x))||coordinates[0]<-96||coordinates[0]>-74||coordinates[1]<41||coordinates[1]>57)throw new Error(`Invalid Ontario library point: ${branch.id}`);
   if(branch.expectedCoordinates&&branch.expectedCoordinates.some((x,i)=>Math.abs(x-coordinates[i])>1e-9))throw new Error(`Library position changed; review ${branch.id}`);
   if(!branch.id||!branch.name||!branch.city||!branch.address||!branch.locality||!coordinateSource||!['mapped','address','approximate'].includes(coordinatePrecision))throw new Error(`Incomplete library: ${branch.id}`);
   for(const url of [branch.website,group.source])if(new URL(url).protocol!=='https:')throw new Error(`Invalid library link ${branch.id}`);
   libraries.push({id:branch.id,kind:'library',city:branch.city,area:group.area,system:group.system,name:branch.name,address:branch.address,locality:branch.locality,
    coordinates,website:branch.website,source:group.source,reviewedOn:group.reviewedOn,coordinatePrecision,coordinateSource,
    ...(branch.locationNote?{locationNote:branch.locationNote}:{})});
  }
 }
 if(new Set(libraries.map(x=>x.id)).size!==libraries.length)throw new Error('Duplicate reviewed library IDs');
 return libraries;
}
