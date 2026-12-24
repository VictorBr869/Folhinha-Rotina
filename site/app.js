// Regras, telas e gráficos. Dados: ver banco.js. Funções principais: rHoje, rCal, rProg, tips e rRot.
{
const $=i=>document.getElementById(i),esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const WD=['domingo','segunda-feira','terça-feira','quarta-feira','quinta-feira','sexta-feira','sábado'],W3=['dom','seg','ter','qua','qui','sex','sáb'],MS=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const cap=s=>s[0].toUpperCase()+s.slice(1),p2=n=>String(n).padStart(2,'0');
const key=d=>d.getFullYear()+'-'+p2(d.getMonth()+1)+'-'+p2(d.getDate()),dt=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)},add=(k,n)=>{const d=dt(k);d.setDate(d.getDate()+n);return key(d)},dow=k=>dt(k).getDay();
const br=k=>k.slice(8)+'/'+k.slice(5,7),nowT=()=>{const d=new Date;return p2(d.getHours())+':'+p2(d.getMinutes())},mins=t=>t.slice(0,2)*60+ +t.slice(3),pct=x=>Math.round(x*100)+'%';
const isD=k=>/^\d{4}-\d\d-\d\d$/.test(k||''),isT=t=>/^\d\d:\d\d$/.test(t||'');
const DC={trabalho:{name:'Profissional',color:0},fe:{name:'Religioso',color:6},saude:{name:'Saúde',color:5},estudos:{name:'Estudos',color:1},pessoal:{name:'Pessoal',color:3},casa:{name:'Casa',color:2}};
const SUG=[['Beber água','saude','',8,'copos'],['Treinar','saude','18:30',1,''],['Dormir até as 23h','saude','23:00',1,''],['Oração ou meditação','fe','06:30',1,''],['Leitura religiosa','fe','21:30',1,''],['Planejar o dia','trabalho','08:00',1,''],['Revisar tarefas do trabalho','trabalho','17:30',1,''],['Estudar','estudos','19:30',60,'min'],['Ler','pessoal','22:00',10,'páginas'],['Arrumar a casa','casa','',1,'']];
const CK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 13l5 5L20 6"/></svg>';

/* ---------- banco de dados: cada gravação é um "patch" por documento, em fila ---------- */
const base={habits:{},cats:{},months:{},cfg:{}},pend={};let S={habits:{},cats:{},months:{},cfg:{}},ready=false,canW=false,fail=false;
const got={};
const merge=(a,b)=>{const o={...a};for(const k in b)o[k]=b[k]&&typeof b[k]=='object'&&!Array.isArray(b[k])?merge(o[k]&&typeof o[k]=='object'?o[k]:{},b[k]):b[k];return o};
function view(){S={};for(const c in base){S[c]={...base[c]};for(const p in pend){const[pc,id]=p.split('/');if(pc!=c)continue;for(const o of[pend[p].fly,pend[p].next])if(o){if(o.del)delete S[c][id];else S[c][id]=o.full?o.data:merge(S[c][id]||{},o.data)}}}memo={}}
function put(c,id,data,o={}){if(!canW)return toast('Sem conexão com o banco de dados. Nada foi alterado.');
 const p=c+'/'+id,q=pend[p]??={};
 if(o.del)q.next={del:1};else if(o.full||!q.next||q.next.del)q.next={data,full:o.full||!!q.next?.del};else q.next={data:merge(q.next.data,data),full:q.next.full};
 view();render();status();pump(p)}
async function wr(ref,o){if(o.del)return ref.apagar();if(o.full)return ref.definir(o.data);
 return ref.juntar(o.data)}
async function pump(p){const q=pend[p];if(!q||q.fly||!q.next)return;q.fly=q.next;q.next=null;const[c,id]=p.split('/'),ref=Banco.colecao(c).doc(id);
 try{try{await wr(ref,q.fly)}catch(e){if(!['unavailable','resource_exhausted'].includes(e?.code))throw e;await new Promise(r=>setTimeout(r,900+Math.random()*900));await wr(ref,q.fly)}
  const o=q.fly;q.fly=null;if(o.del)delete base[c][id];else base[c][id]=o.full?o.data:merge(base[c][id]||{},o.data);
  if(!q.next)delete pend[p];view()}
 catch(e){const f=q.fly;q.fly=null;q.next=!q.next?f:q.next.del||q.next.full?q.next:{data:merge(f.data||{},q.next.data),full:f.full||!!f.del};q.bad=e?.code||'erro';fail=true;status();return}
 delete q.bad;fail=Object.values(pend).some(x=>x.bad);status();if(pend[p])pump(p)}
function status(){const n=Object.keys(pend).length,s=$('st');s.className=fail?'bad':'';$('retry').hidden=!fail;
 s.textContent=fail?'Não salvou':n?'Salvando…':!ready?(canW?'Carregando…':'Conectando…'):canW?'Tudo salvo':'Sem conexão'}
$('retry').onclick=()=>{for(const p in pend){delete pend[p].bad;pump(p)}fail=false;status()};
function banner(t){$('ban').hidden=!t;$('ban').firstElementChild.textContent=t||''}
function boot(){
 const slow=setTimeout(()=>ready||banner('Ainda não consegui carregar seus dados. Verifique a conexão. Vou continuar tentando.'),10000);
 canW=true;status();
 for(const c in base)Banco.colecao(c).ouvir(d=>{base[c]=d;got[c]=1;if(Object.keys(got).length==4){ready=true;clearTimeout(slow);banner('')}view();render();status()},
   e=>{const vazio=/registros|schema cache/.test(e.message);banner(vazio?'O banco ainda não tem as tabelas. Rode o arquivo banco/schema.sql no Supabase.':'Sem conexão com o banco. O que está na tela pode estar desatualizado.')});
 Banco.iniciar()}

