import fs from 'node:fs/promises';
// Discovery snapshots only; nothing from these searches is published automatically.
const terms=['Perth','Middlesex','Huron','Bruce'];
const results=await Promise.allSettled(terms.map(async term=>{
  const url=new URL('https://www.arcgis.com/sharing/rest/search');
  url.search=new URLSearchParams({q:`${term} AND (type:"Feature Service" OR type:"Map Service")`,bbox:'-82.5,42.4,-80,45.5',num:'100',f:'json'});
  const response=await fetch(url,{signal:AbortSignal.timeout(25000)});
  if(!response.ok)throw new Error(`HTTP ${response.status}`);
  const data=await response.json();if(data.error)throw new Error(JSON.stringify(data.error));
  return {term,total:data.total,nextStart:data.nextStart,results:data.results.filter(x=>x.extent?.length===2&&x.extent[0][0]>-84&&x.extent[1][0]<-79&&x.extent[0][1]>42&&x.extent[1][1]<47)};
}));
const data=results.map((r,i)=>r.status==='fulfilled'?r.value:{term:terms[i],error:String(r.reason)});
await fs.writeFile('data/station-sources/wave4-discovery.json',JSON.stringify(data,null,2)+'\n');
for(const item of data)console.log(JSON.stringify({term:item.term,total:item.total,error:item.error,results:item.results?.map(({id,title,owner,url})=>({id,title,owner,url}))}));
