// ================= DOSE · aviso de "nuvem fora" =================
// Quando a conta está ligada e o Supabase não responde (projeto pausado, sem rede, 5xx),
// mostra um aviso curto. Os registros continuam no aparelho e a sincronização é tentada de novo.
// Não envia nada novo a lugar nenhum: só observa as chamadas que o cloud.js já faz.
(function(){
const C=window.CLOUD; if(!C) return;
const RE=/not accessible|unavailable|bad gateway|gateway|timeout|timed out|failed to fetch|networkerror|load failed|network request failed|upstream|5\d\d\b/i;
const foraErr=e=>!!e&&(e instanceof TypeError||RE.test(String(e.message||e)));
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
function tenta(){ if(!C.user()||!navigator.onLine) return; C.empurrar().catch(()=>{}); }
['empurrar','puxar'].forEach(n=>{ const f=C[n]; C[n]=async function(){ try{ const r=await f.apply(this,arguments); marcaOk(); return r; }catch(e){ if(foraErr(e)) marcaFora(); throw e; } }; });
window.addEventListener('online',tenta);
document.addEventListener('visibilitychange',()=>{ if(!document.hidden&&fora) tenta(); });
})();
