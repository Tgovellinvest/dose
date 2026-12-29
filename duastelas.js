// ================= DOSE · v8.27 — número monumental e partitura do dia (protótipos aprovados pelo Tiago) =================
// #foco: o exercício da vez em números grandes, sobre o mesmo rascunho da tela de sessão.
// #partitura: o dia em uma linha, só com o que a pessoa informou. Sem horário informado, nada é posicionado.
(function(){
const V=window.VIEWS, A=window.AFTER;
const reduz=()=>window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
const fmt=v=>v==null?'—':String(Math.round(v*10)/10).replace('.',',');

// ---------- número monumental ----------
const porTempo=r=>/\d\s*(s|seg|min|m|km)\b|["'’”]/i.test(String(r||''));
const pisoDe=r=>{ if(porTempo(r)) return null; return parseInt(String(r||'').replace(/\/.*$/,''))||null; };
function dados(sessao,i){ const pr=programa(); const s=pr&&Object.prototype.hasOwnProperty.call(pr.sessoes,sessao)?pr.sessoes[sessao]:null; if(!s||!s.slots.length) return null;
  i=Math.max(0,Math.min(s.slots.length-1,i|0)); const sl=s.slots[i]; const e=resolveEx(sl.ex); const un=unDe(e.id); const f=un==='placa'?'placas':'peso';
  const draft=S._draft&&S._draft.sessao===sessao&&S._draft.programa===pr.id?S._draft:null;
  const sug=sugestaoCarga(e.id,sl.reps);
  const sets=Array.from({length:sl.sets},(_,k)=>{ const d=draft?draft.sets.find(x=>x.ex===e.id&&x.set===k):null; return d||{ex:e.id,set:k}; });
  const vez=sets.findIndex(x=>!x.done); const k=vez<0?sl.sets-1:vez; const ult=ultSet(e.id,k); const last=S.pesos[e.id];
  // mesma ordem da tela de sessão: rascunho, coach, última vez. Quando o coach manda subir, já vem a carga nova.
  let carga=sets[k][f];
  if(carga==null&&sug&&sug.up&&f==='peso'&&last&&last.peso>0) carga=Math.round((last.peso+2.5)*2)/2;
  if(carga==null) carga=(sug&&sug[f])??(ult?ult[f]:null)??null;
  let reps=sets[k].reps; if(reps==null) reps=porTempo(sl.reps)?null:((sug&&sug.up)?pisoDe(sl.reps):((ult&&ult.reps)||null));
  return {pr,s,sl,e,un,f,i,sets,vez,k,sug,carga,reps,n:s.slots.length}; }
function blocos(d){ return d.sets.map((x,k)=>`<div class="mn-ser${x.done?' feita':''}${k===d.vez?' agora':''}"><b>S${k+1}${x.done?' · feita':k===d.vez?' · agora':''}</b><span>${x.done?(x.reps??'✓'):'—'}</span></div>`).join(''); }
const tam=v=>{ const n=fmt(v).length; return n<=2?208:n===3?170:n===4?132:108; };

V.foco=(p)=>{ setTitle("Treino"); const d=dados(p.s,+p.i||0); if(!d) return V.treino({});
  const volta=`go('sessao',{s:'${p.s}'})`; const temReps=!porTempo(d.sl.reps);
  const passo=(tipo,dir,rot)=>`<button type="button" aria-label="${rot}" onclick="mnAjusta('${p.s}',${d.i},'${tipo}',${dir})">${dir<0?'−':'+'}</button>`;
  return `<div class="mn">
  <div class="mn-nav"><button class="btn sm ghost" onclick="${volta}">‹ Sessão</button></div>
  <div class="mn-kick">Exercício ${d.i+1} de ${d.n}</div><h1 class="mn-tit">${esc(d.e.nome)}</h1>
  <div class="mn-carga"><span class="mn-big" id="mnCarga" style="font-size:${tam(d.carga)}px">${fmt(d.carga)}</span><span class="mn-un">${d.un==='placa'?'placas':'kg'}</span>
    <div class="mn-aj"><span>Carga de hoje</span>${passo('carga',-1,'Menos carga')}${passo('carga',1,'Mais carga')}</div></div>
  <div class="mn-row">
    <div class="mn-blk"><span class="mn-med">${d.sl.sets}</span><span class="mn-lab">séries</span></div>
    <div class="mn-blk"><span class="mn-med${temReps?'':' txt'}" id="mnReps">${temReps?(d.reps??'—'):esc(String(d.sl.reps))}</span><span class="mn-lab">${temReps?`repetições · faixa ${esc(String(d.sl.reps))}`:'por série'}</span>
      ${temReps?`<div class="mn-aj">${passo('reps',-1,'Menos repetições')}${passo('reps',1,'Mais repetições')}</div>`:''}</div>
  </div>
  <div class="mn-series" id="mnSeries">${blocos(d)}</div>
  ${d.sug?`<p class="mn-nota">${esc(d.sug.txt)}</p>`:`<p class="mn-nota">Primeira vez neste exercício. Ajuste a carga antes de marcar.</p>`}
  <div class="mn-acoes"><div id="timerCard" class="mn-timer"><span class="mn-frase" id="mnFrase">${d.vez<0?`${d.sl.sets} de ${d.sl.sets} séries feitas`:`Série ${d.vez+1} de ${d.sl.sets}${!temReps?` · ${esc(String(d.sl.reps))}`:d.reps!=null?` · ${d.reps} ${d.reps===1?'repetição':'repetições'}`:''}`}</span><span class="mn-desc"><span id="timerVal" class="timer">00:00</span><small>descanso</small></span></div>
  ${d.vez>=0?`<button class="btn mn-feita" id="mnBtn" onclick="mnFeita('${p.s}',${d.i})">Série feita</button>`
    :`<button class="btn mn-feita" onclick="${d.i+1<d.n?`go('foco',{s:'${p.s}',i:${d.i+1}})`:volta}">${d.i+1<d.n?'Próximo exercício':'Voltar e finalizar'}</button>`}
  <div class="mn-pe"><button class="btn sm ghost" ${d.i===0?'disabled':''} onclick="go('foco',{s:'${p.s}',i:${d.i-1}})">‹ Anterior</button>
    ${d.sets.some(x=>x.done)?`<button class="btn sm ghost" onclick="mnDesfaz('${p.s}',${d.i})">Desfazer série</button>`:'<span></span>'}
    <button class="btn sm ghost" ${d.i+1>=d.n?'disabled':''} onclick="go('foco',{s:'${p.s}',i:${d.i+1}})">Próximo ›</button></div></div></div>`; };

function redesenha(){ const y=window.scrollY; route(); window.scrollTo(0,y); }
function rascunho(sessao,d){ return S._draft&&S._draft.sessao===sessao&&S._draft.programa===d.pr.id?S._draft:null; }
function gravar(sessao,d,mudados){ const velho=rascunho(sessao,d);
  const sets=velho?velho.sets.filter(x=>!mudados.some(m=>m.ex===x.ex&&m.set===x.set)):[]; sets.push(...mudados);
  const ini=(velho&&velho.ini)||(sets.some(x=>x.done)?Date.now():null); S._draft={programa:d.pr.id,sessao,sets,ini}; save(); }
const base=(d,k)=>Object.assign({reps:null,rir:null,done:false},d.sets[k],{ex:d.e.id,set:k});
window.mnAjusta=(sessao,i,tipo,dir)=>{ const d=dados(sessao,i); if(!d) return; const set=base(d,d.k);
  if(tipo==='carga') set[d.f]=Math.max(0,Math.round(((d.carga||0)+dir*(d.un==='placa'?1:2.5))*2)/2);
  else set.reps=d.reps==null?(pisoDe(d.sl.reps)||1):Math.max(1,d.reps+dir);
  gravar(sessao,d,[set]); redesenha(); };
let trava=0;
window.mnFeita=(sessao,i)=>{ if(Date.now()<trava) return; const d=dados(sessao,i); if(!d||d.vez<0) return;
  if(d.reps==null&&!porTempo(d.sl.reps)) return toast('Informe as repetições no botão +');
  trava=Date.now()+500;
  const set=base(d,d.vez); set.reps=d.reps??null; set.done=true; set[d.f]=d.carga;
  // carga e repetições passam para as séries seguintes que ainda não têm valor, sem marcar nada
  const mudados=[set]; let resta=false;
  d.sets.forEach((x,k)=>{ if(k===d.vez||x.done) return; resta=true; const o=base(d,k); if(o[d.f]==null) o[d.f]=d.carga; if(o.reps==null) o.reps=d.reps??null; mudados.push(o); });
  gravar(sessao,d,mudados); if(resta) startTimer(parseRest(d.sl.rest||'90 s'));
  if(navigator.vibrate) try{ navigator.vibrate(20); }catch(e){}
  redesenha(); };
window.mnDesfaz=(sessao,i)=>{ const d=dados(sessao,i); if(!d) return; const feitas=d.sets.filter(x=>x.done); const u=feitas[feitas.length-1]; if(!u) return;
  trava=0; gravar(sessao,d,[Object.assign({},u,{done:false})]); redesenha(); };

let visto='';
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible'&&/^#foco/.test(location.hash)&&window.manterTela) manterTela(true); });
A.foco=(p)=>{ window.manterTela&&manterTela(true); const el=document.getElementById('mnCarga'); const k=`${p.s}|${p.i||0}`; if(!el||visto===k||reduz()){ visto=k; return; } visto=k;
  const d=dados(p.s,+p.i||0); if(!d||d.carga==null) return; document.querySelector('.mn').classList.add('entra');
  const t0=performance.now(); const f=t=>{ if(!el.isConnected) return; const q=Math.min(1,(t-t0)/900), e=1-Math.pow(1-q,4); el.textContent=q<1?String(Math.round(d.carga*e)):fmt(d.carga); if(q<1) requestAnimationFrame(f); }; requestAnimationFrame(f); };

// entrada pela sessão
const _ses=V.sessao; V.sessao=(p)=>{ const h=_ses(p); if(!/class="set-row"/.test(h)) return h;
  const pr=programa(), s=pr.sessoes[p.s]; if(!s) return h; const draft=S._draft&&S._draft.sessao===p.s&&S._draft.programa===pr.id?S._draft:null;
  let ini=s.slots.findIndex(sl=>{ const id=resolveEx(sl.ex).id; return !draft||draft.sets.filter(x=>x.ex===id&&x.done).length<sl.sets; }); if(ini<0) ini=0;
  const bt=`<button class="btn sec mn-entra" onclick="go('foco',{s:'${p.s}',i:${ini}})">Treinar em números grandes</button>`;
  const at=h.indexOf('<details><summary>Aquecimento'); return at>=0?h.slice(0,at)+bt+h.slice(at):h; };

// ---------- partitura do dia ----------
const PX=80;
const horaDe=t=>{ const m=String(t||'').trim().match(/^([01]?\d|2[0-3])\s*(?:[:h]\s*([0-5]\d)?)?$/i); return m?(+m[1])+(+(m[2]||0))/60:null; };
const hhmm=h=>{ const m=Math.round(h*60); return String(Math.floor(m/60)%24).padStart(2,'0')+'h'+String(m%60).padStart(2,'0'); };
const DIA={dom:'Domingo',seg:'Segunda',ter:'Terça',qua:'Quarta',qui:'Quinta',sex:'Sexta',sab:'Sábado'};

function doDia(){ const hoje=today(); const dt=S.dieta&&S.dieta.ativa!==false?S.dieta:null; const ck=(S.dietaChecks||{})[hoje]||[];
  const refs=dt?dt.refeicoes:[]; const eventos=[], soltos=[];
  refs.forEach(r=>{ const h=horaDe(r.hora); const x={tipo:'ref',nome:r.nome,h,feito:ck.includes(r.id)}; (h==null?soltos:eventos).push(x); });
  const pl=planoHoje(); const log=(S.logs||[]).filter(l=>l.data===hoje); const d=S._draft;
  const ini=d&&d.ini&&new Date(d.ini).ymd()===hoje?new Date(d.ini):null;
  let treino=null;
  if(log.length) treino={tipo:'tr',nome:log[log.length-1].nome,h:null,feito:true};
  else if(ini){ const s=((programa().id===d.programa?programa():(window.PROGRAMS||{})[d.programa])||{sessoes:{}}).sessoes[d.sessao]; treino={tipo:'tr',nome:s?s.nome:'Treino',h:ini.getHours()+ini.getMinutes()/60,feito:false}; }
  else if(pl.sessao) treino={tipo:'tr',nome:pl.sessao.nome,h:null,feito:false};
  if(treino) (treino.h==null?soltos:eventos).push(treino);
  const feitosEsp=(S.bjj||[]).filter(b=>b.data===hoje).concat((S.cardio||[]).filter(c=>c.data===hoje));
  feitosEsp.forEach(b=>soltos.push({tipo:'esp',nome:b.tipo||b.esporte||'Cardio',h:null,feito:true}));
  // só o esporte que a pessoa marcou para este dia no perfil (nunca o do programa padrão)
  if(!feitosEsp.length) Object.entries(S.perfil.esportes||{}).filter(([,dias])=>(dias||[]).includes(diaSemana())).forEach(([k])=>soltos.push({tipo:'esp',nome:((window.SPORTS||[]).find(s=>s.id===k)||{}).nome||k,h:null,feito:false}));
  return {pl,refs,eventos:eventos.sort((a,b)=>a.h-b.h),soltos,treino,temDieta:!!dt}; }

function pauta(ev,agora){ const hs=ev.map(e=>e.h).concat(agora);
  let a=Math.max(0,Math.floor(Math.min(...hs))-1), b=Math.min(24,Math.ceil(Math.max(...hs))+2); while(b-a<8){ if(b<24) b++; else a--; }
  const x=h=>Math.round((h-a)*PX); let o=''; for(let t=a;t<=b;t+=2) o+=`<span class="pt-h" style="left:${x(t)}px">${String(t%24).padStart(2,'0')}h</span><i class="pt-g" style="left:${x(t)}px"></i>`;
  // refeições próximas descem para a linha de baixo, para não ficar uma sobre a outra
  const fim=[]; let linhas=1; const itens=ev.filter(e=>e.tipo==='ref').map((e,i)=>{ const left=x(e.h); let l=fim.findIndex(v=>v<=left); if(l<0) l=fim.length; fim[l]=left+88; linhas=Math.max(linhas,l+1); return {e,i,left,l}; });
  o+=itens.map(({e,i,left,l})=>`<div class="pt-ev pt-ref${e.feito?' feito':''}" style="left:${left}px;top:${42+l*52}px;animation-delay:${i*60}ms"><b>${hhmm(e.h)}</b><span>${esc(e.nome)}</span></div>`).join('');
  const topoTr=42+linhas*52+24;
  o+=ev.filter(e=>e.tipo==='tr').map(e=>`<div class="pt-ev pt-tr" style="left:${x(e.h)}px;top:${topoTr}px"><b>${esc(e.nome)}</b><span>começou ${hhmm(e.h)}</span></div>`).join('');
  const temTr=ev.some(e=>e.tipo==='tr');
  o+=`<i class="pt-agora" style="left:${x(agora)}px"><em>${hhmm(agora)}</em></i>`;
  return `<div class="pt-score" id="ptScore" data-x="${x(agora)}" tabindex="0" role="group" aria-label="Linha do dia"><div class="pt-palco" style="width:${x(b)+90}px;height:${temTr?topoTr+74:42+linhas*52+8}px">${o}</div></div>`; }

V.partitura=()=>{ setTitle("Hoje"); const q=doDia(); const n=new Date(); const agora=n.getHours()+n.getMinutes()/60;
  const comHora=q.eventos.length>0; const nRef=q.refs.length, fRef=q.eventos.concat(q.soltos).filter(e=>e.tipo==='ref'&&e.feito).length;
  const rot={ref:'Refeição',tr:'Treino',esp:'Esporte'};
  return `<div class="pt">
  <div class="mn-nav"><button class="btn sm ghost" onclick="go('hoje')">‹ Hoje</button></div>
  <div class="mn-kick">${DIA[diaSemana()]||'Hoje'} · o dia em uma linha</div><h1 class="mn-tit">Tá na dose?</h1>
  ${comHora?pauta(q.eventos,agora):''}
  ${q.soltos.length?`<div class="eyebrow pt-sub">Hoje, sem horário</div><div class="pt-soltos">${q.soltos.map(e=>`<div class="pt-solto"><span>${rot[e.tipo]}</span><b>${esc(e.nome)}</b>${e.feito?'<i>feito</i>':'<i class="falta">a fazer</i>'}</div>`).join('')}</div>`:''}
  ${!q.temDieta?`<div class="card"><b>Seu dia ainda não tem refeições</b><p class="small">Importe a dieta que o seu nutricionista passou e informe a hora de cada refeição.</p><button class="btn sm sec" onclick="go('nutricao',{t:'dieta'})">Abrir minha dieta</button></div>`
    :q.refs.some(r=>horaDe(r.hora)==null)?`<p class="mn-nota">Para a refeição aparecer na linha, informe a hora dela na sua dieta.</p><button class="btn sm sec" onclick="go('nutricao',{t:'dieta'})">Abrir minha dieta</button>`:''}
  <div class="pt-res">
    ${nRef?`<div><span>${fRef}<small> de ${nRef}</small></span><b>refeições feitas</b></div>`:''}
    <div><span class="txt">${q.treino?(q.treino.feito?'Feito':'A fazer'):'Sem treino'}</span><b>treino de força</b></div>
  </div></div>`; };
A.partitura=()=>{ const s=document.getElementById('ptScore'); if(s) s.scrollLeft=Math.max(0,+s.dataset.x-230); };

const _hoje=V.hoje; V.hoje=(p)=>{ const html=_hoje(p);
  const bt=`<button class="btn sec pt-entra" onclick="go('partitura')">Ver o dia em uma linha</button>`;
  return html.includes('<div class="quick">')?html.replace('<div class="quick">',bt+'<div class="quick">'):html+bt; };
})();
