import fs from 'node:fs';
import {reviewedLibraries} from './reviewed-libraries.mjs';
const read=file=>JSON.parse(fs.readFileSync(`data/${file}`,'utf8'));
const write=(file,data)=>fs.writeFileSync(`data/${file}`,JSON.stringify(data,null,2)+'\n');
// Explicit result names reviewed against current branch directories; never accept first results automatically.
const choices={
 'lib-vaughan-18':['nominatim','Carrville Library, 655, Thomas Cook Avenue'],
 'lib-richmond-hill-l39861':['nominatim','Richmond Hill Public Library - Central Branch, Major MacKenzie Drive West, Richmond Hill'],
 'lib-richmond-hill-l41987':['nominatim','Richmond Hill Public Library - Oak Ridges Branch, Regatta Avenue, Oak Ridges'],
 'lib-richmond-hill-l41989':['nominatim','Richmond Hill Public Library - Richmond Green Branch, 1, William F. Bell Parkway'],
 'lib-richmond-hill-l41357':['nominatim','Richmond Hill Public Library - Richvale Branch, 40, Pearson Avenue'],
 'lib-newmarket-newmarket-public-library':['nominatim','Newmarket Public Library, 438, Park Avenue'],
 'lib-king-king-city':['nominatim','1970, King Road, King City'],
 'lib-king-nobleton':['nominatim','King Township Public Library - Nobleton Branch, 8, Sheardown Drive'],
 'lib-king-schomberg':['nominatim','77, Main Street, Schomberg'],
 'lib-east-gwillimbury-holland-landing-branch':['nominatim','19513, Yonge Street, Holland Landing'],
 'lib-east-gwillimbury-mount-albert-branch':['nominatim','19300, Centre Street, Mount Albert'],
 'lib-whitchurch-stouffville-stouffville-library':['nominatim','2, Park Drive, Whitchurch-Stouffville'],
 'lib-ajax-main-branch':['nominatim','55, Harwood Avenue South, Downtown'],
 'lib-ajax-audley-branch':['nominatim','1955, Audley Road North, Audley North'],
 'lib-ajax-mclean-branch-makerspace':['nominatim','McLean Community Centre, 95, Magill Drive'],
 'lib-ajax-grandview-kids-express-branch':['locate','1461 Harwood Avenue North, Town Of Ajax, Ontario'],
 'lib-whitby-central-library':['locate','405 Dundas Street West, Town Of Whitby, Ontario'],
 'lib-whitby-brooklin-branch':['nominatim','8, Vipond Road, Brooklin'],
 'lib-whitby-rossland-branch':['nominatim','701, Rossland Road East, Whitby'],
 'lib-clarington-bowmanville-library':['nominatim','Clarington Public Library - Bowmanville Branch, 163, Church Street'],
 'lib-clarington-courtice-library':['nominatim','2950, Courtice Road, Clarington'],
 'lib-clarington-newcastle-library':['nominatim','Clarington Public Library - Newcastle Branch, 150, King Avenue East'],
 'lib-clarington-orono-library':['nominatim','127, Church Street North, Orono'],
 'lib-scugog-scugog-public-library':['nominatim','231, Water Street, Downtown Port Perry'],
 'lib-uxbridge-uxbridge-public-library':['nominatim','Uxbridge Public Library - Main Branch, 9, Toronto Street South'],
 'lib-uxbridge-zephyr-public-library':['nominatim','Uxbridge Public Library - Zephyr Branch, Zephyr Road, Zephyr'],
 'lib-brock-beaverton-branch':['nominatim','401, Simcoe Street, Beaverton'],
 'lib-brock-timothy-findley-memorial-branch-cannington':['nominatim','38, Laidlaw Street South, Cannington'],
 'lib-brock-sunderland-branch':['nominatim','Brock Libraries - Sunderland Branch, 41, Albert Street South'],
};
const groups=read('library-york-durham-draft.json'),candidates=read('library-sources/york-durham-address-candidates.json');
const acceptedGeocodes={...read('library-expansion-geocodes.json')};
for(const group of groups)for(const branch of group.branches){
 if(branch.point||branch.coordinatesFromDirectory)continue;
 const [provider,name]=choices[branch.id]??[],lookup=candidates[branch.id]?.[provider];
 const matches=lookup?.candidates.filter(x=>x.name===name&&x.province==='Ontario')??[];
 if(matches.length!==1||['City','Town','Unincorporated area','Highway','Intersection'].includes(matches[0].category)||matches[0].tag?.includes('INTERPOLATED_CENTROID'))throw new Error(`Review address pin ${branch.id}`);
 acceptedGeocodes[branch.id]={address:branch.address,accepted:true,query:lookup.query,result:matches[0],reviewedOn:group.reviewedOn,reviewNote:'Individually reviewed the civic number, street, direction, locality and physical municipality, or a uniquely identified library/host venue, against the current official directory. Pin represents an address or venue, not an entrance survey. Directions use the library-published civic address.'};
 if(['lib-richmond-hill-l39861','lib-richmond-hill-l41987'].includes(branch.id))acceptedGeocodes[branch.id].reviewNote+=' The uniquely named venue agrees with the map centre published by RHPL; its mapped street label differs from the civic entrance address.';
 if(branch.id==='lib-uxbridge-zephyr-public-library')acceptedGeocodes[branch.id].reviewNote+=' The uniquely named Zephyr library venue is mapped on Zephyr Road; the library publishes its address as 13000 Durham Road 39.';
 if(branch.id==='lib-clarington-orono-library')acceptedGeocodes[branch.id].reviewNote+=' Queried Orono explicitly to reject same-named Church Streets in Bowmanville and Newcastle.';
 branch.expectedCoordinates=[matches[0].lng,matches[0].lat];
}
const upsert=(old,rows)=>[...old.map(x=>rows.find(r=>r.key===x.key)??x),...rows.filter(r=>!old.some(x=>x.key===r.key))];
const accepted=groups.map(g=>({...g,branches:g.branches.map(({geocodeQuery,...b})=>b)}));
const allGroups=upsert(read('library-expansion-reviewed.json'),accepted);
const reviews=upsert(read('library-coverage-reviewed.json'),groups.map(({key,system,area,source,reviewedOn,expectedLocations})=>({key,system,area,source,reviewedOn,expectedLocations})));
const libraries=reviewedLibraries(allGroups,acceptedGeocodes,reviews);
if(libraries.length!==allGroups.reduce((n,g)=>n+g.expectedLocations,0))throw new Error('Unexpected reviewed library totals');
write('library-expansion-reviewed.json',allGroups);write('library-expansion-geocodes.json',acceptedGeocodes);write('library-coverage-reviewed.json',reviews);
const vaughan={...read('library-sources/vaughan-query.json'),file:'vaughan-candidates.geojson'};
write('library-expansion-imports.json',upsert(read('library-expansion-imports.json'),[vaughan]));
write('library-expansion-summary.json',upsert(read('library-expansion-summary.json'),groups.map(({key,system,area,source,expectedLocations})=>({key,system,area,source,locations:expectedLocations}))));
console.log(JSON.stringify({added:groups.reduce((n,g)=>n+g.branches.length,0),systemsAdded:groups.length,totalLibraries:100+libraries.length,totalSystems:reviews.length,reviewedAddressPins:Object.keys(choices).length},null,2));
