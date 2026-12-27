const KEY='golden-carnival-v1'; const $=s=>document.querySelector(s); const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); const safeUrl=(s)=>{s=String(s||'').trim();return /^(https?:\/\/|assets\/|data:image\/(png|jpeg|webp|gif);base64,)/i.test(s)?s:''}; const money=n=>'₹'+Number(n||0).toLocaleString('en-IN'); let defaults; function validConfiguration(value){
  return value && typeof value==='object' && value.brand && typeof value.brand==='object'
    && typeof value.brand.name==='string' && Array.isArray(value.brand.buttons)
    && value.brand.buttons.every(button=>button && typeof button.id==='string' && typeof button.label==='string')
    && Array.isArray(value.items) && value.items.every(item=>item && item.id!=null && typeof item.name==='string' && typeof item.category==='string' && (item.images==null || Array.isArray(item.images)) && (item.sizes==null || Array.isArray(item.sizes)))
    && Array.isArray(value.categories) && value.categories.every(category=>category && typeof category.name==='string')
    && (value.reviews==null || Array.isArray(value.reviews) && value.reviews.every(review=>review && typeof review==='object'));
}
async function load(){
  const response=await fetch('data/restaurant.json');
  if(!response.ok)throw new Error('Menu request failed');
  defaults=await response.json();
  if(!validConfiguration(defaults))throw new Error('Invalid menu configuration');
  try{
    const saved=JSON.parse(localStorage.getItem(KEY));
    if(validConfiguration(saved))return saved;
  }catch{}
  return structuredClone(defaults);
} function save(data){localStorage.setItem(KEY,JSON.stringify(data))} function theme(b){for(const [k,v] of Object.entries(b.colors||{}))if(/^#[0-9a-f]{6}$/i.test(v))document.documentElement.style.setProperty('--'+k,v);if(b.headingFont)document.documentElement.style.setProperty('--heading',b.headingFont);if(b.bodyFont)document.documentElement.style.setProperty('--body',b.bodyFont)} function toast(s){const t=$('#toast');if(!t)return;t.textContent=s;t.style.display='block';clearTimeout(window.tt);window.tt=setTimeout(()=>t.style.display='none',3000)} function activeOffer(i){return i.offer&&Number(i.discountPrice)>0&&Number(i.discountPrice)<Number(i.price)&&(!i.offerUntil||new Date(i.offerUntil+'T23:59:59')>=new Date())}function imagePath(i){return safeUrl(i.images?.[0])||'assets/images/waffle.webp'}
