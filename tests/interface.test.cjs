// Behavioral smoke test with a minimal simulated DOM. Not a browser layout test.
const assert=require('node:assert/strict');
const data=require('../js/catalogo.js'),order=require('../js/order.js');
const nodes=new Map();const el=id=>{if(!nodes.has(id)){let classes=new Set();nodes.set(id,{value:'',hidden:false,innerHTML:'',textContent:'',dataset:{},handlers:{},classList:{add:n=>classes.add(n),remove:n=>classes.delete(n),toggle(n){if(classes.has(n)){classes.delete(n);return false}classes.add(n);return true}},addEventListener(name,fn){this.handlers[name]=fn},setAttribute(){},querySelector(){return null},showModal(){this.open=true},close(){this.open=false},reportValidity(){return true}})}return nodes.get(id)};
let url='',cache='';global.window={DoSweet:data,DoOrder:order,open(u){url=u}};
const rootHandlers={};global.document={getElementById:el,addEventListener(k,v){rootHandlers[k]=v}};
global.localStorage={getItem:()=>cache,setItem(k,v){cache=v}};
global.FormData=class{constructor(form){this.data=new Map(Object.entries(form.values||{}))}get(k){return this.data.get(k)}[Symbol.iterator](){return this.data[Symbol.iterator]()}};
require('../js/app.js');
assert.match(el('results').textContent,/^75 produtos encontrados/);
assert.match(el('results').textContent,/12 exibidos/);
assert.match(el('products').innerHTML,/catalog-group/);
assert.match(el('products').innerHTML,/produtos\/chocomelo.webp/);
assert.match(el('products').innerHTML,/produtos\/copinho-de-uva.webp/);
assert.match(el('products').innerHTML,/Lançamento/);
assert.doesNotMatch(el('products').innerHTML,/>Foto da linha<|>Referência<|>A confirmar</);
assert.match(el('products').innerHTML,/srcset=/);
for(const [category,count] of Object.entries({traditional:3,gourmet:4,fruit:5,nuts:3,special:6,caramel:3})){
 el('categories').handlers.click({target:{closest(){return {dataset:{category}}}}});
 assert.equal(el('results').textContent,count+' produtos encontrados');
}
el('reset-filters').handlers.click();
el('load-more').handlers.click();
assert.match(el('products').innerHTML,/Caramelizados/);
el('category-select').handlers.change({target:{value:'fruit'}});
assert.equal(el('catalog-title').textContent,'Frutados');
assert.equal(el('results').textContent,'5 produtos encontrados');
el('clear-filters').handlers.click();
el('search').value='pistache';el('search').handlers.input();assert.match(el('products').innerHTML,/Pistache/);
el('search').value='';el('search').handlers.input();
el('restrictions').handlers.change({target:{dataset:{restriction:'gluten'},checked:true}});assert.equal(el('empty').hidden,false);assert.equal(el('products').innerHTML,'');assert.match(el('active-filters').innerHTML,/Glúten/);

el('reset-filters').handlers.click();assert.equal(el('empty').hidden,true);
rootHandlers.click({target:{closest(sel){return sel==='[data-product]'?{dataset:{product:'traditional-brigadeiro'}}:null}}});
assert.equal(el('product-dialog').open,true);assert.match(el('product-fields').innerHTML,/min="30"/);assert.doesNotMatch(el('product-fields').innerHTML,/name="flavor"/);assert.doesNotMatch(el('product-fields').innerHTML,/name="decoration"/);assert.match(el('product-fields').innerHTML,/step="5"/);assert.doesNotMatch(el('product-fields').innerHTML,/múltiplos de 5/);assert.match(el('product-fields').innerHTML,/name="notes"/);assert.doesNotMatch(el('product-warning').textContent,/Triagem|Possível presença|Indicado na descrição/);
const form=el('product-form');form.values={qty:'29'};form.handlers.submit({preventDefault(){},currentTarget:form});assert.equal(el('product-dialog').open,true);assert.equal(el('basket-count').textContent,0);
form.values={qty:'31'};form.handlers.submit({preventDefault(){},currentTarget:form});assert.equal(el('product-dialog').open,true);assert.equal(el('basket-count').textContent,0);
form.values={qty:'30'};form.handlers.submit({preventDefault(){},currentTarget:form});assert.equal(el('product-dialog').open,false);assert.equal(el('basket-count').textContent,1);
assert.equal(el('basket-bottom-count').textContent,1);el('basket-open-bottom').handlers.click();assert.equal(el('basket-dialog').open,true);assert.match(el('basket-items').innerHTML,/Brigadeiro/);assert.match(el('basket-items').innerHTML,/data-qty="5"/);assert.match(el('basket-items').innerHTML,/step="5"/);
el('pickup-date').value=data.minDate();el('order-form').handlers.submit({preventDefault(){}});assert.match(url,/^https:\/\/wa.me\/5566996124820\?text=/);assert.match(decodeURIComponent(url),/30 unidades/);assert.match(decodeURIComponent(url),/Tradicional/);assert.equal(JSON.parse(cache).rows[0].qty,30);
el('basket-items').handlers.click({target:{closest(){return {dataset:{qty:'5',index:'0'}}}}});assert.equal(JSON.parse(cache).rows[0].qty,35);el('basket-items').handlers.change({target:{dataset:{qtyInput:'0'},valueAsNumber:37}});assert.equal(JSON.parse(cache).rows[0].qty,35);
console.log('Inicialização do catálogo, busca, filtros, diálogo, validação, cesta, persistência e botão WhatsApp aprovados em DOM simulado.');

el('basket-dialog').close();
const tart=data.PRODUCTS.find(p=>p.variants?.length);
rootHandlers.click({target:{closest(sel){return sel==='[data-product]'?{dataset:{product:tart.id}}:null}}});
assert.match(el('product-fields').innerHTML,/<select id="flavor" name="flavor" required>/);
assert.match(el('product-fields').innerHTML,/Limão/);
assert.match(el('product-fields').innerHTML,/Maracujá/);
form.values={qty:'30',flavor:'Morango'};
form.handlers.submit({preventDefault(){},currentTarget:form});
assert.equal(el('product-dialog').open,true);
form.values={qty:'30',flavor:'Limão'};
form.handlers.submit({preventDefault(){},currentTarget:form});
rootHandlers.click({target:{closest(sel){return sel==='[data-product]'?{dataset:{product:tart.id}}:null}}});
form.values={qty:'35',flavor:'Maracujá'};
form.handlers.submit({preventDefault(){},currentTarget:form});
assert.equal(el('basket-count').textContent,3);
el('order-form').handlers.submit({preventDefault(){}});
assert.match(decodeURIComponent(url),/Sabor: Limão/);
assert.match(decodeURIComponent(url),/Sabor: Maracujá/);
console.log('Fotos, categorias atualizadas e seletor obrigatório de sabor testados.');

el('basket-dialog').close();
rootHandlers.click({target:{closest(sel){return sel==='[data-product]'?{dataset:{product:'fine-bombom-dubai'}}:null}}});
assert.doesNotMatch(el('product-fields').innerHTML,/Sabor ou variação|Modelo, cor e personalização/);
el('product-dialog').close();
rootHandlers.click({target:{closest(sel){return sel==='[data-product]'?{dataset:{product:'doce-personalizado'}}:null}}});
assert.match(el('product-fields').innerHTML,/name="flavor"/);assert.match(el('product-fields').innerHTML,/name="decoration"/);
