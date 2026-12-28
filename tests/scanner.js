// Runs the live scanner against simulated camera views, with Claude stubbed out. Exits 1 if a case fails.
const path=require('path'),{chromium}=require('playwright'),bwip=require('bwip-js');
const PAGE='file://'+path.join(__dirname,'..','index.html'),VIN='1HGCM82633A004352',GS='\x1d',RS='\x1e';
const code=async(bcid,text,o={})=>'data:image/png;base64,'+(await bwip.toBuffer({bcid,text,scale:4,backgroundcolor:'FFFFFF',paddingwidth:12,paddingheight:6,...(['datamatrix','qrcode'].includes(bcid)?{}:{height:14}),...o})).toString('base64');
const C=[ // name, barcodes in view, camera trouble, expected number, expected status
 ['VIN, Code 39',[['code39',VIN]],{},VIN,'Traced'],
 ['VIN, Code 128, tilted and soft',[['code128',VIN]],{tilt:.12,blur:1,noise:1},VIN,'Traced'],
 ['VIN, Data Matrix',[['datamatrix',VIN]],{tilt:.3},VIN,'Traced'],
 ['Part, Code 128',[['code128','04465-33450']],{noise:1},'04465-33450','Traced'],
 ['Part, Code 39, sideways',[['code39','15400-PLM-A02']],{tilt:Math.PI/2,small:1},'15400-PLM-A02','Traced'],
 ['Part, Code 128, dim and soft',[['code128','FL-820-S']],{dim:1,blur:2.5},'FL-820-S','Traced'],
 ['Part, QR',[['qrcode','90915-YZZD3']],{tilt:.5},'90915-YZZD3','Traced'],
 ['Store UPC',[['upca','036000291452']],{},'036000291452','Traced'],
 ['Shipping Data Matrix',[['datamatrix',`[)>${RS}06${GS}P68191349AC${GS}Q1${GS}SAB12345${RS}\x04`]],{},'68191349AC','Traced'],
 ['Box with part, quantity, serial',[['code39','P12640445'],['code39','Q10']],{},'12640445','Traced'],
 ['Two unknown codes',[['code128','12640445'],['code128','778812345']],{},'Which one?','Pick one'],
 ['Printed number',[],{vis:{type:'part',number:'04465-33450',unsure:false}},'04465-33450','Traced'],
 ['Printed, unsure twice the same',[],{vis:{type:'part',number:'0446-X',unsure:true}},'0446-X','Traced'],
 ['Printed VIN with a bad digit',[],{vis:{type:'vin',number:'1HGCM82633A004353'}},'1HGCM82633A004353','Check it'],
 ['Nothing readable',[],{vis:{type:'none',number:''}},'No number','Paused'],
 ['Camera blocked',[],{deny:1},'No camera','Try again']];
(async()=>{const b=await chromium.launch();let bad=0;
const one=async([name,codes,o,num,status])=>{const p=await b.newPage({viewport:{width:390,height:844}}),t0=Date.now();p.on('pageerror',e=>{bad++;console.log('ERR',name,e.message)});
 await p.route('**/*',r=>r.request().url().startsWith('file:')?r.continue():r.abort());
 const imgs=[];for(const[k,t]of codes)imgs.push(await code(k,t));
 await p.addInitScript(([imgs,o])=>{const s=async()=>({text:JSON.stringify({found:true,name:'Found part',offers:[]}),sources:[]});s.limits=async()=>({images:true,webSearch:true});s.json=async()=>o.vis||{type:'none'};window.claude={use:async n=>n==='sample'?s:null};
  Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{if(o.deny)throw new DOMException('x','NotAllowedError');
   const c=document.createElement('canvas');c.width=1080;c.height=1920;const g=c.getContext('2d'),q=document.getElementById('box').getBoundingClientRect(),k=1920/innerHeight,cx=540,cy=(q.top+q.height/2)*k;
   const im=await Promise.all(imgs.map(u=>new Promise(r=>{const i=new Image;i.onload=()=>r(i);i.src=u})));
   const draw=()=>{g.setTransform(1,0,0,1,0,0);g.filter='none';g.fillStyle='#8a8f98';g.fillRect(0,0,1080,1920);g.translate(cx+Math.random()*3,cy+Math.random()*3);g.rotate(o.tilt||0);if(o.blur)g.filter=`blur(${o.blur}px)`;
    const W=o.small?420:660,H=360/Math.max(1,im.length);im.forEach((i,n)=>{const z=Math.min(W/i.width,(H-20)/i.height),w=i.width*z,h=i.height*z;g.drawImage(i,-w/2,-180+n*H+(H-h)/2,w,h)});
    if(!im.length){g.fillStyle='#fff';g.fillRect(-330,-120,660,240);g.fillStyle='#000';g.font='bold 90px sans-serif';g.fillText('04465-33450',-300,30)}
    g.setTransform(1,0,0,1,0,0);g.filter='none';if(o.dim){g.fillStyle='#000a';g.fillRect(0,0,1080,1920)}if(o.noise)for(let i=0;i<900;i++){g.fillStyle=i%2?'#0005':'#fff5';g.fillRect(Math.random()*1080,cy-250+Math.random()*500,4,4)}};
   draw();setInterval(draw,100);return c.captureStream(12)}}})},[imgs,o]);
 await p.goto(PAGE);await p.click('#scanbtn');
 const get=()=>p.evaluate(()=>[document.getElementById('num').textContent,document.getElementById('state').textContent]);
 let g;do{await p.waitForTimeout(150);g=await get()}while(!(g[0]===num&&g[1]===status)&&Date.now()-t0<14000);
 const ok=g[0]===num&&g[1]===status;if(!ok)bad++;console.log(ok?'ok  ':'FAIL',name,'->',g.join(' / '),((Date.now()-t0)/1000).toFixed(1)+'s');
 if(process.env.SHOTS)await p.screenshot({path:path.join(process.env.SHOTS,name.replace(/\W+/g,'-')+'.png')});await p.close()};
const q=[...C];await Promise.all([0,1,2,3].map(async()=>{while(q.length)await one(q.shift())}));await b.close();console.log(bad?bad+' failed':'All passed');process.exit(bad?1:0)})();
