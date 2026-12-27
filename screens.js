/* The example screens used on the homepage corridor and in the page heroes.
   Each has a "boring" side and a "done" side, drawn in a 768 x 480 space.
   Examples only: no client data, no client names. */
(function(){
    'use strict';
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
    window.EssetechScreens={SCENES,paint};
})();
