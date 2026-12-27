let data, selected = 'All', search = '';
const dialog = $('#detail');
const img = (url, alt, extra = '') => '<img src="' + esc(safeUrl(url) || 'assets/images/waffle.webp') + '" alt="' + esc(alt) + '" ' + extra + ' onerror="this.onerror=null;this.src=\'assets/images/waffle.webp\'">';

load().then(d => {
  data = d;
  render();
}).catch(() => {
  $('#items').innerHTML = '<p role="alert">Menu could not load. Please refresh to try again.</p>';
});

function render() {
  const b = data.brand;
  theme(b);
  document.title = b.name;
  $('#brand').innerHTML = esc(b.shortName || b.name) + '<small>WAFFLE CAFE</small>';
  $('#name').innerHTML = esc(b.displayName || b.name).replace(/\n/g, '<br>') + '<span>.</span>';
  $('#tag').textContent = b.tagline;
  if (safeUrl(b.hero)) $('#heroImage').style.backgroundImage = 'url("' + safeUrl(b.hero).replace(/"/g, '%22') + '")';
  if (safeUrl(b.logo)) $('.mark').innerHTML = img(b.logo, b.name, 'style="width:100%;height:100%;object-fit:contain;border-radius:50%"');
  const links = { menu: '#menu', instagram: safeUrl(b.instagram), reviews: safeUrl(b.reviewUrl) || safeUrl(b.maps), directions: safeUrl(b.maps) };
  $('#actions').innerHTML = (b.buttons || []).map(x => links[x.id]
    ? '<a class="action ' + (x.id === 'menu' ? 'primary' : '') + '" href="' + esc(links[x.id]) + '" ' + (x.id !== 'menu' ? 'target="_blank" rel="noopener"' : '') + '>' + esc(x.label) + '</a>'
    : '<button class="action" data-unavailable>' + esc(x.label) + '</button>').join('');
  document.querySelectorAll('[data-unavailable]').forEach(button => button.addEventListener('click', () => toast(button.textContent + ' link has not been confirmed yet.')));
  $('#rating').innerHTML = b.rating ? '<span class="stars">★★★★★</span><strong>' + esc(b.rating) + '/5</strong><span>· ' + esc(b.reviewCount) + ' Google listing reviews</span>' : '';
  $('#notice').textContent = data.demo ? 'Illustrative menu & prices — please confirm with the café.' : '';
  $('#visitInfo').innerHTML = '<strong>' + esc(b.name) + '</strong><p>' + esc(b.address) + '</p><p>' + esc(b.hours) + '</p><a href="' + esc(safeUrl(b.maps)) + '" target="_blank" rel="noopener">Get directions</a><a href="tel:' + esc(String(b.phone || '').replace(/[^+\d]/g, '')) + '">' + esc(b.phone) + '</a>';
  $('#search').oninput = e => {
    search = e.target.value.trim().toLowerCase();
    renderItems();
  };
  renderItems();
  renderReviews();
}

function renderItems() {
  const enabledCategories = data.categories.filter(c => c.enabled !== false).map(c => c.name);
  const visibleItems = data.items.filter(i => enabledCategories.includes(i.category));
  const cats = ['All', ...(visibleItems.some(activeOffer) ? ['Offers'] : []), ...enabledCategories.filter(c => visibleItems.some(i => i.category === c))];
  if (!cats.includes(selected)) selected = 'All';
  const categoryBar = $('#categories');
  // Preserve the original buttons, keyboard focus and horizontal position while filtering.
  if (categoryBar.dataset.categories !== JSON.stringify(cats)) {
    categoryBar.innerHTML = cats.map(c => '<button class="category" aria-pressed="false" data-cat="' + esc(c) + '">' + esc(c) + '</button>').join('');
    categoryBar.dataset.categories = JSON.stringify(cats);
  }
  categoryBar.querySelectorAll('[data-cat]').forEach(button => {
    const active = selected === button.dataset.cat;
    button.classList.toggle('active', active);
    button.setAttribute('aria-pressed', String(active));
  });
  const items = visibleItems.filter(i => (selected === 'All' || selected === 'Offers' && activeOffer(i) || i.category === selected) && [i.name, i.description, i.category].join(' ').toLowerCase().includes(search));
  $('#categoryTitle').textContent = selected === 'All' ? 'All items' : selected;
  $('#count').textContent = items.length + (items.length === 1 ? ' item' : ' items');
  motion.forget($('#items').querySelectorAll('.item'));
  $('#items').innerHTML = items.length ? items.map((i, n) => '<button class="item" data-id="' + esc(i.id) + '" data-delay="' + Math.min(n * 45, 225) + '"><div class="item-photo">' + img(imagePath(i), i.name, 'loading="lazy" decoding="async"') + (i.available === false ? '<span class="item-tag">SOLD OUT</span>' : activeOffer(i) ? '<span class="item-tag">OFFER</span>' : i.featured ? '<span class="item-tag">SIGNATURE</span>' : '') + '</div><div class="item-text"><div><h3>' + (i.diet ? '<span class="veg ' + (i.diet === 'Non-veg' ? 'non' : '') + '"></span>' : '') + esc(i.name) + '</h3><p>' + esc(i.description) + '</p></div><div class="price">' + (activeOffer(i) ? '<del>' + money(i.price) + '</del>' + money(i.discountPrice) : money(i.price)) + '</div></div></button>').join('') : '<div class="empty-state"><h3>No matching items.</h3><p>Try a different search or choose another category.</p></div>';
  motion.observe($('#items').querySelectorAll('.item'));
}

