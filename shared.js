// ===== SHARED JS — THE VELVET VAULT =====

// ===== CUSTOM CURSOR =====
function initCursor() {
  const cursor = document.getElementById('cursor');
  const ring = document.getElementById('cursorRing');
  if (!cursor || !ring) return;
  let mx = 0, my = 0, rx = 0, ry = 0;
  document.addEventListener('mousemove', e => {
    mx = e.clientX; my = e.clientY;
    cursor.style.left = mx - 5 + 'px';
    cursor.style.top = my - 5 + 'px';
  });
  function loop() {
    rx += (mx - rx - 16) * 0.12;
    ry += (my - ry - 16) * 0.12;
    ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
    requestAnimationFrame(loop);
  }
  loop();
  document.querySelectorAll('a, button, .cta-btn, .product-card, input, select, textarea').forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.style.transform = 'scale(1.8)';
      ring.style.transform = 'scale(1.5)';
      ring.style.borderColor = 'rgba(212,175,55,0.7)';
    });
    el.addEventListener('mouseleave', () => {
      cursor.style.transform = 'scale(1)';
      ring.style.transform = 'scale(1)';
      ring.style.borderColor = 'rgba(212,175,55,0.4)';
    });
  });
}

// ===== PARTICLES =====
function initParticles(canvasId) {
  const canvas = document.getElementById(canvasId);
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
  const particles = [];
  const N = 80;
  class P {
    constructor() { this.reset(); }
    reset() {
      this.x = Math.random() * canvas.width;
      this.y = Math.random() * canvas.height + canvas.height;
      this.size = Math.random() * 1.5 + 0.2;
      this.vy = -(Math.random() * 0.3 + 0.1);
      this.vx = (Math.random() - 0.5) * 0.15;
      this.life = 0;
      this.maxLife = Math.random() * 250 + 150;
      const r = Math.random();
      this.color = r < 0.5 ? '212,175,55' : r < 0.8 ? '202,166,255' : '245,240,230';
    }
    update() {
      this.x += this.vx; this.y += this.vy; this.life++;
      if (this.life > this.maxLife || this.y < -10) this.reset();
    }
    draw() {
      const a = Math.sin((this.life / this.maxLife) * Math.PI) * 0.6;
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color},${a})`;
      ctx.shadowBlur = 4; ctx.shadowColor = `rgba(${this.color},0.4)`;
      ctx.fill(); ctx.shadowBlur = 0;
    }
  }
  for (let i = 0; i < N; i++) { const p = new P(); p.y = Math.random() * canvas.height; p.life = Math.random() * p.maxLife; particles.push(p); }
  function anim() { ctx.clearRect(0, 0, canvas.width, canvas.height); particles.forEach(p => { p.update(); p.draw(); }); requestAnimationFrame(anim); }
  anim();
  window.addEventListener('resize', () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; });
}

// ===== CART SYSTEM (Updated to sessionStorage) =====
const Cart = {
  get() { return JSON.parse(sessionStorage.getItem('vv_cart') || '[]'); },
  save(items) { sessionStorage.setItem('vv_cart', JSON.stringify(items)); },
  add(product) {
    const items = this.get();
    const existing = items.find(i => i.id === product.id);
    if (existing) existing.qty++;
    else items.push({ ...product, qty: 1 });
    this.save(items);
    this.updateCount();
    showToast(`${product.name} added to vault ✦`);
    Cart.render();
  },
  remove(id) {
    const items = this.get().filter(i => i.id !== id);
    this.save(items); this.updateCount(); Cart.render();
  },
  updateQty(id, delta) {
    const items = this.get();
    const item = items.find(i => i.id === id);
    if (item) { item.qty += delta; if (item.qty <= 0) return Cart.remove(id); }
    this.save(items); Cart.render();
  },
  total() { return this.get().reduce((sum, i) => sum + i.price * i.qty, 0); },
  count() { return this.get().reduce((sum, i) => sum + i.qty, 0); },
  updateCount() {
    const el = document.getElementById('cartCount');
    if (el) { const c = Cart.count(); el.textContent = c; el.style.display = c > 0 ? 'flex' : 'none'; }
  },
  render() {
    const panel = document.getElementById('cartItems');
    const total = document.getElementById('cartTotal');
    if (!panel) return;
    const items = this.get();
    if (items.length === 0) {
      panel.innerHTML = '<p style="text-align:center;color:rgba(245,240,230,0.3);font-style:italic;margin-top:3rem;font-family:\'Cormorant Garamond\',serif;">Your vault is empty</p>';
    } else {
      panel.innerHTML = items.map(i => `
        <div class="cart-item">
          <div class="cart-item-img">
            <img src="${i.img}" style="width:100%; height:100%; object-fit:cover;">
          </div>
          <div class="cart-item-info">
            <div class="cart-item-name">${i.name}</div>
            <div class="cart-item-price">₹${(i.price).toLocaleString()}</div>
            <div class="cart-item-qty">
              <button class="qty-btn" onclick="Cart.updateQty('${i.id}', -1)">−</button>
              <span class="qty-display">${i.qty}</span>
              <button class="qty-btn" onclick="Cart.updateQty('${i.id}', 1)">+</button>
              <button class="remove-btn" onclick="Cart.remove('${i.id}')" style="margin-left:0.5rem">✕ Remove</button>
            </div>
          </div>
        </div>`).join('');
    }
    if (total) total.textContent = '₹' + Cart.total().toLocaleString();
    Cart.updateCount();
  }
};

// ===== WISHLIST =====
const Wishlist = {
  get() { return JSON.parse(sessionStorage.getItem('vv_wishlist') || '[]'); },
  toggle(id) {
    const list = this.get();
    const i = list.indexOf(id);
    if (i === -1) { list.push(id); showToast('Added to wishlist ♡'); }
    else { list.splice(i, 1); showToast('Removed from wishlist'); }
    sessionStorage.setItem('vv_wishlist', JSON.stringify(list));
    return i === -1;
  },
  has(id) { return this.get().includes(id); }
};

// ===== TOAST =====
function showToast(msg) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg; t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2500);
}

// ===== NAV CART PANEL =====
function openCart() {
  document.getElementById('cartPanel')?.classList.add('open');
  document.getElementById('cartOverlay')?.classList.add('show');
  Cart.render();
}
function closeCart() {
  document.getElementById('cartPanel')?.classList.remove('open');
  document.getElementById('cartOverlay')?.classList.remove('show');
}

// ===== SEARCH =====
function openSearch() { document.getElementById('searchBar')?.classList.add('open'); document.getElementById('searchInput')?.focus(); }
function closeSearch() { document.getElementById('searchBar')?.classList.remove('open'); }

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initCursor();
  initParticles('particleCanvas');
  Cart.updateCount();
  document.getElementById('cartOverlay')?.addEventListener('click', closeCart);
});