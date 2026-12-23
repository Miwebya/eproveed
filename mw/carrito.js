// Runtime adaptado de plantilla/funciones/carrito.js. El catálogo lo prepara el servidor.
(function(d,w){
var el=d.getElementById('mw-carrito-datos'),dlg=d.getElementById('mw-carrito');if(!el||!dlg)return;
var D;try{D=JSON.parse(el.textContent)}catch(e){return}
var html=d.documentElement,P=D.productos,CLAVE='mw-carrito-'+D.sub,MAX=1800;
var E={lineas:[],nombre:'',entrega:'',direccion:'',pago:'',nota:''};
var q=function(s,r){return(r||d).querySelector(s)},qa=function(s,r){return(r||d).querySelectorAll(s)};
var esc=function(s){return String(s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
var plata=function(n){return'$'+String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,'.')};
var opDe=function(id,n){var p=P[id];if(!p||!p.o)return null;for(var i=0;i<p.o.length;i++)if(p.o[i].n===n)return p.o[i];return null};
var precio=function(l){var p=P[l.id];if(!p)return null;if(p.o){var o=opDe(l.id,l.op);return o?o.p:null}return p.p};
/* Lo guardado, contra el catálogo de hoy: lo que ya no existe se va y los precios salen de acá. */
try{var g=JSON.parse(localStorage.getItem(CLAVE)||'null');if(g&&g.lineas){
  for(var i=0;i<g.lineas.length;i++){var l=g.lineas[i],p=P[l.id];if(!p||!(l.c>0))continue;if(p.o&&!opDe(l.id,l.op))continue;if(!p.o)l.op=null;E.lineas.push({id:l.id,op:l.op,c:Math.min(99,Math.floor(l.c))})}
  ['nombre','direccion','nota'].forEach(function(k){if(typeof g[k]==='string')E[k]=g[k]});
  if(D.entregas.indexOf(g.entrega)>=0)E.entrega=g.entrega;if(D.pagos.indexOf(g.pago)>=0)E.pago=g.pago}}catch(e){}
if(!E.entrega&&D.entregas.length===1)E.entrega=D.entregas[0];
if(!E.pago&&D.pagos.length===1)E.pago=D.pagos[0];
var guardar=function(){try{localStorage.setItem(CLAVE,JSON.stringify(E))}catch(e){}};
var buscar=function(id,op){for(var i=0;i<E.lineas.length;i++)if(E.lineas[i].id===id&&E.lineas[i].op===op)return i;return -1};
var opElegida=function(id){var p=P[id];if(!p||!p.o)return null;var s=q('[data-mw-opcion="'+id+'"]');return p.o[s?+s.value:0].n};
var anuncio=q('[data-mw-anuncio]');
var cambiar=function(id,op,delta){var i=buscar(id,op);if(i<0){if(delta<=0)return;E.lineas.push({id:id,op:op,c:0});i=E.lineas.length-1}
  var l=E.lineas[i];l.c=Math.max(0,Math.min(99,l.c+delta));if(!l.c)E.lineas.splice(i,1);guardar();pintar();
  var t=totales();if(anuncio)anuncio.textContent=(delta>0?'Agregaste ':'Sacaste ')+P[id].n+(op?' ('+op+')':'')+'. '+(t.unidades?t.unidades+(t.unidades===1?' producto':' productos')+(t.con?', '+plata(t.total):''):'El pedido está vacío')+'.'};
var totales=function(){var t={total:0,unidades:0,confirmar:false,con:false};E.lineas.forEach(function(l){var u=precio(l);t.unidades+=l.c;if(u===null||u===undefined)t.confirmar=true;else{t.total+=u*l.c;t.con=true}});return t};
var minus=function(s){return/^[A-ZÁÉÍÓÚÑ][a-záéíóúñü]*(\s[a-záéíóúñü]+)*$/.test(s)?s.charAt(0).toLowerCase()+s.slice(1):s};
/* El mensaje del contrato. nivel 0: entero; 1: sin el precio unitario (el subtotal queda). Si a nivel 1 no entra en
   MAX, se parte en varios mensajes. Nunca se resume ni se corta nada: ni renglones, ni nombres, ni la nota (dueño:
   «todo el detalle de lo pedido»). La nota la limita el formulario (300), no el mensaje. */
var renglones=function(nivel){return E.lineas.map(function(l){var u=precio(l),nom=P[l.id].n,op=l.op;
  nom+=op?' ('+op+')':'';return '• '+l.c+' × '+nom+(u===null||u===undefined?' — a confirmar':(nivel<1&&l.c>1?' ('+plata(u)+' c/u)':'')+' — '+plata(u*l.c))})};
var cierre=function(nivel){var t=totales(),L=[''];
  L.push(t.con?'*Total: '+plata(t.total)+'*'+(t.confirmar?' (más lo que está a confirmar)':''):'*Total: a confirmar*');
  if(E.entrega==='envio')L.push('Entrega: envío a '+(E.direccion.trim()||'(falta la dirección)'));else if(E.entrega==='retiro')L.push('Entrega: retiro en el local');
  if(E.pago)L.push('Pago: '+minus(E.pago));
  L.push('Nombre: '+E.nombre.trim());
  var nota=E.nota.trim().replace(/\s+/g,' ');if(nota)L.push('Nota: '+nota);
  L.push('','Pedido armado en '+D.host);return L};
var largo=function(L){return encodeURIComponent(L.join('\n')).length};
var cabeza=function(i,n){return n>1?['¡Hola '+D.negocio+'! Mi pedido (parte '+i+' de '+n+'):','']:['¡Hola '+D.negocio+'! Quiero hacer este pedido:','']};
/* Devuelve la lista de mensajes (uno, o varios si no entra en uno). */
var textos=function(){
  for(var nivel=0;nivel<2;nivel++){var m=cabeza(1,1).concat(renglones(nivel),cierre(nivel));if(largo(m)<=MAX||nivel===1&&E.lineas.length<2)return[m.join('\n')]}
  var rs=renglones(1),fin=cierre(1),n=2,partes;
  for(var vuelta=0;vuelta<6;vuelta++){partes=[[]];
    /* Un renglón que no entra ni solo va igual en su propia parte: el tope es una precaución, cortarlo sería peor. */
    rs.forEach(function(r){var act=partes[partes.length-1];if(act.length&&largo(cabeza(n,n).concat(act,[r]))>MAX)partes.push([r]);else act.push(r)});
    /* La última lleva el cierre: si no entra, sus últimos renglones pasan a una parte nueva. */
    while(partes[partes.length-1].length>1&&largo(cabeza(n,n).concat(partes[partes.length-1],fin))>MAX){var ult=partes[partes.length-1];var nueva=[];
      while(ult.length>1&&largo(cabeza(n,n).concat(ult,fin))>MAX)nueva.unshift(ult.pop());partes.push(nueva)}
    if(partes.length===n)break;n=partes.length}
  return partes.map(function(ps,i){return cabeza(i+1,partes.length).concat(ps,i===partes.length-1?fin:[]).join('\n')})};
var enviados={},envios=q('[data-mw-envios]',dlg);
var botones=function(ms){var bs=qa('[data-mw-enviar]',envios);
  if(bs.length!==ms.length){var ic=bs[0]?bs[0].querySelector('svg').outerHTML:'';
    envios.innerHTML=ms.map(function(m,i){return '<a class="btn btn--pri carro__enviar" data-mw-enviar'+(ms.length>1?' data-mw-parte="'+(i+1)+'"':'')+' target="_blank" rel="noopener">'+ic+'<span>'+(ms.length>1?'Enviar pedido · parte '+(i+1)+' de '+ms.length:'Enviar pedido por WhatsApp')+'</span><b class="carro__ok" aria-hidden="true">✓</b></a>'}).join('')
      +(ms.length>1?'<p class="carro__partes">Tu pedido es largo: va en '+ms.length+' mensajes. Mandá todos para que el negocio lo reciba completo.</p>':'');bs=qa('[data-mw-enviar]',envios)}
  ms.forEach(function(m,i){var b=bs[i],hecho=!!enviados[m];b.setAttribute('href','https://wa.me/'+D.wa+'?text='+encodeURIComponent(m));b.setAttribute('aria-disabled',E.lineas.length?'false':'true');
    b.classList.toggle('carro__enviar--hecho',hecho);if(ms.length>1)b.setAttribute('aria-label','Enviar pedido, parte '+(i+1)+' de '+ms.length+(hecho?' (ya la mandaste)':''))})};
var cant=function(n){return n+(n===1?' producto':' productos')};
var etapa='pedido',TIT={pedido:'Tu pedido',datos:'Tus datos',listo:'¡Listo!'};
var pintar=function(){var t=totales(),tot=t.con?plata(t.total):(t.unidades?'a confirmar':'$0');
  html.classList.toggle('con-carrito',t.unidades>0);
  qa('[data-mw-producto]').forEach(function(li){var id=li.getAttribute('data-mw-producto'),op=opElegida(id),i=buscar(id,op),c=i<0?0:E.lineas[i].c;
    q('[data-mw-agregar]',li).hidden=c>0;q('[data-mw-paso]',li).hidden=!c;q('[data-mw-n]',li).textContent=c;
    if(op!==null){var o=opDe(id,op);q('[data-mw-precio]',li).textContent=o&&o.p!==null?plata(o.p):'a confirmar'}});
  /* La barra del pedido (desde el primer «Agregar») y el carrito de la cabecera */
  var bar=q('[data-mw-barra]');if(bar){bar.hidden=!t.unidades;q('[data-mw-cant]',bar).textContent=cant(t.unidades)}
  qa('[data-mw-unidades]').forEach(function(x){x.textContent=t.unidades;x.hidden=!t.unidades});
  qa('[data-mw-total]').forEach(function(x){x.textContent=tot;if(x.hasAttribute('data-mw-solo-con'))x.hidden=!t.unidades});
  qa('.cab__carro').forEach(function(b){b.setAttribute('aria-label','Ver el pedido'+(t.unidades?' ('+cant(t.unidades)+', '+tot+')':' (vacío)'))});
  q('[data-mw-confirmar]',dlg).hidden=!(t.confirmar&&t.con);
  q('[data-mw-vacio]',dlg).hidden=t.unidades>0;
  var cont=q('[data-mw-continuar]',dlg);cont.setAttribute('aria-disabled',t.unidades?'false':'true');cont.hidden=!t.unidades;
  var res=q('[data-mw-resumen]',dlg);if(res)res.textContent=cant(t.unidades)+' · '+tot+(t.confirmar&&t.con?' (más lo que está a confirmar)':'');
  q('[data-mw-lineas]',dlg).innerHTML=E.lineas.map(function(l){var u=precio(l),n=P[l.id].n+(l.op?' ('+l.op+')':''),e=esc(n),o=esc(l.op||'');
    return '<li><p class="carro__lnom">'+esc(P[l.id].n)+(l.op?'<small>'+esc(l.op)+'</small>':'')+(u!==null&&u!==undefined&&l.c>1?'<small>'+plata(u)+' c/u</small>':'')+'</p>'
    +'<p class="carro__lpre">'+(u===null||u===undefined?'a confirmar':plata(u*l.c))+'</p>'
    +'<div class="carro__lacc"><div class="cat__paso"><button type="button" data-mw-menos="'+l.id+'" data-op="'+o+'" aria-label="Uno menos de '+e+'"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button>'
    +'<span class="cat__n">'+l.c+'</span><button type="button" data-mw-mas="'+l.id+'" data-op="'+o+'" aria-label="Uno más de '+e+'"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg></button></div>'
    +'<button type="button" class="carro__sacar" data-mw-sacar="'+l.id+'" data-op="'+o+'">Sacar<span class="sr"> '+e+'</span></button></div></li>'}).join('');
  var envio=E.entrega==='envio',av=q('[data-mw-aviso]',dlg),dir=q('[data-mw-dir]',dlg);
  if(dir)dir.hidden=!envio;
  if(envio&&D.minimo&&t.total<D.minimo){av.hidden=false;av.textContent='El envío es para pedidos desde '+plata(D.minimo)+': te faltan '+plata(D.minimo-t.total)+(t.confirmar?' (sin contar lo que está a confirmar)':'')+'. Igual lo podés mandar y el negocio te dice.'}else av.hidden=true;
  var cu=q('[data-mw-cuenta]',dlg);if(cu)cu.textContent=E.nota.length+' / 300';
  botones(textos());
  if(!t.unidades&&etapa!=='pedido')irA('pedido',false)};
/* Los tres pasos: tu pedido → tus datos → listo */
var irA=function(e,foco){etapa=e;dlg.setAttribute('data-etapa',e);
  qa('[data-mw-etapa]',dlg).forEach(function(x){x.hidden=x.getAttribute('data-mw-etapa')!==e});
  qa('[data-mw-en]',dlg).forEach(function(x){x.hidden=x.getAttribute('data-mw-en')!==e});
  q('.carro__pie',dlg).hidden=e==='listo';q('[data-mw-titulo]',dlg).textContent=TIT[e];q('.carro__atras',dlg).hidden=e==='pedido';
  qa('[data-mw-pasito]',dlg).forEach(function(x){if(x.getAttribute('data-mw-pasito')===e)x.setAttribute('aria-current','step');else x.removeAttribute('aria-current')});
  if(e==='listo'){var ms=textos();q('[data-mw-reabrir]',dlg).innerHTML=ms.map(function(m,i){return '<a class="btn btn--sec" href="https://wa.me/'+D.wa+'?text='+encodeURIComponent(m)+'" target="_blank" rel="noopener">Abrir WhatsApp de nuevo'+(ms.length>1?' · parte '+(i+1)+' de '+ms.length:'')+'</a>'}).join('')}
  q('.carro__cuerpo',dlg).scrollTop=0;if(foco!==false){var f=q('[data-mw-titulo]',dlg);if(f)f.focus()}};
/* Los campos */
var campo=function(k){return q('[data-mw-campo="'+k+'"]',dlg)};
['nombre','direccion','nota'].forEach(function(k){var c=campo(k);if(!c)return;c.value=E[k];c.addEventListener('input',function(){E[k]=c.value;c.removeAttribute('aria-invalid');guardar();pintar()})});
qa('[data-mw-entrega]',dlg).forEach(function(r){r.checked=r.value===E.entrega;r.addEventListener('change',function(){E.entrega=r.value;guardar();pintar()})});
qa('[data-mw-pago]',dlg).forEach(function(r){r.checked=r.value===E.pago;r.addEventListener('change',function(){E.pago=r.value;guardar();pintar()})});
/* Abrir y cerrar (Escape cierra y el foco vuelve a donde estaba) */
var antes=null,modal=typeof dlg.showModal==='function';
var abrir=function(){antes=d.activeElement;html.classList.add('carro-abierto');irA('pedido',false);if(modal)dlg.showModal();else dlg.setAttribute('open','');var x=q('[data-mw-titulo]',dlg);if(x)x.focus()};
var cerrar=function(){if(modal){if(dlg.open)dlg.close()}else{dlg.removeAttribute('open');alCerrar()}};
var alCerrar=function(){html.classList.remove('carro-abierto');var b=q('[data-mw-barra]:not([hidden])')||q('.cab__carro');var f=antes&&d.contains(antes)&&!antes.hidden&&!antes.closest('[hidden]')?antes:b;if(f&&f.focus)f.focus()};
dlg.addEventListener('close',alCerrar);
dlg.addEventListener('click',function(e){if(e.target===dlg)cerrar()});
d.addEventListener('keydown',function(e){if(e.key==='Escape'&&!modal&&dlg.hasAttribute('open'))cerrar()});
var error=function(msg,foco){var x=q('[data-mw-error]',dlg);x.textContent=msg;x.hidden=!msg;if(foco){foco.setAttribute('aria-invalid','true');foco.focus()}};
d.addEventListener('change',function(e){if(e.target.hasAttribute&&e.target.hasAttribute('data-mw-opcion'))pintar()});
d.addEventListener('click',function(e){var t=e.target.closest?e.target.closest('[data-mw-agregar],[data-mw-mas],[data-mw-menos],[data-mw-sacar],[data-mw-carrito],[data-mw-cerrar],[data-mw-vaciar],[data-mw-enviar],[data-mw-continuar],[data-mw-volver],[data-mw-seguir],[data-mw-ver]'):null;if(!t)return;
  var id,op;
  if((id=t.getAttribute('data-mw-agregar'))){cambiar(id,opElegida(id),1);var li=t.closest('[data-mw-producto]');var m=li&&q('[data-mw-mas]',li);if(m)m.focus();return}
  if((id=t.getAttribute('data-mw-sacar'))){op=t.getAttribute('data-op')||null;var i=buscar(id,op);if(i>=0)cambiar(id,op,-E.lineas[i].c);var f0=q('[data-mw-sacar]',dlg)||q('[data-mw-titulo]',dlg);if(f0)f0.focus();return}
  if((id=t.getAttribute('data-mw-mas')||t.getAttribute('data-mw-menos'))){op=t.hasAttribute('data-op')?(t.getAttribute('data-op')||null):opElegida(id);
    var tipo=t.hasAttribute('data-mw-mas')?'data-mw-mas':'data-mw-menos',enDlg=dlg.contains(t);cambiar(id,op,tipo==='data-mw-mas'?1:-1);
    /* El botón se volvió a dibujar (o se fue): el foco va al mismo botón nuevo o a uno cercano. */
    if(!t.isConnected||t.closest('[hidden]')){var f=null;
      if(enDlg){qa('['+tipo+']',dlg).forEach(function(b){if(b.getAttribute(tipo)===id&&(b.getAttribute('data-op')||null)===op)f=b});f=f||q('[data-mw-titulo]',dlg)}
      else{var li2=d.querySelector('[data-mw-producto="'+id+'"]');f=li2&&q('[data-mw-agregar]',li2)}
      if(f)f.focus()}return}
  if(t.hasAttribute('data-mw-carrito')){abrir();return}
  if(t.hasAttribute('data-mw-cerrar')||t.hasAttribute('data-mw-seguir')){cerrar();return}
  if(t.hasAttribute('data-mw-ver')){cerrar();var cat=d.getElementById('catalogo');if(cat)cat.scrollIntoView({behavior:'smooth'});return}
  if(t.hasAttribute('data-mw-continuar')){if(!E.lineas.length)return;error('');irA('datos');return}
  if(t.hasAttribute('data-mw-volver')){irA(etapa==='listo'?'datos':'pedido');return}
  if(t.hasAttribute('data-mw-vaciar')){E.lineas=[];enviados={};guardar();pintar();error('');irA('pedido');return}
  if(t.hasAttribute('data-mw-enviar')){pintar();
    if(!E.lineas.length){e.preventDefault();return error('Todavía no agregaste nada.')}
    if(!E.nombre.trim()){e.preventDefault();return error('Poné tu nombre así el negocio sabe de quién es el pedido.',campo('nombre'))}
    if(D.entregas.length&&!E.entrega){e.preventDefault();var r=q('[data-mw-entrega]',dlg);return error('Elegí si lo retirás o te lo envían.',r)}
    if(E.entrega==='envio'&&!E.direccion.trim()){e.preventDefault();return error('Poné la dirección para el envío.',campo('direccion'))}
    error('');var ms=textos(),k=t.hasAttribute('data-mw-parte')?+t.getAttribute('data-mw-parte')-1:0;if(ms[k])enviados[ms[k]]=1;botones(ms);
    /* Con todas las partes mandadas, el paso «Listo» (después del clic, así el link se abre igual). */
    if(ms.every(function(m){return enviados[m]}))setTimeout(function(){irA('listo')},0)}});
pintar();
})(document,window)
