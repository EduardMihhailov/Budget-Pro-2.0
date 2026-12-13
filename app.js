'use strict';
const words={ru:['Бюджет','Магазин','Платежи','Настройки','Доходы','Расходы','Остаток','Добавить','Название','Сумма €','Дата','Категория','История','Нет записей','Удалить','Продукты','Алкоголь','Сигареты','Транспорт','Жильё','Страховки','Кредиты','Долги','Здоровье','Прочее','Зарплата','Сканировать штрихкод','Фото ценника','Язык','Автоматически','Экспорт копии','Импорт копии','Оплачено','Запланированные платежи','Поиск товара','Штрихкод','Цена вводится вручную, если не распознана','Не удалось распознать. Введите данные вручную.','Сохранить','Отмена','Магазин / продавец','Количество','Распознанный текст','Данные хранятся на устройстве. Регулярно сохраняйте резервную копию.','Удалить запись?','Сканер недоступен. Введите штрихкод вручную.','Загрузка…','Не найдено','Месяц','Изменить'],fi:['Budjetti','Kauppa','Maksut','Asetukset','Tulot','Menot','Saldo','Lisää','Nimi','Summa €','Päivä','Luokka','Historia','Ei merkintöjä','Poista','Ruoka','Alkoholi','Tupakka','Liikenne','Asuminen','Vakuutukset','Luotot','Velat','Terveys','Muut','Palkka','Skannaa viivakoodi','Kuva hintalapusta','Kieli','Automaattinen','Vie varmuuskopio','Tuo varmuuskopio','Maksettu','Tulevat maksut','Hae tuotetta','Viivakoodi','Syötä hinta käsin, jos sitä ei tunnisteta','Tunnistus epäonnistui. Syötä tiedot käsin.','Tallenna','Peruuta','Kauppa / myyjä','Määrä','Tunnistettu teksti','Tiedot tallennetaan laitteelle. Tee varmuuskopio säännöllisesti.','Poistetaanko merkintä?','Skanneri ei ole käytettävissä. Syötä viivakoodi käsin.','Ladataan…','Ei löytynyt','Kuukausi','Muokkaa'],et:['Eelarve','Pood','Maksed','Seaded','Tulud','Kulud','Jääk','Lisa','Nimi','Summa €','Kuupäev','Kategooria','Ajalugu','Kirjeid pole','Kustuta','Toit','Alkohol','Tubakas','Transport','Eluase','Kindlustus','Laenud','Võlad','Tervis','Muu','Palk','Skanni triipkood','Hinnasildi foto','Keel','Automaatne','Ekspordi varukoopia','Impordi varukoopia','Makstud','Planeeritud maksed','Otsi toodet','Triipkood','Sisesta hind käsitsi, kui seda ei tuvastata','Tuvastamine ebaõnnestus. Sisesta andmed käsitsi.','Salvesta','Loobu','Pood / müüja','Kogus','Tuvastatud tekst','Andmed salvestatakse seadmesse. Tee regulaarselt varukoopia.','Kustuta kirje?','Skanner pole saadaval. Sisesta triipkood käsitsi.','Laadimine…','Ei leitud','Kuu','Muuda']};
const $=id=>document.getElementById(id), key='budget-pro-2.0';let db;try{db=JSON.parse(localStorage.getItem(key))||{rows:[],plans:[],lang:'auto'}}catch{db={rows:[],plans:[],lang:'auto'}}let tab=0,edit=null,stream=null,scanner=null;const today=()=>{let d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`};let month=today().slice(0,7);const lang=()=>db.lang==='auto'?(navigator.language||'ru').slice(0,2):db.lang;const t=i=>(words[lang()]||words.ru)[i];const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));const money=n=>new Intl.NumberFormat(words[lang()]?lang():'ru',{style:'currency',currency:'EUR'}).format(n/100);const save=()=>localStorage.setItem(key,JSON.stringify(db));const id=()=>crypto.randomUUID?crypto.randomUUID():Date.now()+'-'+Math.random();const cats=(income=false)=>income?[25,24]:[15,16,17,18,19,20,21,22,23,24];const opts=(a,v)=>a.map(i=>`<option value="${i}" ${i==v?'selected':''}>${t(i)}</option>`).join('');const field=(i,html)=>`<label>${t(i)}${html}</label>`;function stop(){if(stream)stream.getTracks().forEach(x=>x.stop());stream=null;if(scanner){try{scanner.stop().catch(()=>{})}catch{}scanner=null}}function go(n){stop();tab=n;edit=null;render()}function render(){document.documentElement.lang=words[lang()]?lang():'ru';$('nav').innerHTML=[0,1,2,3].map((n)=>`<button class="${tab===n?'active':''}" onclick="go(${n})">${['▥','▣','▦','⚙'][n]} ${t(n)}</button>`).join('');$('app').innerHTML=[budget,shop,plans,settings][tab]();}function budget(){let rows=db.rows.filter(r=>r.date.startsWith(month)),inc=rows.filter(r=>r.income).reduce((a,r)=>a+r.amount,0),out=rows.filter(r=>!r.income).reduce((a,r)=>a+r.amount,0);return `<section>${field(48,`<input type="month" value="${month}" onchange="month=this.value;render()">`)}<div class="stats">${[[4,inc],[5,out],[6,inc-out]].map(([i,v])=>`<div>${t(i)}<strong class="${i===5||v<0?'red':'green'}">${money(v)}</strong></div>`).join('')}</div><h2>${t(5)}</h2>${cats().map(c=>{let v=rows.filter(r=>!r.income&&r.cat===c).reduce((a,r)=>a+r.amount,0);return v?`${t(c)} · ${money(v)}<div class="bar"><i style="width:${v/out*100}%"></i></div>`:''}).join('')||t(13)}</section><section><h2>${t(7)}</h2>${form(false)}</section><section><h2>${t(12)}</h2>${list(rows)}</section>`}function form(shopMode){let r=edit||{};return `<form onsubmit="add(event,${shopMode})">${shopMode?'':`<select id="kind" onchange="$('cat').innerHTML=opts(cats(this.value==='1'))"><option value="0">${t(5)}</option><option value="1" ${r.income?'selected':''}>${t(4)}</option></select>`}${field(8,`<input id="name" required value="${esc(r.name)}">`)}${field(9,`<input id="amount" inputmode="decimal" required value="${r.amount!=null?(r.amount/100/(r.qty||1)).toFixed(2):''}">`)}${shopMode?field(41,`<input id="qty" type="number" min="1" step="1" value="${r.qty||1}" required>`)+field(40,`<input id="store" value="${esc(r.store)}">`):''}${field(10,`<input id="date" type="date" required value="${r.date||today()}">`)}${field(11,`<select id="cat">${opts(cats(r.income),r.cat)}</select>`)}<button class="primary">${t(edit?38:7)}</button>${edit?`<button type="button" onclick="edit=null;render()">${t(39)}</button>`:''}</form>`}function add(e,shopMode){e.preventDefault();let qty=shopMode?Number($('qty').value):1,price=Number($('amount').value.replace(',','.'));if(!Number.isFinite(price)||price<=0||!Number.isSafeInteger(qty)||qty<1){alert(t(37));return}let r={id:edit?.id||id(),name:$('name').value.trim(),amount:Math.round(price*100)*qty,qty,date:$('date').value,cat:Number($('cat').value),income:!shopMode&&$('kind').value==='1',store:shopMode?$('store').value:edit?.store||'',shop:shopMode||!!edit?.shop};if(edit)db.rows=db.rows.filter(x=>x.id!==edit.id);if(shopMode){r.barcode=$('barcode').value.trim();r.weight=$('weight')?.value||'';r.unitPrice=$('unitPrice')?.value||'';remember(r)}db.rows.push(r);edit=null;save();render()}function list(rows){return [...rows].sort((a,b)=>b.date.localeCompare(a.date)).map(r=>`<div class="line"><div>${esc(r.name)}<small>${r.date} · ${t(r.cat)} ${esc(r.store||'')}</small></div><strong class="${r.income?'green':'red'}">${r.income?'+':'−'}${money(r.amount)}</strong><button onclick="change('${r.id}')">✎</button><button onclick="del('rows','${r.id}')">×</button></div>`).join('')||t(13)}function change(i){edit=db.rows.find(r=>r.id===i);tab=edit.shop?1:0;render();$('name').focus()}function del(k,i){if(confirm(t(44))){db[k]=db[k].filter(r=>r.id!==i);save();render()}}function oldShop(){return `<section><h2>${t(1)}</h2><button onclick="scan()">${t(26)}</button><div id="camera"></div>${field(35,'<input id="barcode" inputmode="numeric">')}<button onclick="lookup()">${t(34)}</button><p>${t(36)}</p>${field(27,'<input type="file" accept="image/*" capture="environment" onchange="ocr(this.files[0])">')}<div id="status" role="status"></div>${form(true)}</section><section><h2>${t(12)}</h2>${list(db.rows.filter(r=>r.shop))}</section>`}function classify(s){s=s.toLowerCase();return /beer|wine|vodka|olut|viini|alkohol|õlu|vein|пиво|вино|водка/.test(s)?16:/tobacco|cigarette|tupakka|sigaret|табак|сигарет/.test(s)?17:15}async function oldLookup(){let code=$('barcode').value.trim();if(!/^\d{8,14}$/.test(code))return; $('status').textContent=t(46);try{let res=await fetch('https://world.openfoodfacts.org/api/v2/product/'+code+'.json?fields=product_name,product_name_fi,product_name_et,product_name_ru,categories_tags');let j=await res.json();if(j.status!==1)throw Error();let p=j.product; if(tab!==1)return;$('name').value=p['product_name_'+lang()]||p.product_name||code;$('cat').value=classify($('name').value+' '+(p.categories_tags||[]).join(' '));$('status').textContent=''}catch{if($('status'))$('status').textContent=t(47)}}function loadScript(url){return new Promise((ok,no)=>{let s=document.createElement('script');s.src=url;s.onload=ok;s.onerror=no;document.head.append(s)})}async function scan(){stop();try{if(!window.Html5Qrcode)await loadScript('https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js');if(tab!==1)return;scanner=new Html5Qrcode('camera');await scanner.start({facingMode:'environment'},{fps:10,qrbox:{width:240,height:130}},code=>{if(tab!==1)return;$('barcode').value=code;stop();lookup()},()=>{})}catch{if($('status'))$('status').textContent=t(45)}}async function oldOcr(file){if(!file)return;$('status').textContent=t(46);try{if(!window.Tesseract)await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');let result=await Tesseract.recognize(file,'eng+fin+est+rus');if(tab!==1)return;let text=result.data.text;let prices=text.match(/\b\d{1,5}[,.]\d{2}\b/g)||[];let name=text.split('\n').map(s=>s.trim()).find(s=>/[a-zа-яõäöü]{3}/i.test(s)&&!/^eur/i.test(s));if(name){$('name').value=name;$('cat').value=classify(name)}if(prices.length===1)$('amount').value=prices[0].replace(',','.');$('status').textContent=t(42)+': '+text+' '+(prices.length!==1?t(36):'')}catch{if($('status'))$('status').textContent=t(37)}}
const extra={ru:['Фото весового ценника','Фото чека','Вес, кг','Цена за кг, €','Проверьте итоговую цену','Весовой код: формат магазина неизвестен. Сфотографируйте этикетку.','Проверить и добавить позиции','Итог чека','Проверьте позиции: скидки и итог могут отличаться.','Остановить камеру','Распознанные позиции','Нет надёжно распознанных позиций'],fi:['Kuva punnitustarrasta','Kuva kuitista','Paino, kg','Kilohinta, €','Tarkista kokonaishinta','Punnituskoodi: kuvaa tarra, koodin muoto ei ole tiedossa.','Tarkista ja lisää tuotteet','Kuitin summa','Tarkista tuotteet ja alennukset.','Pysäytä kamera','Tunnistetut tuotteet','Tuotteita ei tunnistettu luotettavasti'],et:['Kaalusildi foto','Tšeki foto','Kaal, kg','Kilohind, €','Kontrolli koguhinda','Kaalukood: pildista silti, koodi vorming pole teada.','Kontrolli ja lisa tooted','Tšeki summa','Kontrolli tooteid ja allahindlusi.','Peata kaamera','Tuvastatud tooted','Tooteid ei tuvastatud usaldusväärselt']};
const x=i=>(extra[lang()]||extra.ru)[i];
function weighted(code){return /^2\d{12}$/.test(code)}
function validEAN(code){return /^\d{13}$/.test(code)&&[...code].reduce((a,c,i)=>a+Number(c)*(i%2?3:1),0)%10===0}
function productKey(code){return weighted(code)&&validEAN(code)?'w:'+code.slice(0,7):'b:'+code}
function remember(r){if(!r.barcode||!r.name)return;db.products=db.products||{};db.products[productKey(r.barcode)]={name:r.name,cat:r.cat,store:r.store};}
function shop(){return `<section><h2>${t(1)}</h2><button onclick="scan()">${t(26)}</button> <button onclick="stop()">${x(9)}</button><div id="camera"></div>${field(35,`<input id="barcode" inputmode="numeric" value="${esc(edit?.barcode)}">`)}<button onclick="lookup()">${t(34)}</button><p>${t(36)}</p><label>${x(0)}<input type="file" accept="image/*" capture="environment" onchange="ocr(this.files[0],false)"></label><label>${x(1)}<input type="file" accept="image/*" capture="environment" onchange="ocr(this.files[0],true)"></label><div id="status" role="status" style="white-space:pre-wrap"></div><div id="receipt"></div><label>${x(2)}<input id="weight" inputmode="decimal" value="${esc(edit?.weight)}"></label><label>${x(3)}<input id="unitPrice" inputmode="decimal" value="${esc(edit?.unitPrice)}"></label>${form(true)}</section><section><h2>${t(12)}</h2>${list(db.rows.filter(r=>r.shop))}</section>`}
async function lookup(){let code=$('barcode').value.trim();if(!/^\d{8,14}$/.test(code))return;let known=db.products?.[productKey(code)];if(known){$('name').value=known.name;$('cat').value=known.cat;$('store').value=known.store||'';}if(weighted(code)){$('amount').value='';$('status').textContent=x(5);return}if(known){$('status').textContent=x(4);return}await oldLookup()}
const num=s=>Number(String(s).replace(',','.'));
function parseLabel(text){let lines=text.split(/\n/).map(s=>s.trim()).filter(Boolean);let store=lines.find(s=>/prisma|lidl|k-market|k-citymarket|s-market|rimi|coop|selver/i.test(s))||'';let name=lines.find(s=>/banaani|banana|banaan|банан|chiquita/i.test(s))||lines.find(s=>/[a-zа-яõäöü]{3}/i.test(s)&&s!==store&&!/eur|kg|paino|hinta|kaal|hind|total|yhteensä|summa|\d{5}/i.test(s))||'';let weight=text.match(/(\d+[,.]\d{1,3})\s*kg\b/i);let unit=text.match(/(\d+[,.]\d{2})\s*(?:€|eur)?\s*\/\s*kg/i);let prices=[...text.matchAll(/(\d+[,.]\d{2})\s*(?:€|eur)(?!\s*\/\s*kg)/gi)].map(m=>num(m[1]));let total=prices.at(-1);if(weight&&unit){let calc=Math.round(num(weight[1])*num(unit[1])*100)/100;if(total==null||Math.abs(total-calc)>0.02)total=calc}return {store,name,weight:weight?num(weight[1]):'',unit:unit?num(unit[1]):'',total}}
function parseReceipt(text){let rows=[],total=null;for(let line of text.split(/\n/)){let m=line.trim().match(/^(.+?)\s+(-?\d+[,.]\d{2})\s*(?:€|EUR)?\s*$/i);if(!m)continue;let name=m[1].trim(),amount=Math.round(num(m[2])*100);if(/yhteensä|maksettava|kokku|total|итого/i.test(name)){total=amount;continue}if(/alv|vat|käteinen|kortti|card|change|vaihtoraha|discount|alennus|soodustus|скидка|subtotal/i.test(name)||amount<=0||!/[a-zа-яõäöü]/i.test(name))continue;rows.push({name,amount,cat:classify(name)})}return {rows,total}}
function receiptPreview(text){let r=parseReceipt(text);$('receipt').innerHTML=`<h2>${x(10)}</h2><p>${x(7)}: ${r.total==null?'—':money(r.total)}. ${x(8)}</p>`+r.rows.map((v,i)=>`<div class="panel"><input id="rn${i}" value="${esc(v.name)}"><input id="ra${i}" inputmode="decimal" value="${(v.amount/100).toFixed(2)}"><select id="rc${i}">${opts(cats(),v.cat)}</select><label><input id="rk${i}" type="checkbox" checked style="width:auto"> ${t(7)}</label></div>`).join('')+(r.rows.length?`<button onclick="commitReceipt(${r.rows.length})">${x(6)}</button>`:x(11));}
function commitReceipt(n){let rows=[];for(let i=0;i<n;i++){if(!$('rk'+i).checked)continue;let name=$('rn'+i).value.trim(),amount=Math.round(num($('ra'+i).value)*100);if(!name||!Number.isSafeInteger(amount)||amount<=0){alert(t(37));return}rows.push({id:id(),name,amount,cat:Number($('rc'+i).value),date:$('date').value||today(),store:$('store').value,qty:1,shop:true,income:false})}if(rows.length&&confirm(x(6)+' · '+money(rows.reduce((a,r)=>a+r.amount,0))+'?')){db.rows.push(...rows);save();render()}}
async function ocr(file,receipt){if(!file)return;stop();$('status').textContent=t(46);try{if(!window.Tesseract)await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');let result=await Tesseract.recognize(file,'eng+fin+est+rus');if(tab!==1)return;let text=result.data.text;let r=parseLabel(text);if(r.store)$('store').value=r.store;if(receipt){receiptPreview(text)}else{if(r.name){$('name').value=r.name;$('cat').value=classify(r.name)}$('weight').value=r.weight;$('unitPrice').value=r.unit;$('amount').value=r.total==null?'':r.total.toFixed(2);$('qty').value=1}$('status').textContent=x(4)+'\n'+text}catch{if($('status'))$('status').textContent=t(37)}}
function plans(){return `<section><h2>${t(33)}</h2><form onsubmit="addPlan(event)">${field(8,'<input id="pn" required>')}${field(9,'<input id="pa" inputmode="decimal" required>')}${field(10,`<input id="pd" type="date" required value="${today()}">`)}${field(11,`<select id="pc">${opts([20,21,22,19,24])}</select>`)}<button class="primary">${t(7)}</button></form></section><section>${[...db.plans].sort((a,b)=>a.date.localeCompare(b.date)).map(p=>`<div class="line"><div>${esc(p.name)}<small>${p.date} · ${t(p.cat)}</small></div><strong>${money(p.amount)}</strong><button onclick="pay('${p.id}')">${t(32)}</button><button onclick="del('plans','${p.id}')">×</button></div>`).join('')||t(13)}</section>`}function addPlan(e){e.preventDefault();let a=Number($('pa').value.replace(',','.'));if(!Number.isFinite(a)||a<=0)return;db.plans.push({id:id(),name:$('pn').value,amount:Math.round(a*100),date:$('pd').value,cat:Number($('pc').value)});save();render()}function pay(i){let p=db.plans.find(x=>x.id===i);if(!p)return;db.rows.push({...p,id:id(),date:today(),income:false});db.plans=db.plans.filter(x=>x.id!==i);save();render()}function settings(){return `<section>${field(28,`<select onchange="db.lang=this.value;save();render()">${[['auto',t(29)],['ru','Русский'],['fi','Suomi'],['et','Eesti']].map(([v,n])=>`<option value="${v}" ${db.lang===v?'selected':''}>${n}</option>`).join('')}</select>`)}<p>${t(43)}</p><button onclick="backup()">${t(30)}</button>${field(31,'<input type="file" accept=".json,application/json" onchange="restore(this.files[0])">')}</section>`}function backup(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(db)],{type:'application/json'}));a.download='budget-backup-'+today()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}async function restore(f){if(!f)return;try{let x=JSON.parse(await f.text());if(!Array.isArray(x.rows)||!Array.isArray(x.plans)||!['auto','ru','fi','et'].includes(x.lang))throw Error();for(let r of [...x.rows,...x.plans]){if(typeof r.name!=='string'||!Number.isSafeInteger(r.amount)||r.amount<=0||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||!Number.isInteger(r.cat)||r.cat<15||r.cat>25)throw Error();r.id=id()}if(confirm(t(31)+'?')){db=x;save();render()}}catch{alert(t(37))}}render();if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js').catch(()=>{});

// Budget Pro 2.2 — Shop update
let job = 0;

function clearShop(keepCode = false) {
  job++;
  stop();
  if (tab !== 1) return;
  for (const k of ['name','amount','weight',
    'unitPrice','store','barcode']) {
    if ($(k) && (k !== 'barcode' || !keepCode))
      $(k).value = '';
  }
  $('qty').value = 1;
  $('status').textContent = '';
  $('receipt').innerHTML = '';
  document.querySelectorAll('input[type=file]')
    .forEach(e => e.value = '');
}

const previousShop = shop;
shop = function () {
  return previousShop().replace(
    '<div id="camera">',
    '<button type="button" onclick="clearShop()">CLEAR — Очистить</button><div id="camera">'
  );
};

async function prepareLabel(file) {
  const im = await createImageBitmap(file);
  const c = document.createElement('canvas');
  const scale = Math.min(2, 2200 /
    Math.max(im.width, im.height));
  c.width = Math.round(im.width * scale);
  c.height = Math.round(im.height * scale);
  const ctx = c.getContext('2d');
  ctx.filter = 'grayscale(1) contrast(1.35)';
  ctx.drawImage(im, 0, 0, c.width, c.height);
  im.close();
  return c;
}

ocr = async function(file, receipt) {
  if (!file) return;
  clearShop(!receipt);
  const token = job;
  const active = () => tab === 1 && token === job;
  $('status').textContent = t(46);
  let worker;
  try {
    if (!window.Tesseract)
      await loadScript('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js');
    worker = await Tesseract.createWorker('fin+eng');
    let image;
    try {
      image = await prepareLabel(file);
    } catch {
      image = file;
    }
    let result = await worker.recognize(image);
    if (result.data.confidence < 65) {
      const retry = await worker.recognize(file);
      if (retry.data.confidence > result.data.confidence)
        result = retry;
    }
    if (!active()) return;
    if (result.data.confidence < 45) {
      $('status').textContent =
        'Не удалось распознать. Повторите фото.';
      return;
    }
    const text = result.data.text;
    const r = parseLabel(text);
    if (r.store) $('store').value = r.store;
    if (receipt) {
      receiptPreview(text);
    } else {
      if (r.name) {
        $('name').value = r.name;
        $('cat').value = classify(r.name);
      }
      $('weight').value = r.weight;
      $('unitPrice').value = r.unit;
      $('amount').value =
        r.total == null ? '' : r.total.toFixed(2);
      $('qty').value = 1;
    }
    $('status').textContent = x(4);
  } catch {
    if (active()) $('status').textContent = t(37);
  } finally {
    if (worker)
      await worker.terminate().catch(() => {});
  }
};
