import fs from 'node:fs';
import {reviewedLibraries} from './reviewed-libraries.mjs';
const read=file=>JSON.parse(fs.readFileSync(`data/${file}`,'utf8'));
const write=(file,data)=>fs.writeFileSync(`data/${file}`,JSON.stringify(data,null,2)+'\n');
const groups=read('library-expansion-draft.json'),candidates=read('library-sources/address-candidates.json');
for(const group of groups)group.expectedSourceRecords=read(`library-sources/${group.key}-directory-candidates.json`).records.length;
// Each expected result below was individually reviewed; this is never a first-result rule.
const selections={
 'lib-mississauga-south-common-pop-up-library':['nominatim','South Common Centre, 2150, Burnhamthorpe Road West'],
 'lib-burlington-central-branch':['nominatim','Burlington Public Library - Central Branch, 2331, New Street'],
 'lib-burlington-aldershot-branch':['locate','550 Plains Road East, City Of Burlington, Ontario'],
 'lib-burlington-alton-branch':['nominatim','Burlington Public Library - Alton Branch, 3040, Tim Dobbie Drive'],
 'lib-burlington-brant-hills-branch':['nominatim','2255, Brant Street, Burlington'],
 'lib-burlington-kilbride-branch':['nominatim','Burlington Public Library - Kilbride Branch, 6611, Panton Street'],
 'lib-burlington-new-appleby-branch':['nominatim','Burlington Public Library - New Appleby Branch, 5151, New Street'],
 'lib-burlington-tansley-woods-branch':['nominatim','Burlington Public Library - Tansley Woods Branch, 1996, Itabashi Way'],
 'lib-oakville-45':['nominatim','Oakville Public Library, 120, Navy Street'],
 'lib-oakville-46':['nominatim','Oakville Public Library - Clearview Branch, 2860, Kingsway Drive'],
 'lib-oakville-47':['locate','1415 3rd Line, Town Of Oakville, Ontario'],
 'lib-oakville-48':['nominatim','Oakville Public Library, 1051, Glenashton Drive'],
 'lib-oakville-53':['nominatim','Oakville Public Library - Sixteen Mile Branch, Neyagawa Boulevard, Oakville'],
 'lib-oakville-58':['nominatim','1070, McCraney Street East, Oakville'],
 'lib-oakville-59':['nominatim','Oakville Public Library - Woodside Branch, 1274, Rebecca Street'],
 'lib-milton-main-library':['locate','1010 Main Street East, Town Of Milton, Ontario'],
 'lib-milton-sherwood-branch':['nominatim','Milton Public Library - Sherwood Branch, Main Street West, Milton'],
 'lib-milton-beaty-branch':['nominatim','Milton Public Library - Beaty Branch, 945, Fourth Line'],
 'lib-halton-hills-georgetown-branch':['nominatim','Halton Hills Public Library - Georgetown Branch, 9, Church Street'],
 'lib-halton-hills-acton-branch':['nominatim','17, River Street, Acton'],
 'lib-cambridge-old-post-office':['nominatim','Cambridge Public Library - Old Post Office, 12, Water Street South'],
 'lib-waterloo-region-clyde-satellite-branch':['locate','1459 Sheffield Road, Township Of North Dumfries, Ontario'],
 'lib-waterloo-region-new-dundee-branch':['nominatim','1176, Queen Street, New Dundee'],
};
const geocodes={...read('library-expansion-geocodes.json')};
for(const group of groups)for(const branch of group.branches){
 if(branch.point){branch.expectedCoordinates=read(`library-sources/${branch.point.file}`).features.find(x=>String(x.id)===String(branch.point.id)).geometry.coordinates.slice(0,2);continue;}
 if(branch.coordinatesFromDirectory){branch.expectedCoordinates=read(`library-sources/${branch.directory.file}`).records.find(x=>x.id===branch.directory.id).coordinates;continue;}
 const [key,name]=selections[branch.id]??[];const lookup=candidates[branch.id]?.[key];
 const matches=lookup?.candidates.filter(x=>x.name===name&&x.province==='Ontario')??[];
 if(matches.length!==1||['City','Highway','Intersection'].includes(matches[0].category)||matches[0].tag?.includes('INTERPOLATED_CENTROID'))throw new Error(`Review library match ${branch.id}`);
 geocodes[branch.id]={address:branch.address,accepted:true,query:lookup.query,result:matches[0],reviewedOn:group.reviewedOn,
 reviewNote:'Explicitly reviewed the civic number, street, direction and physical municipality, or the uniquely named library venue, against the current official branch directory. These are address-based pins; directions use the published address.'};
 if(branch.id==='lib-mississauga-south-common-pop-up-library')geocodes[branch.id].reviewNote+=' The mapped shopping-centre address represents the temporary library site, not a claimed room-level position.';
}
const upsert=(old,rows)=>[...old.map(x=>rows.find(r=>r.key===x.key)??x),...rows.filter(r=>!old.some(x=>x.key===r.key))];
const reviews=upsert(read('library-coverage-reviewed.json'),[{key:'toronto',system:'Toronto Public Library',area:'Toronto',expectedLocations:100,source:'https://open.toronto.ca/dataset/library-branch-general-information/',reviewedOn:'2026-12-10'},
 ...groups.map(({key,system,area,source,reviewedOn,expectedLocations})=>({key,system,area,source,reviewedOn,expectedLocations}))]);
const accepted=upsert(read('library-expansion-reviewed.json'),groups.map(group=>({...group,branches:group.branches.map(({geocodeQuery,...branch})=>branch)})));
const libraries=reviewedLibraries(accepted,geocodes,reviews);
const imports=[];
for(const key of ['hamilton','brampton','mississauga','peel','waterloo','peel-civic']){
 const spec=read(`library-sources/${key}-query.json`);
 imports.push({...spec,file:`${key}-candidates.geojson`});
}
write('library-expansion-reviewed.json',accepted);
write('library-expansion-geocodes.json',geocodes);
write('library-coverage-reviewed.json',reviews);
write('library-expansion-imports.json',upsert(read('library-expansion-imports.json'),imports));
write('library-expansion-summary.json',upsert(read('library-expansion-summary.json'),groups.map(({key,system,area,source,expectedLocations})=>({key,system,area,source,locations:expectedLocations}))));
console.log(JSON.stringify({reviewedLibraries:libraries.length,systems:accepted.length,geocoded:Object.keys(geocodes).length,totalLibraries:100+libraries.length},null,2));
