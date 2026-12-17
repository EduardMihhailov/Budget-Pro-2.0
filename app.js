'use strict';
const words={ru:['Бюджет','Магазин','Платежи','Настройки','Доходы','Расходы','Остаток','Добавить','Название','Сумма €','Дата','Категория','История','Нет записей','Удалить','Продукты','Алкоголь','Сигареты','Транспорт','Жильё','Страховки','Кредиты','Долги','Здоровье','Прочее','Зарплата','Сканировать штрихкод','Фото ценника','Язык','Автоматически','Экспорт копии','Импорт копии','Оплачено','Запланированные платежи','Поиск товара','Штрихкод','Цена вводится вручную, если не распознана','Не удалось распознать. Введите данные вручную.','Сохранить','Отмена','Магазин / продавец','Количество','Распознанный текст','Данные хранятся на устройстве. Регулярно сохраняйте резервную копию.','Удалить запись?','Сканер недоступен. Введите штрихкод вручную.','Загрузка…','Не найдено','Месяц','Изменить'],fi:['Budjetti','Kauppa','Maksut','Asetukset','Tulot','Menot','Saldo','Lisää','Nimi','Summa €','Päivä','Luokka','Historia','Ei merkintöjä','Poista','Ruoka','Alkoholi','Tupakka','Liikenne','Asuminen','Vakuutukset','Luotot','Velat','Terveys','Muut','Palkka','Skannaa viivakoodi','Kuva hintalapusta','Kieli','Automaattinen','Vie varmuuskopio','Tuo varmuuskopio','Maksettu','Tulevat maksut','Hae tuotetta','Viivakoodi','Syötä hinta käsin, jos sitä ei tunnisteta','Tunnistus epäonnistui. Syötä tiedot käsin.','Tallenna','Peruuta','Kauppa / myyjä','Määrä','Tunnistettu teksti','Tiedot tallennetaan laitteelle. Tee varmuuskopio säännöllisesti.','Poistetaanko merkintä?','Skanneri ei ole käytettävissä. Syötä viivakoodi käsin.','Ladataan…','Ei löytynyt','Kuukausi','Muokkaa'],et:['Eelarve','Pood','Maksed','Seaded','Tulud','Kulud','Jääk','Lisa','Nimi','Summa €','Kuupäev','Kategooria','Ajalugu','Kirjeid pole','Kustuta','Toit','Alkohol','Tubakas','Transport','Eluase','Kindlustus','Laenud','Võlad','Tervis','Muu','Palk','Skanni triipkood','Hinnasildi foto','Keel','Automaatne','Ekspordi varukoopia','Impordi varukoopia','Makstud','Planeeritud maksed','Otsi toodet','Triipkood','Sisesta hind käsitsi, kui seda ei tuvastata','Tuvastamine ebaõnnestus. Sisesta andmed käsitsi.','Salvesta','Loobu','Pood / müüja','Kogus','Tuvastatud tekst','Andmed salvestatakse seadmesse. Tee regulaarselt varukoopia.','Kustuta kirje?','Skanner pole saadaval. Sisesta triipkood käsitsi.','Laadimine…','Ei leitud','Kuu','Muuda']};
const $=id=>document.getElementById(id), key='budget-pro-2.0';let db;try{db=JSON.parse(localStorage.getItem(key))||{rows:[],plans:[],lang:'auto'}}catch{db={rows:[],plans:[],lang:'auto'}}let tab=0,edit=null,stream=null,scanner=null;const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};let month=today().slice(0,7);const lang=()=>db.lang==='auto'?(navigator.language||'ru').slice(0,2):db.lang;const t=i=>(words[lang()]||words.ru)[i];const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const money=n=>new Intl.NumberFormat(words[lang()]?lang():'ru',{style:'currency',currency:'EUR'}).format(n/100);const save=()=>localStorage.setItem(key,JSON.stringify(db));const id=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random();const cats=(income=false)=>income?[25,24]:[15,16,17,18,19,20,21,22,23,24];const opts=(a,v)=>a.map(i=>`<option value="${i}" ${i==v?'selected':''}>${t(i)}</option>`).join('');const field=(i,html)=>`<label>${t(i)}${html}</label>`;function stop(){cameraEpoch32++;ocrEpoch32++;if($('labelCamera32'))$('labelCamera32').innerHTML='';if(stream)stream.getTracks().forEach(x=>x.stop());stream=null;if(scanner){try{scanner.stop().catch(()=>{})}catch{}scanner=null}}function go(n){stop();tab=n;edit=null;render()}function render(){document.documentElement.lang=words[lang()]?lang():'ru';$('nav').innerHTML=[0,1,2,3].map((n)=>`<button class="${tab===n?'active':''}" onclick="go(${n})">${['▥','▣','▦','⚙'][n]} ${t(n)}</button>`).join('');$('app').innerHTML=[budget,shop,plans,settings][tab]();}function budget(){let rows=db.rows.filter(r=>r.date.startsWith(month)),inc=rows.filter(r=>r.income).reduce((a,r)=>a+r.amount,0),out=rows.filter(r=>!r.income).reduce((a,r)=>a+r.amount,0);return `<section>${field(48,`<input type="month" value="${month}" onchange="month=this.value;render()">`)}<div class="stats">${[[4,inc],[5,out],[6,inc-out]].map(([i,v])=>`<div>${t(i)}<strong class="${i===5||v<0?'red':'green'}">${money(v)}</strong></div>`).join('')}</div><h2>${t(5)}</h2>${cats().map(c=>{let v=rows.filter(r=>!r.income&&r.cat===c).reduce((a,r)=>a+r.amount,0);return v?`${t(c)} · ${money(v)}<div class="bar"><i style="width:${v/out*100}%"></i></div>`:''}).join('')||t(13)}</section><section><h2>${t(7)}</h2>${form(false)}</section><section><h2>${t(12)}</h2>${list(rows)}</section>`}function form(shopMode){let r=edit||{};return `<form onsubmit="add(event,${shopMode})">${shopMode?'':`<select id="kind" onchange="$('cat').innerHTML=opts(cats(this.value==='1'))"><option value="0">${t(5)}</option><option value="1" ${r.income?'selected':''}>${t(4)}</option></select>`}${field(8,`<input id="name" required value="${esc(r.name)}">`)}${field(9,`<input id="amount" inputmode="decimal" required value="${r.amount!=null?(r.amount/100/(r.qty||1)).toFixed(2):''}">`)}${shopMode?field(41,`<input id="qty" type="number" min="1" step="1" value="${r.qty||1}" required>`)+field(40,`<input id="store" value="${esc(r.store)}">`):''}${field(10,`<input id="date" type="date" required value="${r.date||today()}">`)}${field(11,`<select id="cat">${opts(cats(r.income),r.cat)}</select>`)}<button class="primary">${t(edit?38:7)}</button>${edit?`<button type="button" onclick="edit=null;render()">${t(39)}</button>`:''}</form>`}function add(e,shopMode){e.preventDefault();let qty=shopMode?Number($('qty').value):1,price=Number($('amount').value.replace(',','.'));if(!Number.isFinite(price)||price<=0||!Number.isSafeInteger(qty)||qty<1){alert(t(37));return}let r={id:edit?.id||id(),name:$('name').value.trim(),amount:Math.round(price*qty*100),qty,date:$('date').value,cat:Number($('cat').value),income:!shopMode&&$('kind').value==='1',store:shopMode?$('store').value:edit?.store||'',shop:shopMode||!!edit?.shop};if(edit)db.rows=db.rows.filter(x=>x.id!==edit.id);if(shopMode){r.barcode=$('barcode').value.trim();r.weight=$('weight')?.value||'';r.unitPrice=$('unitPrice')?.value||'';remember(r)}db.rows.push(r);edit=null;save();render()}function list(rows){return [...rows].sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<div class="line"><div>${esc(r.name)}<small>${r.date} · ${t(r.cat)} ${esc(r.store||'')}</small></div><strong class="${r.income?'green':'red'}">${r.income?'+':'−'}${money(r.amount)}</strong><button onclick="change('${r.id}')">✎</button><button onclick="del('rows','${r.id}')">×</button></div>`).join('')||t(13)}function change(i){edit=db.rows.find(r=>r.id===i);tab=edit.shop?1:0;render();$('name').focus()}function del(k,i){if(confirm(t(44))){db[k]=db[k].filter(r=>r.id!==i);save();render()}}function oldShop(){return `<section><h2>${t(1)}</h2><button onclick="scan()">${t(26)}</button><div id="camera"></div>${field(35,'<input id="barcode" inputmode="numeric">')}<button onclick="lookup()">${t(34)}</button><button type="button" onclick="clearProduct()">CLEAR</button><p>${t(36)}</p>${field(27,'<input type="file" accept="image/*" capture="environment" onchange="ocr(this.files[0])">')}<div id="status" role="status"></div>${form(true)}</section><section><h2>${t(12)}</h2>${list(db.rows.filter(r=>r.shop))}</section>`}function classify(s){s=s.toLowerCase();return /beer|wine|vodka|olut|viini|alkohol|õlu|vein|пиво|вино|водка/.test(s)?16:/tobacco|cigarette|tupakka|sigaret|табак|сигарет/.test(s)?17:15}async function oldLookup(){let code=$('barcode').value.trim();if(!/^\d{8,14}$/.test(code))return; $('status').textContent=t(46);try{let res=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,product_name_fi,product_name_et,product_name_ru,categories_tags');let j=await res.json();if(j.status!==1)throw Error();let p=j.product; if(tab!==1)return;$('name').value=p['product_name_'+lang()]||p.product_name||code;$('cat').value=classify($('name').value+' '+(p.categories_tags||[]).join(' '));$('status').textContent=''}catch{if($('status'))$('status').textContent=t(47)}}function loadScript(url){return new Promise((ok,no)=>{let s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=no;document.head.append(s)})}async function scan(){stop();try{if(!window.Html5Qrcode)await loadScript('https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js');if(tab!==1)return;scanner=new Html5Qrcode('camera');await scanner.start({facingMode:'environment'},{fps:10,qrbox:{width:240,height:130}},code=>{if(tab!==1)return;$('barcode').value=code;stop();lookup()},()=>{})}catch{if($('status'))$('status').textContent=t(45)}}async function oldOcr(file){if(!file)return;$('status').textContent=t(46);try{if(!window.Tesseract)await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');let result=await Tesseract.recognize(file,'eng+fin+est+rus');if(tab!==1)return;let text=result.data.text;let prices=text.match(/\b\d{1,5}[,.]\d{2}\b/g)||[];let name=text.split('\n').map(s=>s.trim()).find(s=>/[a-zа-яõäöü]{3}/i.test(s)&&!/^eur/i.test(s));if(name){$('name').value=name;$('cat').value=classify(name)}if(prices.length===1)$('amount').value=prices[0].replace(',','.');$('status').textContent=t(42)+': '+text+' '+(prices.length!==1?t(36):'')}catch{if($('status'))$('status').textContent=t(37)}}
const extra={ru:['Фото весового ценника','Фото чека','Вес, кг','Цена за кг, €','Проверьте итоговую цену','Весовой код: формат магазина неизвестен. Сфотографируйте этикетку.','Проверить и добавить позиции','Итог чека','Проверьте позиции: скидки и итог могут отличаться.','Остановить камеру','Распознанные позиции','Нет надёжно распознанных позиций'],fi:['Kuva punnitustarrasta','Kuva kuitista','Paino, kg','Kilohinta, €','Tarkista kokonaishinta','Punnituskoodi: kuvaa tarra, koodin muoto ei ole tiedossa.','Tarkista ja lisää tuotteet','Kuitin summa','Tarkista tuotteet ja alennukset.','Pysäytä kamera','Tunnistetut tuotteet','Tuotteita ei tunnistettu luotettavasti'],et:['Kaalusildi foto','Tšeki foto','Kaal, kg','Kilohind, €','Kontrolli koguhinda','Kaalukood: pildista silti, koodi vorming pole teada.','Kontrolli ja lisa tooted','Tšeki summa','Kontrolli tooteid ja allahindlusi.','Peata kaamera','Tuvastatud tooted','Tooteid ei tuvastatud usaldusväärselt']};
const x=i=>(extra[lang()]||extra.ru)[i];
function weighted(code){return /^2\d{12}$/.test(code)}
function validEAN(code){return /^\d{13}$/.test(code)&&[...code].reduce((a,c,i)=>a+Number(c)*(i%2?3:1),0)%10===0}
function productKey(code){return weighted(code)&&validEAN(code)?'w:'+code.slice(0,7):'b:'+code}
function remember(r){if(!r.barcode||!r.name)return;db.products=db.products||{};db.products[productKey(r.barcode)]={name:r.name,cat:r.cat,store:r.store};}
function shop(){return `<section><h2>${t(1)}</h2><button onclick="scan()">${t(26)}</button> <button onclick="stop()">${x(9)}</button><div id="camera"></div>${field(35,`<input id="barcode" inputmode="numeric" value="${esc(edit?.barcode)}">`)}<button onclick="lookup()">${t(34)}</button><button type="button" onclick="clearProduct()">CLEAR</button><p>${t(36)}</p><button type="button" onclick="openCamera32()">${camText32()[0]}</button><div id="labelCamera32"></div><div id="barcodePhoto32" hidden></div><label>${x(0)}<input type="file" accept="image/*" capture="environment" onchange="ocr(this.files[0],false)"></label><label>${x(1)}<input type="file" accept="image/*" capture="environment" onchange="ocr(this.files[0],true)"></label><div id="status" role="status" style="white-space:pre-wrap"></div><div id="receipt"></div><label>${x(2)}<input id="weight" oninput="recalc30()" inputmode="decimal" value="${esc(edit?.weight)}"></label><label>${x(3)}<input id="unitPrice" oninput="recalc30()" inputmode="decimal" value="${esc(edit?.unitPrice)}"></label>${form(true)}</section><section><h2>${t(12)}</h2>${list(db.rows.filter(r=>r.shop))}</section>`}
async function lookup(){let code=$('barcode').value.trim();if(!/^\d{8,14}$/.test(code))return;let known=db.products?.[productKey(code)];if(known){$('name').value=known.name;$('cat').value=known.cat;$('store').value=known.store||'';}if(weighted(code)){ $('status').textContent=ui34()[8];return}if(known){$('status').textContent=x(4);return}await oldLookup()}
const num=s=>Number(String(s).replace(',','.'));
function parseLabel(text){
let lines=text.split(/\n/).map(s=>s.trim()).filter(Boolean);
let store=lines.find(s=>/prisma|lidl|k-market|k-citymarket|s-market|rimi|coop|selver/i.test(s))||'';
let name=lines.find(s=>/\b(banaani|banana|banaan|chiquita|omena|päärynä|tomaatti|kurkku|peruna|sipuli|appelsiini|mandariini|paprika|avokado|viinirypäle|porkkana|kaali|salaatti|mango|kiivi|sitruuna|vesimeloni)\b/i.test(s))||'';
if(/banaani\s+chiquita/i.test(name))name='Banaani Chiquita';

let w=text.match(/\b(\d+[,.]\d{3})\s*(?:kg|k9)\b/i);
let u=text.match(/\b(\d+[,.]\d{2})\s*(?:€|eur)?\s*\/?\s*(?:kg|k9|ko)\b/i);

let weight=w?num(w[1]):'';
let unit=u?num(u[1]):'';

let clean=lines.filter(s=>!/(\d{1,2}[./-]\d{1,2}[./-]\d{2,4})|\d{8,}/.test(s));

let weights=clean.filter(s=>/^\d{1,2}[,.]\d{3}$/.test(s)).map(s=>num(s)).filter(n=>n>0&&n<=50);

let prices=clean.filter(s=>/^\d{1,3}[,.]\d{2}$/.test(s)).map(s=>num(s)).filter(n=>n>0&&n<=500);

if(weight===''&&weights.length===1)weight=weights[0];

if(unit===''&&weight!==''&&prices.length===1)unit=prices[0];

let totals=[...text.matchAll(/\b(\d+[,.]\d{2})\s*(?:€|eur)(?!\s*\/?\s*(?:kg|k9|ko)\b)/gi)].map(m=>num(m[1]));

let total=totals.length===1?totals[0]:null;

if(weight!==''&&unit!==''){
let calc=Math.round(weight*unit*100)/100;
if(total===null)total=calc;
else if(Math.abs(total-calc)>0.01)total=null;
}

return {store,name,weight,unit,total};
}

async function prepareLabel(file){let img=new Image(),url=URL.createObjectURL(file);try{await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});let c=document.createElement('canvas'),scale=Math.min(2,2200/Math.max(img.width,img.height));c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);let ctx=c.getContext('2d');ctx.drawImage(img,0,0,c.width,c.height);let d=ctx.getImageData(0,0,c.width,c.height),hist=new Uint32Array(256);for(let i=0;i<d.data.length;i+=4){let v=Math.round(.299*d.data[i]+.587*d.data[i+1]+.114*d.data[i+2]);d.data[i]=d.data[i+1]=d.data[i+2]=v;hist[v]++}let lo=0,hi=255,n=c.width*c.height*.02,sum=0;while(lo<255&&(sum+=hist[lo])<n)lo++;sum=0;while(hi>0&&(sum+=hist[hi])<n)hi--;for(let i=0;i<d.data.length;i+=4){let v=Math.max(0,Math.min(255,(d.data[i]-lo)*255/Math.max(1,hi-lo)));d.data[i]=d.data[i+1]=d.data[i+2]=v}ctx.putImageData(d,0,0);return c}finally{URL.revokeObjectURL(url)}}
function parseReceipt(text){let rows=[],total=null;for(let line of text.split(/\n/)){let m=line.trim().match(/^(.+?)\s+(-?\d+[,.]\d{2})\s*(?:€|EUR)?\s*$/i);if(!m)continue;let name=m[1].trim(),amount=Math.round(num(m[2])*100);if(/yhteensä|maksettava|kokku|total|итого/i.test(name)){total=amount;continue}if(/alv|vat|käteinen|kortti|card|change|vaihtoraha|discount|alennus|soodustus|скидка|subtotal/i.test(name)||amount<=0||!/[a-zа-яõäöü]/i.test(name))continue;rows.push({name,amount,cat:classify(name)})}return {rows,total}}
function receiptPreview(text){let r=parseReceipt(text);$('receipt').innerHTML=`<h2>${x(10)}</h2><p>${x(7)}: ${r.total==null?'—':money(r.total)}. ${x(8)}</p>`+r.rows.map((v,i)=>`<div class="panel"><input id="rn${i}" value="${esc(v.name)}"><input id="ra${i}" inputmode="decimal" value="${(v.amount/100).toFixed(2)}"><select id="rc${i}">${opts(cats(),v.cat)}</select><label><input id="rk${i}" type="checkbox" checked style="width:auto"> ${t(7)}</label></div>`).join('')+(r.rows.length?`<button onclick="commitReceipt(${r.rows.length})">${x(6)}</button>`:x(11));}
function commitReceipt(n){let rows=[];for(let i=0;i<n;i++){if(!$('rk'+i).checked)continue;let name=$('rn'+i).value.trim(),amount=Math.round(num($('ra'+i).value)*100);if(!name||!Number.isSafeInteger(amount)||amount<=0){alert(t(37));return}rows.push({id:id(),name,amount,cat:Number($('rc'+i).value),date:$('date').value||today(),store:$('store').value,qty:1,shop:true,income:false})}if(rows.length&&confirm(x(6)+' · '+money(rows.reduce((a,r)=>a+r.amount,0))+'?')){db.cart=db.cart||[];db.cart.push(...rows.map(r=>({...r,mode:'pc',price:r.amount})));save();render()}}
function clearProduct(){stop();edit=null;render()}
function recalc30(){
let w=num($('weight').value),u=num($('unitPrice').value);
$('amount').value=Number.isFinite(w)&&Number.isFinite(u)&&w>0&&u>0?(Math.round(w*u*100)/100).toFixed(2):'';
}
function mergeLabelResults(ranked){
let r={...ranked[0].p};
for(let k of ['store','name','weight','unit']){
let vals=[...new Set(ranked.map(a=>a.p[k]).filter(v=>v!==''&&v!=null))];
if(k==='weight'||k==='unit')r[k]=vals.length===1?vals[0]:'';
else if(!r[k]&&vals.length===1)r[k]=vals[0];
}
let totals=[...new Set(ranked.map(a=>a.p.total).filter(v=>v!=null))];
let inferred=false;
if(r.weight!==''&&r.unit===''){
let candidates=new Map();
for(let a of ranked){
let seen=new Set();
for(let line of a.d.text.split(/\n/)){
if(/\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{8,}/.test(line))continue;
let m=line.trim().match(/^[^\d]*?(\d{1,3}[,.]\d{2})(\d)?\s*$/);
if(!m)continue;
let v=num(m[1]);
if(v>0&&v<=500&&(!m[2]||num(m[1]+m[2])!==r.weight))seen.add(v);
}
for(let v of seen)candidates.set(v,(candidates.get(v)||0)+1);
}
let agreed=[...candidates].filter(([v,n])=>n>=2&&(!totals.length||totals.every(t=>Math.abs(t-Math.round(r.weight*v*100)/100)<=0.01)));
if(agreed.length===1){r.unit=agreed[0][0];inferred=true;}
}
r.total=null;
if(r.weight!==''&&r.unit!==''){
let calc=Math.round(r.weight*r.unit*100)/100;
if(!totals.length||totals.every(t=>Math.abs(t-calc)<=0.01))r.total=calc;
}else if(totals.length===1&&r.weight==='')r.total=totals[0];
r.inferred=inferred;
return r;
}
function cropPaper(c){
let s=Math.min(1,320/Math.max(c.width,c.height)),w=Math.round(c.width*s),h=Math.round(c.height*s),a=document.createElement('canvas');a.width=w;a.height=h;let g=a.getContext('2d');g.drawImage(c,0,0,w,h);let d=g.getImageData(0,0,w,h).data,mask=new Uint8Array(w*h),q=new Int32Array(w*h),best=null;
for(let i=0;i<mask.length;i++){let r=d[i*4],v=d[i*4+1],b=d[i*4+2];mask[i]=Math.min(r,v,b)>145&&Math.max(r,v,b)-Math.min(r,v,b)<65?1:0;}
for(let i=0;i<mask.length;i++){if(!mask[i])continue;let head=0,tail=1,l=w,t=h,r=0,b=0;q[0]=i;mask[i]=0;while(head<tail){let j=q[head++],x=j%w,y=Math.floor(j/w);l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);for(let k of [x>0?j-1:-1,x<w-1?j+1:-1,y>0?j-w:-1,y<h-1?j+w:-1])if(k>=0&&mask[k]){mask[k]=0;q[tail++]=k;}}if(!best||tail>best.n)best={l,t,r,b,n:tail};}
if(!best||best.n<w*h*.08||best.n/((best.r-best.l+1)*(best.b-best.t+1))<.55)return {canvas:c,found:false};
let l=Math.max(0,Math.floor(best.l/s)-8),t=Math.max(0,Math.floor(best.t/s)-8),r=Math.min(c.width,Math.ceil((best.r+1)/s)+8),b=Math.min(c.height,Math.ceil((best.b+1)/s)+8);let out=document.createElement('canvas');out.width=r-l;out.height=b-t;out.getContext('2d').drawImage(c,l,t,r-l,b-t,0,0,out.width,out.height);return {canvas:out,found:true};}
function region29(c,x,y,w,h){let a=document.createElement('canvas');a.width=Math.round(c.width*w);a.height=Math.round(c.height*h);a.getContext('2d').drawImage(c,c.width*x,c.height*y,c.width*w,c.height*h,0,0,a.width,a.height);return a;}
function numeric29(text,dec){let re=new RegExp('(?:^|[^\\d,.])(\\d{1,3}[,.]\\d{'+dec+'})(?![\\d,.])','g');return [...new Set([...text.matchAll(re)].map(m=>num(m[1])).filter(v=>v>0&&v<500))];}
function verified29(w,u,t){let matches=[];for(let a of w)for(let b of u)for(let c of t)if(Math.abs(Math.round(a*b*100)/100-c)<.005)matches.push({weight:a,unit:b,total:c});return matches.length===1?matches[0]:null;}

function finishLabel31(r,zones,ranked){
let warning='';
if(zones){
let w=numeric29(zones.values[1],3),u=numeric29(zones.values[0],2);
let agree=(key,values)=>values.length===1&&(r[key]===values[0]||ranked.some(a=>a.p[key]===values[0])||ranked.some(a=>a.d.text.split(/\n/).some(line=>/^\d{1,3}[,.]\d{2,3}$/.test(line.trim())&&num(line.trim())===values[0])));
if(zones.verified)Object.assign(r,zones.verified);
else {if(agree('weight',w))r.weight=w[0];if(agree('unit',u))r.unit=u[0];}
}
let names=[...ranked.map(a=>a.p.name),zones?.top.name,r.name].filter(Boolean);
if(names.some(n=>/banaani\s+chiquita\b/i.test(n)))r.name='Banaani Chiquita';
let stores=[...ranked.map(a=>a.p.store),zones?.top.store,r.store].filter(Boolean);
if(stores.some(n=>/prisma\s+[i|l]t[äa]harju/i.test(n)))r.store='PRISMA ITÄHARJU';
else if(/prisma/i.test(r.store||''))r.store='PRISMA';
if(Number.isFinite(r.weight)&&r.weight>0&&Number.isFinite(r.unit)&&r.unit>0){
let calc=Math.round(r.weight*r.unit*100)/100;
let printed=[...ranked.map(a=>a.p.total).filter(v=>v!=null),...(zones?numeric29(zones.values[2],2):[])];
warning=printed.some(v=>Math.abs(v-calc)>.01)||(zones&&!zones.verified)?'Сумма рассчитана по весу и цене. Сверьте с этикеткой.':'Проверьте итоговую цену';
r.total=calc;
}
r.warning=warning;return r;
}



// Budget Pro 4.0: independent bitmap matching, adjustable price crop.
function bitmap40(canvas){
 const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height,d=g.getImageData(0,0,w,h).data;
 let l=w,r=-1,t=h,b=-1;
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=(y*w+x)*4;if((d[i]+d[i+1]+d[i+2])/3<150){l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,y);b=Math.max(b,y);}}
 if(r<l)return null;
 const z=document.createElement('canvas');z.width=20;z.height=32;let q=z.getContext('2d');q.fillStyle='white';q.fillRect(0,0,20,32);q.drawImage(canvas,l,t,r-l+1,b-t+1,0,0,20,32);
 let v=q.getImageData(0,0,20,32).data;return Array.from({length:640},(_,i)=>1-(v[i*4]+v[i*4+1]+v[i*4+2])/765);
}
let templates40;
function match40(v){
 if(!v)return null;
 if(!templates40){templates40=[];for(let font of ['Arial','Helvetica','Verdana','Courier New','sans-serif','monospace'])for(let weight of ['400','700'])for(let n=0;n<10;n++){
 let c=document.createElement('canvas');c.width=90;c.height=100;let g=c.getContext('2d');g.fillStyle='white';g.fillRect(0,0,90,100);g.fillStyle='black';g.font=weight+' 76px '+font;g.fillText(String(n),8,80);templates40.push({n,v:bitmap40(c)});
 }}
 let scores=Array(10).fill(Infinity);
 for(let t of templates40){let e=v.reduce((a,x,i)=>a+Math.abs(x-t.v[i]),0)/v.length;scores[t.n]=Math.min(scores[t.n],e);}
 let rank=scores.map((e,n)=>({e,n})).sort((a,b)=>a.e-b.e);
 return rank[0].e<.24&&rank[1].e-rank[0].e>.025?rank[0].n:null;
}
function process40(c,zoom=1,contrast=1.4,sharp=.5){
 let z=document.createElement('canvas'),scale=Math.min(zoom,2600/Math.max(c.width,c.height));z.width=Math.max(1,Math.round(c.width*scale));z.height=Math.max(1,Math.round(c.height*scale));
 let g=z.getContext('2d');g.drawImage(c,0,0,z.width,z.height);let d=g.getImageData(0,0,z.width,z.height),w=z.width,h=z.height,v=new Float32Array(w*h);
 for(let i=0;i<v.length;i++)v[i]=Math.max(0,Math.min(255,((d.data[i*4]*.299+d.data[i*4+1]*.587+d.data[i*4+2]*.114)-128)*contrast+128));
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){let i=y*w+x,a=v[i];if(x&&y&&x<w-1&&y<h-1)a+=sharp*(4*a-v[i-1]-v[i+1]-v[i-w]-v[i+w]);d.data[i*4]=d.data[i*4+1]=d.data[i*4+2]=a;}
 g.putImageData(d,0,0);return z;
}
function readBitmap40(c){
 let g=c.getContext('2d'),w=c.width,h=c.height,d=g.getImageData(0,0,w,h).data,spans=[],start=-1;
 for(let x=0;x<=w;x++){let ink=false;if(x<w)for(let y=0;y<h;y++){let i=(y*w+x)*4;if(d[i]<145){ink=true;break;}}
 if(ink&&start<0)start=x;if(!ink&&start>=0){spans.push([start,x]);start=-1;}}
 let parts=spans.map(([l,r])=>{let top=h,b=-1;for(let x=l;x<r;x++)for(let y=0;y<h;y++)if(d[(y*w+x)*4]<145){top=Math.min(top,y);b=Math.max(b,y);}return {l,r,top,b,height:b-top+1};});
 let max=Math.max(0,...parts.map(p=>p.height)),out='';
 for(let p of parts){if(p.height<max*.38){if(p.b>h*.45)out+='.';continue;}let z=document.createElement('canvas');z.width=p.r-p.l;z.height=p.height;z.getContext('2d').drawImage(c,p.l,p.top,z.width,z.height,0,0,z.width,z.height);let n=match40(bitmap40(z));if(n===null)return null;out+=n;}
 return /^\d{1,5}\.\d{2}$/.test(out)?Number(out):null;
}
function priceCrop40(c,b){let z=document.createElement('canvas');z.width=Math.max(1,b.x1-b.x0);z.height=Math.max(1,b.y1-b.y0);z.getContext('2d').drawImage(c,b.x0,b.y0,z.width,z.height,0,0,z.width,z.height);return z;}
function confirm40(r,canvas,word,initial){
 const host=$('status'),panel=document.createElement('div');panel.style.cssText='border:1px solid #888;padding:10px;border-radius:8px';
 panel.innerHTML='<p>Budget Pro 4.0 — выделите только цену на фотографии двумя касаниями (верхний левый и нижний правый углы).</p>';
 let preview=document.createElement('canvas');preview.width=canvas.width;preview.height=canvas.height;preview.style.cssText='width:100%;height:auto;touch-action:manipulation';panel.append(preview);
 let box=word?.bbox||{x0:0,y0:0,x1:canvas.width,y1:canvas.height},first=null;
 const draw=()=>{let g=preview.getContext('2d');g.drawImage(canvas,0,0);g.strokeStyle='#00cc66';g.lineWidth=Math.max(3,canvas.width/200);g.strokeRect(box.x0,box.y0,box.x1-box.x0,box.y1-box.y0);};
 let controls=[];for(let [label,min,max,step,val] of [['Увеличение',1,3,.25,2],['Контраст',.5,3,.1,1.4],['Резкость',0,1.5,.1,.5]]){let l=document.createElement('label');l.textContent=label;let i=document.createElement('input');i.type='range';Object.assign(i,{min,max,step,value:val});l.append(i);panel.append(l);controls.push(i);}
 let crop=document.createElement('canvas');crop.style.cssText='width:100%;max-height:240px;object-fit:contain;background:white';panel.append(crop);
 const update=()=>{let z=process40(priceCrop40(canvas,box),...controls.map(i=>Number(i.value)));crop.width=z.width;crop.height=z.height;crop.getContext('2d').drawImage(z,0,0);};
 controls.forEach(i=>i.oninput=update);
 preview.onclick=e=>{let b=preview.getBoundingClientRect(),p={x:Math.round((e.clientX-b.left)*canvas.width/b.width),y:Math.round((e.clientY-b.top)*canvas.height/b.height)};if(!first){first=p;return;}if(Math.abs(p.x-first.x)>5&&Math.abs(p.y-first.y)>5){box={x0:Math.min(p.x,first.x),y0:Math.min(p.y,first.y),x1:Math.max(p.x,first.x),y1:Math.max(p.y,first.y)};draw();update();}first=null;};
 let msg=document.createElement('p'),input=document.createElement('input');input.inputMode='decimal';input.placeholder='Цена за штуку / итог за вес';let original=r.mode==='pc'?r.price:r.total;
 msg.textContent='Tesseract: '+(original??'—')+'; сравнение по форме цифр: '+(initial??'—');input.value=initial!=null&&original===initial?String(initial):'';panel.append(msg,input);
 let btn=document.createElement('button');btn.type='button';btn.textContent='Распознать выделенную цену';btn.onclick=async()=>{btn.disabled=true;let worker;try{let independent=readBitmap40(crop);worker=await Tesseract.createWorker('eng',1);await worker.setParameters({tessedit_char_whitelist:'0123456789,.',tessedit_pageseg_mode:'7'});let text=(await worker.recognize(crop)).data.text.trim();let n=/^\d{1,5}[,.]\d{2}$/.test(text)?num(text):null;msg.textContent='Tesseract: '+(n??'—')+'; по форме: '+(independent??'—');input.value=n!==null&&n===independent?String(n):'';if(n!==null&&n!==independent){let pick=document.createElement('button');pick.type='button';pick.textContent='Выбрать '+n;pick.onclick=()=>input.value=n;panel.append(pick);}if(independent!==null&&n!==independent){let pick=document.createElement('button');pick.type='button';pick.textContent='Выбрать '+independent;pick.onclick=()=>input.value=independent;panel.append(pick);}}catch(e){msg.textContent='Ошибка OCR: '+e.message;}finally{if(worker)await worker.terminate().catch(()=>{});btn.disabled=false;}};panel.append(btn);
 let apply=document.createElement('button');apply.type='button';apply.textContent='Подтвердить цену';apply.onclick=()=>{let n=num(input.value);if(!Number.isFinite(n)||n<=0||!$('mode34').value)return;$('amount').value=n.toFixed(2);preview34();panel.remove();};panel.append(apply);host.append(panel);$('amount').value='';preview34();draw();update();
}
async function ocr(file,receipt){
if(!file)return;
stop();
const job=++ocrEpoch32, statusNode=$('status');
$('receipt').innerHTML='';
let worker,stage='Загрузка OCR';
try{
if(job!==ocrEpoch32||$('status')!==statusNode)return;statusNode.textContent=stage;
if(!window.Tesseract)await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
let img=new Image(),url=URL.createObjectURL(file);
try{
await new Promise((ok,no)=>{img.onload=ok;img.onerror=no;img.src=url});
}finally{URL.revokeObjectURL(url)}
let c=document.createElement('canvas');
let scale=Math.min(2,2400/Math.max(img.width,img.height));
c.width=Math.round(img.width*scale);
c.height=Math.round(img.height*scale);
let ctx=c.getContext('2d');
ctx.drawImage(img,0,0,c.width,c.height);
let photoCode=receipt?'':await decodePhoto32(c);
if(job!==ocrEpoch32||$('status')!==statusNode)return;
worker=await Tesseract.createWorker('fin+eng',1);
let results=[],zones=null;
let paper=receipt?{canvas:c,found:false}:cropPaper(c);
let original32=c;
c=paper.canvas;
async function read(image,mode,rect){
await worker.setParameters({tessedit_pageseg_mode:String(mode)});
let r=await worker.recognize(image,rect?{rectangle:rect}:{});
results.push(r.data);
return r.data;
}
stage='Поиск текста этикетки';
if(job!==ocrEpoch32||$('status')!==statusNode)return;statusNode.textContent=stage;
let full=await read(c,11); let digitLog=[];
if(!receipt){
let words=(full.words||[]).filter(w=>w.confidence>=45&&/[a-z0-9äö]/i.test(w.text));
if(words.length>=3){
let left=Math.max(0,Math.min(...words.map(w=>w.bbox.x0))-40);
let top=Math.max(0,Math.min(...words.map(w=>w.bbox.y0))-40);
let right=Math.min(c.width,Math.max(...words.map(w=>w.bbox.x1))+40);
let bottom=Math.min(c.height,Math.max(...words.map(w=>w.bbox.y1))+40);
stage='Чтение области этикетки';
if(job!==ocrEpoch32||$('status')!==statusNode)return;statusNode.textContent=stage;
await read(c,6,{left,top,width:right-left,height:bottom-top});
}
stage='Повторное чтение текста';
if(job!==ocrEpoch32||$('status')!==statusNode)return;statusNode.textContent=stage;
await read(c,6);
if(paper.found)await read(original32,11);
}
if(!receipt&&paper.found&&c.width>c.height){
let combined=results.map(d=>d.text).join('\n');
if(/prisma/i.test(combined)){
stage='Чтение отдельных полей Prisma';if(job!==ocrEpoch32||$('status')!==statusNode)return;statusNode.textContent=stage;
let top=await read(region29(c,0,0,1,.31),6);
await worker.setParameters({tessedit_char_whitelist:'0123456789,.',tessedit_pageseg_mode:'7'});
let values=[];
for(let rect of [[.72,.38,.26,.15],[.70,.52,.28,.13],[.65,.63,.33,.23]]){
let d=(await worker.recognize(region29(c,...rect))).data;values.push(d.text||'');}
zones={top:parseLabel(top.text),values,verified:verified29(numeric29(values[1],3),numeric29(values[0],2),numeric29(values[2],2))};
}}
if(tab!==1||job!==ocrEpoch32||$('status')!==statusNode)return;
let ranked=results.map(d=>{
let p=parseLabel(d.text||'');
return {d,p,score:d.confidence+(p.name?20:0)+(p.weight?15:0)+(p.unit?15:0)+(p.total!=null?20:0)};
}).sort((a,b)=>b.score-a.score);
let best=ranked[0],r=receipt?best.p:mergeLabelResults(ranked);
if(!receipt&&r.unit===''&&(r.weight!==''||zones)){
let votes=new Map();
for(let d of results){let seen=new Set(d.text.split(/\n/).map(v=>v.trim()).filter(v=>/^\d{1,3}[,.]\d{2}$/.test(v)).map(num));for(let v of seen)if(v>0&&v<=500)votes.set(v,(votes.get(v)||0)+1);}
let agreed=[...votes].filter(([v,n])=>n>=2);
if(agreed.length===1){r.unit=agreed[0][0];r.inferred=true;if(r.weight!==''){let calc=Math.round(r.weight*r.unit*100)/100;let totals=ranked.map(a=>a.p.total).filter(v=>v!=null);if(totals.every(v=>Math.abs(v-calc)<=.01))r.total=calc;}}
}
if(!receipt){r=finishLabel31(r,zones,ranked);r=label34(r,results.map(d=>d.text),photoCode,zones);if(photoCode){$('barcode').value=photoCode;let known=db.products?.[productKey(photoCode)];if(known){r.name=known.name;r.store=known.store||r.store;}}else $('barcode').value='';$('name').value='';$('store').value='';}

let priceWord40=null, independent40=null;
if(!receipt){
 const target=r.mode==='pc'?r.price:r.total;
 const candidates=(full.words||[]).filter(w=>w.bbox&&/^\d{1,5}[,.]\d{2}$/.test(w.text.trim()));
 priceWord40=candidates.filter(w=>target!=null&&Math.abs(num(w.text)-target)<.005).sort((a,b)=>(b.bbox.y1-b.bbox.y0)-(a.bbox.y1-a.bbox.y0))[0]||null;
 if(priceWord40){try{independent40=readBitmap40(process40(priceCrop40(c,priceWord40.bbox),2));}catch{}}
 if(job!==ocrEpoch32||$('status')!==statusNode)return;
}
if(r.store)$('store').value=r.store;
if(receipt){
receiptPreview(best.d.text);
}else{
if(r.name){
$('name').value=r.name;
$('cat').value=classify(r.name);
}
$('mode34').value=r.mode;
$('weight').value=r.mode==='kg'?r.weight:'';
$('unitPrice').value=r.mode==='kg'?r.unit:'';
$('amount').value=r.mode==='pc'?(r.price==null?'':r.price.toFixed(6).replace(/0+$/,'').replace(/\.$/,'')):(r.total==null?'':r.total.toFixed(2));
$('qty').value=r.mode==='pc'?r.qty:1;
if(r.known) $('cat').value=r.known.cat;
mode34();
}
let diagnostic='Budget Pro 4.0\n'+results.map((d,i)=>'Тест '+(i+1)+': '+Math.round(d.confidence)+'%').join('\n')+'\n'+(paper.found?'Этикетка обрезана':'Границы не найдены')+(zones?'\nПоля: '+zones.values.join(' / '):'')+'\n\n'+best.d.text+'\n\n'+(r.total==null?'Цена не определена':r.inferred?'Цена восстановлена по совпадению OCR. Проверьте вручную.':'Проверьте итоговую цену');
$('status').textContent='Budget Pro 4.0 · '+(r.total==null?'Проверьте недостающие данные':r.warning||'Проверьте итоговую цену');
let details=document.createElement('details'),summary=document.createElement('summary'),body=document.createElement('div');summary.textContent='Подробности OCR';body.textContent=diagnostic;details.append(summary,body);$('status').append(details);if(!receipt){body.textContent+='\nНезависимое сравнение: '+(independent40??'не определено');confirm40(r,c,priceWord40,independent40);}
}catch(e){
if(job===ocrEpoch32&&$('status')===statusNode)$('status').textContent='Ошибка: '+stage+'\n'+(e?.message||String(e));
}finally{
if(worker)await worker.terminate().catch(()=>{});
}
}

function plans(){return `<section><h2>${t(33)}</h2><form onsubmit="addPlan(event)">${field(8,'<input id="pn" required>')}${field(9,'<input id="pa" inputmode="decimal" required>')}${field(10,`<input id="pd" type="date" required value="${today()}">`)}${field(11,`<select id="pc">${opts([20,21,22,19,24])}</select>`)}<button class="primary">${t(7)}</button></form></section><section>${[...db.plans].sort((a,b)=>a.date.localeCompare(b.date)).map(p=>`<div class="line"><div>${esc(p.name)}<small>${p.date} · ${t(p.cat)}</small></div><strong>${money(p.amount)}</strong><button onclick="pay('${p.id}')">${t(32)}</button><button onclick="del('plans','${p.id}')">×</button></div>`).join('')||t(13)}</section>`}function addPlan(e){e.preventDefault();let a=Number($('pa').value.replace(',','.'));if(!Number.isFinite(a)||a<=0)return;db.plans.push({id:id(),name:$('pn').value,amount:Math.round(a*100),date:$('pd').value,cat:Number($('pc').value)});save();render()}function pay(i){let p=db.plans.find(x=>x.id===i);if(!p)return;db.rows.push({...p,id:id(),date:today(),income:false});db.plans=db.plans.filter(x=>x.id!==i);save();render()}function settings(){return `<section>${field(28,`<select onchange="db.lang=this.value;save();render()">${[['auto',t(29)],['ru','Русский'],['fi','Suomi'],['et','Eesti']].map(([v,n])=>`<option value="${v}" ${db.lang===v?'selected':''}>${n}</option>`).join('')}</select>`)}<p>${t(43)}</p><button onclick="backup()">${t(30)}</button>${field(31,'<input type="file" accept=".json,application/json" onchange="restore(this.files[0])">')}</section>`}function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='budget-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}async function restore(f){if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.rows)||!Array.isArray(x.plans)||!['auto','ru','fi','et'].includes(x.lang))throw Error();for(let r of [...x.rows,...x.plans]){if(typeof r.name!=='string'||!Number.isSafeInteger(r.amount)||r.amount<=0||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isInteger(r.cat)||r.cat<15||r.cat>25)throw Error();r.id=id()}if(confirm(t(31)+'?')){db=x;save();render()}}catch{alert(t(37))}}
let cameraEpoch32=0,ocrEpoch32=0;
function camText32(){return ({ru:['Камера ценника','Поместите весь ценник в рамку, держите телефон ровно','Снять ценник','Камера недоступна. Используйте фото ценника.'],fi:['Hintalapun kamera','Aseta koko hintalappu kehykseen','Ota kuva','Kamera ei ole käytettävissä. Käytä kuvaa.'],et:['Hinnasildi kaamera','Paiguta kogu hinnasilt raami','Pildista','Kaamera pole saadaval. Kasuta fotot.']})[lang()]||['Камера ценника','Поместите весь ценник в рамку','Снять ценник','Камера недоступна. Используйте фото ценника.'];}
async function openCamera32(){
 stop();ocrEpoch32++;let epoch=cameraEpoch32,host=$('labelCamera32'),msg=camText32();if(!host)return;
 host.innerHTML=`<p>${msg[1]}</p><div style="position:relative;width:100%;overflow:hidden;background:#111;border-radius:10px"><video id="labelVideo32" autoplay muted playsinline style="display:block;width:100%;height:auto"></video><div style="position:absolute;left:5%;top:20%;width:90%;height:60%;border:2px solid #45e68b;box-shadow:0 0 0 999px #0005;box-sizing:border-box;pointer-events:none"></div></div><button type="button" id="capture32" disabled onclick="captureLabel32()">${msg[2]}</button>`;
 try{let media=await navigator.mediaDevices.getUserMedia({audio:false,video:{facingMode:{ideal:'environment'},width:{ideal:1920},height:{ideal:1080}}});if(epoch!==cameraEpoch32||$('labelCamera32')!==host){media.getTracks().forEach(t=>t.stop());return;}stream=media;let v=$('labelVideo32');v.srcObject=media;await v.play();if(epoch===cameraEpoch32&&$('capture32'))$('capture32').disabled=false;}
 catch(e){if(epoch===cameraEpoch32){stop();if($('status'))$('status').textContent=msg[3];}}
}
function captureLabel32(){let v=$('labelVideo32'),b=$('capture32');if(!v||!v.videoWidth||!v.videoHeight)return;b.disabled=true;let epoch=cameraEpoch32,c=document.createElement('canvas');c.width=Math.round(v.videoWidth*.9);c.height=Math.round(v.videoHeight*.6);c.getContext('2d').drawImage(v,v.videoWidth*.05,v.videoHeight*.2,v.videoWidth*.9,v.videoHeight*.6,0,0,c.width,c.height);c.toBlob(blob=>{if(epoch!==cameraEpoch32)return;stop();if(blob)ocr(new File([blob],'label.jpg',{type:'image/jpeg'}),false);else if($('status'))$('status').textContent=camText32()[3];},'image/jpeg',.98);}
async function decodePhoto32(c){
 try{if('BarcodeDetector' in window){let detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});let hits=await detector.detect(c);let codes=[...new Set(hits.map(h=>h.rawValue).filter(v=>/^\d{8,14}$/.test(v)))];if(codes.length===1)return codes[0];}}catch{}
 let reader,host=$('barcodePhoto32');try{if(!host)return '';if(!window.Html5Qrcode)await loadScript('https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js');if($('barcodePhoto32')!==host)return '';reader=new Html5Qrcode('barcodePhoto32',{formatsToSupport:[Html5QrcodeSupportedFormats.EAN_13,Html5QrcodeSupportedFormats.EAN_8,Html5QrcodeSupportedFormats.UPC_A,Html5QrcodeSupportedFormats.UPC_E],verbose:false});let blob=await new Promise(ok=>c.toBlob(ok,'image/png'));if(!blob)return '';let code=await reader.scanFile(new File([blob],'label.png',{type:'image/png'}),false);return /^\d{8,14}$/.test(code)?code:'';}catch{return '';}finally{try{reader?.clear()}catch{}}
}

function ui34(){return ({ru:['Единица измерения','Штуки','Килограммы','Выберите единицу','Корзина','Оплата','Итого','Цена за штуку / итог за вес, €','Уточните единицу по этикетке','Добавить в корзину'],fi:['Yksikkö','Kappale','Kilogramma','Valitse yksikkö','Ostoskori','Maksa','Yhteensä','Kappalehinta / painon kokonaishinta, €','Tarkista yksikkö etiketistä','Lisää koriin'],et:['Ühik','Tükk','Kilogramm','Vali ühik','Ostukorv','Maksa','Kokku','Tükihind / kaaluhind kokku, €','Kontrolli ühikut sildilt','Lisa korvi']})[lang()]||ui34ru();}
function ui34ru(){return ['Единица измерения','Штуки','Килограммы','Выберите единицу','Корзина','Оплата','Итого','Цена за штуку / итог за вес, €','Уточните единицу по этикетке','Добавить в корзину'];}
function label34(r,texts,code,zones){
 const known=code?(db.products?.['b:'+code]||db.products?.[productKey(code)]):null;
 const pc='(?:kpl|kappaletta|kappale|pcs?|tk|шт\\.?)', kg='(?:kg|k9)';
 const votes={pc:new Map(),kg:new Map(),total:new Map(),qty:new Map(),weight:new Map(),bare:new Map()};
 let hasPC=false,hasKG=false;
 function vote(k,v,i){if(!Number.isFinite(v)||v<=0||v>10000)return;let m=votes[k];if(!m.has(v))m.set(v,new Set());m.get(v).add(i);}
 const decimal='(\\d{1,5}[.,]\\d{2})(?!\\d)';
 texts.forEach((raw,i)=>{
 let text=raw.replace(/\u00a0/g,' ').replace(/(\d)\s*[.,]\s*(\d)/g,'$1.$2');
 hasPC ||= new RegExp('\\b'+pc+'(?![a-z])','i').test(text);
 hasKG ||= /\b(?:kg|k9)\b/i.test(text);
 for(let line of text.split(/\n/)){
 if(/alennus|discount|normaalihinta|vanha hinta|ennen|soodustus/i.test(line))continue;
 if(/\d{1,2}[./-]\d{1,2}[./-]\d{2,4}|\d{8,}/.test(line))continue;
 for(let [k,u] of [['pc',pc],['kg',kg]])for(let m of line.matchAll(new RegExp(decimal+'\\s*(?:€|eur|e)?\\s*/?\\s*'+u+'(?![a-z])','gi')))vote(k,num(m[1]),i);
 for(let m of line.matchAll(new RegExp('(?:^|[^\\d.,])([1-9]\\d{0,2})\\s*'+pc+'(?![a-z])','gi')))vote('qty',num(m[1]),i);
 for(let m of line.matchAll(/(\d+[.,]\d{3})\s*(?:kg|k9)\b/gi))vote('weight',num(m[1]),i);
 for(let m of line.matchAll(new RegExp(decimal+'\\s*(?:€|eur)(?![a-z])','gi'))){
 let rest=line.slice(m.index+m[0].length);
 if(!new RegExp('^\\s*/?\\s*(?:'+pc+'|'+kg+')','i').test(rest))vote('total',num(m[1]),i);
 }
 if(/^\s*\d{1,5}[.,]\d{2}\s*$/.test(line))vote('bare',num(line.trim()),i);
 }
 });
 function pick(k,min=1){let a=[...votes[k]].sort((a,b)=>b[1].size-a[1].size);return a.length&&a[0][1].size>=min&&(!a[1]||a[0][1].size>a[1][1].size)?a[0][0]:null;}
 let mode=hasPC&&!hasKG?'pc':hasKG&&!hasPC?'kg':hasPC&&hasKG?'':known?.mode||(r.weight?'kg':'');
 let qty=pick('qty')||1, weight=pick('weight')||Number(r.weight)||null;
 let unit=pick(mode==='kg'?'kg':'pc'), total=pick('total');
 if(zones){let z=numeric29(zones.values[2]||'',2);if(total===null&&z.length===1&&(z[0]===unit||votes.bare.has(z[0])||votes.total.has(z[0])))total=z[0];}
 if(mode==='kg'&&unit===null)unit=Number(r.unit)||null;
 if(mode==='pc'&&unit!==null){let expected=Math.round(unit*qty*100)/100;if(total!==null&&Math.abs(total-expected)>.01)r.warning='Цена за штуку и итог не совпадают';total=expected;}
 if(total===null&&mode==='pc'&&qty===1)total=pick('bare',2);
 if(total===null&&unit!==null&&(mode==='pc'||weight))total=Math.round(unit*(mode==='pc'?qty:weight)*100)/100;
 if(!mode)total=null;
 if(!r.name)r.name=texts.join('\n').split('\n').map(v=>v.trim()).find(v=>/pizza|pitsa/i.test(v))||'';
 return {...r,mode,known,qty,weight:mode==='kg'?weight||'':'',unit:mode==='kg'?unit||'':'',price:mode==='pc'&&total!==null?total/qty:null,total};
}
const shopBase34=shop, addBase34=add, lookupBase34=lookup;
shop=function(){
 let r=edit||{}, mode=r.mode||(r.weight?'kg':'');
 let html=shopBase34();
 html=html.replace('<label>'+x(2),`<label>${ui34()[0]}<select id="mode34" onchange="mode34(true)"><option value="">${ui34()[3]}</option><option value="pc" ${mode==='pc'?'selected':''}>${ui34()[1]}</option><option value="kg" ${mode==='kg'?'selected':''}>${ui34()[2]}</option></select></label><label>${x(2)}`);
 html=html.replace('id="qty" type="number"','id="qty" oninput="preview34()" type="number"').replace('id="amount" inputmode','id="amount" oninput="preview34()" inputmode');
 html=html.replace(t(edit?38:7)+'</button>',(edit?t(38):ui34()[9])+'</button>');
 return html+`<section><h2>${ui34()[4]}</h2><p id="preview34"></p>${(db.cart||[]).map((v,i)=>`<div class="line"><div>${esc(v.name)}<small>${v.mode==='kg'?v.weight+' kg':v.qty+' × '+money(v.price)} · ${t(v.cat)}</small></div><strong>${money(v.amount)}</strong><button onclick="editCart34(${i})">✎</button><button onclick="removeCart34(${i})">×</button></div>`).join('')}<strong>${ui34()[6]}: ${money((db.cart||[]).reduce((a,v)=>a+v.amount,0))}</strong><button class="primary" onclick="checkout34()" ${(db.cart||[]).length?'':'disabled'}>${ui34()[5]}</button></section>`;
};
function mode34(changed=false){
 let m=$('mode34')?.value;if(!$('weight'))return;
 for(let k of ['weight','unitPrice']){$(k).parentElement.hidden=m!=='kg';$(k).disabled=m!=='kg';}
 $('qty').parentElement.hidden=m!=='pc';$('qty').disabled=m!=='pc';
 if(changed){$('amount').value='';if(m!=='kg'){$('weight').value='';$('unitPrice').value='';}else recalc30();}
 if(m==='kg')$('qty').value=1;
 preview34();
}
function preview34(){if(!$('preview34'))return;let p=num($('amount').value),q=$('mode34').value==='pc'?num($('qty').value):1;$('preview34').textContent=ui34()[6]+': '+money(Math.round((p||0)*(q||0)*100));}
const renderBase34=render;
render=function(){renderBase34();if(tab===1)mode34();};
const recalcBase34=recalc30;
recalc30=function(){if($('mode34')?.value==='kg')recalcBase34();preview34();};
lookup=async function(){await lookupBase34();if(tab!==1||!$('mode34'))return;let code=$('barcode').value.trim(),k=db.products?.['b:'+code]||db.products?.[productKey(code)];$('mode34').value=k?.mode|| (weighted(code)?'':'pc');mode34();};
remember=function(r){if(!r.barcode||!r.name)return;db.products=db.products||{};let v={name:r.name,cat:r.cat,store:r.store,mode:r.mode};db.products['b:'+r.barcode]=v;if(r.mode==='kg'&&weighted(r.barcode)&&validEAN(r.barcode))db.products[productKey(r.barcode)]=v;};
let cartEdit34=null;
add=function(e,shopMode){
 if(!shopMode)return addBase34(e,false);
 e.preventDefault();let mode=$('mode34').value,qty=mode==='pc'?num($('qty').value):1,price=num($('amount').value),weight=num($('weight').value),unitPrice=num($('unitPrice').value);
 if(!mode||!Number.isFinite(price)||price<=0||!Number.isSafeInteger(qty)||qty<1){alert(ui34()[8]);return;}
 let amount=mode==='kg'?Math.round(price*100):Math.round(price*qty*100);
 if(!Number.isSafeInteger(amount)||amount<=0)return;
 let r={id:edit?.id||id(),name:$('name').value.trim(),amount,qty,price:Math.round(price*100),date:$('date').value,cat:Number($('cat').value),income:false,store:$('store').value,shop:true,barcode:$('barcode').value.trim(),mode,weight:mode==='kg'?weight:'',unitPrice:mode==='kg'?unitPrice:''};
 if(!r.name)return;
 db.cart=db.cart||[];
 if(cartEdit34!==null){db.cart[cartEdit34]=r;cartEdit34=null;}else if(edit){db.rows=db.rows.map(v=>v.id===edit.id?r:v);}else db.cart.push(r);
 remember(r);edit=null;save();render();
};
function editCart34(i){cartEdit34=i;edit=db.cart[i];render();$('name').focus();}
function removeCart34(i){db.cart.splice(i,1);cartEdit34=null;edit=null;save();render();}
function checkout34(){if(!db.cart?.length)return;if(!confirm(ui34()[5]+' · '+money(db.cart.reduce((a,r)=>a+r.amount,0))+'?'))return;db.rows.push(...db.cart);db.cart=[];cartEdit34=null;edit=null;save();render();}
const clearBase34=clearProduct;clearProduct=function(){cartEdit34=null;clearBase34();};
const goBase34=go;go=function(n){cartEdit34=null;goBase34(n);};
const layout31=document.createElement('style');layout31.textContent='#app,#app section,#app form,#app label,#app input,#app select,#app details,#app #status{min-width:0;max-width:100%;box-sizing:border-box} #app #status{overflow-wrap:anywhere;white-space:pre-wrap} #app details{overflow-wrap:anywhere} #app input[type=file]{width:100%}';document.head.append(layout31);render();if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});
