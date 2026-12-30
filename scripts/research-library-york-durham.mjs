import fs from 'node:fs/promises';
const terms=['Markham Libraries','Richmond Hill Libraries','King Libraries','Aurora Library','Newmarket Library','Georgina Libraries','East Gwillimbury Libraries','Whitchurch Stouffville Library','Ajax Libraries','Pickering Libraries','Whitby Libraries','Oshawa Libraries','Clarington Libraries','Scugog Library','Uxbridge Library','Brock Libraries'];
const results=await Promise.allSettled(terms.map(async term=>{
 const url=new URL('https://www.arcgis.com/sharing/rest/search');url.search=new URLSearchParams({q:`${term} AND (type:"Feature Service" OR type:"Map Service")`,bbox:'-80.2,43.6,-78.1,44.8',num:'100',f:'json'});
 const response=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw new Error(response.status);const data=await response.json();if(data.error)throw new Error(JSON.stringify(data.error));
 return {term,total:data.total,nextStart:data.nextStart,results:data.results.filter(x=>x.extent?.length===2&&x.extent[0][0]>-82&&x.extent[1][0]<-76&&x.extent[0][1]>42&&x.extent[1][1]<46&&!/utoronto|university|maplib|education|student|college|mcmaster/i.test(x.owner)).map(({id,title,owner,url,extent})=>({id,title,owner,url,extent}))};
}));
const data=results.map((x,i)=>x.status==='fulfilled'?x.value:{term:terms[i],error:String(x.reason)});
await fs.writeFile('data/library-sources/york-durham-discovery.json',JSON.stringify(data,null,2)+'\n');
for(const item of data)console.log(JSON.stringify(item));
