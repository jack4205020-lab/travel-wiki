import { supabase } from "@/lib/supabase";

export const dynamic = "force-dynamic";

type Row = Record<string, string | number | null>;
async function read(table: string, fields: string) {
  const rows: Row[] = [];
  for (;;) {
    const { data, error } = await supabase.from(table).select(fields)
      .order("id").range(rows.length, rows.length + 499);
    if (error) throw new Error(table);
    if (!data.length) return rows;
    rows.push(...(data as unknown as Row[]));
  }
}

const info = "area,address,hours,nearest_station,station_line,station_exit,station_walk_minutes,naver_map_url,google_map_url";

async function loadPlaces() {
  const [countries,cities,categories,brands,stores] = await Promise.all([
    read("countries","id,name"), read("cities","id,name,country_id"),
    read("categories","id,name,city_id"),
    read("brands","id,category_id,name,type,description,image_url," + info),
    read("stores","id,name,brand_id," + info)
  ]);
  const index = (rows: Row[]) => new Map(rows.map(r => [r.id,r] as const));
  const co=index(countries), ci=index(cities), ca=index(categories);
  const branches = new Map<Row[string],Row[]>();
  for (const s of stores) {
    const list = branches.get(s.brand_id) ?? [];
    list.push(s);
    branches.set(s.brand_id,list);
  }
  return brands.flatMap(b => {
    const category=ca.get(b.category_id);
    const city=category && ci.get(category.city_id);
    const country=city && co.get(city.country_id);
    if (!country || !city || !category) return [];
    return (branches.get(b.id) ?? [b]).map(s => ({
      ...s, country:country.name, city:city.name, category:category.name,
      id:(s===b?"b":"s")+String(s.id), brand:b.id, name:b.name,
      branch:s===b?null:s.name, type:b.type, description:b.description, image_url:b.image_url,
    }));
  });
}

export async function GET() {
  const rows = await loadPlaces().catch(() => null);
  const json = JSON.stringify({source:"live",rows:rows ?? [],error:rows===null}).replaceAll("<","\\u003c");
  return new Response(template.replace("__DATA__", () => json),{
    status:rows===null?503:200,
    headers:{"Content-Type":"text/html; charset=utf-8","Cache-Control":"no-store"}
  });
}

