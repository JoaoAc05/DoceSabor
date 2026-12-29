(() => {
'use strict';
const {PRODUCTS,CATEGORIES,RESTRICTIONS,SEASON,compatible,minDate,legalQty,quantityStep,maxQty,normalizeQty}=window.DoSweet;
const products=[...PRODUCTS,...(SEASON.active?SEASON.products:[])].filter(p=>p.active!==false);
const {formatDetails,buildMessage,addLine}=window.DoOrder;
const byId=new Map(products.map(p=>[p.id,p]));
const $=id=>document.getElementById(id), norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const KEY='doce-sabor:cesta:v1';
let category='all',selected=[],limit=12,groupLimit=3,editing=null,rows=[],storedDate='',storedNotes='',toastTimer,migratedQuantities=false,retiredProducts=false;
function read(){
 try{
   const v=JSON.parse(localStorage.getItem(KEY)||'{}');
   retiredProducts=Array.isArray(v.rows)&&v.rows.some(r=>r&&['bolo-personalizado','sobremesa-personalizada'].includes(r.id));
   rows=Array.isArray(v.rows)?v.rows.filter(r=>r&&typeof r.key==='string'&&byId.has(r.id)&&Number.isSafeInteger(r.qty)&&r.qty>=byId.get(r.id).min&&r.qty<=99999&&r.details&&typeof r.details==='object'&&(!byId.get(r.id).variants?.length||byId.get(r.id).variants.includes(r.details.flavor))).map(r=>{
     const p=byId.get(r.id);if(legalQty(r.qty,p))return r;migratedQuantities=true;return {...r,qty:normalizeQty(r.qty,p)};
   }):[];
   storedDate=typeof v.date==='string'?v.date:'';storedNotes=typeof v.notes==='string'?v.notes.slice(0,800):'';selected=Array.isArray(v.selected)?v.selected.filter(x=>RESTRICTIONS.some(r=>r.id===x)):[];
 }catch{}
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify({rows,date:$('pickup-date').value,notes:$('order-notes').value,selected}))}catch{}}
function notify(message){$('toast').textContent=message;$('toast').classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('show'),2400)}
function getCategory(id){return CATEGORIES.find(c=>c.id===id)||{label:'Coleção especial',photo:'fine'}}
function makeCard(p,showcase=false){
 const cat=getCategory(p.category);
 const reference=p.imageScope==='reference'||!p.image;
 const canZoom=!!p.image&&(p.kind==='cake'||p.kind==='dessert');
 const sizes=showcase?'(max-width: 760px) 90vw, 32vw':p.kind==='cake'?'(max-width: 540px) 90vw, (max-width: 760px) 45vw, 30vw':p.imageScope==='category'?'(max-width: 760px) 85vw, 48vw':'(max-width: 760px) 47vw, (max-width: 1050px) 34vw, 25vw';
 const srcset=p.thumb?' srcset="'+safe(p.thumb)+' 360w, '+safe(p.image)+' '+p.imageWidth+'w" sizes="'+sizes+'"':'';
 const img='<img src="'+safe(p.image)+'"'+srcset+' width="'+(p.imageWidth||512)+'" height="'+(p.imageHeight||512)+'" alt="'+safe(p.imageAlt||(reference?'Referência visual: ':'')+p.name)+'"'+(p.photoPosition?' style="object-position:'+safe(p.photoPosition)+'"':'')+' loading="lazy" decoding="async">';
 const photo=p.image
   ? (canZoom?'<button type="button" class="product-photo has-photo zoom-photo" data-photo-id="'+safe(p.id)+'" data-preview="'+safe(p.id)+'" aria-label="Ampliar foto de '+safe(p.name)+'">'+img+'<span class="photo-expand" aria-hidden="true">↗</span></button>':'<div class="product-photo has-photo" data-photo-id="'+safe(p.id)+'">'+img+'</div>')
   : '<div class="product-photo photo photo-'+safe(cat.photo)+'" role="img" aria-label="Referência visual da categoria '+safe(cat.label)+'"></div>';
 const isCake=p.kind==='cake';
 return '<article class="product-card'+(isCake?' cake-card':'')+(p.kind==='dessert'?' dessert-card':'')+'">'+photo+'<div class="product-content"><div class="product-meta">'+(p.launch?'<span class="launch-label">Lançamento</span>':'')+'</div><h4>'+safe(p.name)+'</h4><p>'+safe(p.description||'Selecione a quantidade para solicitar um orçamento.')+(p.alcohol?' · Contém bebida alcoólica.':'')+'</p><div class="product-footer"><small>'+(p.min===30?'Mín. 30 un.':'Sob encomenda')+'</small><button type="button" class="add" data-product="'+safe(p.id)+'" aria-label="Adicionar '+safe(p.name)+' à cesta">'+(isCake?'Personalizar e adicionar':'Adicionar')+' <span aria-hidden="true">+</span></button></div></div></article>';
}
function gridClass(c){return 'product-grid'+(c==='cake'?' cake-grid':'')+(c==='dessert'?' dessert-grid':'');}
function renderCakeShowcase(){
 const cakes=products.filter(p=>p.kind==='cake'&&compatible(p,selected));
 $('cake-showcase').innerHTML=cakes.map(p=>makeCard(p,true)).join('');
 $('cake-showcase-empty').hidden=!!cakes.length;
 $('dessert-showcase').hidden=selected.length>0&&!products.some(p=>p.category==='dessert'&&compatible(p,selected));
}
function categoryView(base=products){
 const choices=[{id:'all',label:'Todos os produtos'},...CATEGORIES];
 const count=c=>c.id==='all'?base.length:base.filter(p=>p.category===c.id).length;
 $('categories').innerHTML=choices.map(c=>'<button type="button" class="chip" data-category="'+c.id+'" aria-pressed="'+(category===c.id)+'"><span>'+safe(c.label)+'</span><small>'+count(c)+'</small></button>').join('');
 $('category-select').innerHTML=choices.map(c=>'<option value="'+c.id+'">'+safe(c.label)+' ('+count(c)+')</option>').join('');
 $('category-select').value=category;
}
function groupCard(c,shown,total,showLink){
 return '<section class="catalog-group" aria-label="'+safe(c.label)+'"><div class="group-heading"><h3>'+safe(c.label)+'</h3><span>'+total+' produto'+(total===1?'':'s')+'</span>'+(showLink?'<button type="button" class="text-link view-category" data-view-category="'+safe(c.id)+'">Ver todos ↗</button>':'')+'</div><div class="'+gridClass(c.id)+'">'+shown.map(p=>makeCard(p)).join('')+'</div></section>';
}
function filtering(){
 const term=norm($('search').value).trim();
 const matchesTerm=p=>!term||norm(p.name+' '+p.description+' '+getCategory(p.category).label).includes(term);
 const eligible=p=>compatible(p,selected);
 const base=products.filter(p=>eligible(p)&&matchesTerm(p));
 categoryView(base);
 const match=base.filter(p=>category==='all'||p.category===category);
 const allGroups=[...CATEGORIES,...new Set(match.filter(p=>!CATEGORIES.some(c=>c.id===p.category)).map(p=>p.category))].map(c=>typeof c==='string'?{id:c,label:getCategory(c).label}:c);
 const grouped=allGroups.map(c=>({c,items:match.filter(p=>p.category===c.id)})).filter(g=>g.items.length);
 const overview=category==='all'&&!term&&!selected.length;
 let visibleCount=0,hasMore=false,html='';
 if(overview){
   const visible=grouped.slice(0,groupLimit);hasMore=visible.length<grouped.length;
   html=visible.map(({c,items})=>{const shown=items.slice(0,6);visibleCount+=shown.length;return groupCard(c,shown,items.length,shown.length<items.length)}).join('');
 }else if(category!=='all'){
   const shown=match.slice(0,limit);visibleCount=shown.length;hasMore=shown.length<match.length;
   html=shown.length?'<div class="'+gridClass(category)+'">'+shown.map(p=>makeCard(p)).join('')+'</div>':'';
 }else{
   let left=limit;hasMore=match.length>limit;
   html=grouped.map(({c,items})=>{const shown=items.slice(0,left);left-=shown.length;visibleCount+=shown.length;return shown.length?groupCard(c,shown,items.length,false):''}).join('');
 }
 $('products').innerHTML=html;
 $('catalog-title').textContent=category==='all'?'Todos os produtos':getCategory(category).label;
 $('results').textContent=match.length+' produto'+(match.length===1?'':'s')+' encontrado'+(match.length===1?'':'s')+(visibleCount<match.length?' · '+visibleCount+' exibidos':'');
 $('empty').hidden=match.length>0;$('load-more').hidden=!hasMore;
 $('load-more').innerHTML=overview?'Ver mais categorias <span aria-hidden="true">↓</span>':'Ver mais produtos <span aria-hidden="true">↓</span>';
 $('empty-description').textContent=selected.length?'Não encontramos opções para essas restrições. Fale com Jacqueline para consultar alternativas.':'Tente buscar outro sabor ou escolher uma categoria diferente.';

 $('filter-count').textContent=selected.length?String(selected.length):'Nenhuma';
 $('active-filters').hidden=!selected.length;
 $('active-filters').innerHTML=selected.map(id=>'<button type="button" class="selected-filter" data-remove-restriction="'+safe(id)+'" aria-label="Remover restrição '+safe(RESTRICTIONS.find(r=>r.id===id).label)+'">'+safe(RESTRICTIONS.find(r=>r.id===id).label)+' ×</button>').join('');
 $('clear-filters').hidden=!selected.length&&!term&&category==='all';
 if(SEASON.active&&SEASON.products.length){const seasonal=SEASON.products.filter(p=>p.active!==false&&eligible(p));$('season-section').hidden=!seasonal.length;$('season-title').textContent=SEASON.title;$('season-products').innerHTML=seasonal.map(p=>makeCard(p)).join('');}
 renderCakeShowcase();
 renderBasket();
}
function renderRestrictions(){
 $('restrictions').innerHTML=[{id:'none',label:'Nenhuma'},...RESTRICTIONS].map(r=>'<label class="check"><input type="checkbox" data-restriction="'+r.id+'" '+((r.id==='none'?!selected.length:selected.includes(r.id))?'checked':'')+'>'+safe(r.label)+'</label>').join('');
}
function field(label,id,value='',options={}){
 const v=safe(value), wide=options.wide?' wide':'',required=options.required?' required':'';
 const control=options.choices?'<select id="'+id+'" name="'+id+'"'+required+'><option value="">Selecione…</option>'+options.choices.map(c=>'<option value="'+safe(c)+'"'+(c===value?' selected':'')+'>'+safe(c)+'</option>').join('')+'</select>':options.textarea?'<textarea id="'+id+'" name="'+id+'" rows="3" maxlength="300"'+required+' placeholder="'+safe(options.placeholder||'')+'">'+v+'</textarea>':'<input type="'+(options.type||'text')+'" id="'+id+'" name="'+id+'" value="'+v+'" '+(options.type==='number'?'min="'+(options.min||1)+'" max="'+(options.max||99999)+'" step="'+(options.step||1)+'"':'maxlength="150"')+required+' placeholder="'+safe(options.placeholder||'')+'">';
 return '<div class="field'+wide+'"><label for="'+id+'">'+safe(label)+(options.required?' *':'')+'</label>'+control+(options.help?'<small>'+safe(options.help)+'</small>':'')+'</div>';
}
function openProduct(id,row=null){
 const p=byId.get(id);if(!p)return;
 editing=row?.key||null;const d=row?.details||{};
 $('dialog-category').textContent=getCategory(p.category).label;$('dialog-title').textContent=p.name;$('dialog-description').textContent=p.description||'Selecione os detalhes da encomenda.';
 $('product-form').dataset.id=id;
 const step=quantityStep(p),qty=row?.qty||p.min;
 let f='<div class="field wide"><label for="qty">Quantidade *</label><div class="product-quantity"><button type="button" data-product-step="-1" aria-label="Diminuir quantidade" '+(qty<=p.min?'disabled':'')+'>−</button><input type="number" id="qty" name="qty" inputmode="numeric" min="'+p.min+'" max="'+maxQty(p)+'" step="'+step+'" value="'+qty+'" required><button type="button" data-product-step="1" aria-label="Aumentar quantidade" '+(qty>=maxQty(p)?'disabled':'')+'>+</button></div><small>'+(step===5?'Mínimo de '+p.min+' unidades':'Quantidade de unidades.')+'</small></div>';
 if(p.kind==='cake'){f+=field('Pessoas a servir','people',d.people||'',{type:'number',min:1,required:true,help:'Quantidade por bolo.'})+field('Sabor da massa','flavor',d.flavor,{required:true,placeholder:'Ex.: chocolate'})+field('Recheio','filling',d.filling,{required:true,placeholder:'Ex.: brigadeiro'})+field('Decoração e tema','decoration',d.decoration,{textarea:true,wide:true,placeholder:'Cores, flores, tema, estilo…'});}
 else if(p.kind==='dessert'){
   f+=field('Tamanho / porções por unidade','size',d.size,{placeholder:'Ex.: serve 6 pessoas',wide:true});
 }
 else if(p.kind==='custom'){f+=field('Sabor','flavor',d.flavor,{required:true,placeholder:'Informe o sabor'})+field('Modelo, cor e personalização','decoration',d.decoration,{textarea:true,wide:true,placeholder:'Tema, cores, formato, embalagem…'});}
 else if(p.variants?.length)f+=field('Sabor','flavor',d.flavor,{required:true,choices:p.variants,help:'Mínimo de 30 unidades por sabor.'});
 const legacy=p.kind==='sweet'?[!p.variants?.length&&d.flavor?'Sabor: '+d.flavor:'',d.decoration?'Personalização: '+d.decoration:''].filter(Boolean):[];
 const notes=[d.notes,...legacy].filter(Boolean).join(' · ');
 f+=field('Observações','notes',notes,{textarea:true,wide:true,placeholder:'Outros detalhes (opcional)'});
 $('product-fields').innerHTML='<div class="fields">'+f+'</div>';
 $('product-warning').textContent=(p.alcohol?'Produto que contém bebida alcoólica. ':'')+'Se tiver restrições alimentares, confirme ingredientes e contato cruzado com Jacqueline.'+(selected.length&&!compatible(p,selected)?' Este produto não corresponde às restrições selecionadas.':'');
 $('product-dialog').showModal();
}
function basketDetails(row){return formatDetails(row.details)}
function renderBasket(){
 $('basket-count').textContent=rows.length;$('basket-bottom-count').textContent=rows.length;$('basket-bottom-title').textContent=rows.length?'Sua cesta está quase pronta':'Já escolheu seus doces?';$('basket-empty').hidden=rows.length>0;$('basket-fields').hidden=!rows.length;
 $('basket-items').innerHTML=rows.map((r,i)=>{const p=byId.get(r.id);return '<div class="basket-row"><div><h3>'+safe(p.name)+'</h3><p>'+safe(getCategory(p.category).label+(basketDetails(r)?' · '+basketDetails(r):' · '+p.unit))+'</p>'+(selected.length&&!compatible(p,selected)?'<p class="safety">Não corresponde às restrições selecionadas.</p>':'')+'<div class="row-actions"><button class="remove" data-edit="'+i+'">Editar</button><button class="remove" data-remove="'+i+'">Remover</button></div></div><div class="qty-step"><button type="button" data-qty="'+(-quantityStep(p))+'" data-index="'+i+'" aria-label="Diminuir '+safe(p.name)+'" '+(r.qty<=p.min?'disabled':'')+'>−</button><input type="number" min="'+p.min+'" max="'+maxQty(p)+'" step="'+quantityStep(p)+'" value="'+r.qty+'" data-qty-input="'+i+'" aria-label="Quantidade de '+safe(p.name)+'"><button type="button" data-qty="'+quantityStep(p)+'" data-index="'+i+'" aria-label="Aumentar '+safe(p.name)+'" '+(r.qty>=maxQty(p)?'disabled':'')+'>+</button></div></div>'}).join('');
 const sweet=rows.filter(r=>byId.get(r.id).min===30).reduce((n,r)=>n+r.qty,0), cakes=rows.filter(r=>byId.get(r.id).kind==='cake').reduce((n,r)=>n+r.qty,0), dessert=rows.filter(r=>byId.get(r.id).kind==='dessert').reduce((n,r)=>n+r.qty,0);
 $('basket-total').textContent=[sweet?sweet+' doces':'',cakes?cakes+' bolo(s)':'',dessert?dessert+' sobremesa(s)':''].filter(Boolean).join(' · ');
 $('basket-bottom-total').textContent=rows.length?$('basket-total').textContent+' · Revise e solicite seu orçamento.':'Revise os itens na cesta para pedir seu orçamento.';
 $('basket-retired-notice').hidden=!retiredProducts;
 $('basket-quantity-notice').hidden=!migratedQuantities;$('basket-quantity-notice').textContent='A regra de quantidade mudou: valores antigos foram ajustados ao próximo múltiplo de 5 (respeitando o máximo). Confira a cesta antes de continuar.';
 const conflict=selected.length&&rows.some(r=>!compatible(byId.get(r.id),selected));$('basket-restriction-warning').hidden=!conflict;$('basket-restriction-warning').textContent='Há produtos que não correspondem às restrições selecionadas. Revise a cesta ou consulte Jacqueline sobre alternativas. As restrições serão incluídas na mensagem.';
}
function dateSetup(){const min=minDate();$('pickup-date').min=min;$('date-note').textContent='Primeira data possível: '+min.split('-').reverse().join('/');if($('pickup-date').value&&$('pickup-date').value<min)$('pickup-date').value='';}
function message(){return buildMessage(rows,byId,$('pickup-date').value,selected.map(x=>RESTRICTIONS.find(r=>r.id===x).label),$('order-notes').value);}
function validateOrder(){dateSetup();if(!rows.length)return false;if(!rows.every(r=>byId.has(r.id)&&legalQty(r.qty,byId.get(r.id))&&(!byId.get(r.id).variants?.length||byId.get(r.id).variants.includes(r.details.flavor)))){notify('Revise os sabores e as quantidades da cesta.');return false;}return $('order-form').reportValidity();}
read();$('pickup-date').value=storedDate;$('order-notes').value=storedNotes;dateSetup();renderRestrictions();filtering();$('year').textContent=new Date().getFullYear();
function setFilterPanel(open){$('filter-panel').hidden=!open;$('filter-toggle').setAttribute('aria-expanded',String(open));}
function resetLimits(){limit=12;groupLimit=3}
function setCategory(id,focus=false){
 if(id!=='all'&&!CATEGORIES.some(c=>c.id===id))return;
 category=id;resetLimits();filtering();
 if(focus)$('categories').querySelector('[data-category='+category+']')?.focus();
}
function clearFilters(){selected=[];category='all';$('search').value='';resetLimits();renderRestrictions();filtering();persist()}
$('filter-toggle').addEventListener('click',()=>setFilterPanel($('filter-panel').hidden));
$('filter-done').addEventListener('click',()=>{setFilterPanel(false);$('filter-toggle').focus?.()});
$('restrictions').addEventListener('change',e=>{const id=e.target.dataset.restriction;if(!id)return;selected=id==='none'?[]:e.target.checked?[...new Set([...selected,id])]:selected.filter(x=>x!==id);resetLimits();renderRestrictions();$('restrictions').querySelector('[data-restriction='+id+']')?.focus();filtering();persist();});
$('categories').addEventListener('click',e=>{const b=e.target.closest('[data-category]');if(b)setCategory(b.dataset.category,true)});
$('category-select').addEventListener('change',e=>setCategory(e.target.value));
$('search').addEventListener('input',()=>{resetLimits();filtering()});
$('load-more').addEventListener('click',()=>{limit+=12;groupLimit+=3;filtering()});
$('reset-filters').addEventListener('click',clearFilters);
$('clear-filters').addEventListener('click',clearFilters);
$('active-filters').addEventListener('click',e=>{const b=e.target.closest('[data-remove-restriction]');if(!b)return;selected=selected.filter(id=>id!==b.dataset.removeRestriction);resetLimits();renderRestrictions();filtering();persist()});
document.addEventListener('click',e=>{
 const group=e.target.closest('[data-view-category]');if(group){if(group.dataset.catalogJump!==undefined)$('search').value='';setCategory(group.dataset.viewCategory);$('catalog-main').scrollIntoView?.({block:'start',behavior:'smooth'});return}
 const preview=e.target.closest('[data-preview]');if(preview){
   const p=byId.get(preview.dataset.preview);if(!p?.image)return;
   $('photo-title').textContent=p.name;$('photo-image').src=p.image;$('photo-image').alt=p.imageAlt||p.name;
   $('photo-order').dataset.product=p.id;$('photo-dialog').showModal();return;
 }
 const b=e.target.closest('[data-product]');if(b){if($('photo-dialog').open)$('photo-dialog').close();openProduct(b.dataset.product);return}
 const c=e.target.closest('[data-close]');if(c)$(c.dataset.close).close();
});
$('product-form').addEventListener('submit',e=>{e.preventDefault();const p=byId.get(e.currentTarget.dataset.id);if(!p)return;const f=new FormData(e.currentTarget);const qty=Number(f.get('qty'));if(!legalQty(qty,p)){notify('Informe uma quantidade válida: '+p.min+' e acréscimos de '+quantityStep(p)+'.');return;}const details={};for(const [k,v] of f)if(k!=='qty'&&String(v).trim())details[k]=String(v).trim();try{rows=addLine(rows,p,qty,details,editing)}catch(err){notify(err.message);return}editing=null;persist();$('product-dialog').close();renderBasket();notify(p.name+' adicionado à cesta.');});
function openBasket(){dateSetup();renderBasket();$('basket-dialog').showModal()}
$('basket-open').addEventListener('click',openBasket);
$('basket-open-bottom').addEventListener('click',openBasket);
function syncProductQty(){
 const p=byId.get($('product-form').dataset.id),q=$('qty');if(!p||!q)return;
 const n=Number(q.value);const prev=$('product-fields').querySelector('[data-product-step="-1"]'),next=$('product-fields').querySelector('[data-product-step="1"]');
 if(prev)prev.disabled=Number.isFinite(n)&&n<=p.min;if(next)next.disabled=Number.isFinite(n)&&n>=maxQty(p);
}
$('product-fields').addEventListener('click',e=>{const b=e.target.closest('[data-product-step]');if(!b)return;const p=byId.get($('product-form').dataset.id),q=$('qty');if(!p||!q)return;const val=Number(q.value);q.value=String(legalQty(val,p)?Math.min(maxQty(p),Math.max(p.min,val+Number(b.dataset.productStep)*quantityStep(p))):normalizeQty(Number.isFinite(val)?val:p.min,p));syncProductQty();});
$('product-fields').addEventListener('input',e=>{if(e.target.id==='qty')syncProductQty()});

