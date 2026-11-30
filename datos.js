const APP_DATA = {
  negocio: {
    nombre: "Burger Quest Trailer",
    whatsapp: "3223903988", // Cambia por tu número real
    instagram: "https://instagram.com",
    facebook: "https://www.facebook.com/profile.php?id=61596935734063&mibextid=ZbWKwL"
  },
  radar: {
    enServicio: true, // Cambia a false cuando cierres
    zonaActual: "Parque Principal - Esquina Norte",
    barrio: "Centro",
    horarioHoy: "5:00 PM - 11:30 PM",
    referencia: "Frente a la fuente luminosa, busca las luces neón."
  },
  avatares: ["🧑‍🍳", "🧙‍♂️", "🥷", "🐉", "🤖", "🦊"],
  menu: [
    {
      id: 1,
      nombre: "La Jefe Final (Doble Carne)",
      descripcion: "Doble carne artesanal, queso cheddar fundido, tocineta crocante y salsa secreta de la casa.",
      precio: 22000,
      xp: 50,
      icono: "🍔"
    },
    {
      id: 2,
      nombre: "Papas Críticas Suprema",
      descripcion: "Papas rústicas bañadas en queso fundido, trozos de chorizo santarrosano y cebollín.",
      precio: 15000,
      xp: 35,
      icono: "🍟"
    },
    {
      id: 3,
      nombre: "Perro Caliente Legendario",
      descripcion: "Salchicha alemana jumbo, cebolla caramelizada, piña asada y ripio de papa.",
      precio: 16000,
      xp: 40,
      icono: "🌭"
    }
  ],
  blog: [
    {
      id: 1,
      titulo: "Cómo nació nuestro remolque ambulante",
      fecha: "28 Nov 2026",
      resumen: "De cocinar en casa para amigos a construir nuestra propia cocina sobre ruedas...",
      contenido: "Todo comenzó con una plancha pequeña y el sueño de llevar comida callejera de verdad a cada rincón. Hoy cada parada es una nueva misión y ustedes son los protagonistas de esta aventura gastronómica.",
      xpLectura: 20,
      icono: "🚐"
    },
    {
      id: 2,
      titulo: "El secreto detrás de nuestras salsas",
      fecha: "25 Nov 2026",
      resumen: "Probamos más de 15 combinaciones antes de encontrar la fórmula perfecta...",
      contenido: "Una buena hamburguesa no es nada sin su salsa. Usamos ingredientes frescos, ajo rostizado y un toque ahumado que desbloquea el verdadero sabor en cada mordisco.",
      xpLectura: 20,
      icono: "🧪"
    }
  ]
};

