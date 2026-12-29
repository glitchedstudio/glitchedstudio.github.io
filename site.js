// Langues : les 22 de Glitch Brick. Au premier passage, celle du navigateur (sinon l'anglais) ; le choix fait à la main suit d'une page à l'autre.
(function(){
  var h=document.documentElement,ici=document.currentScript.src.replace(/[^\/]*$/,''),bouton=document.getElementById('langue');
  var L=[['en','English'],['fr','Français'],['es','Español'],['de','Deutsch'],['it','Italiano'],['pt','Português'],['nl','Nederlands'],['pl','Polski'],['sv','Svenska'],['tr','Türkçe'],['ru','Русский'],['id','Bahasa Indonesia'],['ms','Bahasa Melayu'],['fil','Filipino'],['vi','Tiếng Việt'],['zh','中文'],['ja','日本語'],['ko','한국어'],['ar','العربية'],['hi','हिन्दी'],['bn','বাংলা'],['th','ไทย']];
  // Écritures absentes de la police du jeu : dessinées comme dans le jeu, en tout petit puis agrandies en gros pixels.
  var POLICES={zh:'"PingFang SC","Microsoft YaHei","Noto Sans SC","Noto Sans CJK SC",sans-serif',ja:'"Hiragino Sans","Yu Gothic UI","Meiryo","Noto Sans JP","Noto Sans CJK JP",sans-serif',ko:'"Apple SD Gothic Neo","Malgun Gothic","Noto Sans KR","Noto Sans CJK KR",sans-serif',ar:'"Segoe UI","Noto Sans Arabic","Noto Naskh Arabic",sans-serif',hi:'"Nirmala UI","Kohinoor Devanagari","Noto Sans Devanagari",sans-serif',bn:'"Nirmala UI","Kohinoor Bangla","Noto Sans Bengali",sans-serif',th:'"Leelawadee UI","Thonburi","Noto Sans Thai",sans-serif'};
  function rang(c){for(var i=0;i<L.length;i++)if(L[i][0]===c)return i;return -1}

  // découpe en morceaux qui ne se coupent pas en fin de ligne
  function morceaux(t,l){
    if(l==='zh'||l==='ja')return t.match(/[\x21-\x7e]+|\s+|[「『（《]?[^\x00-\x7e][、。，！？：；」』）》ーっゃゅょッャュョァィゥェォ]*/g)||[];
    if(l==='th'){var r=[];t.split(/([\x21-\x7e]+|\s+)/).forEach(function(p){if(!p)return;if(/^[\x00-\x7e]+$/.test(p)||!window.Intl||!Intl.Segmenter)r.push(p);else for(var s of new Intl.Segmenter('th',{granularity:'word'}).segment(p)){if(s.segment==='ๆ'&&r.length)r.push(s.segment);else r.push(s.segment)}});return r}
    return t.match(/\s+|\S+/g)||[];
  }
  function pixels(el,t,l){
    var cs=getComputedStyle(el),d=window.devicePixelRatio||1,F=parseFloat(cs.fontSize)*(l==='zh'||l==='ja'||l==='ko'?1.1:1.3),min=l==='zh'||l==='ja'||l==='ko'?12:14,
      s=Math.max(1,Math.floor(F*d/min)),em=Math.round(F*d/s),c=cs.color.match(/[\d.]+/g),f='600 '+em+'px '+POLICES[l],frag=document.createDocumentFragment(),lu=document.createElement('span');
    lu.className='cache';lu.textContent=t;frag.appendChild(lu);
    var suite=null;
    morceaux(t,l).forEach(function(m){
      if(/^[\x00-\x7e]+$/.test(m)){var e=document.createElement('span');e.setAttribute('aria-hidden','true');e.textContent=m;frag.appendChild(e);return}
      var k=document.createElement('canvas'),g=k.getContext('2d',{willReadFrequently:true});g.font=f;if(l==='ar')g.direction='rtl';
      var q=g.measureText(m),a=Math.ceil(em*1.12),b=Math.ceil(em*(l==='zh'||l==='ja'||l==='ko'?.25:.42)),w=Math.max(1,Math.ceil(q.width)+1);
      k.width=w;k.height=a+b;g.font=f;if(l==='ar'){g.direction='rtl';g.textAlign='right'}g.fillStyle='#fff';g.fillText(m,l==='ar'?w-.5:0,a);
      var im=g.getImageData(0,0,w,a+b),p=im.data;for(var i=0;i<p.length;i+=4){var o=p[i+3]>105;p[i]=+c[0];p[i+1]=+c[1];p[i+2]=+c[2];p[i+3]=o?255:0}g.putImageData(im,0,0);
      k.setAttribute('aria-hidden','true');k.className='mot';k.style.width=w*s/d+'px';k.style.height=(a+b)*s/d+'px';k.style.verticalAlign=-b*s/d+'px';frag.appendChild(k);if(l==='ar')frag.appendChild(document.createTextNode('\u200f'));
    });
    el.textContent='';el.appendChild(frag);
  }
  // les noms propres gardent leurs lettres anglaises (sinon le turc écrirait GLİTCH)
  function ecrit(el,t,l){
    l=l||h.lang;el.texte=t;
    if(POLICES[l]){pixels(el,t,l);return}
    if(l!=='tr'){el.textContent=t;return}
    el.textContent='';t.split(/(Glitched Studio|Glitch Brick|Glitch Blast|Google Play|Glitch|Boss Rush|BOSS RUSH)/).forEach(function(p,i){if(!p)return;if(i%2){var e=document.createElement('span');e.lang='en';e.textContent=p;el.appendChild(e)}else el.appendChild(document.createTextNode(p))});
  }
  window.ecrit=ecrit;

  var TX={},demande='';
  function pose(l){
    var t=TX[l];h.lang=l;h.dir=l==='ar'?'rtl':'ltr';h.classList.toggle('grandes',!!POLICES[l]);window.TXT=t;
    document.querySelectorAll('[data-t]').forEach(function(e){var v=t[e.dataset.t];if(!v)return;if(e.dataset.n)v=v.replace('{0}',e.dataset.n);if(e.tagName==='TITLE')e.textContent=v;else ecrit(e,v,l)});
    var i=rang(l);bouton.querySelector('.drap').style.setProperty('--n',i);var b=bouton.querySelector('b');b.lang=l;ecrit(b,L[i][1],l);bouton.setAttribute('aria-label',t.langue+' : '+L[i][1]);
    liste.querySelectorAll('button').forEach(function(x,j){x.setAttribute('aria-current',i===j)});
    h.classList.remove('attend');document.dispatchEvent(new Event('langue'));
  }
  function mets(l){
    demande=l;if(TX[l])return pose(l);
    fetch(ici+'langues/'+l+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(t){TX[l]=t;if(demande===l)pose(l)}).catch(function(){h.classList.remove('attend')});
  }

  // la liste, avec un drapeau par langue
  var liste=document.createElement('div');liste.id='langues';liste.hidden=true;
  L.forEach(function(x,i){var b=document.createElement('button');b.type='button';b.lang=x[0];b.innerHTML='<i class="drap" style="--n:'+i+'"></i><b></b>';b.setAttribute('aria-label',x[1]);b.onclick=function(){try{localStorage.setItem('langue',x[0])}catch(e){}ferme();bouton.focus();mets(x[0])};liste.appendChild(b)});
  bouton.parentNode.appendChild(liste);
  function noms(){liste.querySelectorAll('b').forEach(function(b,i){ecrit(b,L[i][1],L[i][0])})}
  function ferme(){liste.hidden=true;bouton.setAttribute('aria-expanded','false')}
  bouton.onclick=function(){if(!liste.hidden)return ferme();liste.hidden=false;bouton.setAttribute('aria-expanded','true');noms();(liste.querySelector('[aria-current=true]')||liste.firstChild).focus({preventScroll:true})};
  addEventListener('keydown',function(e){if(liste.hidden)return;if(e.key==='Escape'){ferme();bouton.focus();return}
    var bs=[].slice.call(liste.children),i=bs.indexOf(document.activeElement),c=getComputedStyle(liste).gridTemplateColumns.split(' ').length,n={ArrowDown:c,ArrowUp:-c,ArrowRight:h.dir==='rtl'?-1:1,ArrowLeft:h.dir==='rtl'?1:-1}[e.key];if(i>=0&&n){e.preventDefault();if(bs[i+n])bs[i+n].focus()}});
  document.addEventListener('pointerdown',function(e){if(!liste.hidden&&!liste.contains(e.target)&&!bouton.contains(e.target))ferme()});
  // la taille des lettres change avec l'écran : on redessine les écritures en pixels
  var larg=innerWidth,att;addEventListener('resize',function(){if(innerWidth===larg)return;larg=innerWidth;clearTimeout(att);att=setTimeout(function(){if(!liste.hidden)noms();if(TX[h.lang]&&POLICES[h.lang])pose(h.lang)},180)});

  var choix;try{choix=localStorage.getItem('langue')}catch(e){}
  if(rang(choix)<0){choix='en';var nav=navigator.languages||[navigator.language||''];for(var i=0;i<nav.length;i++){var c=nav[i].toLowerCase().split('-')[0];c={'in':'id',tl:'fil'}[c]||c;if(rang(c)>=0){choix=c;break}}}
  if(choix!=='en')h.classList.add('attend');
  mets(choix);

  // Vidéos : chargées et jouées seulement quand elles sont à l'écran
  var calme=matchMedia('(prefers-reduced-motion:reduce)').matches;
  if(!calme&&'IntersectionObserver'in window){
    var o=new IntersectionObserver(function(es){es.forEach(function(e){var v=e.target;
      if(e.isIntersecting){if(!v.src)v.src=v.dataset.src;var p=v.play();if(p)p.catch(function(){})}else v.pause()})},{rootMargin:'120px'});
    document.querySelectorAll('video[data-src]').forEach(function(v){v.muted=true;o.observe(v)});
  }
})();