/* ---------- regras ---------- */
let memo={},today=key(new Date),day=today,cur=today.slice(0,7),sel=today,vw='hoje',flt='',rng=30;
const cats=()=>{const o={};for(const k in DC)o[k]=DC[k];for(const k in S.cats)o[k]={...o[k],...S.cats[k]};return o};
const cat=id=>{const c=cats()[id];return c||{name:'Sem área',color:-1}},col=c=>c.color>=0&&c.color<8?`var(--c${+c.color})`:'var(--mut)',dotH=c=>`<i class="dot" style="background:${col(c)}"></i>`;
const habits=()=>memo.h??=Object.entries(S.habits).filter(([,h])=>h&&h.name&&Array.isArray(h.sched)).map(([id,h])=>({...h,id})).sort((a,b)=>(a.time||'99').localeCompare(b.time||'99')||a.name.localeCompare(b.name));
const goal=()=>S.cfg.main?.goal||70;
const D=k=>S.months[k.slice(0,7)]?.d?.[k.slice(8)]||{};
const sc=(h,k)=>{let r=h.sched[0];for(const s of h.sched)if(s.from<=k)r=s;return r||{days:[],target:1}};
const on=(h,k)=>h.once?k==h.once:k>=h.start&&(!h.end||k<h.end)&&sc(h,k).days.includes(dow(k));
const val=(h,k)=>+D(k).v?.[h.id]||0,fr=(h,k)=>Math.min(1,val(h,k)/(sc(h,k).target||1)),ok=(h,k)=>fr(h,k)>=1;
const setDay=(k,o)=>put('months',k.slice(0,7),{d:{[k.slice(8)]:o}});
const st=k=>{memo.s??={};return memo.s[k]??=(()=>{const l=habits().filter(h=>on(h,k)),n=l.length;return{l,n,done:l.filter(h=>ok(h,k)).length,p:n?l.reduce((a,h)=>a+fr(h,k),0)/n:0,off:!!D(k).off}})()};
const first=()=>memo.f??=habits().reduce((a,h)=>{const s=h.once||h.start;return s<a?s:a},today);
/* sequência: percorre os dias previstos; folga e o dia de hoje ainda aberto não quebram */
function run(from,has,good){let c=0,b=0;for(let k=from;k<=today;k=add(k,1)){if(!has(k)||D(k).off)continue;if(good(k)){c++;b=Math.max(b,c)}else if(k!=today)c=0}return{c,b}}
const hs=h=>{memo.r??={};return memo.r[h.id]??=h.once?{c:0,b:0}:run(h.start,k=>on(h,k),k=>ok(h,k))};
const gs=()=>memo.g??=run(first(),k=>st(k).n>0,k=>st(k).p*100>=goal());
const lv=x=>x<=0?0:x<.34?1:x<.67?2:x<1?3:4;
const pl=(n,a,b)=>n+' '+(n==1?a:b);

/* ---------- hoje ---------- */
function rHoje(){const d=dt(day),x=st(day),g=gs(),rec=D(day);
 $('wd').textContent=cap(WD[d.getDay()]);$('num').textContent=d.getDate();$('mon').textContent=cap(MS[d.getMonth()])+' de '+d.getFullYear();
 const s0=add(day,-d.getDay());$('week').innerHTML=W3.map((w,i)=>{const k=add(s0,i),y=st(k);return`<button id="w${i}" data-day="${k}" aria-pressed="${k==day}" aria-label="${WD[i]} ${br(k)}, ${y.done} de ${y.n}"><span>${w}</span><b>${+k.slice(8)}</b><i><b style="width:${y.p*100}%"></b></i></button>`}).join('');
 $('goto').hidden=day==today;
 $('sum').innerHTML=`<div id="seg">${x.l.map(h=>`<i><b style="width:${fr(h,day)*100}%"></b></i>`).join('')}</div><div><b>${x.done} de ${x.n}</b><span>${rec.off?'dia de folga':'cumpridos no dia'}</span></div><div><b>${pl(g.c,'dia','dias')}</b><span>em sequência${g.b>g.c?', recorde '+g.b:g.c>1?', seu recorde':''}</span></div>`;
 $('dt').textContent=day==today?'Sua rotina de hoje':day>today?'Previsto para '+br(day):'Rotina de '+br(day);
 const used=[...new Set(x.l.map(h=>h.cat))];if(flt&&!used.includes(flt))flt='';
 $('flt').innerHTML=used.length>1?`<button id="f-" data-f="" aria-pressed="${!flt}">Tudo</button>`+used.map(c=>`<button id="f-${esc(c)}" data-f="${esc(c)}" aria-pressed="${flt==c}">${dotH(cat(c))}${esc(cat(c).name)}</button>`).join(''):'';
 const l=x.l.filter(h=>!flt||h.cat==flt),fut=day>today,t=nowT(),nx=day==today&&l.find(h=>h.time&&h.time>=t&&!ok(h,day));
 const P=[['Manhã',h=>h.time&&h.time<'12:00'],['Tarde',h=>h.time>='12:00'&&h.time<'18:00'],['Noite',h=>h.time>='18:00'],['Sem horário',h=>!h.time]];
 let H='';for(const[n,f]of P){const r=l.filter(f);if(r.length)H+=`<div class="per"><h3><span>${n}</span><span class="mut">${r.filter(h=>ok(h,day)).length}/${r.length}</span></h3>${r.map(h=>item(h,fut,nx,t)).join('')}</div>`}
 if(!ready)H='<p class="mut">Carregando sua rotina…</p>';
 else if(!habits().length)H=`<div class="empty"><h2>Comece com um item</h2><p>Toque em uma sugestão para já colocar na rotina, ou crie o seu. Dá para mudar tudo depois.</p>${sugH()}</div>`;
 else if(!x.n)H='<p class="mut">Nada previsto para este dia.</p>';
 $('list').innerHTML=H;
 $('reg').hidden=!habits().length||fut;
 $('mood').innerHTML=['Difícil','Mais ou menos','Bom','Ótimo'].map((m,i)=>`<button id="m${i}" data-mood="${i+1}" aria-pressed="${rec.mood==i+1}">${m}</button>`).join('');
 const n=$('note');if(n.dataset.k!=day||document.activeElement!=n&&!noteT){n.dataset.k=day;n.value=rec.note||''}n.disabled=!canW;
 $('off').textContent=rec.off?'Cancelar a folga':'Marcar como folga';$('off').setAttribute('aria-pressed',!!rec.off)}
