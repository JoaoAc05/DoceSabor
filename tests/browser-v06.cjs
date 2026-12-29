// Optional desktop/mobile smoke test. Requires Chromium and Playwright.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox']});
 for(const viewport of [{width:1440,height:960},{width:390,height:844},{width:320,height:720}]){
  const page=await browser.newPage({viewport});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
  await page.locator('#cake-showcase .cake-card').last().waitFor();
  assert.equal(await page.locator('#cake-showcase .cake-card').count(),3);
  await page.locator('#encomendas').scrollIntoViewIfNeeded();
  await page.locator('#cake-showcase').scrollIntoViewIfNeeded();
  await page.locator('#cake-showcase .zoom-photo').first().click();
  await page.locator('#photo-image').waitFor();
  await page.waitForFunction(()=>document.getElementById('photo-image').naturalWidth>0);
  assert.equal(await page.locator('#photo-title').textContent(),'Bolo Chantilly');
  await page.locator('#photo-order').click();
  assert.equal(await page.locator('#product-dialog').evaluate(e=>e.open),true);
  await page.locator('#people').fill('20');
  await page.locator('#flavor').fill('Chocolate');
  await page.locator('#filling').fill('Brigadeiro');
  await page.locator('#product-form button[type=submit]').click();
  assert.equal(await page.locator('#basket-count').textContent(),'1');
  await page.locator('#dessert-showcase button').click();
  await page.waitForFunction(()=>document.querySelector('#catalog-title').textContent==='Sobremesas');
  assert.equal(await page.locator('#products .dessert-card').count(),10);
  await page.locator('#products [data-product="torta-banoffee"]').click();
  await page.locator('#size').fill('Serve 6 pessoas');
  await page.locator('#product-form button[type=submit]').click();
  assert.equal(await page.locator('#basket-count').textContent(),'2');
  await page.locator('#basket-open').click();
  assert.match(await page.locator('#basket-items').textContent(),/Bolo Chantilly/);
  assert.match(await page.locator('#basket-items').textContent(),/Torta Banoffee/);
  await page.locator('[data-close=basket-dialog]').first().click();
  await page.locator('#encomendas').scrollIntoViewIfNeeded();
  await page.locator('#cake-showcase').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>[...document.querySelectorAll('#cake-showcase img')].every(i=>i.complete&&i.naturalWidth>0));
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth);
  assert.equal(overflow,false);
  assert.deepEqual(errors,[]);
  if(process.env.SCREENSHOT_DIR){
   await page.locator('#encomendas').scrollIntoViewIfNeeded();
   await page.screenshot({path:path.join(process.env.SCREENSHOT_DIR,'cake-'+viewport.width+'.png')});
  }
  console.log('Browser '+viewport.width+'×'+viewport.height+': gallery, zoom, order flow, images, no horizontal overflow or JS errors.');
  await page.close();
 }
 // An old cart must not guess a new coating or dessert on behalf of the customer.
 const page=await browser.newPage();
 await page.goto(pathToFileURL(path.resolve(__dirname,'../index.html')).href);
 await page.evaluate(()=>localStorage.setItem('doce-sabor:cesta:v1',JSON.stringify({rows:[
  {key:'old',id:'bolo-personalizado',qty:1,details:{flavor:'Baunilha'}},
  {key:'kept',id:'traditional-brigadeiro',qty:30,details:{}}
 ]})));
 await page.reload();
 await page.locator('#basket-open').click();
 assert.equal(await page.locator('#basket-retired-notice').isVisible(),true);
 assert.equal(await page.locator('#basket-count').textContent(),'1');
 await browser.close();
})().catch(e=>{console.error(e);process.exit(1)});