$('basket-items').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.edit!==undefined){const row=rows[Number(b.dataset.edit)];$('basket-dialog').close();openProduct(row.id,row);return}if(b.dataset.remove!==undefined){rows.splice(Number(b.dataset.remove),1);persist();renderBasket();return}if(b.dataset.qty!==undefined){const row=rows[Number(b.dataset.index)],n=row.qty+Number(b.dataset.qty);if(legalQty(n,byId.get(row.id))){row.qty=n;persist();renderBasket();$('basket-items').querySelector('[data-qty="'+b.dataset.qty+'"][data-index="'+b.dataset.index+'"]')?.focus();}}});
$('basket-items').addEventListener('change',e=>{if(e.target.dataset.qtyInput===undefined)return;const row=rows[Number(e.target.dataset.qtyInput)],n=e.target.valueAsNumber;if(legalQty(n,byId.get(row.id)))row.qty=n;else notify('Use '+byId.get(row.id).min+' unidades e acréscimos de '+quantityStep(byId.get(row.id))+'.');persist();renderBasket()});
$('pickup-date').addEventListener('change',persist);$('order-notes').addEventListener('input',persist);
$('order-form').addEventListener('submit',e=>{e.preventDefault();if(!validateOrder())return;const url='https://wa.me/5566996124820?text='+encodeURIComponent(message());window.open(url,'_blank','noopener,noreferrer');$('order-status').textContent='Confira a mensagem no WhatsApp antes de enviar.';});
$('copy-order').addEventListener('click',async()=>{if(!validateOrder())return;try{await navigator.clipboard.writeText(message());$('order-status').textContent='Mensagem copiada.';}catch{$('order-status').textContent='Não foi possível copiar automaticamente. Use o botão do WhatsApp.';}});
$('menu-toggle').addEventListener('click',()=>{const open=$('navigation').classList.toggle('open');$('menu-toggle').setAttribute('aria-expanded',String(open));});$('navigation').addEventListener('click',()=>{$('navigation').classList.remove('open');$('menu-toggle').setAttribute('aria-expanded','false')});
// Load the external map only when its section is approached or explicitly requested.
const mapFrame=$('contact-map'),mapLoad=$('map-load');
if(mapFrame&&mapFrame.dataset.src&&mapLoad){
 const loadMap=()=>{if(!mapFrame.dataset.src)return;mapFrame.src=mapFrame.dataset.src;delete mapFrame.dataset.src;mapFrame.hidden=false;mapLoad.closest('.map-placeholder').hidden=true;};
 mapLoad.addEventListener('click',loadMap);
 if('IntersectionObserver' in window){
   const observer=new IntersectionObserver(entries=>{if(entries.some(entry=>entry.isIntersecting)){observer.disconnect();loadMap();}},{rootMargin:'200px'});
   observer.observe($('map-frame'));
 }
}
})();