const sugH=()=>`<div class="chips">${SUG.map((s,i)=>S.habits['s'+i]?'':`<button id="sg${i}" data-sug="${i}">${dotH(cat(s[1]))}${s[0]}</button>`).join('')}</div>`;
function item(h,fut,nx,t){const v=val(h,day),s=sc(h,day),T=s.target||1,o=ok(h,day),r=hs(h),at=D(day).at?.[h.id],late=day==today&&h.time&&!o&&(h.till||h.time)<t;
 return`<div class="h${o?' ok':''}${nx&&nx.id==h.id?' nx':''}"><time>${h.time?esc(h.time):'–'}${h.till?`<small>${esc(h.till)}</small>`:''}</time><button class="ck" id="k-${esc(h.id)}" data-ck="${esc(h.id)}" aria-pressed="${o}" aria-label="${esc(h.name)}" ${fut||!canW?'disabled':''}><i style="height:${fr(h,day)*100}%"></i>${CK}</button><div><div class="nm">${esc(h.name)}</div><div class="meta"><span>${dotH(cat(h.cat))}${esc(cat(h.cat).name)}</span>${r.c>1?`<span>${r.c} seguidos</span>`:''}${o&&at?`<span>feito às ${esc(at)}</span>`:''}${late?'<span class="late">atrasado</span>':nx&&nx.id==h.id?'<span><b>próximo</b></span>':''}</div>${h.note?`<div class="sm mut">${esc(h.note)}</div>`:''}</div>${T>1?`<div class="stp"><button id="a-${esc(h.id)}" data-st="-1" data-h="${esc(h.id)}" aria-label="Diminuir" ${fut||!v||!canW?'disabled':''}>−</button><span>${v}/${T}<br><small class="mut">${esc(h.unit||'vezes')}</small></span><button id="b-${esc(h.id)}" data-st="1" data-h="${esc(h.id)}" aria-label="Aumentar" ${fut||!canW?'disabled':''}>+</button></div>`:''}</div>`}
function mark(id,v){const h=habits().find(x=>x.id==id);if(!h)return;const was=ok(h,day),T=sc(h,day).target||1,is=v>=T,o={v:{[id]:Math.max(0,v)}};
 if(is&&!was)o.at={[id]:day==today?nowT():null};if(!is&&was)o.at={[id]:null};
 const b=st(day).done==st(day).n;setDay(day,o);if(canW&&is&&!was&&!b&&st(day).done==st(day).n)toast('Dia completo: '+pl(st(day).n,'item cumprido','itens cumpridos')+'.')}
let noteT=0;const saveNote=()=>{if(!noteT)return;clearTimeout(noteT);noteT=0;setDay($('note').dataset.k,{note:$('note').value})};
$('note').oninput=()=>{clearTimeout(noteT);noteT=setTimeout(saveNote,800)};$('note').onblur=saveNote;addEventListener('visibilitychange',()=>document.hidden&&saveNote());
const go=k=>{saveNote();day=k;render()};

/* ---------- calendário ---------- */
function rCal(){const[y,m]=cur.split('-').map(Number),f=$('cf').value,H=habits(),h=H.find(x=>x.id==f);
 $('cm').textContent=cap(MS[m-1])+' '+y;
 const o='<option value="">Todos os itens</option>'+H.map(x=>`<option value="${esc(x.id)}">${esc(x.name)}</option>`).join('');if($('cf').dataset.o!=o){$('cf').innerHTML=o;$('cf').dataset.o=o;$('cf').value=h?f:''}
 const n=new Date(y,m,0).getDate(),k1=cur+'-01';let s=0,c=0,full=0,G=W3.map(w=>`<span>${w}</span>`).join('');
 for(let i=1;i<=n;i++){const k=cur+'-'+p2(i),x=st(k),r=D(k),has=h?on(h,k):x.n>0,p=h?(has?fr(h,k):0):x.p,past=k<=today;if(past&&has&&!r.off&&(k!=today||p>=1)){s+=p;c++;if(p>=1)full++}
  const txt=r.off?'folga':!has?'':h?(p>=1?'feito':past?(val(h,k)?val(h,k)+'/'+sc(h,k).target:k==today?'':'não'):''):`${x.done}/${x.n}`;
  G+=`<button id="c${i}" data-sel="${k}" class="${past?'l'+(r.off?0:lv(p)):'fut'}${k==today?' td':''}" aria-pressed="${k==sel}" aria-label="${i} de ${MS[m-1]}${txt?', '+txt:''}" ${i==1?`style="grid-column:${dow(k1)+1}"`:''}><b>${i}</b><small>${txt}${r.note?'<span class="cn">· nota</span>':''}</small></button>`}
 $('grid').innerHTML=G;$('ck').innerHTML=keyH;
 $('cs').innerHTML=c?`Média de <b>${pct(s/c)}</b> em ${pl(c,'dia','dias')} com itens previstos, ${pl(full,'dia completo','dias completos')}.`:'Ainda não há registros neste mês.';
 const x=st(sel),r=D(sel),d=dt(sel);
 $('rec').innerHTML=`<h2>${cap(WD[d.getDay()])}, ${d.getDate()} de ${MS[d.getMonth()]}</h2>${r.off?'<p><b>Dia de folga</b></p>':''}${x.n?`<p>${x.done} de ${x.n} cumpridos (${pct(x.p)})${r.mood?`. Dia ${['difícil','mais ou menos','bom','ótimo'][r.mood-1]||''}`:''}</p><ul>${x.l.map(h=>{const o=ok(h,sel),v=val(h,sel),T=sc(h,sel).target||1,at=D(sel).at?.[h.id];return`<li class="${o?'':'no'}"><span>${dotH(cat(h.cat))} ${esc(h.name)}</span><span>${o?'✓ '+(at?esc(at):'feito'):sel>today?esc(h.time||'previsto'):T>1&&v?v+'/'+T:sel==today?'pendente':'não feito'}</span></li>`}).join('')}</ul>`:'<p class="mut">Nada previsto para este dia.</p>'}${r.note?`<div><h3>Anotações</h3><blockquote>${esc(r.note)}</blockquote></div>`:''}<button data-open="${sel}">${sel>today?'Ver este dia':'Abrir e editar este dia'}</button>`}
