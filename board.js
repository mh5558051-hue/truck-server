(()=>{try{window.NOANIM=localStorage.getItem('noBoardAnim')==='1'}catch(e){}
const all=[],label=()=>all.forEach(b=>(b.querySelector('span')||b).textContent='গাড়িতে ওঠার অ্যানিমেশন: '+(window.NOANIM?'বন্ধ':'চালু'));
function add(after,cls){const b=document.createElement('button');b.type='button';b.className=cls;if(cls==='row tg')b.innerHTML='<span></span>';after.after(b);all.push(b);label();
 b.onclick=e=>{e.stopPropagation();window.NOANIM=!window.NOANIM;try{localStorage.setItem('noBoardAnim',window.NOANIM?'1':'0')}catch(x){}label()}}
const done={};const t=setInterval(()=>{const j=document.getElementById('jic'),r=document.querySelector('#adv [data-a="rst"]');
 if(j&&!done.j){done.j=1;add(j,'row tg')}
 if(r&&!done.r){done.r=1;add(r.previousElementSibling,'rs')}
 if(done.j&&done.r)clearInterval(t)},500)})();