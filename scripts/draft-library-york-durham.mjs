import fs from 'node:fs';
const read=file=>JSON.parse(fs.readFileSync(`data/${file}`,'utf8'));
const sources=read('library-york-durham-sources.json');
const expected={vaughan:[13,13],markham:[8,8],'richmond-hill':[4,4],aurora:[2,1],newmarket:[1,1],king:[4,3],georgina:[4,4],'east-gwillimbury':[4,3],'whitchurch-stouffville':[1,1],ajax:[5,4],pickering:[5,4],whitby:[3,3],oshawa:[5,4],clarington:[4,4],scugog:[1,1],uxbridge:[2,2],brock:[3,3]};
const exclusions={aurora:{SARC:'Self-serve book-vending kiosk, not a library branch.'},king:{ansnorveldt:'Current directory describes self-service pickup and returns only.'},'east-gwillimbury':{'east-gwillimbury-sports-complex-library-locker':'Pickup locker only.'},ajax:{'novelbranch-book-vending':'Book-vending kiosk only.'},pickering:{7:'Ovee is the mobile library; no fixed public branch address.'},oshawa:{KIOSK_1:'Book-vending kiosk only.'}};
const notes={
 'lib-vaughan-14':'Public library inside Cortellucci Vaughan Hospital, serving the local community as well as patients, staff and caregivers. Paid hospital parking is available.',
 'lib-georgina-discovery-branch':'Located in the Multi-Use Recreation Complex (MURC).',
 'lib-east-gwillimbury-queensville-branch':'Inside the Health and Active Living Plaza. The pin follows the building address in the library’s published directions.',
 'lib-ajax-audley-branch':'Inside Audley Recreation Centre.',
 'lib-ajax-mclean-branch-makerspace':'Inside McLean Community Centre; includes the library makerspace.',
 'lib-ajax-grandview-kids-express-branch':'Inside the Grandview Kids Jerry Coughlan Building. Primarily self-service, with a limited browsing collection. Check the official library page or call before visiting.',
 'lib-pickering-8':'Inside Dorsay Community Centre; includes self-checkout and holds lockers. Check the official library page for access and hours.',
};
const geocodeQueries={
 'lib-richmond-hill-l39861':'Richmond Hill Public Library Central Branch, Richmond Hill, Ontario',
 'lib-richmond-hill-l41987':'Oak Ridges Library, Richmond Hill, Ontario',
 'lib-east-gwillimbury-queensville-branch':'East Gwillimbury Health and Active Living Plaza, Queensville, Ontario',
 'lib-clarington-orono-library':'127 Church Street, Orono, Ontario',
 'lib-uxbridge-zephyr-public-library':'Zephyr Public Library, Zephyr, Ontario',
};
const groups=sources.map(spec=>{
 const records=read(`library-sources/${spec.key}-directory-candidates.json`).records;
 if(records.length!==expected[spec.key][0])throw new Error(`Review new directory count: ${spec.key}`);
 const group={key:spec.key,system:spec.system,area:spec.area,source:spec.url,reviewedOn:'2026-12-30',expectedLocations:expected[spec.key][1],expectedSourceRecords:records.length,branches:[]};
 for(const row of records){
  if(exclusions[spec.key]?.[row.id])continue;
  const id=`lib-${spec.key}-${row.id.toLowerCase().replaceAll('_','-')}`;
  const branch={id,name:row.name,address:row.address,city:spec.city,locality:row.locality||spec.city,website:row.website,directory:{file:`${spec.key}-directory-candidates.json`,id:row.id,expectedProperties:{name:row.name,address:row.address,website:row.website}}};
  if(!branch.address)throw new Error(`Missing branch address ${id}`);
  if(spec.key==='king')branch.name+=' Library';
  if(id==='lib-markham-tc')branch.name='Thornhill Community Centre Branch';
  if(id==='lib-oshawa-mclaughlin')branch.address='65 Debwewin Miikan';
  if(notes[id])branch.locationNote=notes[id];
  if(geocodeQueries[id])branch.geocodeQuery=geocodeQueries[id];
  if(row.coordinates){branch.coordinatesFromDirectory=true;branch.coordinateSource=spec.url;branch.coordinatePrecision='mapped';branch.expectedCoordinates=row.coordinates;}
  if(spec.key==='vaughan'){
   const points=read('library-sources/vaughan-candidates.geojson').features.filter(p=>p.properties.MORE_INFO?.split('/').at(-1)===row.id);
   if(points.length>1)throw new Error(`Duplicate Vaughan map match ${id}`);
   if(points.length===1){
    const p=points[0],fields=['FACILITYNAME','STREETNUMBER','STREETNAME','STREETSUFFIX','MORE_INFO','RETIRED'];
    if(p.properties.RETIRED)throw new Error(`Retired Vaughan location ${id}`);
    if(Number.parseInt(row.address)!==p.properties.STREETNUMBER)throw new Error(`Vaughan civic number changed ${id}`);
    branch.point={file:'vaughan-candidates.geojson',id:p.id,expectedProperties:Object.fromEntries(fields.map(k=>[k,p.properties[k]]))};
    branch.coordinateSource=read('library-sources/vaughan-query.json').url;branch.coordinatePrecision='mapped';branch.expectedCoordinates=p.geometry.coordinates.slice(0,2);
   }
  }
  if(id==='lib-east-gwillimbury-queensville-branch'){
   const p=read('library-sources/queensville-published-directions.geojson').features[0];
   branch.point={file:'queensville-published-directions.geojson',id:p.id,expectedProperties:{name:p.properties.name,address:p.properties.address,municipality:p.properties.municipality,facility:p.properties.facility}};
   branch.coordinateSource='https://maps.app.goo.gl/EogCN1mofwpNkqGS7';branch.coordinatePrecision='address';branch.expectedCoordinates=p.geometry.coordinates;
  }
  group.branches.push(branch);
 }
 if(group.branches.length!==group.expectedLocations)throw new Error(`Review included branch count: ${spec.key}`);
 return group;
});
fs.writeFileSync('data/library-york-durham-draft.json',JSON.stringify(groups,null,2)+'\n');
fs.writeFileSync('data/library-york-durham-exclusions.json',JSON.stringify(exclusions,null,2)+'\n');
console.log(JSON.stringify({systems:groups.length,locations:groups.reduce((n,g)=>n+g.branches.length,0),addressPinsNeeded:groups.flatMap(g=>g.branches).filter(b=>!b.point&&!b.coordinatesFromDirectory).map(b=>({id:b.id,address:b.address,locality:b.locality}))},null,2));