const RPGSystem = {
  state: {
    xp: parseInt(localStorage.getItem('player_xp')) || 0,
    avatarIndex: parseInt(localStorage.getItem('player_avatar')) || 0
  },

  init() {
    this.renderHUD();
  },

  getLevel() {
    // Cada 100 XP sube 1 nivel
    return Math.floor(this.state.xp / 100) + 1;
  },

  getRank(level) {
    if (level === 1) return "Novato Hambriento";
    if (level === 2) return "Explorador Callejero";
    if (level === 3) return "Catador Oficial";
    return "Leyenda del Remolque 👑";
  },

  addXP(amount, motivo) {
    this.state.xp += amount;
    localStorage.setItem('player_xp', this.state.xp);
    this.renderHUD();
    alert(`🎉 +${amount} XP ganados por: ${motivo}`);
  },

  changeAvatar() {
    this.state.avatarIndex = (this.state.avatarIndex + 1) % APP_DATA.avatares.length;
    localStorage.setItem('player_avatar', this.state.avatarIndex);
    this.renderHUD();
  },

  renderHUD() {
    const level = this.getLevel();
    const xpInCurrentLevel = this.state.xp % 100;
    const avatarEl = document.getElementById('rpg-avatar');
    const infoEl = document.getElementById('rpg-info');
    const barEl = document.getElementById('rpg-xp-bar');

    if (avatarEl) avatarEl.textContent = APP_DATA.avatares[this.state.avatarIndex];
    if (infoEl) {
      infoEl.innerHTML = `
        <strong>Nivel ${level} - ${this.getRank(level)}</strong><br>
        <small style="color: var(--text-muted)">XP: ${this.state.xp} (${xpInCurrentLevel}/100 para subir) • Clic en avatar para cambiar</small>
      `;
    }
    if (barEl) barEl.style.width = `${xpInCurrentLevel}%`;
  }
};
const TrailerRadar = {
  init() {
    this.renderStatus();
    const searchInput = document.getElementById('radar-search');
    if (searchInput) {
      searchInput.addEventListener('input', (e) => this.checkZone(e.target.value));
    }
  },

  renderStatus() {
    const container = document.getElementById('radar-display');
    const { enServicio, zonaActual, barrio, horarioHoy, referencia } = APP_DATA.radar;

    container.innerHTML = `
      <div class="status-badge ${enServicio ? '' : 'offline'}">
        ${enServicio ? '🟢 EN SERVICIO AHORA' : '🔴 FUERA DE SERVICIO'}
      </div>
      <h3>📍 ${zonaActual} (${barrio})</h3>
      <p style="color: var(--text-muted); margin: 0.4rem 0;">🕒 Horario hoy: <strong>${horarioHoy}</strong></p>
      <p style="font-size: 0.9rem;">💡 ${referencia}</p>
    `;
  },

  checkZone(query) {
    const feedback = document.getElementById('radar-feedback');
    const q = query.trim().toLowerCase();
    if (!q) {
      feedback.textContent = "";
      return;
    }

    const { zonaActual, barrio, enServicio } = APP_DATA.radar;
    const coincide = zonaActual.toLowerCase().includes(q) || barrio.toLowerCase().includes(q);

    if (coincide && enServicio) {
      feedback.innerHTML = `<span style="color: var(--status-online)">✅ ¡Sí! Estamos cerca de "${query}" ahora mismo.</span>`;
    } else if (coincide && !enServicio) {
      feedback.innerHTML = `<span style="color: var(--accent-gold)">⚠️ Solemos ir a "${query}", pero ahora estamos cerrados.</span>`;
    } else {
      feedback.innerHTML = `<span style="color: var(--text-muted)">❌ Hoy no estamos en "${query}". Revisa nuestra ubicación actual arriba.</span>`;
    }
  }
};
document.addEventListener('DOMContentLoaded', () => {
  // Inicializar módulos independientes
  RPGSystem.init();
  TrailerRadar.init();

  // Menú móvil
  const menuBtn = document.getElementById('menu-btn');
  const navLinks = document.getElementById('nav-links');
  menuBtn.addEventListener('click', () => navLinks.classList.toggle('active'));

  // Renderizar Menú de Comidas
  const menuGrid = document.getElementById('menu-grid');
  APP_DATA.menu.forEach(item => {
    const msg = encodeURIComponent(`¡Hola! Quiero pedir: ${item.nombre} ($${item.precio.toLocaleString()})`);
    const waLink = `https://wa.me{APP_DATA.negocio.whatsapp}?text=${msg}`;

    menuGrid.innerHTML += `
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
          <a href="${waLink}" target="_blank" class="btn btn-primary" onclick="RPGSystem.addXP(${item.xp}, 'Pedido de ${item.nombre}')">
            Pedir por WhatsApp
          </a>
        </div>
      </article>
    `;
  });

  // Renderizar Blog
  const blogGrid = document.getElementById('blog-grid');
  APP_DATA.blog.forEach(post => {
    blogGrid.innerHTML += `
      <article class="card">
        <div class="card-img">${post.icono}</div>
        <div class="card-body">
          <div>
            <small style="color: var(--text-muted)">📅 ${post.fecha}</small>
            <h3 style="margin: 0.4rem 0;">${post.titulo}</h3>
            <span class="xp-tag">📖 +${post.xpLectura} XP por leer</span>
            <p style="color: var(--text-muted); font-size: 0.9rem; margin-bottom: 1rem;">${post.resumen}</p>
          </div>
          <button class="btn btn-outline" onclick="openPost(${post.id})">Leer Historia</button>
        </div>
      </article>
    `;
  });

  // Configurar enlaces sociales
  document.getElementById('link-ig').href = APP_DATA.negocio.instagram;
  document.getElementById('link-fb').href = APP_DATA.negocio.facebook;
  document.getElementById('float-wa').href = `https://wa.me{APP_DATA.negocio.whatsapp}`;
});

// Funciones del Modal del Blog
function openPost(id) {
  const post = APP_DATA.blog.find(p => p.id === id);
  if (!post) return;

  document.getElementById('modal-body').innerHTML = `
    <h2>${post.icono} ${post.titulo}</h2>
    <p style="color: var(--text-muted); margin-bottom: 1rem;">Publicado el ${post.fecha}</p>
    <p style="line-height: 1.8;">${post.contenido}</p>
  `;
  document.getElementById('blog-modal').classList.add('active');
  RPGSystem.addXP(post.xpLectura, `Leer "${post.titulo}"`);
}

function closeModal() {
  document.getElementById('blog-modal').classList.remove('active');
}
