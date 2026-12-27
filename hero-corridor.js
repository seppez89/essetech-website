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
    const gl=cv.getContext('webgl2',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
    if(!gl)return;                                   // the plain navy hero stays

    /* ---------- the screens ---------- */
    const TW=phone?448:768,TH=TW*.625;
    const AI='/managed-ai-employees-adelaide.html',SEC='/cybersecurity-adelaide.html',MSP='/adelaide-managed-it-services.html';
    const PAPER={bg:'#fbf9f4',ink:'#0b1226',soft:'#e9e4d9',hot:'#E84425'};
    const FIRE={bg:'#E84425',ink:'#ffffff',soft:'rgba(255,255,255,.24)',hot:'#ffffff'};
    const BLUE={bg:'#2f55c8',ink:'#ffffff',soft:'rgba(255,255,255,.2)',hot:'#ffd0bf'};
    const MINT={bg:'#c9f5df',ink:'#0b2a22',soft:'rgba(11,42,34,.12)',hot:'#0d9668'};
    const PEACH={bg:'#ffd9c9',ink:'#3a1208',soft:'rgba(58,18,8,.12)',hot:'#E84425'};
    const DULL={bg:'#1b2440',ink:'#c3cadb',soft:'rgba(255,255,255,.09)',hot:'#ff5b45'};
    const SCENES=[
        {k:'Inbox',b:'47 unread',a:'Inbox sorted',th:PAPER,d:rows,items:['New enquiry','Supplier invoice','Site change','Meeting request'],tags:['Booked','Filed','Flagged','Replied'],url:AI,say:'New emails are read, sorted and answered, and anything that needs a person is flagged.'},
        {k:'Security',b:'MFA off',a:'MFA on for all',th:BLUE,d:shield,url:SEC,say:'Multi-factor sign-in is switched on for every account, so a stolen password is not enough to get in.'},
        {k:'Invoices',b:'6 overdue',a:'Invoices paid',th:MINT,d:rows,items:['Invoice 1042','Invoice 1043','Invoice 1047','Invoice 1051'],tags:['Paid','Paid','Paid','Paid'],url:AI,say:'Invoices go out on time and polite reminders follow until they are paid.'},
        {k:'2:14am call',b:'Missed call',a:'Call answered',th:FIRE,d:voice,url:AI,say:'After-hours enquiries get an answer straight away, and a time in your calendar.'},
        {k:'Laptops',b:'14 need updates',a:'All patched',th:PAPER,d:grid,url:MSP,say:'Every laptop is kept up to date in the background, without interrupting your team.'},
        {k:'Quotes',b:'Quote not started',a:'Quote sent',th:PEACH,d:doc,url:AI,say:'Quotes are drafted from the enquiry, checked by a person and sent the same day.'},
        {k:'Backups',b:'Backup failed',a:'Backup verified',th:BLUE,d:ring,url:MSP,say:'Backups are checked as well as taken, so you know they will work when you need them.'},
        {k:'Calendar',b:'Double booked',a:'Week planned',th:PAPER,d:cal,url:AI,say:'Bookings, reminders and changes are handled without the back and forth.'},
        {k:'Weekly report',b:'Copy and paste',a:'Report ready',th:FIRE,d:bars,url:AI,say:'The numbers are pulled together and written up before you sit down on Monday.'},
        {k:'Email threat',b:'Suspicious link',a:'Threat blocked',th:MINT,d:shield,url:SEC,say:'Dodgy emails are caught before anyone on your team has a chance to click.'},
        {k:'Meeting notes',b:'Who wrote it down?',a:'Minutes done',th:PAPER,d:doc,url:AI,say:'Meetings turn into short minutes with a clear list of who is doing what.'},
        {k:'New client',b:'Forms everywhere',a:'Welcome pack sent',th:PEACH,d:rows,items:['Agreement','Account set up','Welcome email','First call'],tags:['Signed','Done','Sent','Booked'],url:AI,say:'New clients are set up the same way every time, with nothing forgotten.'}
    ];
    const N=SCENES.length,ease=x=>1-Math.pow(1-Math.min(1,Math.max(0,x)),3);
    function rr(g,x,y,w,h,r){g.beginPath();g.roundRect(x,y,Math.max(0,w),h,r);g.fill()}
    function tick(g,x,y,s,c){g.strokeStyle=c;g.lineWidth=s*.2;g.lineCap=g.lineJoin='round';g.beginPath();g.moveTo(x-s*.42,y+s*.02);g.lineTo(x-s*.1,y+s*.34);g.lineTo(x+s*.46,y-s*.34);g.stroke()}
    function cross(g,x,y,s,c){g.strokeStyle=c;g.lineWidth=s*.2;g.lineCap='round';g.beginPath();g.moveTo(x-s*.3,y-s*.3);g.lineTo(x+s*.3,y+s*.3);g.moveTo(x+s*.3,y-s*.3);g.lineTo(x-s*.3,y+s*.3);g.stroke()}
    const F=(w,s)=>w+' '+s+'px "Space Grotesk",Inter,system-ui,sans-serif';

    // Everything is drawn in a 768 x 480 space.
    function paint(g,s,t,done){
        const c=done?s.th:DULL;
        g.fillStyle=c.bg;g.fillRect(0,0,768,480);
        g.textAlign='left';g.textBaseline='alphabetic';
        g.fillStyle=c.hot;g.beginPath();g.arc(54,58,11,0,7);g.fill();
        g.fillStyle=c.ink;g.globalAlpha=.72;g.font=F(600,27);g.fillText(s.k,78,68);g.globalAlpha=1;
        const txt=done?s.a:s.b;let z=78;g.font=F(700,z);
        while(g.measureText(txt).width>670&&z>40){z-=2;g.font=F(700,z)}
        g.fillText(txt,42,158);
        s.d(g,s,c,t,done);
    }
    function rows(g,s,c,t,done){
        const k=(t*.55)%6;
        s.items.forEach((n,i)=>{
            const y=202+i*66,p=done?ease((k-i*.45)*2.2):0;
            g.fillStyle=c.soft;rr(g,42,y,684,54,14);
            if(done&&k>5.4)return;
            g.fillStyle=c.ink;g.globalAlpha=.9;g.font=F(600,25);g.fillText(n,96,y+36);g.globalAlpha=1;
            g.fillStyle=c.hot;g.beginPath();g.arc(70,y+27,done?12*p:7,0,7);g.fill();
            if(done){if(p>.05){tick(g,70,y+27,13*p,c===FIRE?FIRE.bg:'#fff');g.globalAlpha=p;g.textAlign='right';g.font=F(700,25);g.fillStyle=c.hot;g.fillText(s.tags[i],706,y+36);g.textAlign='left';g.globalAlpha=1}}
            else{g.textAlign='right';g.font=F(700,25);g.fillText('Waiting',706,y+36);g.textAlign='left'}
        });
    }
    function shield(g,s,c,t,done){
        const x=384,y=326,b=1+.035*Math.sin(t*2.4);
        if(done)for(let i=0;i<3;i++){const p=(t*.35+i/3)%1;g.globalAlpha=(1-p)*.4;g.strokeStyle=c.hot;g.lineWidth=5;g.beginPath();g.arc(x,y,80+p*230,0,7);g.stroke()}
        g.globalAlpha=1;g.save();g.translate(x,y);g.scale(b,b);
        g.fillStyle=done?c.hot:c.soft;g.beginPath();g.moveTo(0,-118);g.quadraticCurveTo(52,-84,100,-82);g.quadraticCurveTo(106,60,0,120);g.quadraticCurveTo(-106,60,-100,-82);g.quadraticCurveTo(-52,-84,0,-118);g.fill();
        done?tick(g,0,0,86,c.bg):cross(g,0,0,86,c.hot);g.restore();
    }
    function voice(g,s,c,t,done){
        for(let i=0;i<30;i++){
            const h=done?22+Math.abs(Math.sin(i*.8+t*4)*Math.sin(i*.31+t*2.1))*170:8;
            g.fillStyle=done?(i/30<(t*.16)%1?c.ink:'rgba(255,255,255,.5)'):c.soft;rr(g,44+i*23,316-h/2,13,h,7);
        }
        g.font=F(600,27);g.fillStyle=done?c.ink:c.hot;g.fillText(done?'Booked: Tuesday 9:30am':'No voicemail left',44,446);
    }
    function grid(g,s,c,t,done){
        for(let i=0;i<14;i++){
            const x=44+(i%7)*98,y=206+(i/7|0)*122,p=done?ease(((t*2.2)%20-i)*1.4):0;
            g.fillStyle=c.soft;rr(g,x,y,82,62,10);rr(g,x-7,y+68,96,10,5);
            if(done&&p>0){g.fillStyle=c.hot;g.globalAlpha=p;rr(g,x,y,82,62,10);tick(g,x+41,y+31,28*p,'#fff');g.globalAlpha=1}
            else if(!done){g.fillStyle=c.hot;g.beginPath();g.arc(x+41,y+31,9,0,7);g.fill()}
        }
    }
    function doc(g,s,c,t,done){
        g.fillStyle=c.soft;rr(g,42,196,684,250,18);
        const w=[.62,.9,.78,.86,.5],k=(t*1.1)%8;
        w.forEach((v,i)=>{const p=done?ease(k-i*.8):(i?0:.12);g.fillStyle=i?c.ink:c.hot;g.globalAlpha=i?.55:1;rr(g,72,226+i*40,620*v*p,i?14:20,8)});
        g.globalAlpha=1;
        if(done&&k>4.4){const p=ease((k-4.4)*2);g.save();g.translate(622,392);g.rotate(-.12);g.scale(p,p);g.fillStyle=c.hot;rr(g,-84,-32,168,64,14);tick(g,0,0,40,'#fff');g.restore()}
    }
    function ring(g,s,c,t,done){
        const x=384,y=326,p=done?ease((t*.3)%1.6):.18;
        g.lineWidth=30;g.lineCap='round';g.strokeStyle=c.soft;g.beginPath();g.arc(x,y,102,0,7);g.stroke();
        g.strokeStyle=c.hot;g.beginPath();g.arc(x,y,102,-1.57,-1.57+6.28*p);g.stroke();
        g.fillStyle=c.ink;g.textAlign='center';g.font=F(700,52);g.fillText(Math.round(p*100)+'%',x,y+18);g.textAlign='left';
    }
    function cal(g,s,c,t,done){
        const B=[[0,0,2],[1,1,1],[2,0,1],[2,2,1],[3,1,2],[4,0,1],[4,2,1]],D=['Mon','Tue','Wed','Thu','Fri'];
        for(let i=0;i<5;i++){g.fillStyle=c.soft;rr(g,42+i*138,196,128,252,14);g.fillStyle=c.ink;g.globalAlpha=.7;g.font=F(600,22);g.fillText(D[i],58+i*138,228);g.globalAlpha=1}
        const k=(t*1.4)%9;
        B.forEach((b,i)=>{
            const p=done?ease(k-i*.55):1;let x=50+b[0]*138,y=244+b[1]*66;
            if(!done){x=180+(i%3)*60+i*22;y=250+(i%4)*42;g.save();g.translate(x,y);g.rotate((i%2?1:-1)*.09*i/2);g.fillStyle=i%2?c.hot:'#4a5676';g.globalAlpha=.8;rr(g,0,0,130,52,10);g.restore();g.globalAlpha=1;return}
            g.fillStyle=i%3?'#2f55c8':c.hot;g.globalAlpha=p;rr(g,x,y+(1-p)*40,112,b[2]*62-6,10);g.globalAlpha=1;
        });
    }
    function bars(g,s,c,t,done){
        const v=[.34,.48,.42,.62,.74,.7,.92],k=(t*.9)%8;
        v.forEach((h,i)=>{const p=done?ease(k-i*.25):.1,H=236*h*p;g.fillStyle=c.soft;rr(g,44+i*98,204,78,240,12);g.fillStyle=done?c.ink:c.hot;g.globalAlpha=done&&i<6?.75:1;rr(g,44+i*98,444-H,78,H,12);g.globalAlpha=1});
    }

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
    function prog(v,f){const p=gl.createProgram();[[35633,v],[35632,f]].forEach(([t,s])=>{const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,35713))throw Error(gl.getShaderInfoLog(h));gl.attachShader(p,h)});gl.bindAttribLocation(p,0,'a');gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,35718);i<n;i++){const x=gl.getActiveUniform(p,i).name;u[x]=gl.getUniformLocation(p,x)}return {p,u}}
    let P,L;try{P=prog(vs,fs);L=prog(ls,lf)}catch(e){console.warn('corridor',e);return}
    function vao(data,n){const v=gl.createVertexArray();gl.bindVertexArray(v);gl.bindBuffer(34962,gl.createBuffer());gl.bufferData(34962,new Float32Array(data),35044);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,n,5126,false,0,0);return v}
    const SEG=10,quad=[];for(let i=0;i<=SEG;i++)quad.push(i/SEG,0,i/SEG,1);
    const Q=vao(quad,2),strips=[];
    for(const s of [-1,1]){const v=[];for(let i=0;i<=80;i++){const z=.05+FAR*i/80;v.push(s*W-.055,FLOOR+.12,z,-1,s*W+.055,FLOOR+.12,z,1)}strips.push(vao(v,4))}
    const DUST=phone?50:150,dd=[];for(let i=0;i<DUST;i++)dd.push((Math.random()*2-1)*W*.95,FLOOR+Math.random()*4,Math.random()*FAR,.4+Math.random());
    const DV=vao(dd,4);
    const aniso=gl.getExtension('EXT_texture_filter_anisotropic');
    const work=document.createElement('canvas');work.width=TW;work.height=TH;
    const g2=work.getContext('2d',{alpha:false});g2.scale(TW/768,TW/768);
    function tex(){const t=gl.createTexture();gl.bindTexture(3553,t);gl.texParameteri(3553,10241,9987);gl.texParameteri(3553,10242,33071);gl.texParameteri(3553,10243,33071);if(aniso)gl.texParameterf(3553,aniso.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(8,gl.getParameter(aniso.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));return t}
    function upload(t,s,time,done){paint(g2,s,time,done);gl.bindTexture(3553,t);gl.texImage2D(3553,0,32856,6408,5121,work);gl.generateMipmap(3553)}
    const TA=SCENES.map(tex),TB=SCENES.map(tex);
    function drawAll(){SCENES.forEach((s,i)=>{upload(TA[i],s,0,false);upload(TB[i],s,4+i*.7,true)})}

    /* ---------- camera, clock, loop ---------- */
    let w=1,h=1,dpr=1,cam=[0,0],look=[0,0],ctr=[0,0],f=1;
    function size(){
        const r=hero.getBoundingClientRect();
        const H=phone||innerWidth<1180?Math.min(r.height,innerHeight*1.02):r.height;
        if(Math.abs(r.width-w)<1&&Math.abs(H-h)<90&&w>1)return;   // ignore address bar resizes
        w=r.width;h=H;dpr=Math.min(devicePixelRatio||1,phone?1.25:1.75);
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
        for(let c=COLS;c>=-1;c--){const d=c*STEP-off+.1;if(d>FAR||d+LEN<.05)continue;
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
        for(let pass=0;pass<2;pass++){const flip=pass?0:1;gl.uniform1f(P.u.flip,flip);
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
    function frame(now){
        if(!running)return;raf=requestAnimationFrame(frame);
        if(phone&&now-lastDraw<30)return;
        lastDraw=now;const dt=Math.min(.05,(now-last)/1000);last=now;
        // launch fast, settle to a stroll; slow right down while a screen is hovered
        const age=(now-t0)/1000,cruise=hover?.12:.62;
        speed=cruise+15*Math.pow(Math.max(0,1-age/2.1),2.4);trav+=speed*dt;
        x+=(mx-x)*.05;y+=(my-y)*.05;
        const sway=Math.sin(now*.00035);
        cam=[x*.34+sway*.07,.02-y*.16+Math.sin(now*.0021)*.012];look=[x*.075+sway*.012,-y*.03];
        gl.activeTexture(33984);
        if(now-scrolling>140){const n=phone?1:2;for(let k=0;k<n;k++){turn=(turn+1)%N;upload(TB[turn],SCENES[turn],now/1000+turn*1.7,true)}}
        draw(now);
        if(pointer)pick();
    }
    function run(on){on=on&&started&&!reduce;if(on===running)return;running=on;if(on){last=performance.now();raf=requestAnimationFrame(frame)}else cancelAnimationFrame(raf)}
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
    cv.addEventListener('webglcontextlost',e=>{e.preventDefault();run(false);cv.style.display='none'});
    function begin(){if(started)return;started=true;t0=performance.now();size();cv.classList.add('on');if(reduce)draw(t0);else sync()}
    const fonts=document.fonts?Promise.race([document.fonts.load('700 40px "Space Grotesk"'),new Promise(r=>setTimeout(r,1200))]):Promise.resolve();
    fonts.catch(()=>{}).then(()=>{
        size();drawAll();
        if(document.documentElement.classList.contains('intro'))addEventListener('intro:open',begin,{once:true});else begin();
    });
})();