const keyH='<span>nada</span>'+[0,1,2,3,4].map(i=>`<i style="background:var(--h${i})"></i>`).join('')+'<span>tudo cumprido</span>';
const mv=n=>{const[y,m]=cur.split('-').map(Number);cur=key(new Date(y,m-1+n,1,12)).slice(0,7);sel=cur==today.slice(0,7)?today:cur+'-01';render()};

/* ---------- progresso ---------- */
function agg(a,b,fn){let s=0,n=0,d=0;for(let k=a;k<=b;k=add(k,1)){if(D(k).off)continue;for(const h of st(k).l){if(fn&&!fn(h,k))continue;if(k==today&&!ok(h,k))continue;const f=fr(h,k);s+=f;n++;if(f>=1)d++}}return{n,d,p:n?s/n:null}}
function rProg(){const a0=add(today,1-rng),a=a0<first()?first():a0,A=agg(a,today),B=agg(add(a0,-rng),add(a0,-1)),g=gs(),H=habits();
 $('rg').innerHTML=[[7,'7 dias'],[30,'30 dias'],[90,'90 dias'],[365,'1 ano']].map(([n,t])=>`<button id="r${n}" data-r="${n}" aria-pressed="${rng==n}">${t}</button>`).join('');
 const df=A.p!=null&&B.p!=null?Math.round((A.p-B.p)*100):null;
 $('ph').textContent=A.p==null?'Seu progresso começa na primeira marcação':df==null?`Você cumpriu ${pct(A.p)} do previsto`:df>0?`Você subiu ${pl(df,'ponto','pontos')} neste período`:df<0?`Você caiu ${pl(-df,'ponto','pontos')} neste período`:'Você manteve o ritmo neste período';
 $('kp').innerHTML=[[A.p==null?'–':pct(A.p),'do previsto cumprido',B.p==null?'sem período anterior para comparar':'período anterior: '+pct(B.p)],[g.c,g.c==1?'dia em sequência':'dias em sequência','meta de '+goal()+'% por dia'],[g.b,'recorde de sequência',g.c&&g.c==g.b?'é a atual':g.b?`faltam ${g.b-g.c+1} para superar`:'comece hoje'],[A.d,A.d==1?'item concluído':'itens concluídos','desde '+br(a)]].map(x=>`<div><b>${x[0]}</b><span>${x[1]}</span><span class="mut">${x[2]}</span></div>`).join('');
 /* barras */
 const step=rng>30?7:1,R=[];for(let k=a0;k<=today;k=add(k,step)){const e=add(k,step-1),q=e>today?today:e,z=agg(k,q);R.push({k,q,...z})}
 $('bt').innerHTML=(step==1?'Cumprimento por dia':'Cumprimento por semana')+` <span class="sm mut" style="font-weight:400;white-space:nowrap">tracejado: meta de ${goal()}%</span>`;
 $('bars').innerHTML=R.map(r=>`<div tabindex="0" class="${r.p!=null&&r.p*100<goal()?'lo':''}" data-tip="${br(r.k)}${step>1?' a '+br(r.q):''}: ${r.p==null?'sem itens':pct(r.p)+', '+r.d+' de '+r.n}"><i style="height:${(r.p||0)*100}%"></i></div>`).join('')+`<div class="goal" style="bottom:${goal()}%;height:0;display:block"></div>`;
 $('bx').innerHTML=[0,.5,1].map(f=>`<span>${br(R[Math.round(f*(R.length-1))].k)}</span>`).join('');
 const bar=(l,z)=>`<div class="hb" data-tip="${esc(l.t)}: ${z.p==null?'sem itens':z.d+' de '+z.n+' concluídos'}"><span>${l.h||''}${esc(l.t)}</span><div><i style="width:${(z.p||0)*100}%"></i></div><b>${z.p==null?'–':pct(z.p)}</b></div>`;
 const cs=[...new Set(H.map(h=>h.cat))].map(c=>[cat(c),agg(a,today,h=>h.cat==c)]).filter(x=>x[1].n).sort((x,y)=>y[1].p-x[1].p);
 const none='<p class="mut">Aparece aqui depois da primeira marcação.</p>';
 $('bc').innerHTML=cs.map(([c,z])=>bar({t:c.name,h:dotH(c)},z)).join('')||none;
 const ws=[1,2,3,4,5,6,0].map(w=>[w,agg(a,today,(h,k)=>dow(k)==w)]);$('bw').innerHTML=A.n?ws.map(([w,z])=>bar({t:cap(WD[w].replace('-feira',''))},z)).join(''):none;
 const hr=H.filter(h=>!h.once).map(h=>{const z=agg(a,today,x=>x.id==h.id),y=agg(add(a0,-rng),add(a0,-1),x=>x.id==h.id);return{h,z,y,r:hs(h)}}).filter(x=>x.z.n||!x.h.end).sort((x,y)=>(y.z.p??-1)-(x.z.p??-1));
 $('ht').innerHTML=hr.length?`<table><thead><tr><th>Item</th><th>Cumprido</th><th>Mudança</th><th>Sequência</th><th>Recorde</th></tr></thead><tbody>${hr.map(({h,z,y,r})=>{const q=z.p!=null&&y.p!=null?Math.round((z.p-y.p)*100):null;return`<tr><td>${dotH(cat(h.cat))} ${esc(h.name)}${h.end&&h.end<=today?' <span class="mut sm">(encerrado)</span>':''}</td><td>${z.p==null?'–':pct(z.p)}</td><td>${q==null?'–':q>0?'↑ '+q:q<0?'↓ '+-q:'='}</td><td>${r.c}</td><td>${r.b}</td></tr>`}).join('')}</tbody></table>`:none;
 $('tips').innerHTML=tips(a,A,g,cs,ws,hr).map(t=>`<div><h3>${esc(t[0])}</h3><p>${esc(t[1])}</p></div>`).join('');
 let Y='';const y0=add(today,-364-dow(today));for(let k=y0;k<=today;k=add(k,1)){const x=st(k);Y+=`<i class="l${D(k).off?0:lv(x.p)}" data-tip="${br(k)}/${k.slice(0,4)}: ${D(k).off?'folga':x.n?x.done+' de '+x.n:'sem itens'}"></i>`}
 $('yr').innerHTML=Y;$('yk').innerHTML=keyH;if(!$('ys').dataset.s){$('ys').scrollLeft=9999;$('ys').dataset.s=1}}
