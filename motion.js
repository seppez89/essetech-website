/* Shared motion for every page except the homepage (see motion.css). Loaded by
   site.js. Finds the patterns the pages already use, so no page needs editing. */
(function(){
    'use strict';
    const root=document.documentElement,$=(s,e)=>[...(e||document).querySelectorAll(s)];
    const index=(list,max)=>list.forEach((el,i)=>el.style.setProperty('--i',Math.min(i,max||8)));

    // Anything already on screen or scrolled past stays as it is, so nothing blinks out.
    const below=el=>el.getBoundingClientRect().top>innerHeight*.92;
    $('.reveal').forEach(el=>{
        if(el.classList.contains('visible'))return;
        const kids=[...el.children];
        if(kids.length>1&&(el.classList.contains('grid')||el.tagName==='OL'||el.tagName==='UL')){
            el.classList.add('mo-seq');index(kids);
            if(el.tagName==='OL'&&kids.every(k=>k.firstElementChild&&/rounded-full/.test(k.firstElementChild.className)))el.classList.add('mo-steps');
        }
        $('ul,ol',el).forEach(l=>index([...l.children]));
        $('tbody',el).forEach(b=>index([...b.children],10));
    });
    const facts=document.querySelector('[aria-labelledby="key-facts"] .rounded-3xl');
    if(facts&&below(facts))facts.classList.add('mo-facts','mo-watch');
    $('h2 .text-fire-500').forEach(s=>s.classList.add('mo-ink'));
    $('.service-card,.faq-item,.reveal .shadow-sm:not(.table-wrap)').forEach(c=>c.classList.add('mo-glow'));
    root.classList.add('mo');
    // Blog: headings, pictures and cards further down the page ease in
    if(/^\/blog(\/|$)/.test(location.pathname))$('main h2,main img,main article,main a[class*="rounded"],article h2,article img').filter(el=>below(el)&&!el.closest('nav,header')&&!(el.parentElement.closest('.mo-rise'))).forEach(el=>el.classList.add('mo-rise'));

    const once=new IntersectionObserver(es=>es.forEach(e=>{if(!e.isIntersecting)return;once.unobserve(e.target);e.target.classList.add(e.target.classList.contains('mo-watch')?'visible':e.target.classList.contains('mo-rocket')?'go':'in')}),{threshold:.2,rootMargin:'0px 0px -40px 0px'});
    $('.mo-watch,.mo-ink').forEach(e=>once.observe(e));

    // The tall top margin counts everything above the screen as seen, so a fast
    // flick down the page never leaves a blank section behind.
    const seenOrPassed=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seenOrPassed.unobserve(e.target);e.target.classList.add('visible')}}),{rootMargin:'200000px 0px -40px 0px',threshold:0});
    $('.reveal,.mo-rise').forEach(e=>seenOrPassed.observe(e));

    if(matchMedia('(hover:hover) and (pointer:fine)').matches)document.addEventListener('pointermove',e=>{
        const c=e.target.closest&&e.target.closest('.mo-glow');if(!c)return;
        const r=c.getBoundingClientRect();c.style.setProperty('--gx',e.clientX-r.left+'px');c.style.setProperty('--gy',e.clientY-r.top+'px');
    },{passive:true});

    // Rocket in the closing call to action
    const end=$('main section[id="contact"],main section').filter(s=>/bg-gradient-to-br/.test(s.className)&&!s.querySelector('form')).pop();
    if(end&&/overflow-hidden/.test(end.className)&&below(end)){
        const r=document.createElement('div');r.className='mo-rocket';r.setAttribute('aria-hidden','true');
        r.innerHTML='<img src="/intro-mark.webp" width="312" height="420" alt="" loading="lazy">';end.prepend(r);
        new IntersectionObserver(([e],o)=>{if(e.isIntersecting){o.disconnect();r.classList.add('go')}},{threshold:.35}).observe(end);
    }

    // Page hero: a stack of screens that suits the page
    const path=location.pathname,copy=document.querySelector('.hero-mesh .max-w-3xl:only-child');
    if(!copy||/privacy|terms|thanks|404/.test(path))return;
    const pick=/cyber|essential/.test(path)?['Security','Email threat','Backups','Laptops']
        :/construction/.test(path)?['Quotes','Meeting notes','Inbox','Weekly report']
        :/copilot|365|cloud|secure-ai/.test(path)?['Meeting notes','Security','Inbox','Backups']
        :/(^|\/|-)ai-|automation/.test(path)?['Inbox','Quotes','2:14am call','Weekly report']
        :/support|managed-it|fractional-it|consulting|remote/.test(path)?['Laptops','Backups','Email threat','Calendar']
        :['Inbox','Laptops','Quotes','Backups'];
    const s=document.createElement('script');s.src='/screens.js?v=1';s.onload=deck;document.head.append(s);
    function deck(){
        const {SCENES,paint}=window.EssetechScreens,set=pick.map(k=>SCENES.find(x=>x.k===k));
        const host=copy.parentElement,box=document.createElement('div');box.className='mo-deck';box.setAttribute('aria-hidden','true');host.classList.add('mo-host');
        const W=innerWidth<768?512:640,H=W*.625;
        const cards=[0,1,2].map(i=>{const c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d',{alpha:false});g.scale(W/768,W/768);c.className='p'+i;box.append(c);return {c,g,s:set[i]}});
        let next=3,front=0,t0=0,last=0,raf=0,seen=false,done=false;
        const dull=k=>paint(k.g,k.s,0,false);
        function frame(now){
            raf=requestAnimationFrame(frame);if(now-last<33)return;last=now;
            const t=(now-t0)/1000,k=cards[front],p=Math.min(1,Math.max(0,(t-1)/.6));
            if(p>0&&t<4.4){                                  // light sweeps across, boring turns to done
                if(p<1){dull(k);k.g.save();k.g.beginPath();k.g.rect(0,0,768*p,480);k.g.clip();paint(k.g,k.s,0,true);k.g.restore();k.g.fillStyle='#ff9a70';k.g.fillRect(768*p-5,0,10,480)}
                else paint(k.g,k.s,t-1.6,true);
            }
            if(t>=4.4&&!done){                               // the next screen steps forward
                done=true;k.c.className='out';cards[(front+1)%3].c.className='p0';cards[(front+2)%3].c.className='p1';
            }
            if(t>=5){k.c.className='p2';k.s=set[next++%set.length];dull(k);front=(front+1)%3;t0=now;done=false}
        }
        const run=on=>{if(on&&!raf){const n=performance.now();t0=n-(last?Math.min(last-t0,4300):0);last=0;raf=requestAnimationFrame(frame)}else if(!on&&raf){cancelAnimationFrame(raf);raf=0}};
        (document.fonts?Promise.race([document.fonts.load('700 40px "Space Grotesk"'),new Promise(r=>setTimeout(r,1200))]):Promise.resolve()).catch(()=>{}).then(()=>{
            cards.forEach(dull);host.append(box);
            requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add('in')));
            new IntersectionObserver(([e])=>{seen=e.isIntersecting;run(seen&&!document.hidden)}).observe(box);
            document.addEventListener('visibilitychange',()=>run(seen&&!document.hidden));
        });
    }
})();
