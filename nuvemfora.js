// ================= DOSE · aviso de "nuvem fora" =================
// Quando a conta está ligada e o Supabase não responde (projeto pausado, sem rede, 5xx),
// mostra um aviso curto. Os registros continuam no aparelho e a sincronização é tentada de novo.
// Não envia nada novo a lugar nenhum: só observa as chamadas que o cloud.js já faz.
(function(){
const C=window.CLOUD; if(!C) return;
// Classifica "nuvem fora" na origem, pelo fetch: falha de rede (TypeError) ou status 5xx do Supabase.
// Não depende do texto da mensagem de erro.
const HOST='typfaauucqkztdhmbhqb.supabase.co'; let ultimaFalha=0;
const f0=window.fetch;
window.fetch=function(u){ const url=String(u&&u.url||u||''); const nosso=url.indexOf(HOST)>-1;
  const p=f0.apply(this,arguments); if(!nosso) return p;
  return p.then(r=>{ if(r.status>=500) ultimaFalha=Date.now(); return r; },e=>{ ultimaFalha=Date.now(); throw e; }); };
const foraDesde=t0=>ultimaFalha>=t0;
let fora=false, fechado=false, timer=null;
window.NUVEM_FORA=false;
function el(){ let b=document.getElementById('nuvemfora'); if(b) return b;
  b=document.createElement('div'); b.id='nuvemfora'; b.setAttribute('role','status'); b.className='hidden';
  b.innerHTML='<span>A nuvem está fora do ar. Seus registros ficam neste aparelho e sincronizam sozinhos quando ela voltar.</span><button type="button" aria-label="Fechar aviso">Ok</button>';
  b.querySelector('button').onclick=()=>{ fechado=true; mostra(); };
  document.body.appendChild(b); return b; }
function mostra(){ const b=el(); b.classList.toggle('hidden',!(fora&&!fechado&&C.user())); }
function marcaFora(){ if(!fora){ fora=true; fechado=false; window.NUVEM_FORA=true; }
  mostra(); if(!timer) timer=setInterval(tenta,60000); }
function marcaOk(){ if(!fora) return; fora=false; fechado=false; window.NUVEM_FORA=false; clearInterval(timer); timer=null; mostra(); }
let emCurso=false;
function tenta(){ if(emCurso||!C.user()||!navigator.onLine) return; emCurso=true; C.empurrar().catch(()=>{}).finally(()=>{ emCurso=false; }); }
['empurrar','puxar'].forEach(n=>{ const f=C[n]; C[n]=async function(){ const t0=Date.now(); try{ const r=await f.apply(this,arguments); marcaOk(); return r; }catch(e){ if(foraDesde(t0)) marcaFora(); throw e; } }; });
window.addEventListener('online',tenta);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&fora) tenta(); });
})();
