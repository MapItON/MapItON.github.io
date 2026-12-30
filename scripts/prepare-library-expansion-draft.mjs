import fs from 'node:fs';
const read=file=>JSON.parse(fs.readFileSync(`data/${file}`,'utf8'));
const sources=read('library-roster-sources.json');
const cityNames={hamilton:'Hamilton',mississauga:'Mississauga',brampton:'Brampton',caledon:'Caledon',burlington:'Burlington',oakville:'Oakville',milton:'Milton','halton-hills':'Halton Hills',ottawa:'Ottawa',kitchener:'Kitchener',waterloo:'Waterloo',cambridge:'Cambridge'};
const hamiltonPoints={'3':3,'4':4,'5':5,'8':10,'9':7,'10':8,'12':9,'13':1,'15':11,'17':12,'18':13,'19':14,'20':15,'21':16,'22':17,'23':18,'24':19,'25':20,'28':22,'29':23,'69':2};
const mississaugaNames=['burnhamthorpe','churchill-meadows','clarkson','cooksville','courtneypark','erin-meadows','frank-mckechnie','hazel-mccallion-central','lakeview','lorne-park','malton','meadowvale','mississauga-valley','port-credit','sheridan','streetsville','woodlands'];
const bramptonPoints={'four-corners-branch-library':2,'mount-pleasant-village-branch-library':83,'gore-meadows-branch-library':85,'cyril-clark-branch-library':95,'south-fletcher-s-branch-library':112};
const caledonPoints={'albion-bolton-branch-ab':633,'alton-branch-alt':631,'caledon-village-branch-cv':632,'inglewood-branch-ing':630,'margaret-dunn-valleywood-collaboration-studio-mdv':628};
const waterlooPoints={kitchener:{'central-library':12,'country-hills-library':67,'forest-heights-library':11,'grand-river-stanley-park-library':16,'pioneer-park-library':15,'southwest-library':69},waterloo:{'main-library':13,'mccormick-branch-temporarily-closed-pop-up-library-now-open':14,'john-m-harper-branch':68,'eastside-branch':70},cambridge:{'queen-s-square':18,preston:19,hespeler:17,'clemens-mill':20},'waterloo-region':{'ayr-branch':1,'baden-branch':2,'bloomingdale-branch':3,'elmira-branch':4,'linwood-branch':5,'new-hamburg-branch':7,'st-clements-branch':8,'st-jacobs-branch':9,'wellesley-branch':10,'breslau-branch':71}};
const regionalCities={'ayr-branch':'North Dumfries','clyde-satellite-branch':'North Dumfries','baden-branch':'Wilmot','new-dundee-branch':'Wilmot','new-hamburg-branch':'Wilmot','bloomingdale-branch':'Woolwich','breslau-branch':'Woolwich','elmira-branch':'Woolwich','st-jacobs-branch':'Woolwich','linwood-branch':'Wellesley','st-clements-branch':'Wellesley','wellesley-branch':'Wellesley'};
const civicPoints={'lib-brampton-chinguacousy-branch-library':360043,'lib-brampton-claireville-branch-library':368904,'lib-brampton-south-west-branch-library':268842,'lib-brampton-springdale-branch-library':385485,'lib-caledon-caledon-east-branch-ce':394013,'lib-caledon-southfields-village-branch-sfv':33904};
const pointFields={hamilton:['NAME','ADDRESS','COMMUNITY'],mississauga:['LANDMARKNAME','STNO','STNAME','SUFFIX','POSTDIR','CITY','SERVSTAT'],brampton:['FACILITY_NAME','ADDRESS','STATUS'],peel:['LM_NAME','STR_ADDR','MUN'],waterloo:['Name','Municipality','Address','Organization','IN_RMW']};
const groups=[];
for(const source of sources){
 const directory=read(`library-sources/${source.key}-directory-candidates.json`);
 const branches=[];
 for(const item of directory.records){
  if(source.key==='mississauga'&&item.id==='south-common-library')continue;
  if(source.key==='caledon'&&item.id==='belfountain-holds-lockers')continue;
  if(source.key==='oakville'&&!['45','46','47','48','53','58','59'].includes(item.id))continue;
  const record={id:`lib-${source.key}-${item.id}`,name:/\blibrary\b/i.test(item.name)?item.name:`${item.name.replace(/\s+Branch$/i,'')} Library`,
   address:item.address,city:source.key==='waterloo-region'?regionalCities[item.id]:cityNames[source.key],locality:item.locality??cityNames[source.key],website:item.website,
   directory:{file:`${source.key}-directory-candidates.json`,id:item.id,expectedProperties:{name:item.name,address:item.address,website:item.website}}};
  if(source.key==='caledon'){
   record.name=item.name.replace(/\s*\([A-Z]+\)$/,'').replace(/ village branch/i,' Village Branch');
   if(!/studio|library/i.test(record.name))record.name=record.name.replace(/\s+Branch$/,'')+' Library';
   record.locality=item.id.startsWith('albion-bolton')?'Bolton':item.id.startsWith('southfields')?'Southfields Village':item.id.startsWith('alton')?'Alton':item.id.startsWith('inglewood')?'Inglewood':item.id.startsWith('caledon-east')?'Caledon East':item.id.startsWith('caledon-village')?'Caledon Village':'Caledon';
   if(item.id.startsWith('margaret-dunn'))record.locationNote='Public library collaboration studio. Check the official page for available facilities and services.';
   if(item.id==='caledon-village-branch-cv')record.locationNote='Renovation closure announced for 4 January to July 2027. Check the official page before visiting.';
  }
  if(source.key==='waterloo-region'){
   record.locality=item.name.replace(/ (Satellite )?Branch$/,'').replace(/^St /,'St. ');
   record.name=record.locality+' Library';
   if(item.id==='clyde-satellite-branch'){record.name='Clyde Satellite Library';record.locationNote='Satellite branch at Clyde and Scott’s Women’s Institute. Opens on scheduled dates; check the official branch page.';}
  }
  if(source.key==='waterloo'&&item.id.startsWith('mccormick')){
   record.id='lib-waterloo-mccormick';record.name='McCormick Pop-Up Library';record.locationNote='Temporary service at Albert McCormick Community Centre while the branch is renovated. Check the official page for access and hours.';
  }
  if(source.key==='mississauga'&&item.id==='south-common-pop-up-library')record.locationNote='Temporary South Common Library service at 2150 Burnhamthorpe Road West while the permanent branch is renovated.';
  let key,pointId;
  if(source.key==='hamilton'){key='hamilton';pointId=hamiltonPoints[item.id];}
  if(source.key==='mississauga'){const i=mississaugaNames.indexOf(item.id.replace(/-library$/,''));if(i>=0){key='mississauga';pointId=778+i;}}
  if(source.key==='brampton'){key='brampton';pointId=bramptonPoints[item.id];}
  if(source.key==='caledon'){key='peel';pointId=caledonPoints[item.id];}
  if(waterlooPoints[source.key]){key='waterloo';pointId=waterlooPoints[source.key][item.id];}
  if(pointId!==undefined){
   const file=`${key}-candidates.geojson`,matches=read(`library-sources/${file}`).features.filter(x=>String(x.id)===String(pointId));
   if(matches.length!==1)throw new Error(`Missing library point ${key}/${pointId}`);
   const point=matches[0];
   record.point={file,id:pointId,expectedProperties:Object.fromEntries(pointFields[key].map(k=>[k,point.properties[k]]))};
   record.coordinateSource=read(`library-sources/${key}-query.json`).url;record.coordinatePrecision='mapped';
  }else if(source.key==='ottawa'||(source.key==='hamilton'&&['7','26','70'].includes(item.id))){
   if(source.key==='hamilton'&&item.sourceGeocoded!==false)throw new Error('Review geocoded Hamilton replacement point');
   record.coordinatesFromDirectory=true;record.coordinateSource=source.url;record.coordinatePrecision='mapped';
  }
  if(civicPoints[record.id]){
   const feature=read('library-sources/peel-civic-candidates.geojson').features.find(x=>x.id===civicPoints[record.id]);
   if(!feature||feature.properties.MUNICIPALITY!==record.city||feature.properties.UNIT_IDENTIFIER!==null)throw new Error(`Review civic property ${record.id}`);
   record.point={file:'peel-civic-candidates.geojson',id:feature.id,expectedProperties:Object.fromEntries(['STREETNUM','STREETNAME','STREETTYPE','STREETDIRECTION','MUNICIPALITY','UNIT_IDENTIFIER'].map(k=>[k,feature.properties[k]]))};
   record.coordinateSource=read('library-sources/peel-civic-query.json').url;record.coordinatePrecision='address';
  }
  if(source.key==='waterloo-region'&&item.id==='bloomingdale-branch')record.coordinatePrecision='address';
  if(record.id==='lib-oakville-53')record.geocodeQuery='Sixteen Mile Branch Library, Oakville, Ontario';
  if(record.id==='lib-milton-sherwood-branch')record.geocodeQuery='Sherwood Branch Library, Milton, Ontario';
  if(record.id==='lib-milton-main-library')record.geocodeQuery='Milton Public Library Main, Milton, Ontario';
  if(!record.city||!record.locality)throw new Error(`Review physical municipality ${record.id}`);
  branches.push(record);
 }
 if(branches.length!==source.expectedLocations)throw new Error(`Review ${source.key} count: ${branches.length} versus ${source.expectedLocations}`);
 groups.push({key:source.key,system:source.system,area:source.area,source:source.url,reviewedOn:'2026-12-30',expectedLocations:source.expectedLocations,branches});
}
fs.writeFileSync('data/library-expansion-draft.json',JSON.stringify(groups,null,2)+'\n');
console.log(JSON.stringify({systems:groups.length,locations:groups.reduce((n,x)=>n+x.branches.length,0),pendingPins:groups.flatMap(g=>g.branches.filter(x=>!x.point&&!x.coordinatesFromDirectory).map(x=>({id:x.id,address:x.address,city:x.city,locality:x.locality})))},null,2));
