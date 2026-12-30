import fs from 'node:fs/promises';
await fs.mkdir('data/library-sources',{recursive:true});
const terms=process.argv.slice(2).length?process.argv.slice(2):['Hamilton Libraries','Brampton Libraries','Mississauga Libraries','Caledon Libraries','Halton Libraries','York Libraries','Durham Libraries','Ottawa Libraries'];
const results=await Promise.allSettled(terms.map(async term=>{
 const url=new URL('https://www.arcgis.com/sharing/rest/search');
 url.search=new URLSearchParams({q:`${term} AND (type:"Feature Service" OR type:"Map Service")`,bbox:'-83,42,-74,47',num:'100',f:'json'});
 const response=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw new Error(response.status);
 const data=await response.json();if(data.error)throw new Error(JSON.stringify(data.error));
 return {term,total:data.total,nextStart:data.nextStart,results:data.results.filter(x=>x.extent?.length===2&&x.extent[0][0]>-84&&x.extent[1][0]<-73&&x.extent[0][1]>41&&x.extent[1][1]<48)};
}));
const data=results.map((r,i)=>r.status==='fulfilled'?r.value:{term:terms[i],error:String(r.reason)});
const file='data/library-sources/major-regions-discovery.json';
const prior=await fs.readFile(file,'utf8').then(JSON.parse).catch(()=>[]);
const official=owner=>/^(OpenHamilton|BramptonMaps|MississaugaData|GISCOB|Milton_Maps|RegionOfWaterloo|WhitbyGIS|OpenData_CityofPickering|City\.of\.Oshawa|shreyes\.shiv_vaughan|open\.ouvert@ottawa\.ca)$/.test(owner);
const catalogue=[...prior.filter(x=>!terms.includes(x.term)),...data].map(x=>({...x,results:x.results?.filter(y=>official(y.owner))}));
await fs.writeFile(file,JSON.stringify(catalogue,null,2)+'\n');
for(const item of data)console.log(JSON.stringify({term:item.term,total:item.total,error:item.error,results:item.results?.filter(x=>!/utoronto|McMaster|maplib|Carleton|University|student/i.test(x.owner)).map(({id,title,owner,url})=>({id,title,owner,url}))}));
