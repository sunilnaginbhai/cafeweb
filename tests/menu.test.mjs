import { Window } from 'happy-dom';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import assert from 'node:assert/strict';
const root=fileURLToPath(new URL('../', import.meta.url));
const configuration=JSON.parse(readFileSync(root+'data/restaurant.json','utf8'));
let checks=0;
function check(name,fn){fn();checks++;console.log('PASS '+name)}
async function app({saved, config=configuration, reduced=false, unavailable=false, failFetch=false}={}){
 const window=new Window({url:'https://cafe.example/'});
 window.document.write(readFileSync(root+'index.html','utf8').replace(/<script.*?<\/script>/gs,'').replace(/<link[^>]+>/g,''));
 if(saved!==undefined)window.localStorage.setItem('golden-carnival-v1',saved);
 const listeners=[];
 window.matchMedia=()=>({matches:reduced,addEventListener:(type,fn)=>listeners.push(fn)});
 window.fetch=async()=>({ok:!failFetch,json:async()=>structuredClone(config)});
 window.structuredClone=structuredClone;
 window.scrollTo=()=>{};
 window.requestAnimationFrame=()=>1;
 window.setInterval=()=>1;
 window.HTMLElement.prototype.scrollTo=function(){};
 if(unavailable)window.IntersectionObserver=undefined;
 window.document.querySelector('dialog').showModal=function(){this.open=true};
 window.document.querySelector('dialog').close=function(){this.open=false;this.dispatchEvent(new window.Event('close'))};
 window.eval(['js/store.js','js/motion.js','js/app.js'].map(file=>readFileSync(root+file,'utf8')).join('\n')); 
 await new Promise(r=>setTimeout(r,25));
 return {window,document:window.document,listeners};
}
let {window:w,document:d}=await app();
check('default menu loads all 9 cards',()=>assert.equal(d.querySelectorAll('.item').length,9));
const waffle=d.querySelector('[data-cat="Waffles"]');waffle.focus();waffle.click();
check('category selection preserves focused button',()=>{assert.equal(d.activeElement,waffle);assert.equal(waffle.getAttribute('aria-pressed'),'true');assert.equal(d.querySelectorAll('.item').length,1);assert.equal(d.querySelector('#count').textContent,'1 item')});
const search=d.querySelector('#search');search.value='  CHOCOLATE  ';search.dispatchEvent(new w.Event('input'));
check('search trims spaces and ignores case',()=>assert.equal(d.querySelectorAll('.item').length,1));
search.value='zzzz';search.dispatchEvent(new w.Event('input'));
check('empty search state explains recovery',()=>assert.ok(d.querySelector('.empty-state')));
search.value='';search.dispatchEvent(new w.Event('input'));d.querySelector('.item').click();
check('detail modal has accessible title and scroll lock',()=>{assert.equal(d.querySelector('dialog').open,true);assert.ok(d.body.classList.contains('detail-open'));assert.equal(d.querySelector('#detailTitle').textContent,'Chocolate Strawberry Waffle')});
d.querySelector('.close').click();
check('closing modal releases page scroll',()=>{assert.equal(d.querySelector('dialog').open,false);assert.ok(!d.body.classList.contains('detail-open'))});
d.querySelector('[data-unavailable]').click();
check('unconfirmed social link shows message',()=>assert.match(d.querySelector('#toast').textContent,/not been confirmed/));
await w.happyDOM.abort();
const disabled=structuredClone(configuration);disabled.categories[0].enabled=false;disabled.items[0].offer=true;disabled.items[0].discountPrice=100;
({window:w,document:d}=await app({config:disabled}));
check('disabled categories do not leak into Offers',()=>{assert.equal(d.querySelector('[data-cat="Offers"]'),null);assert.equal(d.querySelectorAll('.item').length,8)});await w.happyDOM.abort();
for(const saved of ['{bad json','{"brand":{}}','{"brand":{"name":"Broken","buttons":[]},"items":[null],"categories":[]}']){
 ({window:w,document:d}=await app({saved}));check('invalid local configuration falls back to defaults',()=>assert.equal(d.querySelectorAll('.item').length,9));await w.happyDOM.abort();
}
({window:w,document:d}=await app({reduced:true,unavailable:true}));
check('reduced motion and missing IntersectionObserver keep menu usable',()=>assert.equal(d.querySelectorAll('.item').length,9));await w.happyDOM.abort();
const custom=structuredClone(configuration);custom.items[0].id=42;custom.items[0].sizes=[{name:'Large',price:249}];custom.items[0].images.push('assets/images/brownie.webp');custom.reviews=[{name:'Guest',text:'Lovely',rating:5}];
({window:w,document:d}=await app({config:custom,reduced:true}));d.querySelector('.item').click();d.querySelector('.size').click();
check('numeric IDs, gallery, and size selection work',()=>{assert.equal(d.querySelector('#detailPrice').textContent,'₹249');assert.equal(d.querySelector('.size').getAttribute('aria-pressed'),'true');assert.equal(d.querySelectorAll('[data-photo]').length,2)});
d.querySelector('[data-photo="1"]').click();
check('gallery updates selected photo',()=>{assert.match(d.querySelector('.detail-cover').src,/brownie.webp/);assert.equal(d.querySelector('[data-photo="1"]').getAttribute('aria-pressed'),'true')});
check('review autoplay starts paused with reduced motion',()=>assert.equal(d.querySelector('#pause').textContent,'Play'));await w.happyDOM.abort();
({window:w,document:d}=await app({failFetch:true}));
check('failed data fetch leaves page shell and recovery message',()=>{assert.ok(d.querySelector('.hero'));assert.match(d.querySelector('[role="alert"]').textContent,/refresh/)});await w.happyDOM.abort();
console.log(checks+' checks passed');
