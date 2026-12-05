const el=id=>document.getElementById(id);
const route='/api/lunavia/admin/';
let offset=0;
const notice=text=>{el('community-status').textContent=text;};
async function request(action,data){
 const upload=data instanceof FormData;
 const response=await fetch(route+action,data===undefined?{cache:'no-store'}:{
  method:'POST',headers:upload?{}:{'Content-Type':'application/json'},body:upload?data:JSON.stringify(data)
 });
 const json=await response.json();if(!response.ok)throw Error(json.error||'Échec de la demande.');return json;
}
function showItems(host,items,kind){
 host.replaceChildren();
 if(!items.length){host.textContent=kind==='review'?'Aucun avis sur cette page.':'Aucun média sur cette page.';return;}
 const labels={pending:'À relire',published:'Publié',hidden:'Masqué'};
 for(const item of items){
  const card=document.createElement('article');card.className='mod-item';
  const title=document.createElement('strong');title.dir='auto';
  title.textContent=kind==='review'?item.name+' · '+item.rating+'/5':item.fr;
  const line=document.createElement('p');line.dir='auto';line.textContent=kind==='review'?item.comment:item.ar;
  const badge=document.createElement('small');badge.textContent=labels[item.status];
  card.append(title,line,badge);
  if(kind==='media'&&item.status==='published'){
   const view=document.createElement('a');view.textContent='Ouvrir le média';view.href='/api/lunavia/media/'+item.id;view.target='_blank';view.rel='noopener';card.append(view);
  }
  for(const [status,label] of [['published','Publier'],['hidden','Masquer']]){
   if(status===item.status)continue;
   const button=document.createElement('button');button.type='button';button.textContent=label;
   button.onclick=async()=>{button.disabled=true;try{await request(kind+'-status',{id:item.id,status});await load();notice('Visibilité mise à jour.');}catch(e){notice(e.message);}finally{button.disabled=false;}};
   card.append(button);
  }
  host.append(card);
 }
}
async function load(initial=false){
 const data=await request('community?offset='+offset);
 showItems(el('review-list'),data.reviews,'review');showItems(el('media-list'),data.media,'media');
 el('community-prev').disabled=!offset;el('community-next').disabled=!data.hasMore;
 if(initial)el('social-form').elements.instagram.value=data.instagram;
}
for(const [id,direction] of [['community-prev',-1],['community-next',1]]){
 el(id).onclick=async()=>{offset=Math.max(0,offset+25*direction);try{await load();}catch(e){notice(e.message);}};
}
el('media-form').onsubmit=async event=>{
 event.preventDefault();const form=event.currentTarget,button=form.querySelector('button');
 if(form.elements.file.files[0]?.size>12*1024*1024){notice('Choisissez un fichier de 12 Mo maximum.');return;}
 button.disabled=true;notice('Publication du média en cours…');
 try{await request('media-upload',new FormData(form));form.reset();offset=0;await load();notice('Média publié dans la galerie.');}catch(e){notice(e.message);}finally{button.disabled=false;}
};
el('social-form').onsubmit=async event=>{
 event.preventDefault();const form=event.currentTarget,button=form.querySelector('button');button.disabled=true;
 try{await request('social',{instagram:form.elements.instagram.value.trim()});notice('Compte Instagram mis à jour.');}catch(e){notice(e.message);}finally{button.disabled=false;}
};
load(true).catch(e=>notice(e.message));
