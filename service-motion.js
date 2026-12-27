/* Motion for the service pages that load it (see service-motion.css). The hero
   carries .lp-hero, so site.js leaves motion.js out and this file owns the motion.
   The page's own inline script still runs the reveals and the FAQ; this builds on
   both. Tabs, FAQ labels and the scroll bar work with reduced motion too. */
(function(){
    'use strict';
    const doc=document,root=doc.documentElement,$=(s,e)=>[...(e||doc).querySelectorAll(s)];
    const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
    const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
    const hasIO='IntersectionObserver' in window;

    // Scroll progress along the top edge
    const bar=doc.createElement('div');bar.className='sm-progress';bar.setAttribute('aria-hidden','true');bar.innerHTML='<i></i>';doc.body.prepend(bar);
    let barQueued=false;
    const progress=()=>{barQueued=false;const max=root.scrollHeight-innerHeight;bar.firstChild.style.transform='scaleX('+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+')'};
    addEventListener('scroll',()=>{if(!barQueued){barQueued=true;requestAnimationFrame(progress)}},{passive:true});
    addEventListener('resize',progress);progress();

    // FAQ: the inline script opens and closes; this adds the state for screen readers,
    // a measured height so the slide fits the answer, and arrow keys between questions.
    const toggles=$('.faq-toggle');
    toggles.forEach((b,i)=>{
        const a=b.nextElementSibling;if(!a)return;
        b.type='button';b.id=b.id||'sm-faq-q'+i;a.id=a.id||'sm-faq-a'+i;
        b.setAttribute('aria-controls',a.id);a.setAttribute('role','region');a.setAttribute('aria-labelledby',b.id);
        const icon=b.querySelector('.faq-icon');if(icon)icon.setAttribute('aria-hidden','true');
    });
    const syncFaq=()=>toggles.forEach(b=>{
        const a=b.nextElementSibling;if(!a)return;const open=a.classList.contains('open');
        b.setAttribute('aria-expanded',open);a.style.maxHeight=open?a.scrollHeight+'px':'';
    });
    toggles.forEach((b,i)=>{
        b.addEventListener('click',syncFaq); // registered after the inline handler, so it sees the new state
        b.addEventListener('keydown',e=>{
            const to={ArrowDown:i+1,ArrowUp:i-1,Home:0,End:toggles.length-1}[e.key];
            if(to===undefined)return;e.preventDefault();toggles[(to+toggles.length)%toggles.length].focus();
        });
    });
    // The answer's padding animates in after the first measure, so measure again when it lands.
    toggles.forEach(b=>b.nextElementSibling&&b.nextElementSibling.addEventListener('transitionend',e=>{if(/^padding/.test(e.propertyName))syncFaq()}));
    addEventListener('resize',syncFaq);syncFaq();

    // Hero preview widgets: tabs that click, take arrow keys and advance on their own
    // while on screen, until the visitor picks one.
    $('[data-sm-widget]').forEach(w=>{
        const tabs=$('[role="tab"]',w),n=tabs.length;if(!n)return;
        const items=$('[data-sm-i]',w),fill=w.querySelector('.sm-w-bar i'),every=+w.dataset.smAuto||4500;
        let step=0,timer=0,chosen=false,seen=!hasIO,held=false;
        const go=(i,focus)=>{
            step=(i+n)%n;
            tabs.forEach((t,k)=>{
                const on=k===step,panel=doc.getElementById(t.getAttribute('aria-controls'));
                t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;if(panel)panel.hidden=!on;
            });
            items.forEach(el=>{const k=+el.dataset.smI;el.classList.toggle('is-current',k===step);el.classList.toggle('is-done',k<step)});
            w.dataset.step=step;w.style.setProperty('--sm-p',(step+1)/n);w.style.setProperty('--sm-q',n>1?step/(n-1):1);
            w.classList.remove('sm-run');void w.offsetWidth;w.classList.add('sm-run'); // replays the per-step entrances
            if(focus)tabs[step].focus();
            plan();
        };
        const plan=()=>{
            clearTimeout(timer);
            if(fill){fill.style.transition='none';fill.style.transform='scaleX(0)'}
            if(still||chosen||!seen||held||doc.hidden)return;
            if(fill){void fill.offsetWidth;fill.style.transition='transform '+every+'ms linear';fill.style.transform='scaleX(1)'}
            timer=setTimeout(()=>go(step+1),every);
        };
        tabs.forEach((t,k)=>{
            t.addEventListener('click',()=>{chosen=true;go(k)});
            t.addEventListener('keydown',e=>{
                const to={ArrowRight:step+1,ArrowDown:step+1,ArrowLeft:step-1,ArrowUp:step-1,Home:0,End:n-1}[e.key];
                if(to===undefined)return;e.preventDefault();chosen=true;go(to,true);
            });
        });
        const hold=on=>{held=on;plan()};
        w.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse')hold(true)});
        w.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')hold(false)});
        w.addEventListener('focusin',()=>hold(true));
        w.addEventListener('focusout',e=>{if(!w.contains(e.relatedTarget))hold(false)});
        doc.addEventListener('visibilitychange',plan);
        if(hasIO)new IntersectionObserver(([e])=>{seen=e.isIntersecting;plan()},{threshold:.3}).observe(w);
        go(Math.max(0,tabs.findIndex(t=>t.getAttribute('aria-selected')==='true')));
    });

    if(still)return; // from here on it is all movement

    // Sections and lists below the fold arrive piece by piece. Anything already on
    // screen is left alone so nothing blinks out.
    const below=el=>el.getBoundingClientRect().top>innerHeight*.9;
    const stagger=el=>{const kids=[...el.children];if(kids.length<2)return;el.classList.add('sm-seq');kids.forEach((k,i)=>k.style.setProperty('--i',Math.min(i,8)))};
    $('.reveal').forEach(el=>{
        if(el.classList.contains('visible')||!below(el))return;
        stagger(el);
        if(el.tagName==='OL'&&[...el.children].every(k=>k.firstElementChild&&/rounded-full/.test(k.firstElementChild.className)))el.classList.add('sm-steps');
    });
    $('main section[aria-label] ul, [aria-labelledby="key-facts"] dl, main .grid:not(.reveal)').forEach(el=>{
        if(!el.closest('.reveal,.sm-widget')&&below(el)){el.classList.add('sm-watch');stagger(el)}
    });

    $('.service-card').forEach(c=>c.classList.add('sm-card','sm-tilt'));
    $('ol.reveal>li, main section[aria-label] li, .faq-item, main .grid>a[class*="rounded"]').forEach(c=>c.classList.add('sm-card'));
    $('ol.reveal>li, main section[aria-label] li, main .grid>a[class*="rounded"]').forEach(c=>c.classList.add('sm-lift'));
    root.classList.add('sm');

    // The tall top margin counts everything above the screen as seen, so a fast
    // flick down the page never leaves a section hidden behind.
    const watched=$('.reveal,.sm-watch');
    const show=el=>el.classList.add('visible');
    if(hasIO){
        const seen=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){seen.unobserve(e.target);show(e.target)}}),{rootMargin:'200000px 0px -6% 0px'});
        watched.forEach(el=>seen.observe(el));
    }else watched.forEach(show);
    // Failsafe: after loading and after each scroll settles, whatever is on screen is shown.
    let sweepT=0;
    const sweep=()=>watched.forEach(el=>{if(!el.classList.contains('visible')&&el.getBoundingClientRect().top<innerHeight)show(el)});
    addEventListener('load',()=>setTimeout(sweep,1200));
    addEventListener('scroll',()=>{clearTimeout(sweepT);sweepT=setTimeout(sweep,350)},{passive:true});
    addEventListener('beforeprint',()=>watched.forEach(show));

    // Grid lines and a spotlight on the dark hero and the closing band
    const lit=$('section.hero-mesh, main section#contact').filter(s=>/navy-(8|9)00/.test(s.className));
    lit.forEach(s=>{
        s.classList.add('sm-lit');
        const grid=doc.createElement('div');grid.className='sm-gridbg';grid.setAttribute('aria-hidden','true');
        const spot=doc.createElement('div');spot.className='sm-spot';spot.setAttribute('aria-hidden','true');
        const first=[...s.children].find(c=>c.classList.contains('relative'));s.insertBefore(grid,first||null);s.insertBefore(spot,first||null);
        const rest=()=>{spot.style.setProperty('--sx',s.clientWidth*.68+'px');spot.style.setProperty('--sy',s.clientHeight*.42+'px')};
        rest();addEventListener('resize',rest);
        if(fine){s.addEventListener('pointerleave',rest);s._spot=spot}
    });

    if(!fine)return;

    // Pointer: glow and tilt on cards, spotlight on the dark bands, a slight lean on the widget
    let queued=null,raf=0;
    const lean=(el,e,x,y)=>{const r=el.getBoundingClientRect(),px=(e.clientX-r.left)/r.width-.5,py=(e.clientY-r.top)/r.height-.5;el.style.setProperty('--rx',(-py*y).toFixed(2)+'deg');el.style.setProperty('--ry',(px*x).toFixed(2)+'deg')};
    const apply=()=>{
        raf=0;const e=queued,t=e.target;if(!t||!t.closest)return;
        const card=t.closest('.sm-card');
        if(card){
            const r=card.getBoundingClientRect();card.style.setProperty('--gx',e.clientX-r.left+'px');card.style.setProperty('--gy',e.clientY-r.top+'px');
            if(card.classList.contains('sm-tilt')){card.classList.add('sm-tilting');lean(card,e,7,5)}
        }
        const w=t.closest('.sm-widget');if(w)lean(w,e,5,4);
        const s=t.closest('.sm-lit');
        if(s&&s._spot){const r=s.getBoundingClientRect();s._spot.style.setProperty('--sx',e.clientX-r.left+'px');s._spot.style.setProperty('--sy',e.clientY-r.top+'px')}
    };
    doc.addEventListener('pointermove',e=>{queued=e;if(!raf)raf=requestAnimationFrame(apply)},{passive:true});
    doc.addEventListener('pointerout',e=>{
        const el=e.target.closest&&e.target.closest('.sm-tilt,.sm-widget');
        if(!el||el.contains(e.relatedTarget))return;
        el.classList.remove('sm-tilting');el.style.removeProperty('--rx');el.style.removeProperty('--ry');
    });
})();
