"""Extract public branch facts for review. Requires BeautifulSoup; builds stay offline/Node-only."""
from pathlib import Path
from bs4 import BeautifulSoup
from urllib.parse import urljoin
import json,re
ROOT=Path(__file__).resolve().parent.parent
sources=json.loads((ROOT/'data/library-roster-sources.json').read_text(encoding='utf8'))
def read(key):return BeautifulSoup((ROOT/f'.openai/library-html/{key}.html').read_text(encoding='utf8'),'html.parser')
def clean(x):return re.sub(r'\s+',' ',str(x)).strip()
def text(x):return clean(x.get_text(' ',strip=True)) if x else ''
def lines(x):return [clean(v) for v in x.get_text('\n',strip=True).splitlines() if clean(v)]
def first_address(x):
 for p in x.find_all('p'):
  for value in p.get_text('\n',strip=True).splitlines():
   value=clean(value)
   if re.match(r'^\d+[A-Za-z]?\s+\w',value):return value
  value=text(p)
  if re.match(r'^\d+[A-Za-z]?\s+\w',value):return value
 return next((v for v in lines(x) if re.match(r'^\d+[A-Za-z]?\s+\w',v)),'')
def save(key,records):
 source=next(x for x in sources if x['key']==key)
 for record in records:
  if not record.get('name') or not record.get('address') or not record.get('website'):raise ValueError(f'Incomplete {key}: {record}')
  record['id']=str(record.get('id') or re.sub(r'[^a-z0-9]+','-',record['name'].lower()).strip('-'))
 result={'key':key,'source':source['url'],'fetchedOn':'2026-12-30','records':records}
 (ROOT/f'data/library-sources/{key}-directory-candidates.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
 print(json.dumps({'key':key,'records':len(records),'branches':[{'id':r['id'],'name':r['name'],'address':r['address']} for r in records]},ensure_ascii=True))

# Hamilton publishes the branch-map data with its current directory.
s=read('hamilton');loc={}
for tag in s.find_all('script',type='application/json'):
 try:d=json.loads(tag.get_text())
 except ValueError:continue
 if isinstance(d,dict) and d.get('entities',{}).get('locations'):loc=d['entities']['locations'];break
records=[]
for row in loc.values():
 if row.get('isHidden'):continue
 a=row['address'];p=row['mapLocation']['centrePoint']
 records.append({'id':row['id'],'name':row['name'],'address':clean(a['number']+' '+a['street']).replace(', RR1',''),'locality':clean(a['city']),'website':row['webUrl'],'coordinates':[p['lng'],p['lat']],'sourceGeocoded':row['mapLocation'].get('isGeocoded')})
save('hamilton',records)

s=read('mississauga');records=[]
for row in s.select('tr.location-row'):
 a=row.select_one('a.location-name');td=row.select_one('td.locations-list-column-branch')
 if not a or not td:continue
 records.append({'name':text(a),'address':next(x for x in lines(td) if re.match(r'^\d+',x)),'website':a['href']})
save('mississauga',records)

s=read('brampton');records=[]
def fold_address(value):
 value=value.lower().replace('boulevard','blvd').replace('road','rd').replace('drive','dr').replace('street','st')
 return re.sub(r'[^a-z0-9]','',value)
addresses={
 'Chinguacousy Branch Library':'9050 Bramalea Road',
 'Claireville Branch Library':'8750 The Gore Road, 2nd floor',
 'Cyril Clark Branch Library':'20 Loafer’s Lake Lane',
 'Four Corners Branch Library':'65 Queen Street East',
 'Gore Meadows Branch Library':'10150 The Gore Road',
 'Mount Pleasant Village Branch Library':'100 Commuter Drive',
 "South Fletcher's Branch Library":'500 Ray Lawson Boulevard',
 'South West Branch Library':'8405 Financial Drive',
 'Springdale Branch Library':'10705 Bramalea Road',
}
for heading in s.select('main h3.card__title'):
 name=text(heading)
 if name not in addresses:raise ValueError('Review new Brampton branch '+name)
 if fold_address(addresses[name]) not in fold_address(text(s.find('main'))):raise ValueError('Changed Brampton address '+addresses[name])
 a=heading.find_parent('a') or heading.find('a') or heading.find_parent(class_='card').find('a')
 records.append({'name':name,'address':addresses[name],'website':urljoin('https://www.bramptonlibrary.ca',a['href'])})
save('brampton',records)

s=read('caledon');records=[]
for heading in s.select('h2.fancy-heading'):
 name=text(heading);block=heading.find_parent(class_='module_row')
 if not block:raise ValueError('Review Caledon directory structure')
 address=first_address(block)
 if name.startswith('Margaret Dunn'):address=address.split(' Caledon,')[0]
 records.append({'name':name,'address':address,'website':sources[3]['url']})
save('caledon',records)

s=read('burlington');records=[]
for node in s.select('div.hours'):
 title=node.select_one('.box-title')
 if not title or not text(title).endswith('Branch'):continue
 link=node.find_parent('a')
 records.append({'name':text(title),'address':first_address(node),'website':urljoin('https://www.bpl.on.ca',link['href'])})
save('burlington',records)

s=read('oakville');records=[]
for node in s.select('div.opl-locations-main-list-branches-item'):
 name=text(node.select_one('.opl-locations-main-list-branches-item-title'))
 contact=node.select_one('.opl-locations-main-list-branches-item-contact')
 records.append({'id':node.get('data-branch-id'),'name':name,'address':first_address(contact).split(', Oakville')[0],'website':'https://opl.ca/locations'})
save('oakville',records)

s=read('milton');records=[]
for name,address,slug in [('Main Library','1010 Main Street East','main-library'),('Sherwood Branch','6355 Main Street West','sherwood-branch'),('Beaty Branch','945 Fourth Line','beaty-branch')]:
 if address not in text(s.find('main')):raise ValueError('Changed Milton address '+address)
 a=s.find('a',href=re.compile('/'+slug+'/?$'))
 records.append({'name':name,'address':address,'website':a['href']})
save('milton',records)

s=read('halton-hills');records=[]
for name,address,locality in [('Georgetown Branch','9 Church Street','Georgetown'),('Acton Branch','17 River Street','Acton')]:
 if address not in text(s):raise ValueError('Changed Halton Hills address '+address)
 records.append({'name':name,'address':address,'locality':locality,'website':'https://www.hhpl.ca/hours-and-locations'})
save('halton-hills',records)

# Ottawa's current branch-map features contain the public branch URL and civic address.
s=read('ottawa');d=json.loads(s.find('script',{'data-drupal-selector':'drupal-settings-json'}).get_text())
maps=[v for k,v in d['leaflet'].items() if k.startswith('leaflet-map-view-branchs-map-page')]
if len(maps)!=1:raise ValueError('Review Ottawa branch map structure')
records=[]
for group in maps[0]['features']:
 for feature in group.get('features',[group]):
  popup=BeautifulSoup(feature['popup']['value'],'html.parser');a=popup.find('a');parts=lines(popup)
  records.append({'id':feature['entity_id'],'name':text(a),'address':next(x for x in parts if re.match(r'^\d+',x)),'website':urljoin('https://about.biblioottawalibrary.ca',a['href']),'coordinates':[feature['lon'],feature['lat']]})
save('ottawa',records)

s=read('kitchener');records=[]
for heading in s.select('main .column-header h2'):
 name=text(heading)
 if not name.endswith('Library'):continue
 block=heading.parent.parent
 a=block.find('a',href=re.compile('/your-library/locations-and-hours/'))
 records.append({'name':name,'address':first_address(block),'website':urljoin('https://www.kpl.org',a['href'])})
save('kitchener',records)

s=read('waterloo');records=[]
for heading in s.select('main .card-section h4'):
 block=heading.parent;a=block.find('a',href=True)
 records.append({'name':text(heading),'address':first_address(block),'website':urljoin('https://www.wpl.ca',a['href'])})
save('waterloo',records)

s=read('cambridge');records=[]
for article in s.find_all('article'):
 a=article.find('a',href=re.compile('^/location/'))
 if a:records.append({'name':text(a),'address':first_address(article),'website':urljoin('https://cambridgepl.ca',a['href'])})
save('cambridge',records)

# The regional roster supplies current branch names; civic addresses are corroborated with its GIS.
s=read('waterloo-region');gis=json.loads((ROOT/'data/library-sources/waterloo-candidates.geojson').read_text(encoding='utf8'))['features']
records=[];seen=set()
for a in s.find_all('a',href=re.compile('^/about-the-library/locations-hours/[^/]+/$')):
 url=urljoin('https://www.rwlibrary.ca',a['href']);slug=a['href'].rstrip('/').split('/')[-1]
 if slug in seen:continue
 seen.add(slug)
 name=slug.removesuffix('-branch').replace('-',' ').title()+' Branch'
 if slug=='clyde-satellite-branch':address='1459 Sheffield Road';name='Clyde Satellite Branch'
 else:
  needle=slug.removesuffix('-branch').replace('-',' ').replace('st ','st. ')
  matches=[x for x in gis if x['properties']['Organization']=='Region Of Waterloo Library' and x['properties']['Name'].lower().startswith(needle)]
  if len(matches)!=1:raise ValueError('Review regional branch '+slug)
  address=matches[0]['properties']['Address']
 record={'name':name,'address':address,'website':url}
 detail=ROOT/f'.openai/library-html/waterloo-region-{re.sub(r"[^a-z0-9]+","-",name.lower()).strip("-")}.html'
 if detail.exists():
  current=BeautifulSoup(detail.read_text(encoding='utf8'),'html.parser')
  record['address']=first_address(current.find('main')).split(',')[0].strip()
 records.append(record)
save('waterloo-region',records)
