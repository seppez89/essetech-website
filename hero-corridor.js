/* Homepage hero: a curved corridor of screens (WebGL2, no libraries).
   Every screen has a "boring" side and a "done" side. When the AUTOMATED stamp
   in the headline lands, a wave of light runs down the walls and flips them.
   Plays by itself, never pins or hijacks scrolling. All screens are drawn here
   as examples: no client data, no client names. */
(function(){
    'use strict';
    const hero=document.getElementById('hero');
    const cv=document.getElementById('hdCorridor');
    if(!hero||!cv)return;
    const reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
    const phone=matchMedia('(max-width:767px)').matches;
    const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance',failIfMajorPerformanceCaveat:true});
    if(!gl)return;   // no WebGL, or no graphics chip to run it on: the plain navy hero stays

    /* ---------- the screens (drawn by screens.js) ---------- */
    if(!window.EssetechScreens)return;
    const {SCENES,paint}=window.EssetechScreens,N=SCENES.length;
    const TW=phone?384:640,TH=TW*.625;

    /* ---------- WebGL ---------- */
    // Shared by the shader and by the hover test below. d = distance ahead.
    const W=2.4,CURVE=.0105,LEN=1.6,GAP=.14,STEP=LEN+GAP,ROWH=1,ROWS=[1.14,0,-1.14],FLOOR=-1.78,FAR=phone?24:34,COLS=Math.ceil(FAR/STEP)+2;
    const vs=`#version 300 es
    in vec2 a;uniform float d0,side,row,flip,f,asp;uniform vec2 cam,look,ctr;out vec2 uv;out float d,hy;
    void main(){d=d0+a.x*${LEN.toFixed(2)};float y=row+(a.y-.5);hy=y-(${FLOOR.toFixed(2)});if(flip>.5)y=2.*(${FLOOR.toFixed(2)})-y;
    vec3 p=vec3(side*${W.toFixed(2)}+${CURVE.toFixed(4)}*d*d-cam.x,y-cam.y,d);
    float s=sin(look.x),c=cos(look.x);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
    s=sin(look.y);c=cos(look.y);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);
    uv=vec2(side<0.?a.x:1.-a.x,1.-a.y);
    gl_Position=vec4(p.x*f/asp+ctr.x*p.z,p.y*f+ctr.y*p.z,p.z*.99-.1,p.z);}`;
    const fs=`#version 300 es
    precision highp float;in vec2 uv;in float d,hy;uniform sampler2D A,B;uniform float wave,wmode,lit,flip,hov,far,flick;out vec4 o;
    void main(){vec2 q=abs((uv-.5)*vec2(1.6,1.))-vec2(.8,.5)+.07;float sd=length(max(q,0.))+min(max(q.x,q.y),0.)-.07,aa=fwidth(sd)+.0005;
    float m=1.-smoothstep(-aa,aa,sd);if(m<.004)discard;
    float lod=flip>.5?2.6:-.35;vec3 x=texture(A,uv,lod).rgb,y=texture(B,uv,lod).rgb;
    float r=d-wave,done=wmode>.5?1.-smoothstep(-.35,.35,r):smoothstep(-.35,.35,r);
    float g=dot(x,vec3(.3,.59,.11));x=mix(vec3(g),x,.9)*(.86+.14*flick);
    vec3 c=mix(x,y*.92,done);
    float e=exp(-abs(r)*1.5)*step(-.5,wave);c+=vec3(1.,.42,.2)*e*(wmode>.5?1.25:.25);
    float rim=smoothstep(-.022,-.004,sd);c+=rim*mix(vec3(.16,.2,.34),vec3(.5,.3,.22),done);
    c+=hov*vec3(.07)+hov*smoothstep(-.03,-.008,sd)*vec3(1.,.45,.25);
    float fog=smoothstep(far*.18,far*.95,d);c=mix(c,vec3(.98,.42,.24),fog*.55*(.35+.65*done));
    float al=m*(1.-smoothstep(far*.62,far*.98,d))*smoothstep(lit,lit-3.,d);
    if(flip>.5)al*=.34*(1.-smoothstep(.0,1.9,hy));
    o=vec4(c*al,al);}`;
    // Light strips along the floor edges plus dust streaming past.
    const ls=`#version 300 es
    in vec4 a;uniform float f,asp,dpr,trav,far,kind;uniform vec2 cam,look,ctr;out float d,k;
    void main(){d=a.z;k=a.w;if(kind>.5)d=mod(a.z-trav,far);
    vec3 p=vec3(a.x+${CURVE.toFixed(4)}*d*d-cam.x,a.y-cam.y,d);
    float s=sin(look.x),c=cos(look.x);p=vec3(p.x*c-p.z*s,p.y,p.x*s+p.z*c);
    s=sin(look.y);c=cos(look.y);p=vec3(p.x,p.y*c-p.z*s,p.y*s+p.z*c);
    gl_Position=vec4(p.x*f/asp+ctr.x*p.z,p.y*f+ctr.y*p.z,p.z*.99-.1,p.z);gl_PointSize=clamp(dpr*9.*k/max(d,.3),1.,dpr*7.);}`;
    const lf=`#version 300 es
    precision highp float;in float d,k;uniform float kind,far,wave,wmode,lit;out vec4 o;
    void main(){float fade=(1.-smoothstep(far*.5,far*.98,d))*smoothstep(lit,lit-3.,d);float r=d-wave,e=exp(-abs(r)*.7)*wmode;
    if(kind>.5){float q=length(gl_PointCoord-.5);float al=smoothstep(.5,.1,q)*fade*.6*smoothstep(0.,1.5,d);o=vec4(vec3(1.,.72,.55)*al,al*.4);}
    else{float al=(1.-abs(k))*fade*(.5+e*.9);al*=al;o=vec4(vec3(1.,.4,.2)*al*1.3,al*.5);}}`;
    // Compile in the background and only ask for results once they are ready,
    // because asking early freezes the page until the graphics driver is done.
    const quiet=gl.getExtension('KHR_parallel_shader_compile');
    function prog(v,f){const p=gl.createProgram();[[35633,v],[35632,f]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);gl.attachShader(p,h)});gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);return {p,u:{}}}
    const P=prog(vs,fs),L=prog(ls,lf);
    function linked(cb,tries){
        if(quiet&&tries<200&&![P,L].every(o=>gl.getProgramParameter(o.p,quiet.COMPLETION_STATUS_KHR)))return setTimeout(linked,25,cb,tries+1);
        for(const o of [P,L]){
            if(!gl.getProgramParameter(o.p,35714)){console.warn('corridor',gl.getProgramInfoLog(o.p));return}
            for(let i=0,n=gl.getProgramParameter(o.p,35718);i<n;i++){const x=gl.getActiveUniform(o.p,i).name;o.u[x]=gl.getUniformLocation(o.p,x)}
        }
        cb();
    }
    function vao(data,n){const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array(data),35044);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,n,5126,false,0,0);return v}
    const SEG=10,quad=[];for(let i=0;i<=SEG;i++)quad.push(i/SEG,0,i/SEG,1);
    const Q=vao(quad,2),strips=[];
    for(const s of [-1,1]){const v=[];for(let i=0;i<=80;i++){const z=.05+FAR*i/80;v.push(s*W-.055,FLOOR+.12,z,-1,s*W+.055,FLOOR+.12,z,1)}strips.push(vao(v,4))}
    const DUST=phone?50:150,dd=[];for(let i=0;i<DUST;i++)dd.push((Math.random()*2-1)*W*.95,FLOOR+Math.random()*4,Math.random()*FAR,.4+Math.random());
    const DV=vao(dd,4);
    const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
    const work=document.createElement('canvas');work.width=TW;work.height=TH;
    const g2=work.getContext('2d',{alpha:false,willReadFrequently:phone});g2.scale(TW/768,TW/768);
    function tex(){const t=gl.createTexture();gl.bindTexture(3553,t);gl.texParameteri(3553,10241,9987);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);if(aniso)gl.texParameterf(3553,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}
    function upload(t,s,time,done){paint(g2,s,time,done);gl.bindTexture(3553,t);gl.texImage2D(3553,0,32856,6408,5121,work);gl.generateMipmap(3553)}
    let lost=false;
    const TA=SCENES.map(tex),TB=SCENES.map(tex);
    // One screen per frame, so a slow phone never freezes. Until its turn comes
    // each screen is a plain navy (or cream) panel.
    let loaded=0;
    [TA,TB].forEach((T,k)=>T.forEach(t=>{gl.bindTexture(3553,t);gl.texImage2D(3553,0,32856,1,1,0,6408,5121,new Uint8Array(k?[246,241,231,255]:[24,34,66,255]));gl.generateMipmap(3553)}));
    function drawAll(done){
        if(lost)return;const i=loaded>>1,b=loaded&1;
        gl.activeTexture(33984);upload((b?TB:TA)[i],SCENES[i],b?4+i*.7:0,!!b);
        if(++loaded<N*2)setTimeout(drawAll,phone?24:4,done);else done&&done();
    }

    /* ---------- camera, clock, loop ---------- */
    // Quality steps down by itself if frames run slow: sharpness first, then
    // reflections and distance, then how often the screens redraw.
    const low=phone||(navigator.connection&&navigator.connection.saveData)||(navigator.hardwareConcurrency||8)<=4;
    let tier=low?1:0,slow=0,count=0;
    const DPR=[1.5,1.15,1,.8],SHOW=[COLS,COLS,Math.min(COLS,12),Math.min(COLS,9)],EVERY=phone?[3,3,6,12]:[1,2,4,10];
    let w=1,h=1,dpr=1,cam=[0,0],look=[0,0],ctr=[0,0],f=1;
    function size(force){
        const r=hero.getBoundingClientRect();
        const H=phone||innerWidth<1180?Math.min(r.height,innerHeight*1.02):r.height;
        if(Math.abs(r.width-w)<1&&Math.abs(H-h)<90&&w>1&&force!==true)return;   // ignore address bar resizes
        w=r.width;h=H;dpr=Math.min(devicePixelRatio||1,DPR[tier]);
        cv.style.height=h+'px';cv.width=w*dpr;cv.height=h*dpr;
        const wide=w>=1180;f=wide?1.12:1.35;ctr=wide?[.06,.02]:[0,.06];
        gl.viewport(0,0,cv.width,cv.height);
    }
    let trav=0,speed=0,last=0,t0=0,running=false,raf=0,inView=true,started=false,turn=0,mx=0,my=0,x=0,y=0,hover=null,lastDraw=0;
    const strike=hero.querySelector('.hd-strike');
    // The headline's own CSS animation is the clock, so stamp and wave stay locked.
    function cycle(){const a=strike&&strike.getAnimations&&strike.getAnimations()[0];if(!a)return reduce?.5:0;const e=a.effect.getTiming(),c=(a.currentTime||0)-e.delay;return c<0?0:(c%e.duration)/e.duration}
    function tiles(cb){                                     // far to near
        const first=Math.floor(trav/STEP),off=trav-first*STEP;
        for(let c=SHOW[tier];c>=-1;c--){const d=c*STEP-off+.1;if(d>FAR||d+LEN<.05)continue;
            for(let s=0;s<2;s++)for(let r=0;r<3;r++){const n=first+c;cb(d,s?1:-1,ROWS[r],(((n*5+r*4+s*7)%N)+N)%N,n+'|'+s+'|'+r)}}
    }
    function common(u){gl.uniform1f(u.f,f);gl.uniform1f(u.asp,w/h);gl.uniform2fv(u.cam,cam);gl.uniform2fv(u.look,look);gl.uniform2fv(u.ctr,ctr);gl.uniform1f(u.far,FAR)}
    function draw(now){
        const c=cycle(),on=c>=.19&&c<.9;
        // wave: runs out from the viewer when the stamp lands; a quieter one resets it
        const wm=on?1:0,wv=reduce?FAR*2:on?Math.pow((c-.19)*9/1.5,1.5)*FAR:(c>=.9?Math.pow((c-.9)*9/.8,1.3)*FAR:FAR*2);
        const lit=reduce?FAR*3:Math.pow(Math.min(1,(now-t0)/1500),1.6)*(FAR+4)+1.5;
        gl.clearColor(0,0,0,0);gl.clear(16384);gl.enable(3042);gl.blendFunc(1,771);
        gl.useProgram(P.p);common(P.u);gl.uniform1i(P.u.A,0);gl.uniform1i(P.u.B,1);
        gl.uniform1f(P.u.wave,wv);gl.uniform1f(P.u.wmode,wm||reduce?1:0);gl.uniform1f(P.u.lit,lit);
        gl.uniform1f(P.u.flick,Math.sin(now*.011)*Math.sin(now*.0037));
        gl.bindVertexArray(Q);
        for(let pass=tier>1?1:0;pass<2;pass++){const flip=pass?0:1;gl.uniform1f(P.u.flip,flip);
            tiles((d,s,r,i,id)=>{
                if(flip&&r>0)return;
                gl.uniform1f(P.u.d0,d);gl.uniform1f(P.u.side,s);gl.uniform1f(P.u.row,r);gl.uniform1f(P.u.hov,!flip&&hover&&hover.id===id?1:0);
                gl.activeTexture(33984);gl.bindTexture(3553,TA[i]);gl.activeTexture(33985);gl.bindTexture(3553,TB[i]);
                gl.drawArrays(5,0,(SEG+1)*2);
            });}
        gl.useProgram(L.p);common(L.u);gl.uniform1f(L.u.dpr,dpr);gl.uniform1f(L.u.trav,trav);gl.uniform1f(L.u.wave,wv);gl.uniform1f(L.u.wmode,wm);gl.uniform1f(L.u.lit,lit);
        gl.uniform1f(L.u.kind,0);strips.forEach(v=>{gl.bindVertexArray(v);gl.drawArrays(5,0,162)});
        gl.uniform1f(L.u.kind,1);gl.bindVertexArray(DV);gl.drawArrays(0,0,DUST);
    }
    let scrolling=0;
    function judge(gap){
        count++;if(gap>250||tier>2||loaded<N*2)return;
        slow+=gap>(phone?46:25)?1:-.35;slow=Math.max(0,slow);
        if(slow>14){slow=0;tier++;size(true)}
    }
    function frame(now){
        if(!running)return;raf=requestAnimationFrame(frame);
        const gap=now-lastDraw;if(gap<(phone||tier>2?30:10.5))return;   // 60 a second is plenty, 30 on phones
        lastDraw=now;judge(gap);const dt=Math.min(.05,(now-last)/1000);last=now;
        // launch fast, settle to a stroll; slow right down while a screen is hovered
        const age=(now-t0)/1000,cruise=hover?.12:.62;
        speed=cruise+15*Math.pow(Math.max(0,1-age/2.1),2.4);trav+=speed*dt;
        x+=(mx-x)*.05;y+=(my-y)*.05;
        const sway=Math.sin(now*.00035);
        cam=[x*.34+sway*.07,.02-y*.16+Math.sin(now*.0021)*.012];look=[x*.075+sway*.012,-y*.03];
        gl.activeTexture(33984);
        if(loaded===N*2&&now-scrolling>140&&count%EVERY[tier]===0&&cycle()>.17){turn=(turn+1)%N;upload(TB[turn],SCENES[turn],now/1000+turn*1.7,true)}
        draw(now);
        if(pointer)pick();
    }
    function run(on){on=on&&started&&!reduce&&!lost;if(on===running)return;running=on;if(on){last=performance.now();raf=requestAnimationFrame(frame)}else cancelAnimationFrame(raf)}
    const sync=()=>run(inView&&!document.hidden&&!dlgOpen());

    /* ---------- hover and click a screen ---------- */
    function project(d,s,yy){
        let X=s*W+CURVE*d*d-cam[0],Y=yy-cam[1],Z=d,a=Math.sin(look[0]),c=Math.cos(look[0]);
        [X,Z]=[X*c-Z*a,X*a+Z*c];a=Math.sin(look[1]);c=Math.cos(look[1]);[Y,Z]=[Y*c-Z*a,Y*a+Z*c];
        return [(X*f/(w/h)/Z+ctr[0]+1)/2*w,(1-(Y*f/Z+ctr[1]))/2*h];
    }
    let pointer=null;
    function pick(){
        let hit=null;const [px,py]=pointer;
        tiles((d,s,r,i,id)=>{
            if(d>11)return;const n=Math.max(d,.45);
            const q=[project(n,s,r+.5),project(d+LEN,s,r+.5),project(d+LEN,s,r-.5),project(n,s,r-.5)];
            let ins=false;for(let a=0,b=3;a<4;b=a++)if((q[a][1]>py)!==(q[b][1]>py)&&px<(q[b][0]-q[a][0])*(py-q[a][1])/(q[b][1]-q[a][1])+q[a][0])ins=!ins;
            if(ins)hit={id,i};
        });
        hover=hit;hero.style.cursor=hit?'pointer':'';
    }
    const free=e=>!e.target.closest('a,button,.hd-card,.hd-tag');
    if(matchMedia('(hover:hover) and (pointer:fine)').matches){
        hero.addEventListener('pointermove',e=>{const r=hero.getBoundingClientRect();mx=(e.clientX-r.left)/r.width*2-1;my=(e.clientY-r.top)/r.height*2-1;pointer=free(e)?[e.clientX-r.left,e.clientY-r.top]:null;if(!pointer){hover=null;hero.style.cursor=''}});
        hero.addEventListener('pointerleave',()=>{mx=my=0;pointer=null;hover=null});
    }
    const dlg=document.getElementById('hdLook');
    function dlgOpen(){return !!(dlg&&dlg.open)}
    hero.addEventListener('click',e=>{
        if(!dlg||!started||!free(e))return;
        const r=hero.getBoundingClientRect(),keep=pointer;pointer=[e.clientX-r.left,e.clientY-r.top];pick();const hit=hover;pointer=keep;
        if(!hit)return;
        const s=SCENES[hit.i],c=dlg.querySelector('canvas'),g=c.getContext('2d');c.width=1536;c.height=960;g.scale(2,2);
        dlg.querySelector('h2').textContent=s.a;dlg.querySelector('p').textContent=s.say;dlg.querySelector('a').href=s.url;
        dlg.showModal();sync();
        const b=performance.now();(function loop(n){if(!dlg.open)return;const t=(n-b)/1000;paint(g,s,reduce?4:Math.max(0,t-.75),t>.75||reduce);requestAnimationFrame(loop)})(b);
    });
    if(dlg){dlg.addEventListener('close',()=>{hover=null;sync()});dlg.addEventListener('click',e=>{if(e.target===dlg||e.target.closest('[data-close]'))dlg.close()})}

    /* ---------- start ---------- */
    addEventListener('scroll',()=>{scrolling=performance.now()},{passive:true});
    addEventListener('resize',()=>{size();if(reduce&&started)draw(performance.now())});
    new IntersectionObserver(([e])=>{inView=e.isIntersecting;sync()}).observe(hero);
    document.addEventListener('visibilitychange',sync);
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;run(false);cv.style.display='none'});
    function begin(){if(started)return;started=true;t0=performance.now();size();cv.classList.add('on');if(reduce)draw(t0);else sync()}
    const fonts=document.fonts?Promise.race([document.fonts.load('700 40px "Space Grotesk"'),new Promise(r=>setTimeout(r,1200))]):Promise.resolve();
    fonts.catch(()=>{}).then(()=>{
        size();drawAll(()=>{if(reduce&&started)draw(performance.now())});
        linked(()=>{const root=document.documentElement;if(root.classList.contains('intro')&&!root.dataset.opened)addEventListener('intro:open',begin,{once:true});else begin()},0);
    });
})();
