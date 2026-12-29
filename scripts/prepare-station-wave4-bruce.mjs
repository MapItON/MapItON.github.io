import fs from 'node:fs';
const file='data/station-expansion-wave4-draft.json';
const groups=JSON.parse(fs.readFileSync(file,'utf8')).filter(x=>x.area!=='Bruce');
function add(city,source,operator,rows,reviewNote) {
 groups.push({city,area:'Bruce',areaLabel:'Bruce County',source,operator,reviewedOn:'2026-12-29',
 ...(reviewNote?{reviewNote}:{}),stations:rows.map(([number,locality,address,addressKeyword])=>({number:String(number),name:`${locality} Fire Station`,locality,address,addressKeyword}))});
}
add('Arran-Elderslie','https://www.arran-elderslie.ca/living-here/fire-and-emergency-services/fire-department/','Arran-Elderslie Fire and Emergency Services',[
 [90,'Chesley','211 1st Avenue North','AVE'],[80,'Paisley','382 Goldie Street','GOLDIE'],[70,'Tara','72 Yonge Street North','YONGE'],
], 'The current municipal roster gives three halls. The 7 December 2026 municipal construction update says work on the replacement Paisley hall is beginning; it is not yet an operating replacement. Retain the current Station 80 at 382 Goldie Street.');
groups.at(-1).reviewSources=['https://www.arran-elderslie.ca/news/posts/construction-moving-forward-on-new-paisley-firehall/'];
add('Brockton','https://www.brockton.ca/living-here/fire-and-emergency-services/','Brockton Fire Department',[
 ['walkerton','Walkerton','510 Napier Street East','NAPIER'],['elmwood','Elmwood','25 Dirstein Street South','DIRST'],
], 'The municipal roster lists Walkerton and the joint Elmwood hall. Verify the county civic record for the physical municipality before publishing Elmwood; do not duplicate it under West Grey. Walkerton address is corroborated by the municipal facility report.');
add('Huron-Kinloss','https://www.huronkinloss.com/live-here/fire-and-emergency-services/fire-services/','Huron-Kinloss Fire and Emergency Services',[
 ['lucknow','Lucknow','725 Campbell Street','CAMPBELL'],['ripley','Ripley','74 Huron Street','HURON'],
], 'The municipal page gives both current hall addresses. Lucknow also serves part of Ashfield-Colborne-Wawanosh; list the physical hall once, not once per service municipality.');
add('Kincardine','https://www.kincardine.ca/our-services/fire-and-emergency/','Kincardine Fire and Emergency Services',[
 [11,'Tiverton','15 McLaren Street','MCLAREN'],[12,'Kincardine','127 Mahood Johnston Drive','MAHOOD'],
]);
add('Northern Bruce Peninsula','https://www.northbrucepeninsula.ca/community/fire-emergency-services/','Northern Bruce Peninsula Fire and Emergency Services',[
 [10,'Tobermory','7 Nicholas Street','NICHOLAS'],[20,"Lion’s Head",'90 Main Street','MAIN'],
], 'The current department page identifies Station 10 Tobermory and Station 20 Lion’s Head. Their addresses are cross-referenced to the municipal 2024 facility report and county civic records.');
add('Saugeen Shores','https://www.saugeenshores.ca/health-safety-and-community-support/fire-department/','Saugeen Shores Fire Department',[
 ['southampton','Southampton','50 Victoria Street South','VICTORIA'],['port-elgin','Port Elgin','612 Emma Street','EMMA'],
]);
add('South Bruce','https://www.southbruce.ca/fire-and-emergency-services/','South Bruce Fire Rescue',[
 [170,'Teeswater','22 Clinton Street South','CLINTON'],[180,'Mildmay','9 Absalom Street East','ABSALOM'],
]);
add('South Bruce Peninsula','https://southbrucepeninsula.com/neighbourhood-services/fire-emergency-services/','South Bruce Peninsula Fire Department',[
 [30,'Wiarton','382 George Street','GEORGE'],[40,'Sauble Beach','21 Sauble Falls Parkway','SAUBLE'],
]);
fs.writeFileSync(file,JSON.stringify(groups,null,2)+'\n');
console.log(JSON.stringify({municipalities:groups.length,stations:groups.reduce((n,x)=>n+x.stations.length,0)}));
