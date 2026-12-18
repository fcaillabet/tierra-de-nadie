/* ================= ESTUDIO: Imágenes ================= */
const ES_IMG_TX={UI_1:'Pergamino',UI_2:'Hierro',UI_3:'Madera',UI_5:'Piedra',UI_6:'Cuero',UI_7:'Bronce',UI_8:'Tela',UI_9:'Dorso de carta',bg:'Fondo',title:'Título'};
ESTAB.imagenes={
  nombre:esT('tab.imagenes','Imágenes'),
  html(){
    const J=ES.J,item=(path,nombre,u)=>`<div class="es-imgit" data-es-dropimg="${esE(path)}"><button class="es-iimg" data-es="galeria" data-path="${esE(path)}" style="background-image:url('${esE(u||'')}')" title="${esT('cambiar','Cambiar')}"></button>
<b>${esE(nombre)}</b><small class="es-mono es-dim">${esE((u||'—').split('/').pop())}</small><label class="es-b chico"><input type="file" accept="image/*" data-es-subir="${esE(path)}" hidden>${esT('i.subir','Subir')}</label></div>`;
    const sec=(t,h)=>`<p class="es-ph">${esE(t)}</p><div class="es-imgs">${h}</div>`;
    const base=Object.keys(ES_IMG_TX).map(k=>[k,J.imagenes[k]||`art/${k}.webp`]);
    return`<div class="es-scroll" data-keep-scroll="imgs"><p class="es-dim">${esT('i.ayuda','Haz clic en una imagen para elegir otra del arte, o arrastra un archivo encima para subirlo.')}</p>
${sec(esT('i.ui','Interfaz'),base.map(([k,u])=>item('imagenes.'+k,esT('i.'+k,ES_IMG_TX[k]),u)).join('')+Object.keys(J.imagenes).filter(k=>!ES_IMG_TX[k]).map(k=>item('imagenes.'+k,k,J.imagenes[k])).join(''))}
${sec(esT('i.facciones','Facciones'),Object.entries(J.facciones).map(([k,f])=>item(`facciones.${k}.img_portada`,esNombreFac(k)+' · '+esT('f.portada','Portada'),f.img_portada)+item(`facciones.${k}.img_bastion`,esNombreFac(k)+' · '+esT('i.bastion','Bastión'),f.img_bastion)).join(''))}
${sec(esT('i.fondos','Fondos'),item('tema.fondo_menu',esT('t.fmenu','Menú'),J.tema.fondo_menu||'art/bg.webp')+item('tema.fondo_tablero',esT('t.ftab','Tablero'),J.tema.fondo_tablero||'art/bg.webp'))}
${sec(esT('i.cartas','Cartas'),Object.entries(J.cartas).sort((a,b)=>a[1].f.localeCompare(b[1].f)||a[1].c-b[1].c).map(([id,c])=>item(`cartas.${id}.img`,esNombreCarta(c),c.img)).join(''))}</div>`;
  },
};
