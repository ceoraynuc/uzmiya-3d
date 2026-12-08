// Extra feature checks (Dec 8 audit). Run: npm run build && npx vite preview --port 4173, then node scripts/check-extra-features.cjs
const { chromium } = require('playwright');
const URL='http://localhost:4173/uzmiya-3d/';
(async()=>{
 const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-unsafe-swiftshader']});
 const res={}; const errs=[];
 const p=await b.newPage({viewport:{width:1440,height:900}});
 p.on('pageerror',e=>errs.push(e.message)); p.on('console',m=>{if(m.type()==='error')errs.push(m.text())});
 await p.goto(URL+'?autoplay=0'); await p.waitForTimeout(6000);
 const name=()=>p.locator('.rail-info .ri-name').first().innerText();
 const n0=await name();
 // wheel
 await p.mouse.move(720,350); await p.mouse.wheel(0,400); await p.waitForTimeout(1500);
 const n1=await name(); res.wheel = n0!==n1; 
 // click side garment (right of center)
 const before=await name();
 await p.mouse.click(1000,330); await p.waitForTimeout(1800);
 res.clickSide = (await name())!==before;
 // autoplay
 const ap=p.getByRole('button',{name:/auto-play/i});
 await ap.click(); await p.waitForTimeout(300);
 const lbl=await ap.getAttribute('aria-label');
 const a0=await name(); await p.waitForTimeout(7000); const a1=await name();
 res.autoplayAdvances = a0!==a1; res.autoplayLabel=lbl;
 await p.getByRole('button',{name:/Pause auto-play/i}).click();
 const s0=await name(); await p.waitForTimeout(6000); res.pauseHolds = s0===(await name());
 // spin
 await p.getByRole('button',{name:/Rotate this piece/i}).click(); await p.waitForTimeout(700);
 await p.screenshot({path:'uz-spin.png'}); 
 // search
 await p.getByRole('button',{name:'Search'}).click().catch(()=>{});
 const inp=p.locator('input[placeholder^="Search"]'); await inp.fill('knit'); await p.waitForTimeout(1500);
 const sn=await name(); res.search = /knit/i.test(sn) || sn; 
 await p.screenshot({path:'uz-search.png'});
 await p.getByRole('button',{name:'Clear search'}).click().catch(()=>{}); await p.waitForTimeout(800);
 // wishlist filter
 await p.getByRole('button',{name:/Save to wishlist/i}).click(); const wn=await name(); await p.waitForTimeout(300);
 await p.getByRole('button',{name:/^Wishlist, /}).click(); await p.waitForTimeout(1500);
 res.wishFilter = (await name())===wn; res.wishCount=await p.getByRole('button',{name:/^Wishlist, /}).getAttribute('aria-label');
 await p.screenshot({path:'uz-wish.png'});
 await p.getByRole('button',{name:/^Wishlist, /}).click(); await p.waitForTimeout(800);
 // card checkout path
 await p.getByRole('button',{name:/^View /}).click(); await p.waitForTimeout(800);
 await p.locator('.sizes [role=radio], .sizes button').nth(2).click();
 await p.locator('[data-add-btn]').click(); await p.waitForTimeout(3000);
 await p.keyboard.press('Escape').catch(()=>{}); await p.waitForTimeout(600);
 if(await p.locator('.modal-overlay').count()) await p.locator('.close-btn').first().click().catch(()=>{});
 await p.getByRole('button',{name:/^Open bag/}).click(); await p.waitForTimeout(800);
 await p.getByRole('button',{name:/Checkout/i}).last().click(); await p.waitForTimeout(800);
 await p.fill('#f-name','Ayesha Khan'); await p.fill('#f-phone','03001234567'); await p.fill('#f-address','House 12, Street 4, Gulshan-e-Iqbal');
 await p.selectOption('#f-city',{index:1});
 await p.locator('input[name=payment]').nth(1).check();
 await p.getByRole('button',{name:/place order|pay|confirm/i}).last().click(); await p.waitForTimeout(500);
 res.cardErrors=await p.locator('.err').allInnerTexts();
 await p.fill('#f-card','4242 4242 4242 4242'); await p.fill('#f-expiry','12/29'); await p.fill('#f-cvc','123');
 await p.screenshot({path:'uz-card.png',fullPage:true});
 await p.getByRole('button',{name:/place order|pay|confirm/i}).last().click(); await p.waitForTimeout(1200);
 res.confirmation=(await p.locator('main').innerText()).slice(0,160).replace(/\n/g,' ');
 // reduced motion
 const ctx=await b.newContext({viewport:{width:390,height:844},reducedMotion:'reduce',hasTouch:true,isMobile:true});
 const q=await ctx.newPage(); q.on('pageerror',e=>errs.push('rm:'+e.message));
 await q.goto(URL); await q.waitForTimeout(6000);
 const r0=await q.locator('.rail-info .ri-name').first().innerText(); await q.waitForTimeout(6000);
 res.reducedNoAutoplay = r0===(await q.locator('.rail-info .ri-name').first().innerText());
 res.reducedPressed = await q.getByRole('button',{name:/auto-play/i}).getAttribute('aria-pressed');
 await q.screenshot({path:'uz-rm-phone.png'});
 res.errs=errs; console.log(JSON.stringify(res,null,1)); await b.close();
})();
