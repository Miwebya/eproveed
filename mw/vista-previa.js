(function(d,w){var c=d.documentElement;c.className+=' js';if(/[?&]captura(=|&|$)/.test(location.search)){c.className+=' captura';c.style.setProperty('--pantalla',innerHeight+'px')}else{if(/[?&]video(=|&|$)/.test(location.search))c.className+=' video';if(w.matchMedia&&w.matchMedia('(prefers-reduced-motion: no-preference)').matches&&w.requestAnimationFrame&&c.classList){c.classList.add('mw-anim');setTimeout(function(){if(!w.mwEntradas)c.classList.remove('mw-anim')},4000)}}})(document,window);
(function(d,w){
var html=d.documentElement,captura=/\bcaptura\b/.test(html.className);
var quieto=w.matchMedia&&w.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* Entradas al hacer scroll (contrato, 6): lo que llega a la pantalla (o ya pasó, si el scroll fue rápido) entra, con un
   escalón corto entre los que entran juntos. Lo que está a la vista al cargar entra enseguida. */
if(html.classList&&html.classList.contains('mw-anim')){try{w.mwEntradas=1;
var pend=[].slice.call(d.querySelectorAll('.portada__txt,.portada__media,.sec__cab,.item,.sec2__it,.nums li,.nos__txt,.nos__fig,.per__fig,.per__txt,.res__it,.res__una,.galeria__it,.gal__una,.gal__ancha,.faq__lista,.donde__txt,.mapa,.cierre__in,.cli,.tra__it,.pas__it,.fra__it,.sec__accion'));
var paso=parseFloat(getComputedStyle(html).getPropertyValue('--mw-paso'))||90,espera=0;
var barre=function(primera){espera=0;var h=w.innerHeight||d.documentElement.clientHeight,n=0,quedan=[];
for(var i=0;i<pend.length;i++){var el=pend[i],r=el.getBoundingClientRect();
if(r.top<h*(primera?1:.9)){el.style.animationDelay=(r.bottom<0?0:Math.min(n++,5)*paso)+'ms';el.classList.add('mw-in')}else quedan.push(el)}
pend=quedan;if(!pend.length){w.removeEventListener('scroll',pide);w.removeEventListener('resize',pide)}};
var pide=function(){if(!espera){espera=1;w.requestAnimationFrame(function(){barre(false)})}};
barre(true);w.addEventListener('scroll',pide,{passive:true});w.addEventListener('resize',pide);w.addEventListener('load',pide);
}catch(e){html.classList.remove('mw-anim')}}

/* Capturas limpias: todas las fotos de una, sin esperar a que se vean. */
if(captura){var im=d.querySelectorAll('img[loading=lazy]');for(var i=0;i<im.length;i++)im[i].loading='eager'}

/* La cabecera se vuelve sólida cuando se deja atrás la portada. */
var cab=d.querySelector('.cab'),por=d.querySelector('.portada');
if(cab&&por){var pinta=0,ver=function(){pinta=0;var s=(w.scrollY||w.pageYOffset)>por.offsetHeight-cab.offsetHeight-8;if(s!==cab.classList.contains('cab--solida'))cab.classList.toggle('cab--solida')};
w.addEventListener('scroll',function(){if(!pinta){pinta=1;(w.requestAnimationFrame||setTimeout)(ver)}},{passive:true});ver()}

/* Video de portada: se baja después de todo lo demás, y no si el celular pide ahorrar datos o menos movimiento. */
var vid=d.querySelector('video[data-src]');
if(vid&&!captura&&!quieto&&!(navigator.connection&&navigator.connection.saveData)){
var arranca=function(){vid.src=vid.getAttribute('data-src');vid.addEventListener('playing',function(){vid.classList.add('va')});var p=vid.play();if(p&&p.catch)p.catch(function(){})};
if(d.readyState==='complete')arranca();else w.addEventListener('load',arranca)}

/* Galería: tocar una foto la abre grande, con anterior y siguiente. Sin JS, el link abre la foto sola. */
var dlg=d.getElementById('mw-foto'),fotos=d.querySelectorAll('a[data-ampliar]');
if(dlg&&fotos.length&&typeof dlg.showModal==='function'){
var dim=dlg.querySelector('img'),dcap=dlg.querySelector('figcaption'),actual=0;
var muestra=function(n){actual=(n+fotos.length)%fotos.length;var a=fotos[actual];dim.src=a.getAttribute('href');dim.alt=a.getAttribute('data-alt')||'';dcap.textContent=a.getAttribute('data-leyenda')||'';dcap.hidden=!dcap.textContent};
for(var f=0;f<fotos.length;f++)(function(n){fotos[n].addEventListener('click',function(e){e.preventDefault();muestra(n);dlg.showModal()})})(f);
dlg.addEventListener('click',function(e){var t=e.target.closest?e.target.closest('[data-accion]'):null;if(t){var a=t.getAttribute('data-accion');if(a==='cerrar')dlg.close();else muestra(actual+(a==='sig'?1:-1))}else if(e.target===dlg)dlg.close()});
dlg.addEventListener('keydown',function(e){if(e.key==='ArrowRight')muestra(actual+1);else if(e.key==='ArrowLeft')muestra(actual-1)})}

/* La barra de la vista previa (sección 6 del contrato). */
var barra=d.getElementById('mw-barra');
if(!barra||captura||/\bvideo\b/.test(html.className))return;
var reloj=barra.querySelector('[data-reloj]'),minutos=parseFloat(barra.getAttribute('data-minutos'))||30;
var fin=0,demo=false,tictac=null,sondeo=null;
var pad=function(n){return(n<10?'0':'')+n};
var formato=function(ms){var s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return(h?h+':'+pad(m):pad(m))+':'+pad(x)};
var tic=function(){var q=fin-Date.now();reloj.textContent=formato(q);if(q<=0){parar();if(!demo)consultar()}};
var parar=function(){if(tictac){clearInterval(tictac);tictac=null}};
var estado=function(e){barra.setAttribute('data-estado',e)};
var recarga=function(){
  /* Si el servidor dice «vencida» pero vuelve a mandar esta misma página, no recargar en bucle. */
  try{var k='mw-recarga',t=+sessionStorage.getItem(k)||0;if(Date.now()-t<15000){estado('terminada');return}sessionStorage.setItem(k,String(Date.now()))}catch(e){}
  location.reload()};
var aplica=function(r){
  if(!r||typeof r.estado!=='string')throw new Error('respuesta');
  var e=r.estado;
  if(e==='vencida'||e==='final'){parar();recarga();return}
  if(e==='abierta'){var ta=+r.terminaAt,ah=+r.ahora;if(!isFinite(ta)||!isFinite(ah))throw new Error('reloj');
    fin=Date.now()+(ta-ah);estado('abierta');if(!tictac)tictac=setInterval(tic,1000);tic();return}
  if(e==='frenada'||e==='equipo'){parar();estado(e);return}
  throw new Error('estado')};
var pide=function(metodo,ruta){
  var ctl=w.AbortController?new AbortController():null,corte=setTimeout(function(){if(ctl)ctl.abort()},6000);
  var op={method:metodo,cache:'no-store',credentials:'same-origin',headers:{'Accept':'application/json'}};
  if(ctl)op.signal=ctl.signal;
  if(metodo==='POST'){op.headers['Content-Type']='application/json';op.body=JSON.stringify({search:location.search})}
  return fetch(ruta+location.search,op).then(function(res){clearTimeout(corte);if(!res.ok)throw new Error('http '+res.status);return res.json()})};
var consultar=function(){pide('GET','/__mw/estado').then(aplica).catch(function(){})};
var modoDemo=function(){demo=true;estado('demo');fin=Date.now()+minutos*60000;parar();tictac=setInterval(tic,1000);tic()};
if(!w.fetch||location.protocol==='file:'){modoDemo();return}
pide('POST','/__mw/abrir').then(function(r){aplica(r);sondeo=setInterval(consultar,60000)}).catch(modoDemo);
})(document,window)