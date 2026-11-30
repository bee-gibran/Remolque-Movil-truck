// Sistema de Carrito RPG
const CartSystem = {
  items: JSON.parse(localStorage.getItem('rpg_cart')) || [],
  lastOrderTime: parseInt(localStorage.getItem('last_order_xp')) || 0,

  saveCart() {
    localStorage.setItem('rpg_cart', JSON.stringify(this.items));
    this.updateBadge();
  },

  addItem(productId) {
    const product = APP_DATA.menu.find(p => p.id === productId);
    if (!product) return;

    const existing = this.items.find(item => item.id === productId);
    if (existing) {
      existing.cantidad += 1;
    } else {
      this.items.push({ ...product, cantidad: 1 });
    }
    this.saveCart();
    RPGSystem.showToast(`🍔 ${product.nombre} agregado al inventario`);
  },

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveCart();
    this.renderModal();
  },

  updateBadge() {
    const totalItems = this.items.reduce((sum, item) => sum + item.cantidad, 0);
    const countEl = document.getElementById('cart-count');
    if (countEl) countEl.textContent = totalItems;
  },

  openModal() {
    this.renderModal();
    const modal = document.getElementById('cart-modal');
    if (modal) modal.style.display = 'flex';
  },

  closeModal() {
    const modal = document.getElementById('cart-modal');
    if (modal) modal.style.display = 'none';
  },

  renderModal() {
    const listEl = document.getElementById('cart-items');
    const summaryEl = document.getElementById('cart-summary');
    const sendBtn = document.getElementById('send-order-btn');
    if (!listEl || !summaryEl || !sendBtn) return;

    if (this.items.length === 0) {
      listEl.innerHTML = `<p style="color: var(--text-muted);">Tu inventario está vacío. ¡Agrega platos del menú!</p>`;
      summaryEl.innerHTML = '';
      sendBtn.style.display = 'none';
      return;
    }

    sendBtn.style.display = 'block';
    let totalPrecio = 0;
    let totalXP = 0;

    listEl.innerHTML = this.items.map(item => {
      const subtotal = item.precio * item.cantidad;
      const subXP = item.xp * item.cantidad;
      totalPrecio += subtotal;
      totalXP += subXP;

      return `
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.6rem; border-bottom: 1px solid #2d2d3a; padding-bottom: 0.5rem;">
          <div>
            <strong>${item.icono} ${item.nombre}</strong> x${item.cantidad}<br>
            <small style="color: var(--text-muted);">$${subtotal.toLocaleString()} • ✨ +${subXP} XP</small>
          </div>
          <button class="btn btn-outline" style="padding: 0.3rem 0.6rem;" onclick="CartSystem.removeItem(${item.id})" aria-label="Eliminar">🗑️</button>
        </div>
      `;
    }).join('');

    summaryEl.innerHTML = `
      <p><strong>Total a pagar:</strong> $${totalPrecio.toLocaleString()}</p>
      <p style="color: var(--accent-gold);"><strong>Recompensa de misión:</strong> ✨ +${totalXP} XP</p>
    `;
  },

  checkout() {
    if (this.items.length === 0) return;

    let totalPrecio = 0;
    let totalXP = 0;
    const detalle = this.items.map(item => {
      const subtotal = item.precio * item.cantidad;
      totalPrecio += subtotal;
      totalXP += item.xp * item.cantidad;
      return `- ${item.cantidad}x ${item.nombre} ($${subtotal.toLocaleString()})`;
    }).join('\n');

    const mensaje = `¡Hola ${APP_DATA.negocio.nombre}! Quiero hacer este pedido:\n\n${detalle}\n\n*Total: $${totalPrecio.toLocaleString()}*`;
    const waUrl = `https://wa.me{APP_DATA.negocio.whatsapp}?text=${encodeURIComponent(mensaje)}`;

    // 1. Limpiar carrito y cerrar modal
    this.items = [];
    this.saveCart();
    this.closeModal();

    // 2. Evitar XP infinita (10 minutos de enfriamiento entre pedidos)
    const ahora = Date.now();
    const cooldown = 10 * 60 * 1000;

    if (ahora - this.lastOrderTime > cooldown) {
      this.lastOrderTime = ahora;
      localStorage.setItem('last_order_xp', ahora);
      RPGSystem.addXP(totalXP, 'Misión de pedido completada');
    } else {
      RPGSystem.showToast('⏳ Pedido enviado (recompensa XP en enfriamiento)');
    }

    // 3. Abrir WhatsApp de forma segura en móvil y PC
    window.location.href = waUrl;
  }
};