function tips(a,A,g,cs,ws,hr){const T=[],days=Math.round((dt(today)-dt(first()))/864e5)+1;
 if(days<5||A.n<10)return[['Continue marcando','As dicas aparecem a partir do quinto dia, com pelo menos 10 itens previstos, para não tirar conclusão cedo demais.']];
 const act=hr.filter(x=>!x.h.end&&x.z.n>=4);
 const w=act.filter(x=>x.z.p<.5).at(-1);if(w)T.push([`Facilite “${w.h.name}”`,`Você cumpriu ${pct(w.z.p)} das vezes. ${w.z.n>=5&&sc(w.h,today).days.length>4?'Tente menos dias por semana':(sc(w.h,today).target||1)>1?'Tente uma quantidade menor':'Tente outro horário ou uma versão mais curta'} e aumente quando firmar.`]);
 const dn=act.filter(x=>x.y.n>=4&&x.z.p-x.y.p<=-.15).sort((x,y)=>x.z.p-x.y.p-(y.z.p-y.y.p))[0];if(dn&&dn!=w)T.push([`“${dn.h.name}” está caindo`,`Foi de ${pct(dn.y.p)} para ${pct(dn.z.p)}. Veja no calendário o que mudou nesses dias.`]);
 const v=ws.filter(x=>x[1].n>=4).sort((x,y)=>x[1].p-y[1].p);if(v.length>3&&v.at(-1)[1].p-v[0][1].p>=.15)T.push([`${cap(WD[v[0][0]])} é seu dia mais fraco`,`${pct(v[0][1].p)} cumprido, contra ${pct(v.at(-1)[1].p)} no melhor dia (${WD[v.at(-1)[0]]}). Deixe esse dia mais leve ou mude itens de lugar.`]);
 const c=cs.filter(x=>x[1].n>=4);if(c.length>1&&c[0][1].p-c.at(-1)[1].p>=.2)T.push([`${c.at(-1)[0].name} pede atenção`,`Essa área está em ${pct(c.at(-1)[1].p)}, e ${c[0][0].name} em ${pct(c[0][1].p)}. Escolha um único item dela para priorizar esta semana.`]);
 for(const{h}of act){if(!h.time)continue;const q=[];for(let k=a;k<=today;k=add(k,1)){const t=D(k).at?.[h.id];if(isT(t)&&on(h,k))q.push(mins(t)-mins(h.time))}if(q.length>=5){q.sort((x,y)=>x-y);const m=q[q.length>>1];if(m>=60){const n=Math.round((mins(h.time)+m)/15)*15%1440;T.push([`Ajuste o horário de “${h.name}”`,`Está marcado para ${h.time}, mas você costuma marcar perto das ${p2(n/60|0)}:${p2(n%60)}. Mudar o horário deixa a rotina mais real.`]);break}}}
 if(g.b-g.c>0&&g.b-g.c<=3&&g.c>1)T.push(['Você está perto do recorde',`Mais ${pl(g.b-g.c+1,'dia','dias')} e a sequência passa de ${g.b}.`]);
 const b=act[0];if(b&&b.z.p>=.8)T.push([`“${b.h.name}” está firme`,`${pct(b.z.p)} cumprido. Encaixe um item difícil logo depois dele para aproveitar o embalo.`]);
 return T.length?T.slice(0,6):[['Rotina equilibrada','Nenhum item, área ou dia da semana está ficando para trás neste período.']]}

