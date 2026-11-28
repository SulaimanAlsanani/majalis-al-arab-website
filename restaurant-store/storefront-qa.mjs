import assert from 'node:assert/strict';
import { chromium } from 'playwright';
import { mkdir } from 'node:fs/promises';
await mkdir('visual-artifacts/storefront',{recursive:true});
const origin=process.env.SITE_ORIGIN||'http://127.0.0.1:4174';
const base=origin+'/restaurant-store/';
const browser=await chromium.launch({headless:true});
try {
 for(const width of [390,1440]){
  const page=await browser.newPage({viewport:{width,height:900},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://images.unsplash.com/**',route=>route.abort());
  await page.goto(base,{waitUntil:'domcontentloaded'});
  await page.locator('.feature-category').first().waitFor();
  assert.equal(await page.locator('.feature-category').count(),12);
  const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+2);
  assert.equal(overflow,false,'home horizontal overflow');
  await page.screenshot({path:'visual-artifacts/storefront/home-'+width+'.png'});
  await page.locator('#home-carousel-produce').locator('..').getByRole('button',{name:'عرض الكل ←'}).click();
  await page.waitForURL('**/#/menu');
  assert.equal(await page.locator('.product-card').count(),10);
  await page.goto(base,{waitUntil:'domcontentloaded'});
  for(const name of ['hero.webp','table.webp','dish-01.webp','dish-02.webp']){
   const url=origin+'/assets/odoo-preview/img/'+name;
   const response=await page.request.get(url);
   assert.equal(response.status(),200,name);
   const decoded=await page.evaluate(async url=>{const img=new Image();img.src=url;await img.decode();return img.naturalWidth>0},url);
   assert.ok(decoded,name+' must decode');
  }
  await page.goto(base+'#/menu');
  await page.locator('.product-card').first().waitFor();
  assert.equal(await page.locator('.product-card').count(),120);
  for(const id of [3,8]){
   const img=page.locator('.card-photo img[data-product-image="'+id+'"]');
   await img.scrollIntoViewIfNeeded();
   await img.evaluate(el=>el.decode());
   assert.ok(await img.evaluate(el=>el.naturalWidth>0&&el.src.includes('/assets/odoo-preview/img/dish-')));
  }
  await page.screenshot({path:'visual-artifacts/storefront/menu-'+width+'.png'});
  await page.locator('.card-photo[data-product="3"]').click();
  await page.locator('.detail-route h1').waitFor();
  assert.match(await page.locator('.detail-route h1').textContent(),/مظبي/);
  assert.equal(errors.length,0,errors.join('\n'));
  await page.screenshot({path:'visual-artifacts/storefront/detail-'+width+'.png'});
  await page.close();
  console.log('Storefront QA passed at '+width+'px');
 }
}finally{await browser.close()}
