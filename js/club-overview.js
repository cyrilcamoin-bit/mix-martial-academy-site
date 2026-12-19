(() => {
  'use strict';
  const el=id=>document.getElementById(id);
  const panel=el('club-overview');
  if(!panel)return;
  const txt=id=>el(id)?.textContent.trim() || '';
  const unlocked=()=>document.body.classList.contains('admin-club-unlocked');
  const ready={};
  let started=false,expired=false;
  function paint(){
    if(!unlocked()){panel.hidden=true;return;}
    panel.hidden=false;
    const show=(key,value,line,warn=false)=>{
      let card=el('ov-'+key);
      card.querySelector('strong').textContent=value||'—';
      card.querySelector('small').textContent=line;
      card.classList.toggle('needs-review',warn);
    };
    const total=txt('members-count-total');
    if(ready.members && /^\d+$/.test(total)){
      show('adherents',total,['Enfants','Ados','Adultes'].map(k=>k+' '+txt('members-count-'+k.toLowerCase())).join(' · '));
    }else show('adherents',null,expired?'Ouvrir le listing pour vérifier':'Consultation de HelloAsso…');
    const stats=[...el('certificates-admin-stats').querySelectorAll('strong')].map(e=>e.textContent);
    if(stats.length===3&&!el('certificates-admin-panel')?.hidden)show('certificats',stats[2],stats[1]+' reçus sur '+stats[0],Number(stats[2])>0);
    else show('certificats',null,expired?'Ouvrir les certificats pour vérifier':'Vérification en cours…');
    const pay=txt('payments-refused-status');
    if(ready.refused && /actuellement sur la campagne/i.test(pay))
      show('paiements',txt('payments-refused-count'),txt('payments-refused-total')+' concernés',Number(txt('payments-refused-count'))>0);
    else show('paiements',null,expired||/impossible|expiré/i.test(pay)?'Ouvrir les échéances pour vérifier':'Consultation de HelloAsso…');
    if(ready.aids){
      const rest=txt('metric-remaining');
      show('aides',rest,txt('metric-count')+' demandes · '+txt('metric-refunded')+' remboursés',parseFloat(rest.replace(/\s/g,''))>0);
    }else show('aides',null,'Ouvrir les aides pour vérifier');
  }
  const metrics=['members-count-total','members-status','payments-refused-count','payments-refused-status','certificates-admin-stats','metric-count','metric-remaining','metric-refunded','admin-message'];
  const obs=new MutationObserver(changes=>{
    for(const c of changes){
      const id=c.target.id;
      if(id==='members-count-total')ready.members=true;
      if(id==='members-status'&&/impossible|erreur|expiré/i.test(txt(id)))ready.members=false;
      if(id==='payments-refused-count')ready.refused=true;
      if(id==='metric-count'||id==='metric-remaining')ready.aids=true;
    }
    paint();
  });
  metrics.forEach(id=>{if(el(id))obs.observe(el(id),{childList:true,subtree:true,characterData:true})});
  function start(){
    if(!unlocked()||started){paint();return}
    started=true;
    el('ov-time').textContent='Session ouverte à '+new Date().toLocaleTimeString('fr-FR',{hour:'2-digit',minute:'2-digit'});
    paint();
    document.dispatchEvent(new Event('club:overview'));
    setTimeout(()=>{expired=true;paint()},15000);
  }
  panel.querySelectorAll('[data-go]').forEach(card=>card.addEventListener('click',()=>{
    if(unlocked())document.querySelector('.admin-club-tab[data-admin-view="'+card.dataset.go+'"]')?.click();
  }));
  new MutationObserver(start).observe(document.body,{attributes:true,attributeFilter:['class']});
  start();
})();