/* ---------- rotina ---------- */
const when=h=>{const s=sc(h,h.start>today?h.start:today),n=s.days.length;return(h.once?'em '+br(h.once):n==7?'todos os dias':[...s.days].sort((a,b)=>a-b).join('')=='12345'?'dias úteis':[...s.days].sort((a,b)=>a-b).map(d=>W3[d]).join(', '))+(h.time?', '+h.time+(h.till?' às '+h.till:''):'')+(s.target>1?`, ${s.target} ${h.unit||'vezes'}`:'')};
function rRot(){const q=$('q').value.trim().toLowerCase(),H=habits().filter(h=>!q||h.name.toLowerCase().includes(q)),gone=h=>h.end&&h.end<=today||h.once&&h.once<today,by={};
 for(const h of H)(by[gone(h)?'~':h.cat]??=[]).push(h);
 const blk=(t,l,o)=>`<div><h2>${t}</h2>${l.map(h=>`<div class="it"><div><div class="nm">${esc(h.name)}</div><div class="sm mut">${esc(when(h))}</div></div><div class="row">${o&&!h.once?`<button id="u-${esc(h.id)}" data-back="${esc(h.id)}">Retomar</button>`:''}<button id="e-${esc(h.id)}" data-ed="${esc(h.id)}" aria-label="Editar ${esc(h.name)}">Editar</button></div></div>`).join('')}</div>`;
 $('rl').innerHTML=Object.keys(by).filter(c=>c!='~').map(c=>blk(dotH(cat(c))+' '+esc(cat(c).name),by[c])).join('')+(by['~']?blk('Encerrados',by['~'],1):'')||(q?'<p>Nenhum item com esse nome.</p>':ready?`<div class="empty"><h2>Sua rotina está vazia</h2><p>Toque para adicionar:</p>${sugH()}</div>`:'<p class="mut">Carregando…</p>');
 $('cl').innerHTML=Object.entries(cats()).filter(([,c])=>!c.gone).map(([i,c])=>`<button id="ct-${esc(i)}" data-cat="${esc(i)}">${dotH(c)}${esc(c.name)}</button>`).join('');
 $('gv').textContent=goal()+'%';if(document.activeElement!=$('goal'))$('goal').value=goal()}

/* ---------- desenho geral ---------- */
const VW={hoje:rHoje,calendario:rCal,progresso:rProg,rotina:rRot};
/* não redesenha no meio de um toque: o botão sumiria antes do clique */
let down=false,due=false;addEventListener('pointerdown',()=>down=true,true);const up=()=>setTimeout(()=>{down=false;if(due){due=false;render()}});addEventListener('pointerup',up,true);addEventListener('pointercancel',up,true);
function render(){if(down&&event?.type!='click'){due=true;return}$('sb').textContent=`hoje ${st(today).done}/${st(today).n}, sequência ${gs().c}`;const f=document.activeElement?.id;VW[vw]();if(f&&document.activeElement?.id!=f){const e=$(f);if(e&&!e.disabled)e.focus({preventScroll:true})}}
function route(first){const h=location.hash.slice(1),n=VW[h]?h:'hoje';if(n!=vw)saveNote();const ch=n!=vw;vw=n;for(const v in VW)$(v).hidden=v!=n;document.querySelectorAll('nav a').forEach(a=>a.hash=='#'+n?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));render();if(ch)scrollTo(0,0)}
addEventListener('hashchange',()=>route());
let tT;function toast(t,undo){const e=$('toast'),b=e.lastElementChild;e.firstElementChild.textContent=t;b.hidden=!undo;b.onclick=()=>{undo();e.hidden=true};e.hidden=false;clearTimeout(tT);tT=setTimeout(()=>e.hidden=true,undo?8000:4000)}

/* ---------- formulários ---------- */
let ed=null,ec=null;const nid=()=>'h'+Date.now().toString(36)+Math.random().toString(36).slice(2,7);
$('hW').innerHTML=W3.map((w,i)=>`<label>${w}<input type="checkbox" id="d${i}" value="${i}"></label>`).join('');
$('cCol').innerHTML=['Azul','Laranja','Turquesa','Amarelo','Rosa','Verde','Violeta','Vermelho'].map((n,i)=>`<label style="background:var(--c${i})"><input type="radio" name="cc" id="cc${i}" value="${i}" aria-label="${n}"></label>`).join('');
const setW=a=>W3.forEach((_,i)=>$('d'+i).checked=a.includes(i));
function rep(){const o=$('hRep').value=='o';$('hDays').hidden=o;$('hSL').textContent=o?'Dia':'Começa em';$('hNC').hidden=$('hCat').value!='+'}
$('hRep').onchange=$('hCat').onchange=rep;
function openH(h){if(!canW)return toast('Conecte-se ao banco de dados para editar a rotina.');ed=h||null;const s=h?sc(h,today<h.start?h.start:today):{days:[0,1,2,3,4,5,6],target:1};
 $('dhT').textContent=h?'Editar item':'Novo item';
 $('hCat').innerHTML=Object.entries(cats()).filter(([i,c])=>!c.gone||h?.cat==i).map(([i,c])=>`<option value="${esc(i)}">${esc(c.name)}</option>`).join('')+'<option value="+">Nova área…</option>';
 $('hName').value=h?.name||'';$('hCat').value=h?.cat&&cats()[h.cat]?h.cat:flt||'pessoal';if(!$('hCat').value)$('hCat').selectedIndex=0;$('hNewCat').value='';$('hRep').value=h?.once?'o':'w';setW(s.days);$('hTime').value=h?.time||'';$('hEnd').value=h?.till||'';$('hTgt').value=s.target||1;$('hUnit').value=h?.unit||'';$('hStart').value=h?.once||h?.start||(vw=='hoje'?day:vw=='calendario'?sel:today);$('hNote').value=h?.note||'';
 $('hErr').hidden=true;$('hStop').hidden=!h||!!h.end||!!h.once;$('hDel').hidden=$('hHelp').hidden=!h;rep();$('dh').showModal();if(!h)$('hName').focus()}
