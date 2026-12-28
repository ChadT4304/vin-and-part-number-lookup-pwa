// Prints the page's state after photo scans, typed numbers and part searches, with Claude stubbed out.
const path=require('path'),{chromium}=require('playwright');
const PAGE='file://'+path.join(__dirname,'..','index.html'),ZXING=path.join(__dirname,'..','node_modules/@zxing/library/umd/index.min.js');
(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:390,height:844}});
p.on('pageerror',e=>console.log('ERR',e.message));
await p.route('**/*',r=>{const u=r.request().url();if(u.startsWith('file:')||u.startsWith('blob:'))return r.continue();if(u.includes('zxing'))return r.fulfill({path:ZXING,contentType:'text/javascript'});r.abort()});
await p.addInitScript(()=>{window.qs=[];const s=async(q,o)=>{qs.push(q);const src=[{url:'https://parts.example.com/p/04465-33450',title:'Pad kit 04465-33450'},{url:'https://x.example.com/a',title:'<b>other</b>'}];
 return{text:JSON.stringify(q.includes('whose VIN')?{vehicle:'2003 Honda Accord EX V6',engine:'3.0L V6',sure:'High',note:'ok'}:{found:true,name:'Front brake pads',brand:'Toyota',fits:'2007 to 2011 Camry',offers:[{seller:'Example Toyota',title:'Pad kit',number:'04465-33450',price:'$61.20',url:src[0].url},{seller:'Fake',price:'$1',url:'https://made-up.example.com/'}]}),sources:src}};
 s.limits=async()=>({images:true,webSearch:true});s.json=async q=>{qs.push(q);return window.vis};window.claude={use:async n=>n==='sample'?s:null}});
await p.goto(PAGE);await p.waitForFunction(()=>window.ZXing);await p.waitForTimeout(300);await p.fill('#zip','30303');await p.click('#zf button');

const st=async l=>console.log(l,await p.evaluate(()=>[...['num','state','say','name','dh','offers','sn','soff','nn','places'].map(i=>document.getElementById(i).innerText.replace(/\n/g,' | ')),document.documentElement.scrollWidth]));
const shot=async(num,rot)=>Buffer.from(await p.evaluate(async([num,rot])=>{bars(num);const g=document.getElementById('bars'),vb=g.viewBox.baseVal.width,d=g.firstChild.getAttribute('d');const c=document.createElement('canvas');c.width=1400;c.height=1400;const x=c.getContext('2d');x.fillStyle='#ddd';x.fillRect(0,0,1400,1400);if(rot){x.translate(1400,0);x.rotate(Math.PI/2)}x.fillStyle='#fff';x.fillRect(60,560,1280,300);x.translate(120,600);x.scale(1160/vb,20);x.fillStyle='#000';x.fill(new Path2D(d));return c.toDataURL('image/png').split(',')[1]},[num,rot]),'base64');
for(const rot of[0,1]){await p.setInputFiles('#cam',{name:'a.png',mimeType:'image/png',buffer:await shot('1HGCM82633A004352',rot)});await p.waitForTimeout(2500);await st('VINbar'+rot)}
await p.fill('#part','front brake pads');await p.click('#pf button');await p.waitForTimeout(300);await st('findpart');
await p.evaluate(()=>window.vis={type:'part',number:'04465-33450',brand:'Toyota',unsure:false});await p.setInputFiles('#lib',{name:'a.png',mimeType:'image/png',buffer:await shot('SERIAL-1',0)});await p.waitForTimeout(2500);await st('part');
await p.evaluate(()=>window.vis={type:'part',number:'0446S-3',unsure:true});await p.setInputFiles('#lib',{name:'a.png',mimeType:'image/png',buffer:await shot('SERIAL-1',0)});await p.waitForTimeout(2500);await st('unsure');
await p.fill('#code','1HGCM82633A004353');await p.click('#f button');await p.waitForTimeout(200);await st('badvin');await p.click('#f button');await p.waitForTimeout(300);await st('forced');
console.log('full VIN leaked to prompt:',await p.evaluate(()=>qs.some(q=>q.includes('A004352'))));
await p.setViewportSize({width:360,height:740});await p.evaluate(()=>document.documentElement.dataset.theme='dark');await st('360');await b.close()})()
