/* Fonte: revisão de sabores enviada por Jacqueline em 28/12/2026; categorias não revisadas preservadas dos catálogos anteriores.
   NUNCA marque "free" sem confirmação da formulação e dos ingredientes pela confeiteira.
   contains = presença indicada na descrição; suspected = presença provável a validar; unknown = não informada; free = ausência validada pela confeiteira.
   Sugar: açúcares totais, não basta sem adição. Não é certificação de ausência de contato cruzado. */
(function(root){
const RESTRICTIONS = [{id:'sugar',label:'Açúcar'},{id:'dairy',label:'Laticínios'},{id:'gluten',label:'Glúten'},{id:'eggs',label:'Ovos'},{id:'nuts',label:'Oleaginosas'}];
const CATEGORIES = [
['traditional','Tradicional','traditional'],['gourmet','Gourmet','gourmet'],
['fruit','Frutados','gourmet'],['nuts','Castanhas','gourmet'],['special','Especiais','gourmet'],
['caramel','Caramelizados','caramel'],['fine','Doces finos','fine'],['verrine','Folhados e verrines','verrine'],['wedding','Bem-casados e bem-vividos','fine'],['cake','Bolos personalizados','cake'],['dessert','Sobremesas','verrine'],['custom','Doces personalizados','fine']
].map(([id,label,photo])=>({id,label,photo}));
const REVISED = new Set(['traditional','gourmet','fruit','nuts','special','caramel']);
const slug=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
const item=(cat,name,desc='',contains=[],extra={})=>({id:cat+'-'+slug(name),category:cat,categoryLabel:CATEGORIES.find(c=>c.id===cat)?.label||'Coleção especial',name,description:desc,kind:'sweet',min:30,unit:'unidades',allergens:Object.fromEntries(RESTRICTIONS.map(r=>[r.id,contains.includes(r.id)?'contains':'unknown'])),active:true,...(REVISED.has(cat)?{fixedFlavor:true}:{}), ...extra});
// As fotos fornecidas não são usadas como comprovação de ingredientes.
const foto=(file,extra={})=>({image:'assets/images/produtos/'+file+'.webp',...extra});
const fotoTradicional=foto('tradicional',{imageScope:'category',imageAlt:'Seleção de doces tradicionais: brigadeiros e beijinhos'});
const P=[];
const add=(cat,items)=>items.forEach(a=>P.push(item(cat,...a)));
// Categorias atualizadas conforme as duas folhas de Jacqueline. IDs antigos
// são mantidos nos sabores que apenas mudaram de categoria para preservar referências.
add('traditional',[
  ['Brigadeiro','Clássico da confeitaria.',[],fotoTradicional],
  ['Beijinho','Doce de coco.',[],fotoTradicional],
  ['Leite em pó','Doce tradicional de leite em pó.',['dairy'],foto('leite-em-po')]
]);
add('gourmet',[
  ['Chocolate ao leite','Doce gourmet de chocolate ao leite.',['dairy']],
  ['Chocolate branco','Massa e granulado de chocolate branco.'],
  ['Dois amores','Combinação de chocolate ao leite e branco.'],
  ['Chocomelo','Lançamento da linha gourmet.',[],foto('chocomelo',{launch:true})]
]);
add('fruit',[
  ['Morango','Doce de sabor morango.',[],foto('morango',{id:'gourmet-morango'})],
  ['Torta de limão ou maracujá','Escolha um dos dois sabores para a encomenda.',[],{variants:['Limão','Maracujá']}],
  ['Coco e damasco','Doce de coco e damasco.',[],{id:'gourmet-coco-e-damasco'}],
  ['Coco e ameixa','Doce de coco e ameixa.',[],{id:'gourmet-coco-e-ameixa'}],
  ['Copinho de uva','Lançamento da linha de doces frutados.',[],foto('copinho-de-uva',{launch:true})]
]);
add('nuts',[
  ['Cajuzinho','Brigadeiro com amendoim.',[],{id:'gourmet-cajuzinho'}],
  ['Pistache','Doce de pistache.',['nuts'],{id:'gourmet-pistache'}],
  ['Avelã (Ferrero Rocher)','Doce de avelã.',['nuts'],foto('avela-ferrero-rocher',{id:'gourmet-ferrero-rocher'})]
]);
add('special',[
  ['Prestígio','Brigadeiro ao leite recheado de coco.',[],foto('prestigio',{id:'gourmet-prestigio'})],
  ['Ninho e Nutella','Doce de leite em pó e creme de avelã.',['dairy','nuts'],{id:'gourmet-ninho-e-nutella'}],
  ['Romeu e Julieta','Combinação clássica de queijo e goiabada.',['dairy'],foto('romeu-e-julieta',{id:'gourmet-romeu-e-julieta'})],
  ['Churros','Doce de leite com canela.',['dairy'],foto('churros',{id:'gourmet-churros'})],
  ['Crème brûlée','Doce com acabamento caramelizado.',['sugar'],foto('creme-brulee',{id:'gourmet-creme-brulee'})],
  ['Kids','Doce decorado com confeitos coloridos.',[],foto('kids')]
]);
add('caramel',[
  ['Coco queimado','Doce caramelizado com coco queimado.'],
  ['Bala baiana','Beijinho de coco banhado em caramelo.'],
  ['Maçã do amor','Brigadeiro sabor maçã com caramelo vermelho.']
]);
add('fine',[
['Tart Florence','Chocolate meio amargo e laranja.'],['Tartellete MIX','Casquinha amanteigada com recheios cremosos; sabores a combinar.',['dairy']],['Copinho de cereja','Brigadeiro de leite em pó e cereja.',['dairy']],['Cacauzinho','Casca de chocolate blend, creme de cacau e caramelo.'],['Bombom Frufru','Creme de amêndoas com geleia de damasco.',['nuts']],['Bombom Aliança','Cocadinha com abacaxi e especiarias.'],['Brownito','Copinho de brownie, pasta de castanha de caju e ganache.',['nuts']],['Bombom Dubai','Chocolate blend com creme de pistache e Kadaif crocante.',['nuts']],['Tart Romeu e Julieta','Casquinha de chocolate, cream cheese e goiabada.',['dairy']],['Tart Maracujá','Creme de maracujá com disco decorativo de chocolate.'],['Bombom Cora’rosa','Creme de baunilha e geleia de morango.'],['Bombom Orquídea','Creme de chocolate com banana e especiarias.'],['Bombom de morango P','Morango banhado em chocolate nobre.'],['Briga Trufado','Brigadeiro com esfera de chocolate recheada.'],['Mini Brownie','Brownie confeitado com doce de leite.',['dairy']],['Brigadeiro Floral','Brigadeiro saborizado com folhas e flores comestíveis.'],['Pralitela','Chocolate com creme de avelã e praliné.',['nuts']],['Crocantine','Creme de Ovomaltine.'],['Bombom Lili','Cappuccino com caramelo.'],['Suculenta','Casquinha de chocolate, creme de limão e farofa de biscoito.'],['Flor de Damasco','Chocolate, creme de coco e flor de damasco.'],['Bombom pé de moleque','Chocolate e caramelo de amendoim.'],['Flor de Peônia','Creme de pistache e castanha.',['nuts']],['Bombom de Nozes','Massa de nozes, chocolate branco e castanha dourada.',['nuts']],['Bombom de uva','Uva sem semente envolvida em brigadeiro branco e chocolate.'],['Bombom de paçoca','Casca de chocolate com creme de paçoca.'],['Conchinha','Chocolate branco, creme de leite em pó e pérola de açúcar.',['dairy','sugar']],['Shells alcoólicos','Chocolate com creme de rum e ampola com licor.',[],{alcohol:true}],['Bombom de cereja','Cereja envolvida em brigadeiro e chocolate.'],['Bombom coraçãozinho','Bombom maciço com mix de castanhas.',['nuts']],['Delicata Pistache','Caixa de chocolate com creme de baunilha e pistache.',['nuts']]
]);
add('verrine',[
['Verrine morango','Chantilly, morango e brigadeiro branco.'],['Banoffinha','Farofa de bolacha, doce de leite, banana e chantilly.',['dairy']],['Copinho de chocolate','Sobremesa cremosa de chocolate ao leite.'],['Saladinha de frutas','Frutas frescas em tacinha, adoçadas com mel.'],['Verrine cheesecake','Farofa, cream cheese e geleia de morango ou goiabada.',['dairy']],['Copinho limão','Farofa de biscoito, creme de limão e chantilly.'],['Verrine Encanto Tropical','Farofa crocante, creme de coco, abacaxi e chanticoco.'],['Copinho churros','Doce de leite cremoso com mini churros.',['dairy']],['Trouxinha folhada','Massa folhada com maçã e amêndoas ou coco e abacaxi.'],['Petit Mil Folhas','Massa folhada, creme de baunilha e cereja.'],['Folhado Imperial','Massa folhada, creme de limão e frutas vermelhas.'],['Cestinha Majestade','Cestinha folhada de chocolate e coco.']
]);
add('wedding',[
['Brownie bem-casado','Massa de brownie com recheio de leite em pó ou doce de leite.',['dairy']],['Alfajor','Bolacha amanteigada com doce de leite ou brigadeiro.',['dairy']],['Bolinho de andar','Massa branca com recheio de baunilha ou doce de leite.']
]);
// V0.6: tipos de cobertura independentes, com as fotografias fornecidas em 29/12.
const cake=(file,extra={})=>foto(file,{id:file,kind:'cake',min:1,unit:'bolos',...extra});
add('cake',[
  ['Bolo Chantilly','Cobertura de chantilly e decoração personalizada.',[],cake('bolo-chantilly',{photoPosition:'50% 72%'})],
  ['Bolo Ganache','Acabamento em ganache e decoração personalizada.',[],cake('bolo-ganache',{photoPosition:'50% 65%'})],
  ['Bolo Buttercream','Acabamento em buttercream e decoração personalizada.',[],cake('bolo-buttercream',{photoPosition:'50% 43%'})]
]);
const existingDesserts=[];
existingDesserts.push(item('dessert','Morango folhado','Morango envolvido em massa de leite em pó Ninho, coberto com cereais de flocos de milho.',['dairy'],{id:'morango-folhado',kind:'dessert',min:1,unit:'unidades / porções',...foto('morango-folhado'),imageAlt:'Morango folhado com recheio de morango, massa de leite Ninho e cobertura de flocos de milho'}));
existingDesserts.push(item('dessert','Copo da felicidade','Opção de sobremesa divulgada no Instagram; sabor, tamanho e detalhes sob consulta.',[],{id:'copo-da-felicidade',kind:'dessert',min:1,unit:'copos'}));
const dessert=(file,extra={})=>foto(file,{id:file,kind:'dessert',min:1,unit:'unidades',...extra});
add('dessert',[
  ['Torta de morango','Torta com morangos e acabamento delicado.',[],dessert('torta-de-morango',{photoPosition:'50% 44%'})],
  ['Nuvem de abacaxi com coco','Sobremesa de abacaxi com coco.',[],dessert('nuvem-de-abacaxi-com-coco',{photoPosition:'50% 35%'})],
  ['Maracujá trufado','Sobremesa de maracujá em camadas.',[],dessert('maracuja-trufado',{photoPosition:'50% 60%'})],
  ['Pudim','Pudim com cobertura de caramelo.',[],dessert('pudim',{photoPosition:'50% 70%'})],
  ['Cheesecake com frutas vermelhas','Cheesecake com cobertura de frutas vermelhas.',[],dessert('cheesecake-com-frutas-vermelhas',{photoPosition:'50% 35%'})],
  ['Torta Banoffee','Torta de banana em versão de sobremesa.',[],dessert('torta-banoffee',{photoPosition:'50% 53%'})],
  ['Torre fruta mix','Torre decorativa de frutas e doces.',[],dessert('torre-fruta-mix',{photoPosition:'50% 50%'})],
  ['Kinder cremoso','Sobremesa cremosa com acabamento de chocolate.',[],dessert('kinder-cremoso',{photoPosition:'50% 50%'})]
]);
P.push(...existingDesserts);
P.push(item('custom','Doce personalizado','Descreva o tema, modelo, cores e sabor desejados.',[],{id:'doce-personalizado',kind:'custom'}));
// Arquivos recebidos na revisão v0.3. A foto de torta mostra a opção limão.
const PHOTOS_V03 = {
 'gourmet-dois-amores':'dois-amores','gourmet-chocolate-ao-leite':'chocolate-ao-leite',
 'gourmet-ninho-e-nutella':'ninho-e-nutella','caramel-coco-queimado':'coco-queimado',
 'gourmet-coco-e-damasco':'coco-e-damasco','gourmet-coco-e-ameixa':'coco-e-ameixa',
 'gourmet-pistache':'pistache','gourmet-cajuzinho':'cajuzinho',
 'gourmet-chocolate-branco':'chocolate-branco','fruit-torta-de-limao-ou-maracuja':'torta-limao-maracuja',
 'caramel-bala-baiana':'bala-baiana','caramel-maca-do-amor':'maca-do-amor'
};
for(const p of P){
 const file=PHOTOS_V03[p.id];
 if(file) Object.assign(p,foto(file));
 if(p.id==='fruit-torta-de-limao-ou-maracuja')p.imageAlt='Torta de limão, uma das opções de sabor';
 if(p.id==='gourmet-coco-e-ameixa')p.description='Olho de sogra: doce de coco e ameixa.';
}
// Referências próprias geradas a partir das descrições e de pesquisa visual.
// São exemplos, não fotos do produto real nem evidência de ingredientes.
const REFERENCES_V03 = new Set(["fine-tart-florence","fine-tartellete-mix","fine-copinho-de-cereja","fine-cacauzinho","fine-bombom-frufru","fine-bombom-alianca","fine-brownito","fine-bombom-dubai","fine-tart-romeu-e-julieta","fine-tart-maracuja","fine-bombom-cora-rosa","fine-bombom-orquidea","fine-bombom-de-morango-p","fine-briga-trufado","fine-mini-brownie","fine-brigadeiro-floral","fine-pralitela","fine-crocantine","fine-bombom-lili","fine-suculenta","fine-flor-de-damasco","fine-bombom-pe-de-moleque","fine-flor-de-peonia","fine-bombom-de-nozes","fine-bombom-de-uva","fine-bombom-de-pacoca","fine-conchinha","fine-shells-alcoolicos","fine-bombom-de-cereja","fine-bombom-coracaozinho","fine-delicata-pistache","verrine-verrine-morango","verrine-banoffinha","verrine-copinho-de-chocolate","verrine-saladinha-de-frutas","verrine-verrine-cheesecake","verrine-copinho-limao","verrine-verrine-encanto-tropical","verrine-copinho-churros","verrine-trouxinha-folhada","verrine-petit-mil-folhas","verrine-folhado-imperial","verrine-cestinha-majestade","wedding-brownie-bem-casado","wedding-alfajor","wedding-bolinho-de-andar","copo-da-felicidade","doce-personalizado"]);
for(const p of P){if(!p.image&&REFERENCES_V03.has(p.id))Object.assign(p,{image:'assets/images/referencias/'+p.id+'.webp',imageScope:'reference',imageAlt:'Referência visual de '+p.name});}
/* Triagem v0.4: somente nome, descrição e dados informados anteriormente.
   Indícios de presença não são confirmação da receita. A falta de indício nunca significa ausência.
   Para validação individual, use ALLERGEN_REVIEW: {idDoProduto:{sugar:{status:'free',note:'...'}}}.
   Só use 'free' após confirmar ingredientes, insumos e formulação; contato cruzado também precisa ser avaliado. */
const ALLERGEN_REVIEW = {};
const normal=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
function classify(p){
 const text=normal(p.name+' '+p.description);
 const a={...p.allergens},e={};
 const mark=(id,state,note)=>{if(a[id]==='free')return;if(state==='contains'||a[id]!=='contains'){a[id]=state;e[id]=note}else if(!e[id])e[id]=note;};
 for(const r of RESTRICTIONS)if(a[r.id]==='contains')e[r.id]='Ingrediente relacionado indicado no catálogo anterior.';
 const m=(re)=>text.match(re)?.[0];
 // Açúcar: parte da composição não consta, então a linha doce fica em triagem provável.
 const sugar=m(/\bacucar\b|adocad[ao]s? com mel|\bmel\b/);
 if(sugar)mark('sugar','contains','Descrição menciona '+sugar+'.');
 else if(p.kind==='sweet'||p.kind==='cake'||p.kind==='dessert'||p.kind==='custom')mark('sugar','suspected','Produto de confeitaria; açúcares totais e ingredientes ainda precisam ser verificados.');
 const dairy=m(/leite em po|doce de leite|chocolate ao leite|brigadeiro ao leite|\bqueijo\b|cream cheese|\bmanteiga\b|\blaticinios\b/);
 if(dairy)mark('dairy','contains','Descrição menciona '+dairy+'.');
 else {const clue=m(/chocolate branco|brigadeiro branco|chantilly|amanteigad[ao]s?|ganache|nutella|ovomaltine|cappuccino|creme de baunilha|recheios cremosos|creme brulee|brigadeiro|beijinho|cocadinha|brownie|alfajor|bolo|chocolate blend|chocolate nobre/);
 if(clue)mark('dairy','suspected','Indício: '+clue+'. Confirmar insumos e receita.');}
 const wheat=m(/\btrigo\b|farinha de trigo|\bgluten\b/);
 if(wheat)mark('gluten','contains','Descrição menciona '+wheat+'.');
 else {const clue=m(/brownie|tartellete|\btart\b|torta|massa folhada|folhada|folhado|folhados|mil folhas|biscoito|bolacha|kadaif|ovomaltine|alfajor|bolo|churros/);
 if(clue)mark('gluten','suspected','Indício: '+clue+'. Confirmar farinhas e insumos.');}
 // Morango folhado: a descrição recebida esclarece que não se trata de massa folhada.
 if(p.id==='morango-folhado'){a.gluten='suspected';e.gluten='Flocos de milho: verificar rótulo dos cereais e possível contato cruzado.';}
 const egg=m(/\bovos?\b|gema|clara de ovo/);
 if(egg)mark('eggs','contains','Descrição menciona '+egg+'.');
 else {const clue=m(/brownie|tartellete|\btart\b|torta|massa folhada|folhada|folhado|mil folhas|biscoito|bolacha|alfajor|bolo|churros|creme brulee|creme de baunilha/);
 if(clue)mark('eggs','suspected','Indício: '+clue+'. Confirmar receita.');}
 if(p.id==='morango-folhado'&&a.eggs!=='contains'){a.eggs='unknown';e.eggs='A descrição indica massa de leite em pó, morango e flocos de milho; confirmar receita. Não significa ausência.';}
 const nut=m(/amendoim|amendoas?|avelas?|pistache|castanhas?(?: de caju)?|\bnozes\b/);
 if(nut)mark('nuts','contains','Descrição menciona '+nut+'. A triagem inclui amendoim por precaução.');
 else {const clue=m(/pacoca|praline|nutella|pe de moleque|cajuzinho|ferrero rocher/);
 if(clue)mark('nuts','suspected','Indício: '+clue+'. Confirmar ingredientes e insumos.');}
 for(const r of RESTRICTIONS){
   const review=ALLERGEN_REVIEW[p.id]?.[r.id];
   if(review&&['free','contains','suspected','unknown'].includes(review.status)){a[r.id]=review.status;e[r.id]=review.note||'Revisão individual.';}
   if(!e[r.id])e[r.id]='Não há informação suficiente na descrição; não significa ausência.';
 }
 p.allergens=a;p.allergenEvidence=e;
 p.qtyStep=(p.kind==='sweet'||p.kind==='custom')?5:1;
}
// Dimensões intrínsecas e variantes de entrega responsiva, geradas a partir dos arquivos digitais.
const PHOTO_DIMENSIONS = {"assets/images/produtos/coco-queimado.webp":[760,1112],"assets/images/produtos/chocolate-branco.webp":[760,899],"assets/images/produtos/ninho-e-nutella.webp":[760,1140],"assets/images/produtos/coco-e-ameixa.webp":[760,854],"assets/images/produtos/morango.webp":[760,921],"assets/images/produtos/cajuzinho.webp":[760,969],"assets/images/produtos/copinho-de-uva.webp":[760,755],"assets/images/produtos/tradicional.webp":[760,1013],"assets/images/produtos/chocomelo.webp":[760,1022],"assets/images/produtos/morango-folhado.webp":[500,424],"assets/images/produtos/torta-limao-maracuja.webp":[760,1093],"assets/images/produtos/churros.webp":[760,794],"assets/images/produtos/creme-brulee.webp":[760,931],"assets/images/produtos/chocolate-ao-leite.webp":[760,869],"assets/images/produtos/avela-ferrero-rocher.webp":[760,812],"assets/images/produtos/kids.webp":[760,1009],"assets/images/produtos/maca-do-amor.webp":[760,884],"assets/images/produtos/romeu-e-julieta.webp":[760,1021],"assets/images/produtos/pistache.webp":[760,1109],"assets/images/produtos/bala-baiana.webp":[760,1113],"assets/images/produtos/dois-amores.webp":[760,1010],"assets/images/produtos/coco-e-damasco.webp":[760,874],"assets/images/produtos/leite-em-po.webp":[1200,900],"assets/images/produtos/prestigio.webp":[1200,1499],"assets/images/produtos/bolo-chantilly.webp":[1200,1600],"assets/images/produtos/bolo-ganache.webp":[736,915],"assets/images/produtos/bolo-buttercream.webp":[900,1600],"assets/images/produtos/torta-de-morango.webp":[900,1600],"assets/images/produtos/nuvem-de-abacaxi-com-coco.webp":[900,1600],"assets/images/produtos/maracuja-trufado.webp":[900,1600],"assets/images/produtos/pudim.webp":[736,920],"assets/images/produtos/cheesecake-com-frutas-vermelhas.webp":[675,1200],"assets/images/produtos/torta-banoffee.webp":[900,1600],"assets/images/produtos/torre-fruta-mix.webp":[1200,1600],"assets/images/produtos/kinder-cremoso.webp":[1200,1600]};
for(const p of P){
 const d=PHOTO_DIMENSIONS[p.image];if(d){p.imageWidth=d[0];p.imageHeight=d[1];p.thumb=p.image.replace('/produtos/','/thumbs/');}
}
P.forEach(classify);
/* Ative a campanha apenas quando a Jacqueline definir os produtos. A seção fica oculta quando inativa.
   Use um objeto {active:true,title:'...',products:[item(...)]}. Produtos sazonais também integram a cesta. */
const SEASON = {active:false,title:'',products:[]};
function compatible(p,selected){return selected.every(r=>p.allergens?.[r]==='free')}
function candidateCompatible(p,selected){return selected.every(r=>['free','unknown'].includes(p.allergens?.[r]||'unknown'))}
function minDate(now=new Date()){
 const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Cuiaba',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(now);
 const g=k=>Number(parts.find(p=>p.type===k).value);const d=new Date(Date.UTC(g('year'),g('month')-1,g('day')+5));return d.toISOString().slice(0,10);
}
function quantityStep(p){return p.qtyStep||((p.kind==='sweet'||p.kind==='custom'||p.min===30)?5:1)}
function maxQty(p){return p.min+Math.floor((99999-p.min)/quantityStep(p))*quantityStep(p)}
function legalQty(n,product){const p=typeof product==='number'?{min:product}:product;return Number.isSafeInteger(n)&&n>=p.min&&n<=maxQty(p)&&(n-p.min)%quantityStep(p)===0}
function normalizeQty(n,p){return Math.min(maxQty(p),p.min+Math.max(0,Math.ceil((n-p.min)/quantityStep(p)))*quantityStep(p))}

const data={RESTRICTIONS,CATEGORIES,PRODUCTS:P,SEASON,compatible,candidateCompatible,minDate,legalQty,quantityStep,maxQty,normalizeQty};
if(typeof module!=='undefined'&&module.exports)module.exports=data;else root.DoSweet=data;
})(typeof window!=='undefined'?window:globalThis);
