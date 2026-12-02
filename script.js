'use strict';
/* 24 DÍAS DE MAGIA PARA NINA
   Arquitectura: estado(S) → audio → datos(DAYS/Z) → motores de experiencia → vistas → intro/final.
   Ejecutar: abrir index.html en Chrome (sin servidor). Modo pruebas: ⚙️ Ajustes. */
const $=s=>document.querySelector(s),E=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e};
const rnd=a=>a[Math.floor(Math.random()*a.length)];
/* ---------- Estado: el modo pruebas usa OTRA clave de localStorage ---------- */
const MODE_K='nina24mode';let dev=false;try{dev=localStorage.getItem(MODE_K)==='1'}catch(e){}
const fresh=()=>({open:{},pts:0,badges:{},found:{},zones:{},mail:'',shot:0,seen:0,vend:null,wishes:[],gl:0});
let S=fresh();
const keyS=()=>dev?'nina24dev':'nina24';
function load(){S=fresh();try{Object.assign(S,JSON.parse(localStorage.getItem(keyS())||'{}'))}catch(e){}}
function save(){try{localStorage.setItem(keyS(),JSON.stringify(S))}catch(e){}}
load();
const nOpen=()=>Object.keys(S.open).length,nBad=()=>Object.keys(S.badges).length;
/* Fecha local de Paraguay: solo se desbloquean días 1..24 de diciembre 2026 */
function maxDay(){if(dev)return 24;const p=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Asuncion',year:'numeric',month:'numeric',day:'numeric'}).formatToParts(new Date());const g=t=>+p.find(x=>x.type===t).value;const y=g('year'),m=g('month'),d=g('day');return y>2026?24:(y===2026&&m===12?Math.min(d,24):0)}
/* ---------- Audio (Web Audio API, todo generado) ---------- */
let AC,master,musicOn=true,vol=.5,timer,bar=0,ducked=false,tok=0;
function initAudio(){if(AC)return;AC=new(window.AudioContext||window.webkitAudioContext)();master=AC.createGain();master.gain.value=vol;master.connect(AC.destination);if(AC.state==='suspended')AC.resume()}
function tone(f,t,d,type,g){const o=AC.createOscillator(),a=AC.createGain();o.type=type||'sine';o.frequency.value=f;a.gain.setValueAtTime(0,t);a.gain.linearRampToValueAtTime(g||.12,t+.01);a.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(a);a.connect(master);o.start(t);o.stop(t+d+.05)}
function bell(f,t){tone(f,t,1.6,'sine',.12);tone(f*2.01,t,.9,'sine',.04);tone(f*3.99,t,.4,'triangle',.02)}
function sfx(k){if(!AC)return;const t=AC.currentTime,s={tap:[880],star:[1047,1319,1568],open:[523,659,784,1047],badge:[784,988,1175,1568],final:[523,659,784,1047,1319,1568,2093]}[k]||[660];s.forEach((f,i)=>bell(f,t+i*.12))}
const CH=[[130.8,196,261.6],[110,164.8,220],[87.3,130.8,174.6],[98,146.8,196]],PN=[523,587,659,784,880,1047];
function loop(){if(!AC||!musicOn||ducked)return;const t=AC.currentTime+.05;CH[bar++%4].forEach(f=>tone(f,t,3.8,'triangle',.05));for(let i=0;i<8;i++)if(Math.random()<.7){const f=rnd(PN);tone(f,t+i*.5,1.2,'triangle',.07);if(i%2===0)bell(f*2,t+i*.5)}timer=setTimeout(loop,3950)}
function duck(on){if(!AC)return;if(on){ducked=true;clearTimeout(timer)}else if(ducked){ducked=false;if(musicOn){clearTimeout(timer);loop()}}}
const TU={'Copos de nieve':[659,784,880,784,659,523,587,659,587,523,440,523,587,523,0,0],'Campanas lejanas':[1047,0,784,1047,0,784,880,988,1047,0,0,784,659,784,1047,0],'Cuna de estrellas':[440,523,659,880,784,659,523,587,659,523,440,392,440,0,0,0]};
function play(m,viz){const my=++tok;let i=0;const step=()=>{if(my!==tok)return;const f=m[i%m.length];if(f){tone(f,AC.currentTime,1.2,'triangle',.18);tone(f*2,AC.currentTime,.6,'sine',.04)}i++;if(i<m.length*2)setTimeout(step,420);else viz(-1)};step()}
/* ---------- Nieve en 3 profundidades ---------- */
const cv=$('#snow'),cx=cv.getContext('2d');let W,H,fl=[];
const rs=()=>{W=cv.width=innerWidth;H=cv.height=innerHeight};addEventListener('resize',rs);rs();
for(let i=0;i<130;i++)fl.push({x:Math.random()*W,y:Math.random()*H,z:Math.random()*3+.6,p:Math.random()*6});
(function f(){cx.clearRect(0,0,W,H);cx.fillStyle='#fff';for(const s of fl){s.y+=s.z*.6;s.p+=.01;s.x+=Math.sin(s.p)*.4*s.z;if(s.y>H){s.y=-5;s.x=Math.random()*W}cx.globalAlpha=.3+s.z/4;cx.beginPath();cx.arc(s.x,s.y,s.z,0,7);cx.fill()}requestAnimationFrame(f)})();
/* ---------- Datos ---------- */
const GIR=x=>'<div class="gir">🦒<i class="hat"></i><span>'+x+'</span></div>';
const HOUSES=Array(12).fill('<i class="h"></i>').join('');
const TREE='<svg viewBox="0 0 120 150" width="160"><g fill="#1f8a4c"><path d="M60 8 100 62H20z"/><path d="M60 38 108 100H12z"/><path d="M60 70 116 135H4z"/></g><rect x="52" y="135" width="16" height="14" fill="#7a4a2a"/><path d="M60 0l3 7h7l-6 4 2 7-6-4-6 4 2-7-6-4h7z" fill="#ffd66e"/>'+[[60,30,'#ff4d7a'],[45,60,'#ffd66e'],[75,62,'#fff'],[30,95,'#ffd66e'],[60,92,'#ff4d7a'],[92,96,'#fff'],[40,122,'#ff4d7a'],[80,124,'#ffd66e']].map((a,i)=>'<circle class="lt" style="animation-delay:'+i*.25+'s" cx="'+a[0]+'" cy="'+a[1]+'" r="4" fill="'+a[2]+'"/>').join('')+'</svg>';
const heart=n=>Array.from({length:n},(_,i)=>{const t=i*2*Math.PI/n;return['',50+40*Math.pow(Math.sin(t),3),50-2.2*(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t)),'']});
const DAYS=[
{t:'La misión navideña',e:'💌',k:'letter',p:['Querida Nina: este diciembre alguien levantó un mundo entero pensando en ti.','Hay 24 regalos escondidos entre luces, nieve, tulipanes y jirafitas. Se abre uno por día, y algunos guardan secretos.','Tu misión es sencilla: explorar, jugar, coleccionar estrellas… y dejarte querer.']},
{t:'El espejo mágico',e:'🪞',k:'drw',skin:'mirror',i:'🪞',b:'Mirarme',lead:'Mírate como te veo yo.',m:['Tu sonrisa ilumina hasta el invierno más gris.','Tu mirada tiene un brillo que me desarma cada vez.','Eres preciosa por fuera, pero lo eres todavía más por dentro.','Tu forma de ser convierte cualquier lugar en hogar.','Cuando te ríes, el mundo entero se ve mejor.','El espejo se quedó sin palabras: eres perfecta para mí.']},
{t:'La estrella del esfuerzo',e:'⭐',k:'letter',p:['Nina, veo cada madrugada de estudio, cada examen, cada vez que pudiste rendirte y no lo hiciste.','Tu perseverancia no pasa desapercibida. Cada logro tuyo es una estrella que cuelgo en mi cielo con orgullo.','Esta es tuya: por lo que ya conseguiste y por todo lo que vas a conseguir.']},
{t:'El jardín de tulipanes',e:'🌷',k:'grow',lead:'Toca la tierra y haz crecer un tulipán.',m:['Tulipán 1: prometo escucharte siempre.','Tulipán 2: prometo celebrar tus logros como si fueran míos.','Tulipán 3: eres mi flor favorita, en cualquier estación.','Tulipán 4: prometo abrazarte en tus días difíciles.','Tulipán 5: contigo aprendí que el amor es un jardín que se cuida.','Tulipán 6: florece, mi niña; el mundo es mejor contigo.']},
{t:'La jirafita mensajera',e:'🦒',k:'env',p:['Hola, Nina. Soy la jirafita mensajera y crucé todo el pueblo con este sobre.','Me dijeron que te dijera que eres lo más alto que alcanzó su corazón: tan alto como mi cuello, ¡y eso es mucho!','Dice también que estás en sus pensamientos a todas horas. Yo solo reparto lo que me encomendaron.']},
{t:'Máquina de cumplidos',e:'🎰',k:'drw',skin:'machine',i:'🎰',b:'Jalar la palanca',lead:'Una palanca, un cumplido.',m:['Eres mi persona favorita en este y en todos los universos.','Contigo hasta lo simple se vuelve especial.','Tu risa debería ser patrimonio de la humanidad.','Me encanta cómo te preocupas por los demás.','Eres valiente, aunque a veces no lo notes.','Contigo me siento en casa.','Eres mi mejor casualidad.']},
{t:'Nuestro universo',e:'✨',k:'collect',bg:'sk',order:1,items:heart(10),lead:'Toca las estrellas en orden (1 a 10) para dibujar nuestro corazón.',end:'💖 N·I·N·A 💖 Nuestro universo tiene tu nombre escrito en las estrellas.'},
{t:'Galletitas del destino',e:'🥠',k:'drw',skin:'go',i:'🥠',b:'Romper galletita',lead:'Rompe una galletita y descubre tu destino.',m:['Tu destino: muchos abrazos a la vista.','Pronto recibirás un beso sorpresa.','Alguien piensa en ti ahora mismo. Sí, yo.','Lo que sueñas está más cerca de lo que crees.','El amor te acompaña en cada paso.','Tu suerte de hoy: ser amada.']},
{t:'Caja musical',e:'🎶',k:'mbox',p:['Abre la tapa y escucha las campanitas.','Dedicatoria: que cada día tenga un poquito de música, y que esa música suene siempre a ti.']},
{t:'Un amor de anime',e:'⚔️',k:'letter',p:['Orihime creyó en Ichigo cuando el mundo dudaba, e Ichigo cruzó mundos enteros para protegerla.','Yo no tengo una espada, Nina, pero tengo algo parecido: las ganas de protegerte, de creer en ti y de estar a tu lado en cada batalla.','Tú tienes la ternura de Orihime, que sana a quien la rodea, y la fuerza de Ichigo para no rendirte. Eres las dos cosas.','En mi historia tú eres la protagonista.']},
{t:'Búsqueda del tesoro',e:'🧭',k:'collect',bg:'sk',join:1,items:[['🔔',20,30,'Tú'],['🍪',75,25,'eres'],['⛄',50,55,'mi'],['🧦',25,75,'mejor'],['🎁',80,78,'regalo']],lead:'Encuentra los 5 objetos escondidos; cada uno guarda una palabra.',end:'🗝️ Frase secreta: «Tú eres mi mejor regalo».'},
{t:'Carta de mitad de camino',e:'📜',k:'letter',p:['Llegamos a la mitad del camino y quiero detenerme a darte las gracias.','Gracias por tu paciencia, por tus risas, por tu ternura y por esa manera tuya de iluminar los días normales.','Me haces mejor persona sin proponértelo. Cada vez que me miras, siento que el mundo tiene sentido.','Faltan doce regalos, pero mi cariño no tiene calendario: es para todos los días del año.']},
{t:'Máquina expendedora',e:'🍬',k:'vend',m:['Un cupón: una noche de películas y mantita, elige tú.','Un cupón: un día de mimos sin excusas.','Un cupón: una cita sorpresa organizada por tu mamorcito.','Un cupón: un deseo pequeño, concedido sin preguntas.']},
{t:'Ruleta de los mimos',e:'🎡',k:'drw',skin:'wheel',i:'🎡',b:'Girar la ruleta',lead:'Gira y deja que el destino te mime.',m:['Cumplido: tu mirada es mi paisaje favorito.','Promesa: siempre habrá un abrazo esperándote.','Poema: «Si la noche fuera tuya, sería de estrellas; si mi vida es tuya, será de ternuras».','Dedicatoria: para la niña que me enseñó a ver lo bonito.','Mimo: hoy te toca un beso en la frente.','Promesa: seré tu lugar tranquilo.']},
{t:'El cofre de las promesas',e:'🧰',k:'chest',q:[['¿Qué flor te regalaría todos los días?',['Rosa','Tulipán','Girasol'],1],['¿Qué animalito te representa en este mundo?',['Jirafita','Pingüino','Oso'],0],['¿Cómo me haces sentir?',['Cansado','Indiferente','En casa'],2]],m:['Prometo cuidar tu sonrisa.','Prometo apoyar tus sueños.','Prometo elegirte, también en los días normales.']},
{t:'Las siete esferas',e:'🐉',k:'dragon',bg:'sk',items:[['🟠',15,30,'Esfera 1: contigo todo es más bonito.'],['🟠',45,20,'Esfera 2: eres mi alegría diaria.'],['🟠',80,30,'Esfera 3: tu abrazo es mi hogar.'],['🟠',25,60,'Esfera 4: te admiro más cada día.'],['🟠',60,55,'Esfera 5: eres mi mejor aventura.'],['🟠',85,75,'Esfera 6: me haces querer ser mejor.'],['🟠',35,85,'Esfera 7: te elegiría mil veces.']],lead:'Reúne las 7 esferas del dragón.',end:'🐉 ¡Shenlong despertó!',w:[['Una cita bajo las estrellas','Un día de películas y abrazos','Una aventura juntos'],['Mimos sin límite','Una carta cada semana','Una cena especial'],['Verte cumplir tus metas','Una promesa nueva','Un abrazo eterno']]},
{t:'Jardín mágico',e:'🌱',k:'grow',w:1,lead:'Planta, riega y mira florecer.',m:['Florece tu paciencia.','Florece tu talento.','Florece tu ternura.','Florece tu fuerza.','Florece tu risa.','Florece lo que soñamos juntos.']},
{t:'18 razones para enamorarme',e:'💗',k:'collect',bg:'sk',grid:1,items:['Tu sonrisa','Tu mirada','Tu risa','Tu ternura','Tu esfuerzo','Tu inteligencia','Tu forma de abrazar','Tu voz','Tus ocurrencias','Tu paciencia','Tu valentía','Tu honestidad','Tu cariño por los demás','Tus sueños','Cómo me miras','Cómo me cuidas','Cómo haces especial cada día','Simplemente, que eres tú'].map(x=>['',0,0,'Razón: '+x]),lead:'Toca cada número para descubrir una razón.',end:'💖 18 razones… y todavía me faltan millones.'},
{t:'Estación musical',e:'🎼',k:'music'},
{t:'El cielo de tus sueños',e:'🌌',k:'collect',bg:'ob',items:[['⭐',20,30,'Vas a terminar lo que empezaste, con honores.'],['🌟',50,20,'Tu esfuerzo de hoy es tu orgullo de mañana.'],['💫',78,35,'Tienes todo para llegar lejos y yo te aplaudo desde la primera fila.'],['✨',30,68,'Cada meta cumplida abre una puerta nueva.'],['🌠',70,72,'Sueña grande: yo cargo la escalera.'],['🌙',50,50,'Descansa también: hasta las estrellas brillan de noche.']],lead:'Elige estrellas y descubre tu futuro.',end:'🌌 Tu cielo está lleno de futuro.'},
{t:'Bola de nieve',e:'⛄',k:'globe',m:['❤️ Un corazón para ti.','🎁 Cupón: un masaje de mimos.','🌷 Un tulipán para tu día.','🎁 Cupón: elegir la película de hoy.','💌 Eres mi invierno favorito.','🎁 Cupón: un abrazo largo.']},
{t:'El buzón secreto',e:'📬',k:'mail',p:['Nina, si llegaste hasta aquí es porque abriste mi buzón.','Quiero decirte, sin prisa, que me haces profundamente feliz. Que tu compañía es lo más bonito de mi año.','Que admiro tu fuerza y que me emociona acompañarte.','Si quieres, escríbeme una respuesta aquí abajo. Quedará guardada en este dispositivo.']},
{t:'La última misión',e:'🕵️',k:'collect',bg:'sk',items:[['🔍',20,30,'Pista 1: busca donde nació la primera luz.'],['🕯️',70,25,'Pista 2: el árbol guarda un secreto.'],['🗝️',50,55,'Pista 3: una llave dorada espera a una jirafita.'],['🧣',25,75,'Pista 4: lo más grande se abre mañana.'],['🎀',80,75,'Pista 5: el mejor regalo siempre estuvo cerca de ti.']],lead:'Cinco pistas conducen al regalo final.',end:'🎄 Mañana el regalo final te espera.'},
{t:'La Navidad de Nina',e:'🎄',k:'final'}];
const Z={
taller:{n:'Taller de Santa',e:'🛠️',bg:'wk',lead:'Las máquinas del taller guardan objetos mágicos.',it:[['🧸',18,35,'Osito de taller: viene con abrazos incluidos.'],['🔔',50,25,'Campanita dorada: suena cuando pienso en ti.'],['🎨',80,40,'Pinceles: pintaste mis días de rosa.'],['🧦',30,72,'Calcetín de lana: para que ningún invierno te enfríe.'],['🍪',70,75,'Galleta de jengibre con forma de corazón.']]},
lago:{n:'Lago de los deseos',e:'🌠',bg:'lk',lead:'Toca las estrellas que caen al lago.',it:[['⭐',20,30,'Deseo: que cada meta tuya se cumpla.'],['🌟',50,20,'Deseo: que nunca te falte un abrazo.'],['💫',78,35,'Deseo: que tu sonrisa sea eterna.'],['✨',35,70,'Mensaje secreto: eres mi lugar favorito.'],['🌙',72,72,'Mensaje secreto: sueña tranquila, yo te cuido.']]},
observatorio:{n:'Observatorio del amor',e:'🔭',bg:'ob',lead:'Constelaciones, galaxias y un guiño a Bleach.',it:[['🌌',20,30,'Galaxia Nina: tiene billones de estrellas, pero la más brillante eres tú.'],['⚔️',55,25,'Constelación Ichigo: él lucha por proteger lo que ama. Yo también.'],['🌺',80,45,'Constelación Orihime: ternura que sana. Igual que la tuya.'],['🪐',30,70,'Planeta Tulipán: solo tiene una habitante: tú.'],['☄️',72,75,'Cometa: pasa cada 100 años… tú llegaste a mi vida para quedarte.']]},
jardin:{n:'Jardín de tulipanes',e:'🌷',bg:'gd',lead:'Toca las flores: cada una guarda una promesa.',it:[['🌷',20,40,'Prometo no soltarte la mano.'],['🌷',45,65,'Prometo hacerte reír aunque estés cansada.'],['🌷',70,40,'Prometo creer en ti cuando dudes.'],['🌷',30,78,'Prometo cuidar nuestros recuerdos.'],['🌷',82,75,'Prometo seguir eligiéndote.']]}};
const POS={village:[30,22],taller:[74,22],lago:[24,62],observatorio:[76,56],jardin:[50,84]};
/* ---------- Insignias (8): [nombre, emoji, condición, pista] ---------- */
const B=[['Corazón navideño','💖',()=>S.open[1],'Abre el día 1'],['Reina de los tulipanes','🌷',()=>S.open[4]&&S.open[17],'Días 4 y 17'],['Amiga de las jirafitas','🦒',()=>S.open[5],'Día 5'],['Cazadora de estrellas','⭐',()=>S.open[7]&&S.open[20],'Días 7 y 20'],['Exploradora mágica','🧭',()=>Object.keys(S.zones).length>=5,'Visita las 5 zonas'],['Guardiana de los deseos','🐉',()=>S.open[16],'Día 16'],['Coleccionista de regalos','🎁',()=>nOpen()>=12,'12 regalos'],['Reina de la Navidad','👑',()=>nOpen()>=24,'24 regalos']];
function check(){B.forEach((b,i)=>{if(!S.badges[i]&&b[2]()){S.badges[i]=1;S.pts+=20;save();sfx('badge');toast(b[1]+' ¡Insignia: '+b[0]+'! +20 ✨')}});hud()}
/* ---------- UI base ---------- */
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),3400)}
function hud(){$('#pts').textContent='✨ '+S.pts+' · 🎁 '+nOpen()+'/24';$('#bar i').style.width=nOpen()/24*100+'%';$('#dev').classList.toggle('hide',!dev)}
function modal(title,h,fn){const c=$('#mc');c.innerHTML='';$('#box').style.setProperty('--h',h);c.append(E('h3','mt',title));const b=E('div');c.append(b);fn(b);$('#modal').classList.remove('hide')}
function closeM(){tok++;$('#modal').classList.add('hide');duck(false);go(cur)}
$('#x').onclick=closeM;$('#modal').onclick=e=>{if(e.target.id==='modal')closeM()};
/* ---------- Motores de experiencia ---------- */
function letter(c,d){d.p.forEach((p,i)=>{const e=E('p','lp',p);e.style.animationDelay=i*.7+'s';c.append(e)});if(!d.ns)c.append(E('p','lp sig','Con todo mi amor, tu mamorcito 💗'))}
function env(c,d){const g=E('div','prop',GIR('')+'<br><button class="big">✉️ Abrir el sobre</button>');c.append(g);g.querySelector('button').onclick=()=>{sfx('open');g.remove();letter(c,d)}}
function drw(c,d,n){const k='d'+n;S[k]=S[k]||[];const p=E('div','prop '+d.skin,d.i),o=E('p','out',d.lead||''),b=E('button','big',d.b);let r=0;
b.onclick=()=>{let l=d.m.map((_,i)=>i).filter(i=>!S[k].includes(i));if(!l.length){S[k]=[];l=d.m.map((_,i)=>i)}const i=rnd(l);S[k].push(i);save();sfx('star');
if(d.skin==='wheel'){r+=1080+Math.random()*360;p.style.transform='rotate('+r+'deg)'}else{p.classList.remove('go');void p.offsetWidth;p.classList.add('go')}
o.textContent='…';setTimeout(()=>{o.textContent=d.m[i];sfx('tap')},d.skin==='wheel'?1300:600)};c.append(p,o,b)}
function grow(c,d,n){const k='g'+n,top=d.w?3:1,G=['🟫','🌱','🌿','🌷'];S[k]=S[k]||d.m.map(()=>0);const out=E('p','out',d.lead),row=E('div','plots');
d.m.forEach((m,i)=>{const b=E('button','plot');const r=()=>{b.textContent=d.w?G[S[k][i]]:(S[k][i]?'🌷':'🟫');b.className='plot s'+S[k][i]};r();
b.onclick=()=>{if(S[k][i]<top){S[k][i]++;sfx(S[k][i]===top?'star':'tap');save()}out.textContent=S[k][i]===top?m:(d.w?['','Sembraste una semilla 🌱','La regaste con cariño 💧'][S[k][i]]:'');r();
if(S[k].every(x=>x===top)&&!S[k+'!']){S[k+'!']=1;S.pts+=15;save();sfx('badge');check()}};row.append(b)});c.append(out,row)}
function collect(c,d,n,done){const k='c'+n;S.found[k]=S.found[k]||[];const f=S.found[k],T=d.items.length;
const info=E('p','out',d.lead),cnt=E('b','cnt'),sc=E('div','scene '+(d.bg||'sk')+(d.grid?' grid':'')),sv=document.createElementNS('http://www.w3.org/2000/svg','svg');
sv.setAttribute('viewBox','0 0 100 100');sv.setAttribute('preserveAspectRatio','none');if(d.order)sc.append(sv);
const bt=d.items.map((it,i)=>{const b=E('button','it',d.order||d.grid?i+1:it[0]);if(!d.grid){b.style.left=it[1]+'%';b.style.top=it[2]+'%'}else b.style.setProperty('--h',i*20);b.style.animationDelay=i*.3+'s';b.onclick=()=>hit(i);sc.append(b);return b});
const paint=()=>{bt.forEach((b,i)=>b.classList.toggle('on',f.includes(i)));cnt.textContent='✨ '+f.length+'/'+T;if(d.order){const p=f.map(i=>d.items[i][1]+','+d.items[i][2]);if(f.length===T)p.push(p[0]);sv.innerHTML='<polyline points="'+p.join(' ')+'" fill="'+(f.length===T?'#ff4d7a55':'none')+'" stroke="#ffd66e" stroke-width="2" vector-effect="non-scaling-stroke"/>'}};
const fin=()=>{if(!S.found[k+'!']){S.found[k+'!']=1;S.pts+=15;save();sfx('badge')}info.textContent=d.end;if(done)done();check()};
const hit=i=>{if(d.order&&i!==f.length&&!f.includes(i)){sc.classList.remove('shk');void sc.offsetWidth;sc.classList.add('shk');info.textContent='Sigue el orden de los números ✨';return}
if(f.includes(i)){info.textContent=d.items[i][3]||'';return}
f.push(i);S.pts+=2;sfx('star');save();paint();info.textContent=d.join?d.items.filter((_,j)=>f.includes(j)).map(x=>x[3]).join(' · '):(d.items[i][3]||'');hud();if(f.length===T)fin()};
c.append(info,sc,cnt);paint();if(f.length===T)fin()}
function dragon(c,d,n){collect(c,d,n,()=>{if(c.querySelector('.dr'))return;const w=E('div','dr','<div class="prop">🐉</div>');w.append(E('p','out','«Soy Shenlong. Pide tus tres deseos, Nina.»'));
d.w.forEach((o,i)=>{const row=E('div','boxes');o.forEach(t=>{const b=E('button','opt'+(S.wishes[i]===t?' sel':''),t);b.onclick=()=>{S.wishes[i]=t;save();sfx('star');[...row.children].forEach(x=>x.classList.toggle('sel',x===b))};row.append(b)});w.append(row)});c.append(w)})}
function chest(c,d,n){const k='ch'+n;S[k]=S[k]||[0,0,0];const out=E('p','out','Tres candados, tres pistas. Responde con el corazón.'),row=E('div','boxes');
const paint=()=>{row.innerHTML='';d.q.forEach((q,i)=>{const w=E('div','lock');if(S[k][i])w.textContent='🔓 '+q[0]+' ✔';else{w.append('🔒 '+q[0]);w.append(E('br'));q[1].forEach((o,j)=>{const b=E('button','opt',o);b.onclick=()=>{if(j===q[2]){S[k][i]=1;sfx('star');save();paint()}else{b.classList.add('bad');out.textContent='Casi… prueba otra vez 💭'}};w.append(b)})}row.append(w)});
if(S[k].every(x=>x)){out.textContent='🎉 ¡El cofre se abrió!';d.m.forEach(m=>row.append(E('p','lp','💍 '+m)));if(!S[k+'!']){S[k+'!']=1;S.pts+=15;save();check()}}};paint();c.append(out,row)}
function vend(c,d){let paid=S.vend!==null;const out=E('p','out',paid?d.m[S.vend]:'Una moneda mágica. Cuatro cajas. Una sola elección.'),row=E('div','boxes'),coin=E('button','big','🪙 Insertar moneda mágica');
const mk=()=>{row.innerHTML='';d.m.forEach((m,i)=>{const b=E('button','vb',S.vend===null?'🎁':(S.vend===i?'🎉':'🔒'));b.disabled=S.vend!==null&&S.vend!==i;b.onclick=()=>{if(!paid){toast('Primero inserta la moneda 🪙');return}S.vend=i;save();sfx('open');out.textContent=m;mk()};row.append(b)})};
coin.onclick=()=>{paid=true;sfx('badge');coin.remove();out.textContent='Elige una caja ✨'};if(paid)coin.className='hide';mk();c.append(out,coin,row)}
function music(c){const eq=E('div','eq',Array(14).fill('<i></i>').join('')),out=E('p','out','Elige una melodía original');c.append(out,eq);
Object.keys(TU).forEach(nm=>{const b=E('button','big sm','▶ '+nm);b.onclick=()=>{initAudio();duck(true);out.textContent='♪ '+nm;eq.classList.add('on');play(TU[nm],i=>{if(i<0){eq.classList.remove('on');out.textContent='Fin de la melodía 💫';duck(false)}})};c.append(b)});
const s=E('button','big sm','⏹ Detener');s.onclick=()=>{tok++;eq.classList.remove('on');duck(false)};c.append(s)}
function globe(c,d){const g=E('div','globe','⛄'),out=E('p','out','Agita la bola de nieve 💫'),b=E('button','big','Agitar');
b.onclick=()=>{sfx('tap');g.classList.remove('shk');void g.offsetWidth;g.classList.add('shk');for(let j=0;j<18;j++){const x=E('span','fk',rnd(['❄️','💖','❄️','🌷','✨']));x.style.left=Math.random()*90+'%';x.style.animationDelay=Math.random()*.8+'s';g.append(x);setTimeout(()=>x.remove(),4000)}out.textContent=d.m[S.gl%d.m.length];S.gl++;save()};c.append(g,out,b)}
function mail(c,d){const e=E('button','big','📬 Abrir el buzón');e.onclick=()=>{sfx('open');e.remove();letter(c,d);const t=E('textarea','ta'),s=E('button','big sm','Guardar respuesta 💌'),o=E('p','out');t.placeholder='Escribe tu respuesta para tu mamorcito…';t.value=S.mail||'';s.onclick=()=>{S.mail=t.value;save();sfx('star');o.textContent='Guardada en este dispositivo ✔'};c.append(t,s,o)};c.append(e)}
function mbox(c,d){const b=E('button','mbox','<div class="bal">🩰</div><div class="lid">🎶</div>'),o=E('div');b.onclick=()=>{if(b.classList.contains('open'))return;b.classList.add('open');TU['Campanas lejanas'].slice(0,12).forEach((f,i)=>f&&setTimeout(()=>AC&&bell(f,AC.currentTime),i*380));letter(o,d)};c.append(b,o)}
const ENG={letter,env,drw,grow,collect:(c,d,n)=>collect(c,d,n),dragon,chest,vend,music,globe,mail,mbox};
function openDay(n){if(n>maxDay()){toast('🔒 Este regalo se abre el '+n+' de diciembre');return}
const d=DAYS[n-1];if(!S.open[n]){S.open[n]=1;S.pts+=10}save();sfx('open');
if(d.k==='final'){finale()}else modal(d.e+' Día '+n+' · '+d.t,n*15,c=>ENG[d.k](c,d,n));check()}
/* ---------- Vistas ---------- */
let cur='map',tapsTree=0;
const back=()=>{const b=E('button','back','← Volver al mapa');b.onclick=()=>go('map');return b};
function go(v){cur=v;const V=$('#view');V.innerHTML='';V.className='';void V.offsetWidth;V.className='enter';V.scrollTop=0;
({map:vMap,village:vVillage,col:vCol,set:vSet,secret:vSecret}[v]||(x=>vZone(x,v)))(V);document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));hud()}
[['map','🗺️','Inicio'],['village','🎁','Calendario'],['col','🏅','Colección'],['set','⚙️','Ajustes']].forEach(a=>{const b=E('button','','<b>'+a[1]+'</b>'+a[2]);b.dataset.v=a[0];b.onclick=()=>go(a[0]);$('#nav').append(b)});
function vMap(V){V.append(E('h2','ttl','🗺️ El mundo de Nina'));const m=E('div','map');
const L=[['village','🎄','Pueblo de Navidad',nOpen()+'/24']].concat(Object.keys(Z).map(id=>[id,Z[id].e,Z[id].n,(S.found['cz_'+id]||[]).length+'/'+Z[id].it.length]));
L.forEach(a=>{const b=E('button','zone','<span>'+a[1]+'</span>'+a[2]+'<small>'+a[3]+' desbloqueado</small>');b.style.left=POS[a[0]][0]+'%';b.style.top=POS[a[0]][1]+'%';b.onclick=()=>{sfx('tap');go(a[0])};m.append(b)});
const s=E('button','zone',nBad()>=5?'<span>🚪</span>Habitación secreta':'<span>🔒</span>Habitación secreta<small>'+nBad()+'/5 insignias</small>');s.style.left='14%';s.style.top='90%';s.onclick=()=>nBad()>=5?go('secret'):toast('Necesitas 5 insignias ('+nBad()+'/5)');m.append(s);V.append(m)}
function timSays(){const n=nOpen();return n===0?'¡Hola, Nina! Soy Tim, el duende. Toca un regalo… y dicen que este pueblo tiene un rincón que escucha toques.':n<6?'Qué bien, ya abriste '+n+'. Dicen que el árbol, si lo tocas muchas veces, suelta un secreto.':n<12?'¡'+n+' regalos! Las jirafitas hablan de ti por todo el pueblo.':n<24?'Ya casi, Nina. Quien hizo todo esto lleva meses sonriendo al imaginar tu cara.':'¡Los 24! Eres la reina de este pueblo. Y tengo un mensaje para ti en tu Colección.'}
function vVillage(V){S.zones.village=1;save();check();V.append(E('h2','ttl','🎄 Pueblo de Navidad'),E('div','npc','🧝 Tim: '+timSays()));
const tr=E('div','treeb',TREE);tr.onclick=()=>{sfx('tap');tr.classList.remove('go');void tr.offsetWidth;tr.classList.add('go');if(++tapsTree>=7){tapsTree=0;if(!S.found.tree){S.found.tree=1;S.pts+=10;save();hud()}modal('🎄 Carta del árbol',340,c=>letter(c,{p:['Si estás leyendo esto es porque le hablaste al árbol con paciencia.','Hay un deseo que lo envuelve todo: que seas feliz, siempre, y que yo pueda verlo de cerca.']}))}};V.append(tr);
const g=E('div','vil');const md=maxDay();
for(let i=1;i<=24;i++){const d=DAYS[i-1],b=E('button','gift'+(i>md?' lock':'')+(S.open[i]?' done':''),'<i>'+i+'</i>'+(S.open[i]?d.e:(i>md?'🔒':'🎁')));b.style.setProperty('--h',i*15);b.style.marginTop=(i%3)*10+'px';b.style.animationDelay=(i%5)*.4+'s';b.onclick=()=>openDay(i);g.append(b)}
const gh=E('button','ghost');gh.setAttribute('aria-label','rincón secreto');gh.onclick=()=>{sfx('star');if(!S.found.hid){S.found.hid=1;S.pts+=10;save();hud()}modal('🤫 El rincón secreto',300,c=>letter(c,{p:['Encontraste el botón invisible. Eso significa que explorás cada rincón, igual que exploraste mi corazón.','Mi secreto: cada vez que abres un regalo, sonrío.']}))};g.append(gh);V.append(g)}
function vZone(V,id){if(!Z[id]){go('map');return}const z=Z[id];S.zones[id]=1;save();check();V.append(back(),E('h2','ttl',z.e+' '+z.n));collect(V,{items:z.it,bg:z.bg,lead:z.lead,end:'✨ Zona completa: '+z.n+' ya no guarda secretos para ti.'},'z_'+id)}
function vCol(V){V.append(E('h2','ttl','🏅 Mi colección'),E('p','out','Puntos mágicos: '+S.pts+' · Regalos: '+nOpen()+'/24 · Insignias: '+nBad()+'/8'));
const g=E('div','bgs');B.forEach((b,i)=>g.append(E('div','bd'+(S.badges[i]?' on':''),'<span>'+(S.badges[i]?b[1]:'🔒')+'</span>'+b[0]+'<small>'+b[3]+'</small>')));V.append(g,E('h3','ttl','🎒 Inventario'));
const inv=E('div','inv');Object.keys(Z).forEach(id=>(S.found['cz_'+id]||[]).forEach(i=>inv.append(E('span','',Z[id].it[i][0]))));if(S.found.tree)inv.append(E('span','','🎄'));if(S.found.hid)inv.append(E('span','','🤫'));if(!inv.children.length)inv.textContent='Vacío: explora el taller, el lago, el observatorio y el jardín.';V.append(inv);
if(S.wishes.length)V.append(E('p','out','🐉 Tus deseos: '+S.wishes.filter(Boolean).join(' · ')));
if(nOpen()>=24){const m=E('button','big','💌 Mensaje de las 24 sorpresas');m.onclick=()=>modal('💌 Completaste las 24',340,c=>letter(c,{p:['Abriste los 24 regalos, Nina. Cada uno fue un pedacito de lo que siento.','El verdadero regalo número 25 es que existas. Gracias por dejarme ser parte de tu historia.']}));V.append(m)}}
function vSet(V){V.append(E('h2','ttl','⚙️ Configuración'));
const m=E('button','big sm',musicOn?'⏸ Pausar música':'▶ Reproducir música');m.onclick=()=>{initAudio();musicOn=!musicOn;if(musicOn){ducked=false;loop()}else clearTimeout(timer);m.textContent=musicOn?'⏸ Pausar música':'▶ Reproducir música'};
const v=E('input');v.type='range';v.min=0;v.max=1;v.step=.05;v.value=vol;v.oninput=()=>{vol=+v.value;if(master)master.gain.value=vol};
const dv=E('button','big sm',dev?'🧪 Salir del modo pruebas':'🧪 Entrar al modo pruebas');dv.onclick=()=>{save();dev=!dev;try{localStorage.setItem(MODE_K,dev?'1':'0')}catch(e){}load();go('set')};
const rs=E('button','big sm','🗑 Reiniciar progreso'+(dev?' de pruebas':''));rs.onclick=()=>{if(confirm('¿Borrar el progreso de este modo?')){S=fresh();save();go('set')}};
V.append(E('p','out','Volumen'),v,E('br'),m,E('p','out','El modo pruebas abre todos los días y guarda su progreso aparte. El progreso real no se toca.'),dv,rs)}
function vSecret(V){if(nBad()<5){go('map');return}V.append(back(),E('h2','ttl','🚪 Habitación secreta'));letter(V,{p:['Cinco insignias y llegaste hasta aquí. Esta habitación existe solo para ti.','Aquí guardo lo que no digo a menudo: que eres la mejor parte de mis días.']})}
/* ---------- Estrella fugaz ocasional ---------- */
setInterval(()=>{if($('#app').classList.contains('hide'))return;const s=E('button','fly','🌠');s.style.top=Math.random()*40+'%';document.body.append(s);
s.onclick=()=>{s.remove();sfx('star');const M=['Pide un deseo: yo ya pedí el mío, que sea contigo.','Cada estrella fugaz lleva un te quiero con tu nombre.','Eres la estrella más brillante de mi cielo.','Esta estrella viajó años luz solo para decirte: gracias por existir.'];if(S.shot<M.length)S.pts+=5;toast('🌠 '+M[S.shot%M.length]);S.shot++;save();hud()};setTimeout(()=>s.remove(),7000)},28000);
/* ---------- Intro cinematográfica ---------- */
const SC=[['<div class="shoot"></div>','Una noche de diciembre…',3200],['<div class="town">'+HOUSES+'</div>','…un pueblo enciende sus luces.',4600],[GIR('✉️'),'Alguien trae una carta para ti.',3400]];let itok=0;
function runIntro(){const my=++itok;$('#intro').classList.remove('hide','out');$('#app').classList.add('hide');$('#letter').classList.add('hide');$('#skip').classList.toggle('hide',!S.seen);let i=0;
const step=()=>{if(my!==itok)return;if(i<SC.length){$('#scene').innerHTML=SC[i][0];$('#cap').textContent=SC[i][1];setTimeout(step,SC[i++][2])}else endIntro()};step()}
function endIntro(){itok++;$('#scene').innerHTML='';$('#cap').textContent='';$('#letter').classList.remove('hide');$('#skip').classList.add('hide')}
$('#skip').onclick=endIntro;
$('#start').onclick=()=>{initAudio();musicOn=true;ducked=false;clearTimeout(timer);loop();sfx('star');S.seen=1;save();$('#intro').classList.add('out');$('#app').classList.remove('hide');go('map');setTimeout(()=>$('#intro').classList.add('hide'),1500)};
/* ---------- Gran final (día 24) ---------- */
const FP=['Mi preciosa Nina: hoy se abre el último regalo, el más difícil de envolver, porque es todo lo que siento por ti.','Eres hermosa, y no solo por fuera. Tu sonrisa me desarma y me arregla el día en un segundo; tu mirada me hace sentir en casa.','Tu personalidad es mi parte favorita del mundo: tu ternura, tu risa, tu manera de hacer especial hasta un martes cualquiera.','Admiro lo trabajadora que eres. Veo tu esfuerzo en cada estudio, en cada noche corta, en cada meta que no sueltas. Estoy muy orgulloso de ti, más de lo que las palabras alcanzan.','Quiero acompañarte en tus sueños: sostenerte la mano en los días difíciles y celebrar a gritos cada logro.','Gracias por existir en mi vida, por elegirme y por dejarme quererte. Gracias por cada abrazo, cada mensaje y cada instante.','Construí este pequeño mundo con tulipanes, jirafitas, estrellas y luces porque tú mereces un universo entero.'];
let ft=[],iv;
function finale(){const o=E('div','fin','<button class="fx" aria-label="Salir">✕</button><div class="stage"></div><div class="fl hide"></div>');document.body.append(o);const st=o.querySelector('.stage'),fl=o.querySelector('.fl');
const later=(f,ms)=>ft.push(setTimeout(f,ms)),stop=()=>{ft.forEach(clearTimeout);ft=[];clearInterval(iv);o.remove();duck(false)};o.querySelector('.fx').onclick=stop;duck(true);
st.innerHTML='<div class="town">'+HOUSES+'</div>';
later(()=>{bell(1319,AC.currentTime);st.innerHTML='<div class="st">🔔</div>'},2800);
later(()=>{st.innerHTML=GIR('🗝️')},5500);
later(()=>{st.innerHTML='<div class="st huge">🎁</div>'},9500);
later(()=>{sfx('open');st.innerHTML='<div class="st">✨</div>';iv=setInterval(()=>{for(let i=0;i<3;i++){const r=E('div','rn',rnd(['🌷','💖','🌷','🦒','❄️']));r.style.cssText='left:'+Math.random()*100+'vw;animation-duration:'+(3+Math.random()*3)+'s;font-size:'+(1.2+Math.random()*1.6)+'rem';o.append(r);setTimeout(()=>r.remove(),6500)}},120)},13000);
later(()=>{clearInterval(iv);duck(false);sfx('final');st.innerHTML=TREE.replace('width="160"','width="240"')},20500);
later(()=>{st.innerHTML='<div style="font-size:3rem">🎄🌷🦒</div>';fl.classList.remove('hide');FP.forEach((p,i)=>later(()=>{fl.append(E('p','',p));fl.scrollTop=fl.scrollHeight},i*4500))},26000);
later(()=>{fl.append(E('p','end','Feliz Navidad, mi preciosa Nina. Si pudiera elegir un regalo entre todos los que existen en este universo, volvería a elegir la oportunidad de hacerte feliz. Con todo mi amor, tu mamorcito.'));const b=E('button','big','VOLVER A VIVIR ESTA NAVIDAD');b.onclick=()=>{stop();runIntro()};fl.append(b);sfx('final');fl.scrollTop=fl.scrollHeight},26000+FP.length*4500)}
/* ---------- Arranque ---------- */
hud();runIntro();
