const assert=require('node:assert/strict');
const {PRODUCTS,RESTRICTIONS,CATEGORIES,compatible,candidateCompatible,minDate,legalQty,quantityStep,maxQty,normalizeQty,SEASON}=require('../js/catalogo.js');
assert.equal(new Set(PRODUCTS.map(p=>p.id)).size,PRODUCTS.length);
assert.equal(PRODUCTS.length,84);
const revised={
  traditional:['Brigadeiro','Beijinho','Leite em pó'],
  gourmet:['Chocolate ao leite','Chocolate branco','Dois amores','Chocomelo'],
  fruit:['Morango','Torta de limão ou maracujá','Coco e damasco','Coco e ameixa','Copinho de uva'],
  nuts:['Cajuzinho','Pistache','Avelã (Ferrero Rocher)'],
  special:['Prestígio','Ninho e Nutella','Romeu e Julieta','Churros','Crème brûlée','Kids'],
  caramel:['Coco queimado','Bala baiana','Maçã do amor']
};
for(const [id,names] of Object.entries(revised)){
  assert.deepEqual(PRODUCTS.filter(p=>p.category===id).map(p=>p.name),names);
  assert.ok(PRODUCTS.filter(p=>p.category===id).every(p=>p.fixedFlavor&&p.min===30));
}
for(const [id,count] of Object.entries({fine:31,verrine:12,wedding:3,cake:3,dessert:10,custom:1}))
  assert.equal(PRODUCTS.filter(p=>p.category===id).length,count);
const images=PRODUCTS.filter(p=>p.image);
assert.equal(images.length,84);
assert.equal(images.filter(p=>p.imageScope==='reference').length,48);
assert.equal(new Set(images.filter(p=>p.imageScope!=='reference').map(p=>p.image)).size,35);
assert.equal(new Set(images.map(p=>p.image)).size,83);
for(const p of images)assert.ok(require('node:fs').existsSync(require('node:path').join(__dirname,'..',p.image)));
assert.ok(PRODUCTS.filter(p=>p.category==='traditional'&&p.id!=='traditional-leite-em-po').every(p=>p.imageScope==='category'));
assert.equal(PRODUCTS.find(p=>p.id==='traditional-leite-em-po').image,'assets/images/produtos/leite-em-po.webp');
assert.equal(PRODUCTS.find(p=>p.id==='gourmet-prestigio').image,'assets/images/produtos/prestigio.webp');
assert.deepEqual(PRODUCTS.filter(p=>p.launch).map(p=>p.name),['Chocomelo','Copinho de uva']);
assert.ok(PRODUCTS.every(p=>CATEGORIES.some(c=>c.id===p.category)));
assert.ok(PRODUCTS.filter(p=>p.kind==='sweet'||p.kind==='custom').every(p=>p.min===30));
assert.ok(PRODUCTS.every(p=>RESTRICTIONS.every(r=>['free','contains','suspected','unknown'].includes(p.allergens[r.id]))));
assert.ok(PRODUCTS.every(p=>compatible(p,[])));
assert.ok(PRODUCTS.every(p=>!compatible(p,['gluten'])));
assert.equal(compatible({allergens:{gluten:'free',dairy:'free'}},['gluten','dairy']),true);
assert.equal(compatible({allergens:{gluten:'free',dairy:'unknown'}},['gluten','dairy']),false);
assert.equal(compatible({allergens:{gluten:'free',dairy:'contains'}},['gluten','dairy']),false);
assert.equal(minDate(new Date('2026-12-28T03:30:00Z')),'2027-01-01');
assert.equal(minDate(new Date('2026-12-28T04:30:00Z')),'2027-01-02');
assert.equal(legalQty(29,30),false);
assert.equal(legalQty(30,30),true);
for(const q of [31,37,41,99999])assert.equal(legalQty(q,30),false);
for(const q of [35,40,45,99995])assert.equal(legalQty(q,30),true);
assert.equal(legalQty(2,1),true);
assert.equal(legalQty(30.5,30),false);
assert.equal(legalQty(1,1),true);
assert.equal(SEASON.active,false);
console.log('Testes de dados, restrições e regras aprovados: '+PRODUCTS.length+' produtos.');
const {addLine,buildMessage}=require('../js/order.js');
const map=new Map(PRODUCTS.map(p=>[p.id,p]));
const sweet=map.get('traditional-brigadeiro'),cake=map.get('bolo-chantilly');
assert.equal(quantityStep(sweet),5);assert.equal(quantityStep(cake),1);
assert.equal(normalizeQty(31,sweet),35);assert.equal(normalizeQty(99999,sweet),maxQty(sweet));
assert.equal(map.get('gourmet-cajuzinho').allergens.nuts,'contains');
assert.equal(map.get('fine-bombom-dubai').allergens.gluten,'suspected');
assert.equal(map.get('gourmet-chocolate-ao-leite').allergens.dairy,'contains');
assert.equal(map.get('gourmet-creme-brulee').allergens.eggs,'suspected');
assert.equal(map.get('verrine-saladinha-de-frutas').allergens.sugar,'contains');
assert.ok(PRODUCTS.every(p=>RESTRICTIONS.every(r=>p.allergenEvidence[r.id])));
assert.ok(PRODUCTS.every(p=>RESTRICTIONS.every(r=>p.allergens[r.id]!=='free')));
assert.equal(candidateCompatible(map.get('fine-bombom-dubai'),['gluten']),false);
assert.equal(candidateCompatible(map.get('gourmet-pistache'),['nuts']),false);
assert.equal(candidateCompatible(sweet,['gluten']),true);
assert.equal(compatible(sweet,['gluten']),false);
assert.throws(()=>addLine([],sweet,31,{}));assert.throws(()=>addLine([],sweet,37,{}));
assert.throws(()=>addLine([{key:sweet.id+'|{}',id:sweet.id,qty:99995,details:{}}],sweet,30,{}));