// Renderizar Blog (función reutilizable para actualizar estado "Leído")
function renderBlog() {
  const blogGrid = document.getElementById('blog-grid');
  if (!blogGrid) return;

  const readPosts = JSON.parse(localStorage.getItem('read_posts')) || [];
  blogGrid.innerHTML = APP_DATA.blog.map(post => {
    const yaLeido = readPosts.includes(post.id);
    return `
      <article class="card">
        <div class="card-img">${post.icono}</div>
        <div class="card-body">
          <div>
            <small style="color: var(--text-muted)">📅 ${post.fecha}</small>
            <h3 style="margin: 0.4rem 0;">${post.titulo}</h3>
            <span class="xp-tag">${yaLeido ? '✅ Leído' : `📖 +${post.xpLectura} XP por leer`}</span>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">${post.resumen}</p>
          </div>
          <button class="btn btn-outline" onclick="openPost(${post.id})">Leer Historia</button>
        </div>
      </article>
    `;
  }).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  RPGSystem.init();
  TrailerRadar.init();
  CartSystem.updateBadge();

  // Menú móvil
  const menuBtn = document.getElementById('menu-btn');
  const navLinks = document.getElementById('nav-links');
  if (menuBtn && navLinks) {
    menuBtn.addEventListener('click', () => navLinks.classList.toggle('active'));
    navLinks.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => navLinks.classList.remove('active'));
    });
  }

  // Renderizar Menú de Comidas
  const menuGrid = document.getElementById('menu-grid');
  if (menuGrid) {
    menuGrid.innerHTML = APP_DATA.menu.map(item => `
      <article class="card">
        <div class="card-img">${item.icono}</div>
        <div class="card-body">
          <div>
            <div class="card-header">
              <h3>${item.nombre}</h3>
              <span class="price">$${item.precio.toLocaleString()}</span>
            </div>
            <span class="xp-tag">✨ +${item.xp} XP al pedir</span>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">${item.descripcion}</p>
          </div>
          <button class="btn btn-primary" onclick="CartSystem.addItem(${item.id})">
            ➕ Agregar al Pedido
          </button>
        </div>
      </article>
    `).join('');
  }

  // Renderizar Blog
  renderBlog();

  // Configurar enlaces sociales usando los IDs exactos del HTML
  const linkIg = document.getElementById('link-ig');
  const linkFb = document.getElementById('link-fb');
  if (linkIg) linkIg.href = APP_DATA.negocio.instagram;
  if (linkFb) linkFb.href = APP_DATA.negocio.facebook;
});

// Funciones del Modal del Blog (sin XP infinita)
function openPost(id) {
  const post = APP_DATA.blog.find(p => p.id === id);
  if (!post) return;

  const readPosts = JSON.parse(localStorage.getItem('read_posts')) || [];
  const yaLeido = readPosts.includes(post.id);

  const botonRecompensa = yaLeido
    ? `<button class="btn btn-outline" disabled style="opacity: 0.6; cursor: not-allowed;">✅ Ya reclamaste la XP de esta historia</button>`
    : `<button class="btn btn-primary" onclick="claimPostXP(${post.id})">✨ Reclamar +${post.xpLectura} XP</button>`;

  document.getElementById('modal-body').innerHTML = `
    <h2>${post.icono} ${post.titulo}</h2>
    <p style="color: var(--text-muted); margin-bottom: 1rem;">Publicado el ${post.fecha}</p>
    <p style="line-height: 1.6; margin-bottom: 1.5rem;">${post.contenido}</p>
    ${botonRecompensa}
  `;
  document.getElementById('blog-modal').style.display = 'flex';
}

function claimPostXP(id) {
  const post = APP_DATA.blog.find(p => p.id === id);
  if (!post) return;

  const readPosts = JSON.parse(localStorage.getItem('read_posts')) || [];
  if (readPosts.includes(id)) return;

  readPosts.push(id);
  localStorage.setItem('read_posts', JSON.stringify(readPosts));

  RPGSystem.addXP(post.xpLectura, `Lectura: ${post.titulo}`);
  renderBlog(); // Actualiza la tarjeta a "✅ Leído" al instante
  closeModal();
}

function closeModal() {
  const modal = document.getElementById('blog-modal');
  if (modal) modal.style.display = 'none';
}