$('#categories').addEventListener('click', e => {
  const button = e.target.closest('[data-cat]');
  if (!button || selected === button.dataset.cat) return;
  selected = button.dataset.cat;
  renderItems();
  const bar = $('#categories');
  const offset = button.getBoundingClientRect().left - bar.getBoundingClientRect().left;
  bar.scrollTo({ left: bar.scrollLeft + offset - (bar.clientWidth - button.offsetWidth) / 2, behavior: motionPreference.matches ? 'instant' : 'smooth' });
});
$('#items').addEventListener('click', e => {
  const button = e.target.closest('[data-id]');
  if (button) openItem(data.items.find(i => String(i.id) === button.dataset.id));
});

let lockedScroll = 0;
function openItem(i) {
  if (!i || dialog.open) return;
  const photos = i.images?.length ? i.images : [imagePath(i)];
  const price = activeOffer(i) ? money(i.discountPrice) : money(i.price);
  $('#detailBody').innerHTML = img(photos[0], i.name, 'class="detail-cover"') + (photos.length > 1 ? '<div class="gallery">' + photos.map((p, n) => '<button data-photo="' + n + '" aria-label="View photo ' + (n + 1) + '" aria-pressed="' + (n === 0) + '">' + img(p, i.name) + '</button>').join('') + '</div>' : '') + '<div class="detail-content"><p class="eyebrow">' + esc(i.category) + '</p><h2 id="detailTitle">' + esc(i.name) + '</h2><strong class="price" id="detailPrice">' + (activeOffer(i) ? '<del>' + money(i.price) + '</del>' : '') + price + '</strong><p>' + esc(i.description) + '</p>' + (i.sizes?.length ? '<h3>Sizes</h3>' + i.sizes.map((s, n) => '<button class="size" data-size="' + n + '" aria-pressed="false">' + esc(s.name) + ' · ' + money(s.price) + '</button>').join('') : '') + ['ingredients', 'serving', 'temperature', 'customization', 'allergens'].map(k => i[k] ? '<p><b>' + k[0].toUpperCase() + k.slice(1) + ':</b> ' + esc(i[k]) + '</p>' : '').join('') + '<p><strong>' + (i.available === false ? 'Sold out' : 'Available') + '</strong></p></div>';
  document.querySelectorAll('[data-photo]').forEach(button => button.onclick = () => {
    $('.detail-cover').src = safeUrl(photos[button.dataset.photo]) || 'assets/images/waffle.webp';
    document.querySelectorAll('[data-photo]').forEach(photo => photo.setAttribute('aria-pressed', String(photo === button)));
  });
  document.querySelectorAll('[data-size]').forEach(button => button.onclick = () => {
    document.querySelectorAll('.size').forEach(size => {
      size.classList.toggle('selected', size === button);
      size.setAttribute('aria-pressed', String(size === button));
    });
    $('#detailPrice').textContent = money(i.sizes[button.dataset.size].price);
  });
  lockedScroll = window.scrollY;
  document.body.style.top = '-' + lockedScroll + 'px';
  document.body.classList.add('detail-open');
  dialog.showModal();
  dialog.scrollTop = 0;
}
$('.close').onclick = () => dialog.close();
dialog.addEventListener('click', e => {
  const rect = dialog.getBoundingClientRect();
  if (e.target === dialog && (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom)) dialog.close();
});
dialog.addEventListener('close', () => {
  document.body.classList.remove('detail-open');
  document.body.style.top = '';
  window.scrollTo({ top: lockedScroll, behavior: 'instant' });
});

function renderReviews() {
  const reviews = data.reviews || [];
  $('#reviews').hidden = !reviews.length;
  if (!reviews.length) return;
  const cards = $('#reviewCards');
  const pause = $('#pause');
  cards.innerHTML = reviews.map(x => '<article><div class="stars">' + '★'.repeat(Math.max(0, Math.min(5, Number(x.rating) || 0))) + '</div><p>' + esc(x.text) + '</p><b>' + esc(x.name) + '</b><p>' + esc(x.source) + '</p></article>').join('');
  let paused = motionPreference.matches;
  const updatePause = () => {
    pause.textContent = paused ? 'Play' : 'Pause';
    pause.setAttribute('aria-label', paused ? 'Play review slideshow' : 'Pause review slideshow');
  };
  pause.onclick = () => { paused = !paused; updatePause(); };
  motionPreference.addEventListener('change', e => {
    if (e.matches) { paused = true; updatePause(); }
  });
  updatePause();
  const speed = Number(data.reviewSpeed);
  setInterval(() => {
    if (paused || document.hidden || cards.matches(':hover, :focus-within') || dialog.open) return;
    const step = cards.firstElementChild.getBoundingClientRect().width + 16;
    cards.scrollTo({ left: cards.scrollLeft + cards.clientWidth >= cards.scrollWidth - 5 ? 0 : cards.scrollLeft + step, behavior: motionPreference.matches ? 'instant' : 'smooth' });
  }, Number.isFinite(speed) ? Math.max(2000, speed) : 5000);
}