assert.throws(()=>addLine([],sweet,29,{}));
let rows=addLine([],sweet,30,{});
rows=addLine(rows,sweet,35,{});assert.equal(rows[0].qty,65);
rows=addLine(rows,sweet,30,{decoration:'especial'});assert.equal(rows.length,2);
rows=addLine(rows,cake,1,{people:'12',flavor:'Chocolate',filling:'Brigadeiro',decoration:'Flores vermelhas'});
rows=addLine(rows,sweet,40,{},rows[0].key);
assert.equal(rows.find(r=>r.id===sweet.id&&!r.details.decoration).qty,40);
const msg=buildMessage(rows,map,'2027-01-02',['Glúten'],'Aniversário');assert.match(msg,/40 unidades/);assert.match(msg,/Pessoas por bolo: 12/);assert.match(msg,/Chocolate/);assert.match(msg,/02\/01\/2027/);assert.match(msg,/Retirada|retirada/);assert.match(msg,/Glúten/);assert.match(msg,/Aniversário/);
assert.ok(!msg.includes('R$'));console.log('Cesta, mesclagem, regras, edição e geração da mensagem aprovadas.');

const tart=PRODUCTS.find(p=>p.variants?.length);
assert.deepEqual(tart.variants,['Limão','Maracujá']);
assert.throws(()=>addLine([],tart,30,{}),/Selecione um sabor/);
assert.throws(()=>addLine([],tart,30,{flavor:'Morango'}),/Selecione um sabor/);
assert.throws(()=>addLine([],tart,29,{flavor:'Limão'}),/Quantidade inválida/);
let variantRows=addLine([],tart,30,{flavor:'Limão'});
variantRows=addLine(variantRows,tart,35,{flavor:'Maracujá'});
assert.equal(variantRows.length,2);
variantRows=addLine(variantRows,tart,30,{flavor:'Limão'});
assert.equal(variantRows[0].qty,60);
const variantMsg=buildMessage(variantRows,map,'2027-01-02');
assert.match(variantMsg,/60 unidades\n  Sabor: Limão/);
assert.match(variantMsg,/35 unidades\n  Sabor: Maracujá/);
console.log('Categorias revisadas, fotos, lançamentos e variantes de torta aprovados.');

const morango=PRODUCTS.find(p=>p.id==='morango-folhado');
assert.equal(morango.image,'assets/images/produtos/morango-folhado.webp');
assert.match(morango.description,/flocos de milho/);
assert.equal(morango.allergens.dairy,'contains');
assert.equal(morango.allergens.eggs,'unknown');
for(const p of PRODUCTS.filter(p=>p.thumb))assert.ok(require('node:fs').existsSync(require('node:path').join(__dirname,'..',p.thumb)));

const cakeNames=['Bolo Chantilly','Bolo Ganache','Bolo Buttercream'];
const dessertNames=['Torta de morango','Nuvem de abacaxi com coco','Maracujá trufado','Pudim','Cheesecake com frutas vermelhas','Torta Banoffee','Torre fruta mix','Kinder cremoso','Morango folhado','Copo da felicidade'];
assert.deepEqual(PRODUCTS.filter(p=>p.kind==='cake').map(p=>p.name),cakeNames);
assert.deepEqual(PRODUCTS.filter(p=>p.kind==='dessert').map(p=>p.name),dessertNames);
assert.ok(!map.has('bolo-personalizado')&&!map.has('sobremesa-personalizada'));
for(const p of PRODUCTS.filter(p=>p.kind==='cake'||p.kind==='dessert')){
 assert.equal(p.min,1);assert.equal(quantityStep(p),1);
 assert.ok(legalQty(1,p)&&legalQty(2,p));
}
for(const p of PRODUCTS.filter(p=>cakeNames.includes(p.name)||dessertNames.slice(0,8).includes(p.name))){
 assert.match(p.image,/produtos\//);assert.ok(p.thumb);assert.ok(p.imageWidth>360);
}
const newRows=addLine(addLine([],map.get('bolo-ganache'),1,{flavor:'Baunilha',people:'15',filling:'Chocolate'}),map.get('torta-banoffee'),2,{size:'10 pessoas'});
const newMsg=buildMessage(newRows,map,'2027-01-03');
assert.match(newMsg,/Bolo Ganache/);assert.match(newMsg,/Torta Banoffee/);assert.match(newMsg,/2 unidades/);
console.log('Novos bolos, sobremesas, fotos e orçamento aprovados.');
