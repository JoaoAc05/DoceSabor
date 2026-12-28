// Verify procedural scene creation with real Three geometries and a mock renderer.
// Actual WebGL rendering needs a real browser.
const assert=require('node:assert/strict');
const T=require('../assets/vendor/three.js');
let renders=0;class MockRenderer {constructor(){this.shadowMap={}}setPixelRatio(){}setSize(){}render(scene){assert.ok(scene.children.length>=5);renders++}}
T.WebGLRenderer=MockRenderer;
global.window={THREE:T};global.matchMedia=()=>({matches:true});global.devicePixelRatio=1;
global.innerHeight=900;global.requestAnimationFrame=()=>1;global.cancelAnimationFrame=()=>{};
global.IntersectionObserver=class{observe(){}};global.ResizeObserver=class{observe(){}};
function element(type){const events={};const classes=new Set();const button={disabled:false,textContent:'Explorar 3D',setAttribute(){},addEventListener(name,fn){events[name]=fn}};const canvas={addEventListener(){}};return {dataset:{scene:type},querySelector(sel){return sel==='canvas'?canvas:button},classList:{contains:n=>classes.has(n),add:n=>classes.add(n),remove:n=>classes.delete(n)},getBoundingClientRect:()=>({width:600,height:500,top:100}),addEventListener(){},button,events}}
const el=['sweets','cake','verrine'].map(element);
global.document={querySelectorAll:()=>el};
require('../js/scenes.js');
(async()=>{for(const e of el){await e.events.click();assert.equal(e.classList.contains('active'),true);assert.equal(e.button.textContent,'Voltar à foto');await e.events.click();assert.equal(e.classList.contains('active'),false);}assert.ok(renders>=3);console.log('Construção geométrica das 3 cenas e alternância da foto aprovadas (renderizador simulado).')})().catch(e=>{console.error(e);process.exitCode=1});
