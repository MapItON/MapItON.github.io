import fs from 'node:fs';
const file='data/station-expansion-wave4-draft.json';
const groups=JSON.parse(fs.readFileSync(file,'utf8')).filter(x=>!['Middlesex','Huron'].includes(x.area));
const county='https://www.middlesex.ca/departments/emergency-services/fire/fire-stations';
function add(city,area,source,operator,rows,note) {
 groups.push({city,area,areaLabel:area==='Middlesex'?'Middlesex County and London':'Huron County',source,operator,reviewedOn:'2026-12-29',
 ...(area==='Middlesex'?{reviewSources:[county]}:{}),...(note?{reviewNote:note}:{}),stations:rows.map(([number,locality,address,addressKeyword])=>({number:String(number),name:`${locality} Fire Station`,locality,address,addressKeyword}))});
}
add('Adelaide-Metcalfe','Middlesex','https://www.adelaidemetcalfe.on.ca/services/fire-emergency-services','Adelaide Metcalfe Fire Department',[
 ['kerwood','Kerwood','27817 Kerwood Road','KERWOOD'],
]);
add('Lucan Biddulph','Middlesex','https://www.lucanbiddulph.on.ca/municipal-services/fire-services','Lucan Biddulph Fire Services',[
 ['lucan','Lucan','216 Main Street','MAIN'],['granton','Granton','511 Station Street','STATION'],
]);
add('Middlesex Centre','Middlesex','https://www.middlesexcentre.ca/services/residents/fire-emergency-services','Middlesex Centre Fire Services',[
 ['arva','Arva','14352 Medway Road','MEDWAY'],['bryanston','Bryanston','15321 Plover Mills Road','PLOVER'],['coldstream','Coldstream','10227 Ilderton Road','ILDERTON'],['delaware','Delaware','11563 Longwoods Road','LONGWOODS'],['ilderton','Ilderton','22531 Hyde Park Road','HYDE PARK'],
]);
add('North Middlesex','Middlesex','https://www.northmiddlesex.on.ca/services/fire-emergency-services','North Middlesex Fire Department',[
 ['ailsa-craig','Ailsa Craig','159 William Street','WILLIAM'],['parkhill','Parkhill','194 Parkhill Main Street','MAIN'],
]);
add('Southwest Middlesex','Middlesex','https://www.southwestmiddlesex.ca/services/fire-services-and-emergency-management','Southwest Middlesex Fire Department',[
 ['glencoe','Glencoe','71 Main Street','MAIN'],['wardsville','Wardsville','1784 Longwoods Road','LONGWOODS'],
]);
add('Strathroy-Caradoc','Middlesex','https://www.strathroy-caradoc.ca/living-in-strathroy-caradoc/emergency-services/strathroy-caradoc-fire-department/','Strathroy-Caradoc Fire Department',[
 [1,'Strathroy','220 East Centre Street','CENTRE'],[2,'Mount Brydges','688 Bowan Street','BOWAN'],[3,'Melbourne','21912 Melbourne Road','MELBOURNE'],
], 'The current municipal contact list and county station directory give Station 1 as 220 East Centre Street and Mount Brydges as 688 Bowan Street. Historical facility/insurance records give 23 Zimmerman Street and 686 Bowan Street; those alternate addresses are not published.');
add('Thames Centre','Middlesex','https://www.thamescentre.on.ca/home-property-and-utilities/fire-services/','Thames Centre Fire Department',[
 [1,'Dorchester','2156 Dorchester Road','DORCHESTER'],[2,'Thorndale','17198 Thorndale Road','THORNDALE'],
]);
add('Newbury','Middlesex',county,'Newbury Fire Department',[
 ['main','Newbury','22902 Hagerty Road','HAGERTY'],
]);
add('Bluewater','Huron','https://www.municipalityofbluewater.ca/living-in-bluewater/fire-and-emergency-services/','Bluewater Fire Department',[
 ['bayfield','Bayfield','4 Municipal Street','MUNICIPAL'],['brucefield','Brucefield','25 Mill Road West','MILL'],['hensall','Hensall','103 Queen Street','QUEEN'],['zurich','Zurich','19 Mill Avenue','MILL'],
], 'Use the department page\'s Bayfield 4 Municipal Street and Brucefield 25 Mill Road West addresses rather than the incomplete or differing road names in the historical facility report.');
add('South Huron','Huron','https://www.southhuron.ca/services/fire-emergency-services/','South Huron Fire Department',[
 ['exeter','Exeter','55 William Street','WILLIAM'],['dashwood','Dashwood','145 Roland Street','ROLAND'],
], 'The current department page explicitly lists two response stations, Exeter and Dashwood. The historical Huron Park fire-station property is not part of that current roster and is excluded. Addresses are cross-referenced to the municipal facility report and current county civic records.');
add('Huron East','Huron','https://www.huroneast.com/emergency-services/fire-services/','Huron East Fire Department',[
 ['brussels','Brussels','51 CN Road','CN'],['ethel','Ethel','44358 Brandon Road','BRANDON'],['seaforth','Seaforth','31 Birch Street','BIRCH'],
]);
add('North Huron','Huron','https://www.northhuron.ca/living-here/fire-department/','Fire Department of North Huron',[
 ['wingham','Wingham','369 Josephine Street','JOSEPHINE'],['blyth','Blyth','685 Queen Street','QUEEN'],
], 'The current department lists Wingham and Blyth. It also serves neighbouring municipalities, but the two physical halls are not duplicated for those service areas. Addresses are cross-referenced to the municipal facility report and current county civic records.');
add('Howick','Huron','https://www.howick.ca/living-here/fire-department','Howick Township Fire Department',[
 ['gorrie','Gorrie','2005 Nelson Street','NELSON'],
]);
add('Goderich','Huron','https://www.goderich.ca/living-here/fire-and-emergency-management/fire-services/','Goderich Fire Department',[
 ['main','Goderich','248 Suncoast Drive East','SUNCOAST'],
]);
add('Central Huron','Huron','https://www.centralhuron.ca/fire-and-emergency-services','Central Huron Fire Department',[
 ['clinton','Clinton','401 Beech Street','BEECH'],
], 'The operating Clinton hall is cross-referenced to the municipal facility report, county civic record and department location listing. Neighbouring Goderich and North Huron halls also serve parts of Central Huron but are not duplicated as physical Central Huron stations.');
fs.writeFileSync(file,JSON.stringify(groups,null,2)+'\n');
console.log(JSON.stringify({municipalities:groups.length,stations:groups.reduce((n,x)=>n+x.stations.length,0)}));
