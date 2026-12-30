"""Extract factual public directory records for manual review; requires BeautifulSoup."""
from pathlib import Path
from urllib.parse import urljoin
from bs4 import BeautifulSoup
import json,re
ROOT=Path(__file__).resolve().parent.parent
sources=json.loads((ROOT/'data/library-york-durham-sources.json').read_text(encoding='utf8'))
def clean(x):return re.sub(r'\s+',' ',str(x)).strip()
def txt(x):return clean(x.get_text(' ',strip=True))
def slug(x):return re.sub(r'[^a-z0-9]+','-',x.lower()).strip('-')
def soup(key):return BeautifulSoup((ROOT/f'.openai/library-html/{key}.html').read_text(encoding='utf8'),'html.parser')
def save(spec,records):
 for r in records:r['id']=str(r.get('id') or slug(r['name']))
 assert len({r['id'] for r in records})==len(records),spec['key']
 (ROOT/f"data/library-sources/{spec['key']}-directory-candidates.json").write_text(json.dumps({'key':spec['key'],'source':spec['url'],'fetchedOn':'2026-12-30','records':records},ensure_ascii=False,indent=2)+'\n',encoding='utf8')
 print(json.dumps({'key':spec['key'],'records':len(records),'branches':[{k:r.get(k) for k in ['id','name','address','coordinates']} for r in records]},ensure_ascii=True))

# Non-structured directories are explicitly reviewed below and guarded against changed facts.
manual={
 'newmarket':[('Newmarket Public Library','438 Park Ave.','Newmarket')],
 'king':[('King City','1970 King Rd.','King City'),('Ansnorveldt','18997 Dufferin St.','Ansnorveldt'),('Nobleton','8 Sheardown Dr.','Nobleton'),('Schomberg','77 Main St.','Schomberg')],
 'whitchurch-stouffville':[('Stouffville Library','2 Park Drive','Stouffville')],
 'ajax':[('Main Branch','55 Harwood Ave. S.','Ajax'),('Audley Branch','1955 Audley Rd. N.','Ajax'),('McLean Branch & Makerspace','95 Magill Dr.','Ajax'),('Grandview Kids Express Branch','1461 Harwood Ave. N.','Ajax'),('NovelBranch Book Vending','75 Centennial Rd.','Ajax')],
 'whitby':[('Central Library','405 Dundas Street West','Whitby'),('Brooklin Branch','8 Vipond Road','Brooklin'),('Rossland Branch','701 Rossland Road East','Whitby')],
 'clarington':[('Bowmanville Library','163 Church Street','Bowmanville'),('Courtice Library','2950 Courtice Road','Courtice'),('Newcastle Library','150 King Ave E.','Newcastle'),('Orono Library','127 Church Street','Orono')],
 'scugog':[('Scugog Public Library','231 Water Street','Port Perry')],
 'uxbridge':[('Uxbridge Public Library','9 Toronto Street South','Uxbridge'),('Zephyr Public Library','13000 Durham Road 39','Zephyr')],
 'brock':[('Beaverton Branch','401 Simcoe Street','Beaverton'),('Timothy Findley Memorial Branch (Cannington)','38 Laidlaw Street South','Cannington'),('Sunderland Branch','41 Albert Street South','Sunderland')],
}
for spec in sources:
 key=spec['key'];s=soup(key);records=[]
 if spec.get('format')=='bibliocommons':
  locations={}
  for tag in s.find_all('script',type='application/json'):
   try:d=json.loads(tag.get_text())
   except ValueError:continue
   if isinstance(d,dict) and d.get('entities',{}).get('locations'):locations=d['entities']['locations'];break
  if not locations:raise ValueError('Changed BiblioCommons directory '+key)
  for row in locations.values():
   if row.get('isHidden'):continue
   a=row.get('address',{});p=row.get('mapLocation',{}).get('centrePoint') or {}
   record={'id':row['id'],'name':row['name'],'address':clean(a.get('number','')+' '+a.get('street','')),'locality':a.get('city',''),'website':row['webUrl']}
   if p.get('lng') is not None and p.get('lat') is not None:record.update(coordinates=[p['lng'],p['lat']],sourceGeocoded=row['mapLocation'].get('isGeocoded'))
   records.append(record)
 elif key=='vaughan':
  for heading in s.select('.panel-heading'):
   a=heading.find('a',href=re.compile('/libraries/view/'))
   if not a:continue
   body=heading.parent.select_one('.panel-body');parts=[clean(x) for x in body.stripped_strings]
   records.append({'id':a['href'].split('/')[-1],'name':txt(a),'address':parts[0],'locality':parts[1].split(',')[0],'website':urljoin(spec['url'],a['href'])})
 elif key=='richmond-hill':
  for node in s.select('div.location.landing-page-item'):
   name=txt(node.select_one('.location-name'));a=next((a for a in node.find_all('a',href=True) if 'More Info' in txt(a)),None)
   records.append({'id':node['id'],'name':name,'address':txt(node.select_one('.address')).split(',')[0],'locality':'Richmond Hill','website':urljoin(spec['url'],a['href']) if a else spec['url']})
 elif key=='east-gwillimbury':
  for h in s.find_all('h2'):
   a=h.parent.select_one('.address')
   if not a:continue
   parts=[clean(x) for x in a.stripped_strings]
   records.append({'name':txt(h),'address':parts[0],'locality':parts[1].split(',')[0].strip(),'website':spec['url']})
 elif key=='georgina':
  scripts='\n'.join(x.get_text() for x in s.find_all('script'))
  for a in s.find_all('a',href=re.compile('^#collapse')):
   target=s.find(id=a['href'][1:]);parts=[clean(x) for x in target.stripped_strings]
   name=txt(a);map_name='Sutton Branch' if name=='Peter Gzowski (Sutton) Branch' else name
   matches=re.findall(r'L\.marker\(\[([\d.]+),\s*(-[\d.]+)\],\s*\{\s*title:\s*"'+re.escape(map_name)+'"',scripts)
   if len(matches)!=1:raise ValueError('Changed Georgina branch map '+name)
   lat,lng=map(float,matches[0])
   records.append({'name':name,'address':parts[0],'locality':parts[1].split(',')[0],'website':spec['url']+a['href'],'coordinates':[lng,lat]})
 else:
  full=txt(s).lower()
  for name,address,locality in manual[key]:
   # A single-location page may put the library name in its logo rather than text.
   if address.lower() not in full:raise ValueError(f'Changed {key} address: {address}')
   if key not in ['newmarket','whitchurch-stouffville','scugog'] and name.lower() not in full:raise ValueError('Changed branch '+name)
   records.append({'name':name,'address':address,'locality':locality,'website':spec['url']})
 save(spec,records)