const bad=(i,t)=>{$(i).textContent=t;$(i).hidden=false};
$('fh').onsubmit=e=>{e.preventDefault();const name=$('hName').value.trim(),once=$('hRep').value=='o',days=W3.map((_,i)=>i).filter(i=>$('d'+i).checked),start=$('hStart').value,time=$('hTime').value,till=$('hEnd').value,tg=Math.round(+$('hTgt').value);
 if(!name)return bad('hErr','Dê um nome para o item.');if(!once&&!days.length)return bad('hErr','Escolha pelo menos um dia da semana.');if(!isD(start))return bad('hErr','Escolha uma data.');if(till&&!time)return bad('hErr','Preencha também o horário de início.');if(!(tg>=1&&tg<=999))return bad('hErr','A quantidade precisa ficar entre 1 e 999.');
 let c=$('hCat').value;if(c=='+'){const n=$('hNewCat').value.trim();if(!n)return bad('hErr','Dê um nome para a nova área.');c=nid();put('cats',c,{name:n,color:Object.keys(cats()).length%8},{full:1})}
 let sched;const now={from:today,days,target:tg};
 if(!ed||ed.once||once)sched=[{...now,from:start}];
 else{sched=ed.sched.map(s=>({...s}));const L=sched.at(-1),same=L.target==tg&&[...L.days].sort().join()==[...days].sort().join();
  if(!same){if(L.from>=today)Object.assign(L,{days,target:tg});else sched.push(now)}
  if(start!=ed.start){sched=sched.filter((s,i)=>i==sched.length-1||sched[i+1].from>start);sched[0].from=start}}
 const o={name,cat:c,time,till,unit:$('hUnit').value.trim(),note:$('hNote').value.trim(),start,once:once?start:null,end:once?null:ed?.end||null,sched};
 put('habits',ed?.id||nid(),o,{full:1});$('dh').close();toast(ed?'Alterações salvas.':'Item adicionado à rotina.')};
const raw=id=>{const{...o}=S.habits[id];return o};
$('hStop').onclick=()=>{const id=ed.id,o=raw(id);put('habits',id,{end:today});$('dh').close();toast('Item encerrado. O histórico continua.',()=>put('habits',id,o,{full:1}))};
$('hDel').onclick=()=>{const id=ed.id,o=raw(id);put('habits',id,null,{del:1});$('dh').close();toast('Item excluído.',()=>put('habits',id,o,{full:1}))};
function openC(id){if(!canW)return toast('Conecte-se ao banco de dados para editar as áreas.');ec=id||null;const c=id?cats()[id]:{name:'',color:Object.keys(cats()).length%8};$('dcT').textContent=id?'Editar área':'Nova área';$('cName').value=c.name;$('cc'+(c.color>=0&&c.color<8?c.color:0)).checked=true;$('cErr').hidden=true;$('cDel').hidden=!id;$('dc').showModal()}
$('nc').onclick=()=>openC();
$('fc').onsubmit=e=>{e.preventDefault();const name=$('cName').value.trim();if(!name)return bad('cErr','Dê um nome para a área.');put('cats',ec||nid(),{name,color:+document.querySelector('[name=cc]:checked').value},{full:1});$('dc').close()};
$('cDel').onclick=()=>{const id=ec;if(habits().some(h=>h.cat==id&&!h.end))return bad('cErr','Ainda há itens nesta área. Mude a área deles antes de excluir.');const c=cats()[id];put('cats',id,{name:c.name,color:c.color,gone:true},{full:1});$('dc').close();toast('Área excluída.',()=>put('cats',id,{name:c.name,color:c.color},{full:1}))};
$('goal').oninput=e=>$('gv').textContent=e.target.value+'%';$('goal').onchange=e=>put('cfg','main',{goal:+e.target.value});
$('q').oninput=()=>rRot();

/* ---------- cliques ---------- */
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const x=b.dataset,H=i=>habits().find(h=>h.id==i);
 if('new'in x)openH();else if('close'in x)b.closest('dialog').close();else if(x.pre)setW([...x.pre].map(Number));
 else if(x.day)go(x.day);else if('f'in x){flt=x.f;render()}
 else if(x.ck){const h=H(x.ck);mark(x.ck,ok(h,day)?0:sc(h,day).target||1)}else if(x.st)mark(x.h,val(H(x.h),day)+ +x.st);
 else if(x.sug){const s=SUG[x.sug];put('habits','s'+x.sug,{name:s[0],cat:s[1],time:s[2],till:'',unit:s[4],note:'',start:today,once:null,end:null,sched:[{from:today,days:[0,1,2,3,4,5,6],target:s[3]}]},{full:1});toast(s[0]+' entrou na rotina.')}
 else if(x.mood)setDay(day,{mood:D(day).mood==x.mood?null:+x.mood});
 else if(x.sel){sel=x.sel;render()}else if(x.open){day=x.open;location.hash='hoje'}else if(x.r){rng=+x.r;render()}
 else if(x.ed)openH(H(x.ed));else if(x.cat)openC(x.cat);
 else if(x.back){const h=H(x.back),s=sc(h,h.end),o=raw(x.back);/* o intervalo parado não conta como falha */put('habits',x.back,{end:null,sched:[...h.sched.filter(z=>z.from<h.end),{from:h.end,days:[],target:s.target},{from:today,days:s.days,target:s.target}].filter((z,i,A)=>!A[i+1]||A[i+1].from>z.from)});toast('Item de volta à rotina.',()=>put('habits',x.back,o,{full:1}))}});
