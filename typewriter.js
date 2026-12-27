/* "What's eating your week?" typewriter above the contact form.
   The cursor stays still and the paper moves under it. Types examples by itself
   until someone clicks in; what they type can be dropped into the enquiry form.
   Nothing typed here leaves the page until they submit that form. */
(function(){
    'use strict';
    const root=document.getElementById('typewriter');if(!root)return;
    const paper=root.querySelector('.tw-paper'),out=root.querySelector('.tw-text'),box=root.querySelector('textarea'),bar=root.querySelector('.tw-caret'),
        send=root.querySelector('[data-send]'),fresh=root.querySelector('[data-new]'),snd=root.querySelector('[data-sound]'),land=root.querySelector('.tw-land');
    const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const SAMPLES=['every friday I lose three hours chasing invoices.','our quotes take a week and we lose jobs over it.','someone calls after hours and nobody picks up.','I have no idea if our backups actually work.'];
    const REPLY='we can fix that.';
    const MAX=()=>root.clientWidth<640?14:28;

    /* ---------- scenery: four times of day, drawn once each ---------- */
    const SKY=[
        {top:'#0a1130',low:'#33407a',sun:[.74,.2,'#e9eeff',.045],hills:['#2b3768','#212b56','#182145','#101834'],grass:['#16234a','#0d1632'],fl:['#6f83d6','#a9b5ee'],stars:1},
        {top:'#53649f',low:'#ffc3a0',sun:[.3,.5,'#fff0dc',.06],hills:['#b98f9d','#8d6f8c','#5f5576','#3c3d5c'],grass:['#43506a','#26304a'],fl:['#ff9a70','#ffd9c4']},
        {top:'#5d9fd6',low:'#dcecf2',sun:[.66,.16,'#ffffff',.05],hills:['#a9c2cf','#86a9a6','#638a70','#46704f'],grass:['#5d8a45','#2f5a30'],fl:['#ffffff','#ffd84f']},
        {top:'#d98a55',low:'#ffe2a8',sun:[.44,.46,'#fff6da',.07],hills:['#d99e78','#b3714f','#864a37','#56302a'],grass:['#8f5a24','#4a2a18'],fl:['#ffb02e','#ffe08a']}
    ];
    function scene(p,seed){
        const c=document.createElement('canvas'),small=innerWidth<768,W=c.width=small?760:1400,H=c.height=small?860:800,g=c.getContext('2d');let r=seed*9973;
        const rnd=()=>(r=(r*16807)%2147483647)/2147483647;
        let q=g.createLinearGradient(0,0,0,H*.62);q.addColorStop(0,p.top);q.addColorStop(1,p.low);g.fillStyle=q;g.fillRect(0,0,W,H);
        if(p.stars)for(let i=0;i<260;i++){g.globalAlpha=rnd()*.9;g.fillStyle='#fff';g.fillRect(rnd()*W,rnd()*H*.45,1.6,1.6)}
        g.globalAlpha=1;const [sx,sy,sc,sr]=p.sun;
        q=g.createRadialGradient(sx*W,sy*H,0,sx*W,sy*H,W*.36);q.addColorStop(0,sc);q.addColorStop(.12,sc+'88');q.addColorStop(1,sc+'00');g.fillStyle=q;g.fillRect(0,0,W,H);
        g.fillStyle=sc;g.beginPath();g.arc(sx*W,sy*H,sr*H,0,7);g.fill();
        p.hills.forEach((col,i)=>{                         // soft rolling ranges, hazier further back
            const base=H*(.4+i*.075),a=[rnd()*9,rnd()*9,rnd()*9];g.beginPath();g.moveTo(0,H);
            for(let x=0;x<=W;x+=4){const t=x/W;g.lineTo(x,base-Math.sin(t*(3+i)+a[0])*42-Math.sin(t*(8+i*2)+a[1])*17-Math.sin(t*31+a[2])*(5-i))}
            g.lineTo(W,H);q=g.createLinearGradient(0,base-60,0,base+130);q.addColorStop(0,col);q.addColorStop(1,p.hills[Math.max(0,i-1)]);g.fillStyle=q;g.fill();
            if(i>1)for(let k=0;k<46;k++){const x=rnd()*W,t=x/W,y=base-Math.sin(t*(3+i)+a[0])*42-Math.sin(t*(8+i*2)+a[1])*17,s=(5+rnd()*11)*(i-1);g.fillStyle=p.hills[3];for(let m=0;m<5;m++){g.beginPath();g.ellipse(x+(rnd()-.5)*s*1.7,y-s*(.7+rnd()*.6),s*.7,s*.42,0,0,7);g.fill()}g.fillRect(x-1,y-s*.7,2,s)}
        });
        q=g.createLinearGradient(0,H*.68,0,H);q.addColorStop(0,p.grass[0]);q.addColorStop(1,p.grass[1]);g.fillStyle=q;
        g.beginPath();g.moveTo(0,H);for(let x=0;x<=W;x+=8)g.lineTo(x,H*.7-Math.sin(x/W*4+seed)*20);g.lineTo(W,H);g.fill();
        g.lineCap='round';
        for(let i=0;i<(small?1700:4200);i++){const y=H*.69+Math.pow(rnd(),.8)*H*.33,k=(y/H-.66)*3,x=rnd()*W;g.strokeStyle=rnd()<.5?p.grass[0]:p.grass[1];g.globalAlpha=.35+rnd()*.5;g.lineWidth=.8+k*2.2;g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+(rnd()-.5)*8,y-14*k-8,x+(rnd()-.4)*26*k,y-(20+rnd()*46)*k);g.stroke()}
        for(let i=0;i<520;i++){const y=H*.71+rnd()*H*.29,k=(y/H-.66)*3,s=(1+rnd()*2.6)*k*1.7;g.globalAlpha=.5+rnd()*.45;g.fillStyle=p.fl[rnd()<.6?0:1];g.beginPath();g.arc(rnd()*W,y,s,0,7);g.fill()}
        g.globalAlpha=1;
        const n=document.createElement('canvas');n.width=n.height=256;const ng=n.getContext('2d'),d=ng.createImageData(256,256);
        for(let i=0;i<d.data.length;i+=4){const v=rnd()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=30}
        ng.putImageData(d,0,0);g.globalCompositeOperation='overlay';g.fillStyle=g.createPattern(n,'repeat');g.fillRect(0,0,W,H);
        return c;
    }
    let shots=[],shown=-1;
    function show(i){i%=SKY.length;if(i===shown)return;if(!shots[i]){shots[i]=scene(SKY[i],i+3);land.append(shots[i]);shots[i].getBoundingClientRect()}shots.forEach((c,k)=>c&&c.classList.toggle('on',k===i));shown=i;
        const n=(i+1)%SKY.length;if(!shots[n])(window.requestIdleCallback||(f=>setTimeout(f,600)))(()=>{if(!shots[n]){shots[n]=scene(SKY[n],n+3);land.append(shots[n])}},{timeout:2500})}   // draw the next one early, while idle

    /* ---------- the paper ---------- */
    function wrap(t){const m=MAX(),L=[];t.split('\n').forEach(p=>{let l='';p.split(/( )/).forEach(w=>{while(w.length>m){if(l){L.push(l);l=''}L.push(w.slice(0,m));w=w.slice(m)}if((l+w).length>m&&w!==' '){L.push(l);l=w}else l+=w});L.push(l)});return L}
    let sceneAt=0,lines=1;
    function render(text,red){
        const L=wrap(text);out.textContent='';let seen=0;
        L.forEach((l,i)=>{
            const row=document.createElement('div');
            for(const ch of l){const s=document.createElement('span');s.textContent=ch;s.style.opacity=(.74+((seen*37)%26)/100).toFixed(2);if(red!=null&&i>=red)s.className='red';row.append(s);seen++}
            if(!l)row.append('\u200b');out.append(row);
        });
        paper.style.setProperty('--col',L[L.length-1].length);paper.style.setProperty('--row',L.length-1);
        if(L.length>lines&&L.length>1)show(++sceneAt);
        lines=L.length;return L.length;
    }
    let ac=null;
    function strike(ret){
        bar.classList.remove('hit');void bar.offsetWidth;bar.classList.add('hit');
        if(!ac||snd.getAttribute('aria-pressed')!=='true')return;
        const n=ac.createBufferSource(),b=ac.createBuffer(1,2200,44100),d=b.getChannelData(0);for(let i=0;i<2200;i++)d[i]=(Math.random()*2-1)*Math.exp(-i/(ret?600:170));
        const f=ac.createBiquadFilter(),v=ac.createGain();f.type='bandpass';f.frequency.value=(ret?900:2100)+Math.random()*500;v.gain.value=.5;n.buffer=b;n.connect(f).connect(v).connect(ac.destination);n.start();
    }

    /* ---------- self-typing examples ---------- */
    let mine=false,job=0,timer=0,vis=false,si=0;
    const wait=ms=>new Promise(r=>{timer=setTimeout(r,ms)});
    async function demo(){
        const me=++job,ok=()=>me===job&&vis&&!mine;
        while(ok()){
            const s=SAMPLES[si%SAMPLES.length];lines=1;render('');await wait(600);
            for(let i=1;i<=s.length&&ok();i++){render(s.slice(0,i));strike();await wait(s[i-1]===' '?95:58+Math.random()*62)}
            if(!ok())return;await wait(800);const from=wrap(s).length;
            for(let i=0;i<=REPLY.length&&ok();i++){render(s+'\n'+REPLY.slice(0,i),from);if(i)strike();await wait(i?70:420)}
            if(!ok())return;await wait(2600);if(!ok())return;
            paper.classList.add('off');await wait(480);if(ok()){render('');si++}paper.classList.remove('off');
        }
        paper.classList.remove('off');
    }
    function take(){if(mine)return;mine=true;job++;clearTimeout(timer);paper.classList.remove('off');root.classList.add('mine');lines=1;render(box.value)}
    box.addEventListener('focus',take);
    box.addEventListener('input',e=>{box.setSelectionRange(box.value.length,box.value.length);render(box.value);strike(e.inputType==='insertLineBreak');send.hidden=!box.value.trim()});
    fresh.addEventListener('click',()=>{paper.classList.add('off');setTimeout(()=>{take();box.value='';send.hidden=true;lines=1;render('');show(++sceneAt);paper.classList.remove('off');box.focus({preventScroll:true})},reduce?0:380)});
    snd.addEventListener('click',()=>{const on=snd.getAttribute('aria-pressed')!=='true';snd.setAttribute('aria-pressed',on);snd.textContent=on?'Sound on':'Sound off';if(on){ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume();strike()}});
    send.addEventListener('click',()=>{
        const m=document.getElementById('message'),n=document.getElementById('firstName');if(!m)return;
        m.value=box.value.trim();m.dispatchEvent(new Event('input',{bubbles:true}));
        document.getElementById('contactForm').scrollIntoView({behavior:reduce?'auto':'smooth',block:'center'});
        if(n)setTimeout(()=>n.focus({preventScroll:true}),reduce?0:700);
    });
    render('');
    new IntersectionObserver(([e])=>{
        if(e.isIntersecting&&shown<0)show(0);
        const on=e.isIntersecting;if(on===vis)return;vis=on;
        if(!on){job++;clearTimeout(timer)}
        else if(!mine){if(reduce)render(SAMPLES[0]+'\n'+REPLY,wrap(SAMPLES[0]).length);else demo()}
    },{rootMargin:'120px'}).observe(root);
})();
