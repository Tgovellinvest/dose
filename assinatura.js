// ================= DOSE · v8.34 — Assinatura da semana (protótipo aprovado no DOSE Studio) =================
// Uma linha por dia (seg a dom). Barra grossa = treino (min). Barras finas = refeições registradas no diário.
// Só dado que o app já tem: S.logs (dur), S.cardio e S.bjj (min), S.diario (data, per, k). Sem sono, sem pontuação, sem comparação.
// Largura das barras é relativa à própria semana (maior treino e maior refeição). Um ember por tela: o dia de hoje.
(function(){
const V=window.VIEWS, A=window.AFTER; if(!V||!V.progresso) return;
const DN=["SEG","TER","QUA","QUI","SEX","SÁB","DOM"];
function css(){ if(document.getElementById('assCss')) return; const s=document.createElement('style'); s.id='assCss'; s.textContent=`
.ass{margin-top:22px;border-top:1px solid var(--line)}
.ass-row{display:grid;grid-template-columns:38px 1fr 44px;align-items:center;gap:10px;padding:13px 0;border-bottom:1px solid var(--line)}
.ass-d{font:700 14px "Archivo Narrow",sans-serif;letter-spacing:.1em;color:var(--tx2)}
.ass-bars{display:flex;flex-direction:column;gap:5px;min-height:3px}
.ass-b{height:3px;background:var(--tx);transform-origin:left;transform:scaleX(0);opacity:.9}
.ass-b.t{height:14px}
.ass-n{font:700 18px "Archivo Narrow",sans-serif;text-align:right;font-variant-numeric:tabular-nums}
.ass-row.hoje .ass-d,.ass-row.hoje .ass-n{color:var(--ember)}
.ass-row.hoje .ass-b{background:var(--ember);opacity:1}
.ass-row.fut{opacity:.5}
.ass.go .ass-b{animation:assG 400ms cubic-bezier(.16,1,.3,1) forwards;animation-delay:calc(var(--r)*60ms + var(--k)*40ms)}
@keyframes assG{to{transform:scaleX(var(--w))}}
.ass-leg{display:flex;gap:18px;margin-top:20px;font-size:12px;color:var(--tx2);align-items:center}
.ass-leg span{display:flex;gap:8px;align-items:center}
.ass-leg i{display:block;background:var(--tx);width:22px}
@media (prefers-reduced-motion:reduce){.ass-b{animation:none!important;transform:scaleX(var(--w))}}`; document.head.appendChild(s); }

function dados(){
  const ini=new Date(semanaIni()+'T12:00:00'), hoje=today(), dias=[];
  for(let i=0;i<7;i++){ const x=new Date(ini); x.setDate(x.getDate()+i); const d=x.ymd();
    const lg=(S.logs||[]).filter(l=>l.data===d), cd=(S.cardio||[]).filter(l=>l.data===d), bj=(S.bjj||[]).filter(l=>l.data===d);
    const fez=lg.length+cd.length+bj.length>0;
    const N=v=>Number(v)||0; const min=Math.round(lg.reduce((a,l)=>a+N(l.dur),0)+cd.reduce((a,l)=>a+N(l.min),0)+bj.reduce((a,l)=>a+N(l.min),0));
    const por={}; (S.diario||[]).filter(e=>e.data===d).forEach(e=>{ const p=e.per||'almoco'; por[p]=(por[p]||0)+(Number(e.k)||0); });
    const ordem=['cafe','almoco','lanche','jantar','ceia'];
    const ref=ordem.filter(p=>por[p]>0).map(p=>por[p]);
    dias.push({n:DN[i],d,fez,min,ref,hoje:d===hoje,fut:d>hoje}); }
  return dias; }

V.assinatura=()=>{ css(); const dias=dados();
  const maxT=Math.max(30,...dias.map(x=>x.min)), maxR=Math.max(1,...dias.flatMap(x=>x.ref));
  const tem=dias.some(x=>x.fez||x.ref.length);
  const linhas=dias.map((x,r)=>{ let k=0, b='';
    if(x.fez) b+=`<div class="ass-b t" style="--w:${x.min?Math.max(.06,Math.min(x.min/maxT,1)).toFixed(2):'.06'};--r:${r};--k:${k++}"></div>`;
    x.ref.forEach(v=>{ b+=`<div class="ass-b" style="--w:${Math.max(.06,v/maxR).toFixed(2)};--r:${r};--k:${k++}"></div>`; });
    return `<div class="ass-row${x.hoje?' hoje':''}${x.fut?' fut':''}" role="text" aria-label="${x.n}: ${x.fez?(x.min?'treino '+x.min+' min':'treino'):'sem treino'}, ${x.ref.length} ${x.ref.length===1?'refeição registrada':'refeições registradas'}"><div class="ass-d">${x.n}</div><div class="ass-bars">${b}</div><div class="ass-n">${x.fez&&x.min?x.min:'—'}</div></div>`; }).join('');
  return `<div class="eyebrow">Semana</div><h1 class="sec">Sua assinatura.</h1>
  <p class="small" style="max-width:320px">Cada linha é um dia. A barra grossa é o treino, em minutos. As finas são as refeições registradas no diário, com o comprimento pela energia (kcal) de cada refeição.</p>
  ${tem?`<div class="ass" id="assSig">${linhas}</div>
  <div class="ass-leg"><span><i style="height:12px"></i>treino</span><span><i style="height:3px"></i>refeição</span></div>
  <p class="tiny" style="margin-top:14px">O comprimento de cada barra é relativo à sua própria semana. Treino sem duração registrada aparece como traço curto e “—”. Sem pontuação e sem comparação com outras pessoas.</p>`
  :`<p class="serif" style="margin-top:22px">Ainda sem dado nesta semana. <i>Termine um treino ou registre uma refeição e a assinatura começa a se desenhar.</i></p>`}
  <p class="tiny" style="margin-top:20px;letter-spacing:.12em;text-transform:uppercase">Vida na dose.</p>`; };

A.assinatura=()=>{ const el=document.getElementById('assSig'); if(el) requestAnimationFrame(()=>requestAnimationFrame(()=>el.classList.add('go'))); };

const SEG=/<div class="seg"[^>]*>[^]*?<\/div>/;
const BTN=on=>`<button class="${on?'on':''}" onclick="go('progresso',{t:'assinatura'})">Semana</button>`;
const _p=V.progresso; V.progresso=(p)=>{ const t=(p&&p.t)||'painel';
  if(t==='assinatura'){ setTitle('Assinatura'); const m=_p({t:'painel'}).match(SEG); let seg='';
    if(m) seg=m[0].replace(/class="on"/g,'class=""').replace(/<\/div>$/,BTN(true)+'</div>');
    return seg+V.assinatura(); }
  return _p(p).replace(SEG,m=>m.replace(/<\/div>$/,BTN(false)+'</div>')); };
const _A=A.progresso; A.progresso=(p)=>{ if(p&&p.t==='assinatura') return A.assinatura(); if(_A) return _A(p); };
})();