const template = String.raw`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Travel Wiki · 城市散步</title>
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"><script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js" integrity="sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=" crossorigin="anonymous"></script>
<style>
*{box-sizing:border-box}body{margin:0;background:#faf9f4;color:#183e35;font:15px/1.5 system-ui,sans-serif;--green:#104e40;--orange:#f46b3f;--line:#dddeda}
button,input,select,a{font:inherit;color:inherit}button,select,a{cursor:pointer}button,select,input{border:1px solid var(--line);background:white;border-radius:13px;padding:9px 15px}button:hover,a:hover{filter:brightness(.94)}button:focus-visible,a:focus-visible{outline:3px solid #f19854}a{text-decoration:none}
header,nav,.row,.tools,.tags,.bar{display:flex;align-items:center;gap:9px}header{justify-content:space-between;padding:16px 3%;border-bottom:1px solid var(--line);background:white}
.logo{font-weight:900;font-size:23px;letter-spacing:-1px;display:flex;align-items:center;gap:10px}.logo svg{width:38px}nav{background:#f1f3ef;padding:4px;border-radius:17px}nav button{background:transparent;border:0;font-weight:650}button.on,.primary{background:var(--green);color:white;border-color:var(--green)}
.tools{padding:16px 3%;flex-wrap:wrap}.tools input{flex:1;min-width:145px}.dice{background:#ffdfc7;border-color:transparent;color:#8e3619;font-weight:700}
main{margin:0 3% 20px;display:grid;grid-template-columns:minmax(330px,32%) 1fr;gap:16px}
#panel{border-radius:23px;position:relative;overflow:hidden;isolation:isolate;grid-column:2;grid-row:1;height:calc(100dvh - 181px);min-height:440px;border:1px solid #ccd8ce}
#map{height:100%;background-color:#e5eee5;background-image:radial-gradient(#b8cfbf 1px,transparent 1px);background-size:18px 18px}
#legend{position:absolute;z-index:999;top:14px;left:14px;padding:8px 12px;border-radius:12px;background:white;font-size:12px;pointer-events:none;box-shadow:0 2px 9px #1232}
#fit{position:absolute;bottom:27px;left:12px;z-index:999}
.bubble{background:#104e40;color:white;border-radius:50%;border:2px solid #fff;display:grid;place-items:center;font:700 14px/1 system-ui;box-shadow:0 2px 7px #173c3450}.bubble.hot{background:#d95225}.bubble:hover{background:#c85324}.leaflet-tooltip{border:none;border-radius:7px;font-weight:bold;color:#143e34}
#side{min-width:0;grid-column:1;grid-row:1}.bar{justify-content:space-between;padding:6px 0 12px;flex-wrap:wrap}.bar strong{font-size:18px}.bar button,.tags button{font-size:13px;padding:6px 11px}
#cards{overflow:auto;max-height:calc(100dvh - 245px);padding-right:4px;display:grid;gap:10px;align-content:start}
article,dialog{background:white;border:1px solid var(--line);border-radius:20px;padding:18px;position:relative;overflow-wrap:anywhere}article{display:flex;flex-direction:column;align-items:start;gap:7px}article:hover{border-color:#88a99a}
.badge{background:#e5f1e7;border-radius:7px;padding:3px 8px;font-size:12px;font-weight:700}.meta,small{font-size:13px;color:#5a7069}.fav{position:absolute;right:12px;top:12px;border:0;padding:3px 9px;font-size:22px;color:#d64d2b;background:white}
.title{font-weight:750;font-size:19px;border:0;padding:0;background:none;text-align:left;letter-spacing:-.4px;max-width:100%}.title:after{content:'';position:absolute;inset:0}.fav,article a{z-index:1}.row{flex-wrap:wrap}.row a{font-weight:bold;font-size:13px;border-bottom:1px solid currentColor}.row a:first-child{color:#057655}
img{width:100%;height:160px;object-fit:cover;border-radius:12px}.wide{display:block}.wide #panel,[hidden]{display:none!important}.wide #cards{grid-template-columns:repeat(auto-fill,minmax(285px,1fr));max-height:none;overflow:visible}.wide #cards.compact{grid-template-columns:1fr}.compact article{padding:14px 53px 14px 16px;flex-direction:row;flex-wrap:wrap;align-items:center;gap:12px}.compact .title{font-size:16px}.compact img{display:none}
dialog{color:inherit;padding:26px;width:min(94%,490px);max-height:87dvh;overflow:auto;box-shadow:0 18px 70px #15392f29}dialog::backdrop{background:#122e2866}h2{margin:12px 0;font-size:24px}.close{float:right;padding:5px 11px}.tags{flex-wrap:wrap}dialog .primary{margin-top:20px;width:100%}dialog img{height:auto;max-height:290px;margin:12px 0}footer{margin:0 3% 18px;color:#61776e;font-size:12px}footer a{text-decoration:underline}
@media(max-width:760px){header{flex-wrap:wrap;padding:10px 4%}.logo{font-size:20px}.logo svg{width:30px}nav{order:3;width:100%}nav button{flex:1;padding:8px 2px;font-size:14px}.tools{padding:10px 3%;gap:6px}.tools button,.tools select{padding:9px;font-size:14px}.tools input{width:100%;flex-basis:100%;font-size:16px}.tools select{flex:1;max-width:48%}main{display:flex;flex-direction:column;gap:8px}#panel{height:42dvh;min-height:275px}#cards{max-height:none;padding:0}#legend{font-size:11px;top:7px;left:7px}.bar strong{font-size:16px}}
</style></head><body>
<header><div class="logo"><svg viewBox="0 0 40 40" fill="none"><rect width="40" height="40" rx="13" fill="#104e40"/><path d="M8 30L15 11L21 23L27 15L33 30Z" fill="#fff7dd"/><circle cx="26" cy="9" r="4" fill="#ff8756"/></svg>Travel Wiki</div>
<nav><button data-view="map">探索地圖</button><button data-view="list">旅遊清單</button><button data-view="me">我的紀錄</button></nav>
<div id="home">城市散步</div></header>
<div class="tools"><input type="search" id="q" aria-label="搜尋" placeholder="搜尋店名、地區、地鐵站或料理…"><select id="city" aria-label="城市"></select><button id="filters">篩選</button><button id="saved">♡ 收藏</button><button id="random" class="dice">隨機推薦</button></div>
<main><section id="panel"><div id="map"></div><div id="legend"></div><button id="fit">全覽</button></section>
<section id="side"><div class="bar"><strong id="summary"></strong><div class="row" id="options"></div></div><div id="cards"></div></section></main>
<footer>收藏與到訪紀錄存在此瀏覽器。<span id="status"></span>　<a href="https://github.com/daehyub71/seoul-subway-insight/blob/main/docs/STATION_COORDS.md" target="_blank" rel="noopener">車站座標來源</a></footer>
<dialog id="dialog"></dialog>
<script type="application/json" id="data">__DATA__</script>
<script>
'use strict';
const $=s=>document.querySelector(s),stations={"聖水":[37.544581,127.055961],"弘大入口":[37.557641,126.926683],"景福宮":[37.575762,126.97353],"纛島":[37.547184,127.047367],"合井":[37.549457,126.913808],"狎鷗亭羅德奧":[37.527381,127.040534],"安國":[37.576477,126.985443],"首爾林":[37.543617,127.044707],"漢江鎮":[37.539631,127.001725],"明洞":[37.560989,126.986325],"孔德":[37.542596,126.952099],"新沙":[37.516334,127.020114],"建大入口":[37.540373,127.069191],"蠶室":[37.513262,127.100159],"鐘路三街":[37.571605,126.991791],"加佐":[37.568491,126.915487],"九宜":[37.537077,127.085916],"驛三":[37.500622,127.036456],"市廳":[37.565715,126.977088],"龍頭":[37.574028,127.038091],"東大門歷史公園":[37.565613,127.009054],"東廟前":[37.573197,127.01648],"新堂":[37.56564,127.019614],"漢南":[37.52943,127.009169],"龍山":[37.529849,126.964561],"延新川":[37.619229,126.921038],"喜鵲屋":[37.506207,126.810939],"望遠":[37.556094,126.910052],"鐘路五街":[37.570926,127.001849],"汝矣島":[37.521747,126.924357],"鐘閣":[37.570161,126.982923],"二村":[37.522295,126.974733],"上水":[37.547716,126.922852],"首爾":[37.557231,126.97103],"青丘":[37.560608,127.013986],"君子":[37.557088,127.079577],"東大入口":[37.559052,127.005602]},data=JSON.parse($('#data').textContent);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=s=>/^https?:\/\//i.test(s||'')?esc(s):'';
const join=a=>a.filter(Boolean).join(' · '),unique=a=>[...new Set(a.filter(Boolean))].sort((a,b)=>a.localeCompare(b,'zh-TW'));
const places=data.rows.map((p,i)=>{
 let station=(p.nearest_station||'').trim().replace(/站$/,'').replace('宫','宮').replace('鍾','鐘').replace('奧德羅','羅德奧').replace('뚝섬역','纛島').replace('喜鵲屋站(까치울역)','喜鵲屋');
 if(p.country!=='韓國'||!['首爾','富川'].includes(p.city)||!Object.hasOwn(stations,station))station='';
 return {...p,i,station,where:join([p.country,p.city]),text:Object.values(p).join(' ').toLowerCase()};
});
const city=$('#city'),q=$('#q'),dlg=$('#dialog'),key='tw4-'+data.source;
let historyData={},view='map',only=false,compact=false,focus='',selected=[],areas=[],rows=[],visible=[],map,layer,groups={},last=-1;
try{historyData=JSON.parse(localStorage.getItem(key)||'{}')||{}}catch{}
if(data.source==='live')$('#home').innerHTML='<a href="/">原版首頁 ↗</a>';
$('#status').textContent=data.error?'讀取失敗，請確認 Supabase 連線與公開讀取權限。':data.source==='live'?'Supabase 公開資料':'Excel 快照，未連線至網站。';
city.innerHTML='<option value="">全部城市</option>'+unique(places.map(p=>p.where)).map(s=>'<option>'+esc(s)+'</option>').join('');
const flag=(p,k)=>!!historyData[p.id]?.[k];
function toggle(p,k){
 historyData[p.id]={...historyData[p.id],[k]:!flag(p,k)};
 try{localStorage.setItem(key,JSON.stringify(historyData))}catch{$('#status').textContent='無法儲存，紀錄僅在本次開啟時有效。'}
 render(false);
}
function links(p){
 const n=safe(p.naver_map_url),g=safe(p.google_map_url);
 return '<div class="row">'+(n?'<a target="_blank" rel="noopener" href="'+n+'">Naver Map ↗</a>':'')+(g?'<a target="_blank" rel="noopener" href="'+g+'">Google Maps ↗</a>':p.address?'<a target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(p.address)+'">Google 搜尋地址 ↗</a>':'')+'</div>';
}
const photo=p=>safe(p.image_url)?'<img loading="lazy" alt="" src="'+safe(p.image_url)+'">':'';
const tag=p=>'<span class="badge">'+esc(p.category)+'</span> <small>'+esc(join([p.area,p.nearest_station,flag(p,'visited')?'已去過':'']))+'</small>';
const title=p=>p.branch&&p.branch!==p.name&&!p.branch.toLowerCase().includes(p.name.toLowerCase())?p.name+' · '+p.branch:p.branch||p.name;
function show(html){
 dlg.innerHTML='<button class="close" aria-label="關閉">×</button>'+html;
 dlg.querySelector('.close').onclick=()=>dlg.close();
 if(!dlg.open)dlg.showModal();
 dlg.scrollTop=0;
}
function detail(p){
 const transit=join([p.nearest_station,p.station_line,p.station_exit,p.station_walk_minutes!=null?'步行約 '+p.station_walk_minutes+' 分鐘':'']);
 show(tag(p)+'<h2>'+esc(title(p))+'</h2>'+photo(p)+[p.where,p.type,p.description,p.address,p.hours,transit].filter(Boolean).map(x=>'<p>'+esc(x)+'</p>').join('')+links(p)+'<br><div class="row"><button id="heart">'+(flag(p,'fav')?'♥ 已收藏':'♡ 收藏')+'</button><button id="visit">'+(flag(p,'visited')?'✓ 已去過':'標為去過')+'</button>'+(data.source==='live'?'<a href="/brand/'+Number(p.brand)+'">店家頁 ↗</a>':'')+'</div>'+(p.station?'<button class="primary" id="locate">查看'+esc(p.station)+'站周邊</button>':''));
 $('#heart').onclick=()=>{toggle(p,'fav');detail(p)};
 $('#visit').onclick=()=>{toggle(p,'visited');detail(p)};
 if($('#locate'))$('#locate').onclick=()=>{dlg.close();view='map';only=false;focus=p.station;render();$('#panel').scrollIntoView()};
}
function draw(){
 if(!map)return;
 layer.clearLayers();
 const occupied=[];
 Object.keys(groups).sort((a,b)=>(b===focus)-(a===focus)||groups[b].length-groups[a].length).forEach(s=>{
  const pos=stations[s],point=map.latLngToContainerPoint(pos),n=groups[s].length;
  const size=n>9?43:n>1?35:27;
  const marker=L.marker(pos,{title:s+'站 '+n+' 筆',icon:L.divIcon({className:'bubble '+(s===focus||n>=10?'hot':''),html:String(n),iconSize:[size,size]}),zIndexOffset:s===focus?1000:n*10}).addTo(layer);
  const label=point.y>80&&!occupied.some(p=>Math.abs(p.x-point.x)<100&&Math.abs(p.y-point.y)<72);
  if(label)occupied.push(point);
  marker.bindTooltip(esc(s)+'站',{permanent:label,direction:'top',offset:[0,-size/2]});
  marker.on('click',()=>{focus=focus===s?'':s;render();$('#side').scrollIntoView({block:'nearest'})});
 });
}
function fit(){
 if(!map||view!=='map')return;
 map.invalidateSize();
 const pts=Object.keys(groups).map(k=>stations[k]);
 if(focus)map.setView(stations[focus],15,{animate:false});
 else if(pts.length)map.fitBounds(pts,{padding:[46,56],maxZoom:15,animate:false});
 draw();
}
function render(reset=true){
 if(!['map','list','me'].includes(view))view='map';
 if(location.hash!=='#'+view)try{history.replaceState(null,'','#'+view)}catch{}
 document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('on',b.dataset.view===view));
 $('main').classList.toggle('wide',view!=='map');
 $('#saved').classList.toggle('on',only);
 $('#filters').textContent='篩選'+(areas.length+selected.length?' ('+(areas.length+selected.length)+')':'');
 const terms=q.value.trim().toLowerCase().split(/\s+/);
 rows=places.filter(p=>(!only||flag(p,'fav'))&&(view!=='me'||flag(p,'fav')||flag(p,'visited'))&&(!city.value||city.value===p.where)&&(!areas.length||areas.includes(p.area))&&(!selected.length||selected.includes(p.category))&&terms.every(t=>p.text.includes(t)));
 groups={};
 for(const p of rows)if(p.station)(groups[p.station]??=[]).push(p);
 if(!groups[focus]||view!=='map')focus='';
 visible=focus?groups[focus]:rows;
 $('#summary').textContent=(focus?focus+'站':view==='me'?'我的紀錄':'探索地點')+' · '+visible.length;
 $('#legend').textContent='車站位置 · 數字為周邊筆數 ｜ '+rows.filter(p=>p.station).length+'/'+rows.length+' 筆有站點';
 if(!Object.keys(groups).length)$('#legend').textContent='沒有可標示的站點，請查看清單';
 $('#options').innerHTML=(focus?'<button id="all">清除站點 ×</button>':'')+'<button id="style">'+(compact?'切換卡片':'切換列表')+'</button>';
 $('#style').onclick=()=>{compact=!compact;render(false)};
 if($('#all'))$('#all').onclick=()=>{focus='';render()};
 const cards=$('#cards');
 cards.classList.toggle('compact',compact);
 cards.innerHTML=visible.map(p=>'<article>'+photo(p)+'<div style="padding-right:32px">'+tag(p)+'</div><button class="title" data-id="'+p.i+'">'+esc(title(p))+'</button><button class="fav" aria-label="收藏 '+esc(title(p))+'" aria-pressed="'+flag(p,'fav')+'" data-fav="'+p.i+'">'+(flag(p,'fav')?'♥':'♡')+'</button><span class="meta">'+esc(join([p.type,p.description||p.address]).slice(0,90))+'</span>'+links(p)+'</article>').join('')||'<article>'+(data.error?'無法連到資料庫，請稍後重新整理。':view==='me'?'目前沒有符合的紀錄。點店家旁的愛心即可收藏。':'找不到符合的地點。')+'<button id="clear">顯示全部地點</button></article>';
 if($('#clear'))$('#clear').onclick=()=>{view='list';city.value=q.value=focus='';only=false;areas=[];selected=[];render()};
 $('#random').disabled=!visible.length;
 if(reset){cards.scrollTop=0;fit()}else draw();
}
$('#cards').onclick=e=>{
 const d=e.target.dataset;
 if(d.id!=null)detail(places[d.id]);
 if(d.fav!=null)toggle(places[d.fav],'fav');
};
$('#filters').onclick=()=>{
 let cats=[...selected],zones=[...areas];
 const base=places.filter(p=>!city.value||p.where===city.value);
 show('<h2>篩選地點</h2><p>分類 · 可複選</p><div class="tags" id="cats"></div><p>地區 · 可複選</p><div class="tags" id="zones"></div><br><button id="reset">清除條件</button><button class="primary" id="apply">套用篩選</button>');
 function chips(id,values,active){
  $(id).replaceChildren(...unique(values).map(v=>{
   const b=document.createElement('button');b.textContent=v;b.classList.toggle('on',active.includes(v));
   b.onclick=()=>{if(active.includes(v))active.splice(active.indexOf(v),1);else active.push(v);b.classList.toggle('on')};return b;
  }));
 }
 chips('#cats',base.map(p=>p.category),cats);chips('#zones',base.map(p=>p.area),zones);
 $('#apply').onclick=()=>{selected=cats;areas=zones;focus='';dlg.close();render()};
 $('#reset').onclick=()=>{zones.length=cats.length=0;$('#apply').click()};
};
$('#random').onclick=()=>{let list=visible.filter(p=>p.i!==last);if(!list.length)list=visible;if(list.length){const p=list[Math.floor(Math.random()*list.length)];last=p.i;detail(p)}};
$('#saved').onclick=()=>{only=!only;focus='';render()};
$('#fit').onclick=()=>{focus='';render()};
q.oninput=()=>{focus='';render()};
city.onchange=()=>{areas=[];selected=[];focus='';render()};
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{view=b.dataset.view;focus='';only=false;render()});
window.onhashchange=()=>{view=location.hash.slice(1);render()};
if(window.L){
 map=L.map('map',{zoomControl:false,zoomSnap:.25,minZoom:2,maxZoom:18}).setView([37.55,126.99],12);
 L.control.zoom({position:'bottomright'}).addTo(map);
 if(location.protocol.startsWith('http')){
 const tile=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',maxZoom:19}).addTo(map);
 tile.once('tileerror',()=>$('#status').textContent='部分底圖未載入，仍可依車站查找。');
 }else $('#status').textContent+=' 下載版顯示車站分布，網站版另有街道底圖。';
 layer=L.layerGroup().addTo(map);map.on('zoomend moveend',draw);
}else{$('#map').textContent='地圖元件未載入，仍可使用清單。';$('#fit').hidden=true;view='list'}
if(window.L)view=location.hash.slice(1)||'map';
render();
</script></body></html>
`;
