(function(root){
'use strict';
const {legalQty,maxQty}=typeof module!=='undefined'&&module.exports?require('./catalogo.js'):root.DoSweet;
function formatDetails(d={}){return [['Sabor',d.flavor],['Pessoas por bolo',d.people],['Recheio',d.filling],['Tamanho',d.size],['Personalização',d.decoration],['Observações',d.notes]].filter(([,v])=>v).map(([l,v])=>l+': '+v).join(' · ')}
function addLine(rows,p,qty,details,editKey=null){
 if(!legalQty(qty,p))throw new Error('Quantidade inválida.');
 if(p.variants?.length&&!p.variants.includes(details.flavor))throw new Error('Selecione um sabor disponível.');
 const key=p.id+'|'+JSON.stringify(details);
 const next=rows.filter(r=>r.key!==editKey).map(r=>({...r}));
 const same=next.find(r=>r.key===key);
 if(same){if(same.qty+qty>maxQty(p))throw new Error('Quantidade máxima excedida.');same.qty+=qty}
 else next.push({key,id:p.id,qty,details});
 return next;
}
function buildMessage(rows,byId,date,restrictions=[],notes=''){
 const body=rows.map(r=>{const p=byId.get(r.id);const d=formatDetails(r.details);return '• '+p.name+(p.categoryLabel?' ('+p.categoryLabel+')':'')+' — '+r.qty+' '+p.unit+(d?'\n  '+d:'');}).join('\n');
 return 'Olá, Jacqueline! Gostaria de solicitar um orçamento da Doce Sabor.\n\nMinha cesta:\n'+body+'\n\nData desejada de retirada: '+date.split('-').reverse().join('/')+'\nAtendimento: retirada em Marcelândia – MT.'+(restrictions.length?'\nRestrições alimentares: '+restrictions.join(', ')+'. Favor confirmar a composição e condições de preparo.':'')+(notes.trim()?'\nObservações gerais: '+notes.trim():'')+'\n\nPoderia confirmar a disponibilidade, o orçamento e as orientações de retirada? Obrigado(a)!';
}
const api={formatDetails,addLine,buildMessage};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.DoOrder=api;
})(typeof window!=='undefined'?window:globalThis);
