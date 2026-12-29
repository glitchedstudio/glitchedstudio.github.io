// L'accueil : le nom du studio est un mur de briques, et on peut jouer avec. Les briques cassées reviennent toutes seules.
(function(){
  var cv=document.getElementById('mur'),g=cv.getContext('2d'),calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
  // les lettres de la police du jeu
  var L={G:'011110/110011/110000/111111/110011/110011/011111',L:'110000/110000/110000/110000/110000/110000/111111',I:'011110/001100/001100/001100/001100/001100/011110',T:'111111/001100/001100/001100/001100/001100/001100',C:'011110/110011/110000/110000/110000/110011/011110',H:'110011/110011/110011/111111/110011/110011/110011',E:'111111/110000/110000/111110/110000/110000/111111',D:'111110/110011/110011/110011/110011/110011/111110',S:'011111/110000/110000/011110/000011/000011/111110',U:'110011/110011/110011/110011/110011/110011/011110',O:'011110/110011/110011/110011/110011/110011/011110'};
  var TONS=['#ff3b3b','#ff9100','#ffe600','#39ff88','#00e5ff','#3d7bff','#a855ff','#ff2bd6'],COLS=55,RANGS=16;
  function mele(c,d,f){var a=parseInt(c.slice(1),16),b=parseInt(d.slice(1),16),r='#';for(var s=16;s>=0;s-=8)r+=('0'+Math.round((a>>s&255)*(1-f)+(b>>s&255)*f).toString(16)).slice(-2);return r}
  var CLAIR=TONS.map(function(c){return mele(c,'#ffffff',.55)}),SOMBRE=TONS.map(function(c){return mele(c,'#000000',.38)});
  var grille,murs,larges=null;
  // petit écran : les briques vont par deux en largeur et sont plus hautes, pour que le nom reste gros
  function batis(l){if(l===larges)return;larges=l;grille=new Array(COLS*RANGS).fill(null);murs=[];
    [["GLITCHED",0],["STUDIO",9]].forEach(function(m){var x0=Math.round((COLS-(m[0].length*7-1))/2);
      m[0].split("").forEach(function(ch,i){L[ch].split("/").forEach(function(r,y){for(var x=0;x<6;x++)if(r[x]==="1"){var c=x0+i*7+x,b={c:c,r:m[1]+y,w:l&&r[x+1]==="1"?2:1,k:Math.min(7,c/7|0),m:m[0][0]+i,vie:1,t:0,n:0,a:0};grille[b.r*COLS+c]=b;if(b.w===2){grille[b.r*COLS+c+1]=b;x++}murs.push(b)}})})})}

  var W,H,P,c,ch,x0,y0,ciel,padX,padY,padL,balles=[],eclats=[],ondes=[],morts=[],bonus=[],cible=null,dernier=-99,temps=0,gCd=2,skins=new Image(),SK=33,choix=0;
  skins.src='images/skins.webp';
  function taille(){
    P=Math.min(2,window.devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*P;cv.height=H*P;
    c=Math.min(W*.93/COLS,H*.52/RANGS);c=c<10?Math.floor(c*P)/P:Math.floor(c);batis(c<10);ch=larges?Math.floor(Math.min(c*1.7,H*.4/RANGS)):c;x0=Math.round((W-c*COLS)/2);y0=Math.round(Math.max(18,H*.09));
    padL=Math.max(84,Math.min(170,W*.16));padY=Math.round(H-Math.max(34,H*.09));if(padX===undefined)padX=W/2;
    // le ciel : des petites étoiles carrées, dessinées une fois
    ciel=document.createElement('canvas');ciel.width=W;ciel.height=H;var s=ciel.getContext('2d'),n=1;function h(){n=(n*16807)%2147483647;return n/2147483647}
    s.fillStyle='#05050f';s.fillRect(0,0,W,H);var u=4,T=['#2b3358','#3a4478','#5b6bc0','#8a8ca0','#e6e8f5','#b08d57'];
    for(var i=0;i<W*H/5200;i++){var v=h(),x=Math.floor(h()*W/u)*u,y=Math.floor(h()*H/u)*u,z=v<.7?2:4;s.fillStyle=T[Math.floor(h()*(v<.7?3:6))];s.fillRect(x,y,z,z);if(v>.975){s.fillRect(x-4,y,12,4);s.fillRect(x,y-4,4,12)}}
    if(!balles.length)lance(W*.5,padY-40);
    balles.forEach(function(b){b.x=Math.min(W-b.d,Math.max(b.d,b.x));b.y=Math.min(b.y,padY-40)});
    if(calme)dessine()
  }
  function vite(){return Math.max(230,Math.min(420,H*.72))}
  function lance(x,y,a){var v=vite();a=a===undefined?(Math.random()-.5)*.9:a;balles.push({x:x,y:y,vx:Math.sin(a)*v,vy:-Math.cos(a)*v,d:Math.max(13,Math.min(24,c*1.25)),s:choix,tr:[]});choix=(choix+1)%SK}
  function casse(b){b.vie=0;b.t=larges?1.6:3;b.n=0;var x=x0+(b.c+b.w/2)*c,y=y0+(b.r+.5)*ch,z=Math.max(9,c);
    ondes.push({x:x,y:y,t:0});morts.push({b:b,t:0});
    for(var i=0;i<4;i++)eclats.push({x:x,y:y,vx:(Math.random()-.5)*z*22,vy:-Math.random()*z*16,k:b.k,v:.5+Math.random()*.3});
    if(gCd<=0&&!bonus.length&&balles.length<3){bonus.push({x:x,y:y});gCd=7}}
  function pas(dt){
    temps+=dt;gCd-=dt;if(joue&&temps-dernier>5)joueur(false);
    // la réparation : dès qu'une brique est prête, sa lettre se recolle rangée par rangée, de haut en bas
    murs.forEach(function(b){if(b.vie)return;
      if(b.n>0){b.n-=dt;if(b.n<=0){if(dessus(b))b.n=.02;else{b.vie=1;b.n=0}}return}
      if((b.t-=dt)<=0){murs.forEach(function(q){if(q.m===b.m&&!q.vie&&!q.n&&q!==b&&q.t<(larges?.7:1.6))q.t=Math.min(q.t,Math.max(.001,(q.r-b.r)*.05+.05))});b.n=RETOUR}});
    for(var k=ondes.length-1;k>=0;k--)if((ondes[k].t+=dt)>.42)ondes.splice(k,1);
    for(k=morts.length-1;k>=0;k--)if((morts[k].t+=dt)>.3)morts.splice(k,1);
    // la raquette suit la souris ou le doigt ; sinon elle joue toute seule
    var but=padX;
    if(cible!==null&&temps-dernier<5)but=cible;else{var bas=null;balles.forEach(function(b){if(b.vy>0&&(!bas||b.y>bas.y))bas=b});if(bas)but=bas.x+Math.sin(temps*1.7)*padL*.36}
    padX+=(but-padX)*Math.min(1,dt*(cible!==null&&temps-dernier<5?26:11));padX=Math.max(padL/2,Math.min(W-padL/2,padX));
    for(var i=balles.length-1;i>=0;i--){var b=balles[i],r=b.d*.7;b.x+=b.vx*dt;b.y+=b.vy*dt;
      if(b.x<r){b.x=r;b.vx=Math.abs(b.vx)}if(b.x>W-r){b.x=W-r;b.vx=-Math.abs(b.vx)}if(b.y<r){b.y=r;b.vy=Math.abs(b.vy)}
      if(b.vy>0&&b.y>padY-r&&b.y<padY+14&&Math.abs(b.x-padX)<padL/2+r){var a=Math.max(-1,Math.min(1,(b.x-padX)/(padL/2)))*.95+(Math.random()-.5)*.25,v=vite();b.vx=Math.sin(a)*v;b.vy=-Math.cos(a)*v;b.y=padY-r}
      if(b.y>H+30){balles.splice(i,1);if(!balles.length)lance(padX,padY-20);continue}
      // une touche = une brique
      var cc=Math.floor((b.x-x0)/c),rr=Math.floor((b.y-y0)/ch),n=Math.ceil(r/c),mieux=null,md=r*r;
      for(var y=rr-n;y<=rr+n;y++)for(var x=cc-n;x<=cc+n;x++){if(x<0||y<0||x>=COLS||y>=RANGS)continue;var q=grille[y*COLS+x];if(!q||!q.vie)continue;
        var dx=b.x-Math.max(x0+x*c,Math.min(x0+(x+1)*c,b.x)),dy=b.y-Math.max(y0+y*ch,Math.min(y0+(y+1)*ch,b.y)),d=dx*dx+dy*dy;if(d<md){md=d;mieux={q:q,dx:dx,dy:dy}}}
      if(mieux){casse(mieux.q);if(Math.abs(mieux.dx)>Math.abs(mieux.dy))b.vx=Math.sign(mieux.dx)*Math.abs(b.vx);else b.vy=(Math.sign(mieux.dy)||-Math.sign(b.vy))*Math.abs(b.vy)}
    }
    for(i=bonus.length-1;i>=0;i--){var o=bonus[i];o.y+=H*.26*dt;if(o.y>padY-14&&o.y<padY+20&&Math.abs(o.x-padX)<padL/2+14){lance(padX,padY-20,-.5);lance(padX,padY-20,.5);bonus.splice(i,1)}else if(o.y>H+30)bonus.splice(i,1)}
    for(i=eclats.length-1;i>=0;i--){var e=eclats[i];e.v-=dt;e.x+=e.vx*dt;e.y+=e.vy*dt;e.vy+=900*dt;if(e.v<=0)eclats.splice(i,1)}
  }
  // ---- le glitch, comme celui des niveaux corrompus du jeu : des tranches qui glissent, du rose d'un côté, du bleu de l'autre
  var ROSE='#ff2e6e',BLEU='#2ef0ff',RETOUR=.46;
  function dessus(b){var x=x0+b.c*c,y=y0+b.r*ch;return balles.some(function(o){var r=o.d*.7;return o.x+r>x&&o.x-r<x+b.w*c&&o.y+r>y&&o.y-r<y+ch})}
  function hasard(a,b){var h=Math.imul(a*131+b*7919+17,2654435761)>>>8;return (h%1000)/1000}
  // une tranche de brique : 0 = le haut clair, 1 = le milieu, 2 = le bas foncé
  function tranche(b,j,x,y,l,s,col){var t=Math.max(1,Math.round(s/3)),yy=j===0?y:j===1?y+t:y+s-t,hh=j===1?s-2*t:t;g.fillStyle=col||(j===0?CLAIR:j===1?TONS:SOMBRE)[b.k];g.fillRect(Math.round(x),yy,Math.round(l),hh)}
  // la force du choc sur une brique : une petite onde qui part de l'impact
  function secousse(b){var f=0,x=x0+(b.c+b.w/2)*c,y=y0+(b.r+.5)*ch;for(var i=0;i<ondes.length;i++){var o=ondes[i],d=Math.sqrt((x-o.x)*(x-o.x)+(y-o.y)*(y-o.y))/Math.max(c,larges?6:9);if(d>5.5)continue;var t=o.t-d*.03;if(t<0||t>.24)continue;f=Math.max(f,(1-d/6.5)*(1-t/.26))}return f}
  function brique(b,x,y,l,s){var t=Math.max(1,Math.round(s/3));g.fillStyle=TONS[b.k];g.fillRect(x,y,l,s);g.fillStyle=CLAIR[b.k];g.fillRect(x,y,l,t);g.fillStyle=SOMBRE[b.k];g.fillRect(x,y+s-t,l,t);if(s>8){g.fillStyle="#fff";var e=Math.max(1,Math.round(s*.12));g.fillRect(x+e,y+t-1,e*2,e+1)}}
  function dessine(){
    g.setTransform(P,0,0,P,0,0);g.imageSmoothingEnabled=false;g.drawImage(ciel,0,0);
    var j=c>9?2:1,s=ch-j;
    var u=Math.max(1,Math.round(s/4)),tic=Math.floor(temps*18);
    // de temps en temps, une lettre entière décroche un court instant
    var tour=Math.floor(temps/3.4),dans=temps-tour*3.4,ici=!calme&&dans<.26?murs[Math.floor(hasard(tour,3)*murs.length)].m:null;
    // toutes les briques d'une même ligne glissent pareil : c'est l'image du nom qui se déchire, pas chaque brique
    function glisse(b,j,a){var h=hasard(b.r*3+j,tic);return h<.4?0:Math.round((h-.7)*(larges?6:10)*a)*u}
    var bouge=[];
    murs.forEach(function(b){if(!b.vie)return;b.a=calme?0:secousse(b);if(b.m===ici)b.a=Math.max(b.a,.75*(1-dans/.3));if(b.a>.12)bouge.push(b)});
    // 1. les couleurs qui se séparent, dessous
    bouge.forEach(function(b){var x=x0+b.c*c,y=y0+b.r*ch,l=b.w*c-j,e=Math.max(1,Math.round(b.a*2.4))*u;for(var i=0;i<3;i++){var d=glisse(b,i,b.a);tranche(b,i,x+d-e,y,l,s,ROSE);tranche(b,i,x+d+e,y,l,s,BLEU)}});
    // 2. les briques, entières ou en tranches décalées
    murs.forEach(function(b){if(!b.vie)return;var x=x0+b.c*c,y=y0+b.r*ch,l=b.w*c-j;if(b.a<=.12)brique(b,x,y,l,s)});
    bouge.forEach(function(b){var x=x0+b.c*c,y=y0+b.r*ch,l=b.w*c-j;for(var i=0;i<3;i++)tranche(b,i,x+glisse(b,i,b.a),y,l,s)});
    // 3. la brique cassée : blanche un instant, puis ses trois tranches partent de côté en s'amincissant
    morts.forEach(function(m){var b=m.b,x=x0+b.c*c,y=y0+b.r*ch,l=b.w*c-j,p=m.t/.3;if(m.t<.045){g.fillStyle='#fff';g.fillRect(x,y,l,s);return}
      for(var i=0;i<3;i++){var v=i===1?.35:1,d=Math.round((i%2?1:-1)*p*c*2.1*v/u)*u,w=Math.max(u,Math.round(l*(1-p)/u)*u);tranche(b,i,x+(l-w)/2+d,y,w,s,i===0?BLEU:i===2?ROSE:null)}});
    // 4. la brique qui revient : quelques pixels, puis les tranches arrivent des deux côtés et se recollent
    murs.forEach(function(b){if(b.vie||!(b.n>0))return;var x=x0+b.c*c,y=y0+b.r*ch,l=b.w*c-j,p=1-b.n/RETOUR,i;
      if(p<.28){for(i=0;i<6;i++)if(hasard(b.c*7+b.r*31+i,tic)<.25+p){g.fillStyle=i%3===0?BLEU:i%3===1?ROSE:TONS[b.k];g.fillRect(x+Math.round((i%3)*l/3),y+(i>2?Math.round(s/2):0),Math.max(u,Math.round(l/3)-1),Math.max(1,Math.round(s/2)-1))}return}
      var q=Math.min(1,(p-.28)/.5),r=(1-q)*(1-q);
      for(i=0;i<3;i++){var d=Math.round((i%2?1:-1)*r*c*2.4/u)*u,e=q<1?u*(r>.3?2:1):p<.92?u:0;if(e){tranche(b,i,x+d-e,y,l,s,ROSE);tranche(b,i,x+d+e,y,l,s,BLEU)}}
      for(i=0;i<3;i++)tranche(b,i,x+Math.round((i%2?1:-1)*r*c*2.4/u)*u,y,l,s,q===1&&p<.86?CLAIR[b.k]:null)});
    u=Math.max(3,Math.round(c/4));
    eclats.forEach(function(e){g.fillStyle=TONS[e.k];g.globalAlpha=e.v>.25?1:.5;g.fillRect(Math.round(e.x/u)*u,Math.round(e.y/u)*u,u,u)});g.globalAlpha=1;
    bonus.forEach(function(o){var x=Math.round(o.x),y=Math.round(o.y);g.fillStyle='#fff';g.fillRect(x-17,y-17,34,34);g.fillStyle='#ab47bc';g.fillRect(x-13,y-13,26,26);g.fillStyle='#000';g.font='17px "Glitch Pixel",monospace';g.textAlign='center';g.fillText('X3',x+1,y+6)});
    balles.forEach(function(b){if(!calme){b.tr.push([b.x,b.y]);if(b.tr.length>9)b.tr.shift()}
      b.tr.forEach(function(p,i){var z=Math.round(b.d*.5*(i+1)/9);g.globalAlpha=.06*(i+1);g.fillStyle='#5ae8ff';g.fillRect(Math.round(p[0]/3)*3-z,Math.round(p[1]/3)*3-z,z*2,z*2)});g.globalAlpha=1;
      if(skins.complete&&skins.naturalWidth)g.drawImage(skins,(Math.floor(temps*11)%16)*96,b.s*96,96,96,Math.round(b.x-b.d),Math.round(b.y-b.d),b.d*2,b.d*2);else{g.fillStyle='#fff';g.fillRect(b.x-7,b.y-7,14,14)}});
    // la raquette du jeu
    var l=Math.round(padX-padL/2),w=Math.round(padL);g.fillStyle='#0a3f4a';g.fillRect(l-4,padY+2,w+8,12);g.fillStyle='#00e5ff';g.fillRect(l,padY,w,12);g.fillStyle='#c8fbff';g.fillRect(l+4,padY,w-8,4);g.fillStyle='#008ca0';g.fillRect(l+4,padY+12,w-8,4);g.fillStyle='#ff2bd6';g.fillRect(l+12,padY+4,8,4);g.fillRect(l+w-20,padY+4,8,4);
  }
  // on ne joue que si on appuie sur « Jouer » ; sans bouger pendant 5 s, la partie repart toute seule
  var bouton=document.getElementById("jouer"),joue=false;
  function joueur(o){joue=o;bouton.hidden=o;cv.classList.toggle("joue",o);if(!o)cible=null}
  function vise(e){if(!joue)return;var r=cv.getBoundingClientRect();cible=e.clientX-r.left;dernier=temps}
  bouton.onclick=function(){joueur(true);cible=padX;dernier=temps};
  cv.addEventListener("pointermove",vise);cv.addEventListener("pointerdown",vise);
  addEventListener("keydown",function(e){if(!joue||(e.key!=="ArrowLeft"&&e.key!=="ArrowRight"))return;e.preventDefault();cible=Math.max(0,Math.min(W,(cible===null?padX:cible)+(e.key==="ArrowLeft"?-70:70)));dernier=temps});
  var la=null,vu=true;function boucle(t){if(!vu){la=null;return}var dt=la===null?0:Math.min(.05,(t-la)/1000);la=t;while(dt>0){pas(Math.min(dt,.006));dt-=.006}dessine();requestAnimationFrame(boucle)}
  addEventListener('resize',taille);taille();
  if(calme){bouton.hidden=true;skins.onload=dessine;return}
  if('IntersectionObserver'in window)new IntersectionObserver(function(e){var a=e[0].isIntersecting;if(a&&!vu){vu=true;requestAnimationFrame(boucle)}else vu=a}).observe(cv);
  requestAnimationFrame(boucle);
})();
