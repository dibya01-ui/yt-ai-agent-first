// Renders each <section> of slides.html to a 1080x1350 JPEG: node creative/render.js <out-dir>
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1350}});
await p.goto('file://'+__dirname+'/slides.html',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
const s=await p.$$('section');for(let i=0;i<s.length;i++)await s[i].screenshot({path:`${process.argv[2]}/slide-${i+1}.jpg`,type:'jpeg',quality:90});await b.close()})();