$('prev').onclick=()=>go(add(day,-1));$('next').onclick=()=>go(add(day,1));$('goto').onclick=()=>go(today);$('off').onclick=()=>setDay(day,{off:!D(day).off});
$('cp').onclick=()=>mv(-1);$('cn').onclick=()=>mv(1);$('ct').onclick=()=>{cur=today.slice(0,7);sel=today;render()};$('cf').onchange=()=>render();
const tipOn=e=>{const t=e.target.closest?.('[data-tip]'),p=$('tip');if(!t){p.hidden=true;return}p.textContent=t.dataset.tip;p.hidden=false;const r=t.getBoundingClientRect(),w=p.offsetWidth;p.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';p.style.top=Math.max(8,r.top-p.offsetHeight-6)+'px'};
document.addEventListener('pointerover',tipOn);document.addEventListener('focusin',tipOn);addEventListener('scroll',()=>$('tip').hidden=true,true);

/* ---------- arquivos ---------- */
function save(filename,data){const u=URL.createObjectURL(new Blob([data])),a=document.createElement('a');a.href=u;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);toast('Arquivo baixado.')}
$('xj').onclick=()=>save('rotina-backup.json',JSON.stringify({app:'folhinha',saved:today,habits:S.habits,cats:S.cats,months:S.months,cfg:S.cfg},null,1));
$('xc').onclick=()=>{const q=s=>{s=String(s??'');if(/^[=+\-@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'},L=['data;item;area;horario;feito;meta;cumprido;marcado_as;anotacao'];for(let k=first();k<=today;k=add(k,1))st(k).l.forEach((h,i)=>L.push([k,h.name,cat(h.cat).name,h.time,val(h,k),sc(h,k).target,ok(h,k)?'sim':'nao',D(k).at?.[h.id]||'',i?'':D(k).note||''].map(q).join(';')));save('rotina.csv','\ufeff'+L.join('\r\n'))};
$('ics').onclick=()=>{const E=s=>String(s).replace(/\\/g,'\\\\').replace(/([;,])/g,'\\$1').replace(/\r?\n/g,'\\n'),fold=l=>{let o='',n=0;for(const c of l){const b=new TextEncoder().encode(c).length;if(n+b>73){o+='\r\n ';n=1}o+=c;n+=b}return o},BY=['SU','MO','TU','WE','TH','FR','SA'],c=s=>s.replace(/[-:]/g,''),L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Folhinha da rotina//PT','CALSCALE:GREGORIAN'];let n=0;
 for(const h of habits()){if(!h.time||h.end||h.once&&h.once<today)continue;let k=h.once||(h.start>today?h.start:today);const s=sc(h,k);if(!h.once){if(!s.days.length)continue;while(!s.days.includes(dow(k)))k=add(k,1)}n++;
  let e=k,t=h.till;if(!t){const m=mins(h.time)+15;t=p2((m/60|0)%24)+':'+p2(m%60);if(m>=1440)e=add(k,1)}else if(t<=h.time)e=add(k,1);
  L.push('BEGIN:VEVENT','UID:'+h.id+'@folhinha-rotina','DTSTAMP:'+new Date().toISOString().replace(/[-:]|\.\d+/g,''),'DTSTART:'+c(k)+'T'+c(h.time)+'00','DTEND:'+c(e)+'T'+c(t)+'00');if(!h.once)L.push('RRULE:FREQ=WEEKLY;BYDAY='+s.days.map(d=>BY[d]).join(','));L.push('SUMMARY:'+E(h.name));if(h.note)L.push('DESCRIPTION:'+E(h.note));L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+E(h.name),'TRIGGER:PT0M','END:VALARM','END:VEVENT')}
 if(!n)return toast('Coloque horário em pelo menos um item primeiro.');L.push('END:VCALENDAR');save('rotina.ics',L.map(fold).join('\r\n')+'\r\n')};
$('ij').onclick=()=>$('fj').click();
$('fj').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let j;try{j=JSON.parse(await f.text());if(j.app!='folhinha'||!j.habits)throw 0}catch{return toast('Este arquivo não é um backup da sua rotina.')}
 if(!canW)return toast('Sem conexão com o banco de dados.');const okI=i=>/^[\w-]{1,60}$/.test(i);let n=0;
 for(const[i,h]of Object.entries(j.habits))if(okI(i)&&h&&typeof h.name=='string'&&isD(h.start)&&Array.isArray(h.sched)&&h.sched.length&&h.sched.every(s=>s&&isD(s.from)&&Array.isArray(s.days))){put('habits',i,h,{full:1});n++}
 for(const[i,c]of Object.entries(j.cats||{}))if(okI(i)&&c&&typeof c.name=='string')put('cats',i,{name:c.name,color:+c.color||0,gone:!!c.gone},{full:1});
 for(const[i,m]of Object.entries(j.months||{}))if(/^\d{4}-\d\d$/.test(i)&&m?.d&&typeof m.d=='object')put('months',i,{d:m.d});
 if(j.cfg?.main?.goal>=10)put('cfg','main',{goal:Math.min(100,+j.cfg.main.goal)});toast(pl(n,'item restaurado','itens restaurados')+'.')};

/* vira o dia sozinho e atualiza "próximo/atrasado" */
let lm=nowT();setInterval(()=>{const t=nowT(),k=key(new Date);if(t==lm)return;lm=t;if(k!=today){saveNote();if(day==today)day=k;if(sel==today)sel=k;if(cur==today.slice(0,7))cur=k.slice(0,7);today=k;memo={};render()}else if(vw=='hoje'&&!document.querySelector('dialog[open]'))render()},5000);

addEventListener('beforeunload',e=>{saveNote();if(Object.keys(pend).length)e.preventDefault()});
window.iniciarApp=()=>{route();boot()};
}
