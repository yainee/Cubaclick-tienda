// Cubaclick – versión sencilla con administración básica
const STORAGE_KEY = "cubaclick_sencilla_admin_v1";

const defaultData = {
  productos: [
    {
      id: "p1",
      nombre: "Jugo 2L cóctel",
      categoria: "Bebidas",
      precio: 5.8,
      stock: 10,
      unidad: "pomo",
      imagen: ""
    }
  ],
  combos: [
    {
      id: "c1",
      nombre: "Combo #1",
      descripcion: "5 lb de carne de cerdo, 11 lb de pollo, 5 lb de arroz. Regalo: 1 colcha.",
      precio: 65,
      imagen: ""
    }
  ],
  remesas: {
    cupRate: 430,
    mlcRate: 1,
    wpDestino: ""
  },
  portadaUrl: "",
  ventas: []
};

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return structuredClone(defaultData);
    const parsed = JSON.parse(raw);
    return { ...structuredClone(defaultData), ...parsed };
  } catch (e) {
    console.error("Error leyendo datos, usando default:", e);
    return structuredClone(defaultData);
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

let data = loadData();
let cart = [];
let clickAudio = null;

function playClick() {
  try {
    if (!clickAudio) clickAudio = document.getElementById("clickSound");
    if (clickAudio) clickAudio.play().catch(() => {});
  } catch (_) {}
}

// Navegación secciones
function showSection(id) {
  document.querySelectorAll(".section").forEach((s) => s.classList.remove("active"));
  const sec = document.getElementById(id);
  if (sec) sec.classList.add("active");
}

function showOverlay(show) {
  const overlay = document.getElementById("overlay");
  if (!overlay) return;
  overlay.classList.toggle("show", show);
}

function openModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.add("show");
  showOverlay(true);
}

function closeModal(id) {
  const modal = document.getElementById(id);
  if (!modal) return;
  modal.classList.remove("show");
  showOverlay(false);
}

// Categorías
function getCategorias() {
  const cats = new Set();
  data.productos.forEach((p) => cats.add(p.categoria || "Otros"));
  return Array.from(cats);
}

function renderCategorias() {
  const list = document.getElementById("categoryList");
  list.innerHTML = "";
  const cats = getCategorias();
  cats.forEach((cat, idx) => {
    const li = document.createElement("li");
    const btn = document.createElement("button");
    btn.textContent = cat;
    btn.addEventListener("click", () => {
      document.querySelectorAll("#categoryList button").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      renderProductos(cat);
      const title = document.getElementById("categoryTitle");
      if (title) title.textContent = cat;
      playClick();
    });
    if (idx === 0) btn.classList.add("active");
    li.appendChild(btn);
    list.appendChild(li);
  });
  if (cats[0]) {
    renderProductos(cats[0]);
    const title = document.getElementById("categoryTitle");
    if (title) title.textContent = cats[0];
  }
}

// Productos
function renderProductos(categoria) {
  const container = document.getElementById("productList");
  container.innerHTML = "";
  const productos = data.productos.filter((p) => (p.categoria || "Otros") === categoria);
  if (!productos.length) {
    container.innerHTML = "<p>No hay productos en esta categoría.</p>";
    return;
  }
  productos.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card product-card";

    if (p.imagen) {
      const img = document.createElement("img");
      img.className = "product-img";
      img.src = p.imagen;
      img.alt = p.nombre;
      card.appendChild(img);
    }

    const name = document.createElement("div");
    name.className = "product-name";
    name.textContent = p.nombre;

    const meta = document.createElement("div");
    meta.className = "product-meta";
    meta.textContent = `${p.unidad || ""} · Stock: ${p.stock}`;
    if (p.stock !== undefined && p.stock <= 5) {
      const span = document.createElement("span");
      span.className = "stock-low";
      span.textContent = "  (pocas unidades)";
      meta.appendChild(span);
    }

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = `${Number(p.precio || 0).toFixed(2)} USD`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Agregar al carrito";
    btn.addEventListener("click", () => {
      addToCart({
        tipo: "producto",
        id: p.id,
        nombre: p.nombre,
        precio: Number(p.precio || 0)
      });
      playClick();
    });

    card.appendChild(name);
    card.appendChild(meta);
    card.appendChild(price);
    card.appendChild(btn);
    container.appendChild(card);
  });
}

// Productos destacados
function renderFeatured() {
  const container = document.getElementById("featuredList");
  if (!container) return;
  container.innerHTML = "";
  const destacados = data.productos.slice(0, 4);
  destacados.forEach((p) => {
    const card = document.createElement("article");
    card.className = "card product-card";

    if (p.imagen) {
      const img = document.createElement("img");
      img.className = "product-img";
      img.src = p.imagen;
      img.alt = p.nombre;
      card.appendChild(img);
    }

    const name = document.createElement("div");
    name.className = "product-name";
    name.textContent = p.nombre;

    const meta = document.createElement("div");
    meta.className = "product-meta";
    meta.textContent = p.unidad || "";

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = `${Number(p.precio || 0).toFixed(2)} USD`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Agregar al carrito";
    btn.addEventListener("click", () => {
      addToCart({
        tipo: "producto",
        id: p.id,
        nombre: p.nombre,
        precio: Number(p.precio || 0)
      });
      playClick();
    });

    card.appendChild(name);
    card.appendChild(meta);
    card.appendChild(price);
    card.appendChild(btn);
    container.appendChild(card);
  });
}

// Combos
function renderCombos() {
  const container = document.getElementById("comboList");
  container.innerHTML = "";
  if (!data.combos.length) {
    container.innerHTML = "<p>No hay combos configurados.</p>";
    return;
  }
  data.combos.forEach((c) => {
    const card = document.createElement("article");
    card.className = "card combo-card";

    if (c.imagen) {
      const img = document.createElement("img");
      img.className = "combo-img";
      img.src = c.imagen;
      img.alt = c.nombre;
      card.appendChild(img);
    }

    const name = document.createElement("div");
    name.className = "combo-name";
    name.textContent = c.nombre;

    const meta = document.createElement("div");
    meta.className = "combo-meta";
    meta.textContent = c.descripcion || "";

    const price = document.createElement("div");
    price.className = "price";
    price.textContent = `${Number(c.precio || 0).toFixed(2)} USD`;

    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Agregar al carrito";
    btn.addEventListener("click", () => {
      addToCart({
        tipo: "combo",
        id: c.id,
        nombre: c.nombre,
        precio: Number(c.precio || 0)
      });
      playClick();
    });

    card.appendChild(name);
    card.appendChild(meta);
    card.appendChild(price);
    card.appendChild(btn);
    container.appendChild(card);
  });
}

// Carrito
function renderCart() {
  const container = document.getElementById("cartItems");
  const totalEl = document.getElementById("cartTotal");
  container.innerHTML = "";
  if (!cart.length) {
    container.innerHTML = "<p>El carrito está vacío.</p>";
    totalEl.textContent = "0.00";
    return;
  }
  let total = 0;
  cart.forEach((item, index) => {
    const row = document.createElement("div");
    row.className = "cart-item";

    const col1 = document.createElement("div");
    col1.textContent = `${item.nombre} x${item.cantidad}`;

    const col2 = document.createElement("div");
    const subtotal = item.precio * item.cantidad;
    col2.textContent = `${subtotal.toFixed(2)} USD`;

    const col3 = document.createElement("button");
    col3.className = "secondary";
    col3.type = "button";
    col3.textContent = "–";
    col3.addEventListener("click", () => {
      if (item.cantidad > 1) {
        item.cantidad -= 1;
      } else {
        cart.splice(index, 1);
      }
      renderCart();
      playClick();
    });

    row.appendChild(col1);
    row.appendChild(col2);
    row.appendChild(col3);
    container.appendChild(row);
    total += subtotal;
  });
  totalEl.textContent = total.toFixed(2);
}

function addToCart(item) {
  const existing = cart.find((c) => c.tipo === item.tipo && c.id === item.id);
  if (existing) {
    existing.cantidad += 1;
  } else {
    cart.push({ ...item, cantidad: 1 });
  }
  renderCart();
}

function openCart() {
  document.getElementById("cartPanel").classList.add("open");
  showOverlay(true);
}

function closeCart() {
  document.getElementById("cartPanel").classList.remove("open");
  showOverlay(false);
}

// Remesas
function handleRemesasSubmit(e) {
  e.preventDefault();
  const usd = parseFloat(document.getElementById("remesasUsd").value || "0");
  const cupRateInput = document.getElementById("remesasCupRate");
  const mlcRateInput = document.getElementById("remesasMlcRate");

  let cupRate = parseFloat(cupRateInput.value || "0");
  let mlcRate = parseFloat(mlcRateInput.value || "0");

  if (!cupRate) cupRate = data.remesas.cupRate;
  if (!mlcRate) mlcRate = data.remesas.mlcRate;

  const cup = usd * cupRate;
  const mlc = usd * mlcRate;

  data.remesas.cupRate = cupRate;
  data.remesas.mlcRate = mlcRate;
  saveData();

  const box = document.getElementById("remesasResultado");
  box.innerHTML = `
    <p><strong>${usd.toFixed(2)} USD</strong> equivale aproximadamente a:</p>
    <ul style="margin-left:1rem; margin-top:0.35rem;">
      <li><strong>${cup.toLocaleString("es-CU", { maximumFractionDigits: 0 })} CUP</strong> (tasa ${cupRate})</li>
      <li><strong>${mlc.toFixed(2)} MLC</strong> (tasa ${mlcRate})</li>
    </ul>
  `;
}

// Checkout y ventas
function registrarVenta(total) {
  data.ventas.push({
    id: "v" + Date.now().toString(36),
    fecha: new Date().toISOString(),
    items: structuredClone(cart),
    total: total
  });
  saveData();
}

function descontarStock() {
  cart.forEach((item) => {
    if (item.tipo === "producto") {
      const p = data.productos.find((x) => x.id === item.id);
      if (p) {
        p.stock = Math.max(0, (p.stock || 0) - item.cantidad);
      }
    }
    // Para combos no descontamos nada por ahora (versión sencilla)
  });
  saveData();
}

function handleCheckoutSubmit(e) {
  e.preventDefault();
  if (!cart.length) {
    alert("El carrito está vacío.");
    return;
  }
  const nombre = document.getElementById("chkNombre").value.trim();
  const telefono = document.getElementById("chkTelefono").value.trim();
  const direccion = document.getElementById("chkDireccion").value.trim();
  const nota = document.getElementById("chkNota").value.trim();

  const total = cart.reduce((sum, i) => sum + i.precio * i.cantidad, 0);

  const itemsText = cart
    .map((i) => `- ${i.nombre} x${i.cantidad} = ${(i.precio * i.cantidad).toFixed(2)} USD`)
    .join("\n");

  const mensaje =
    `Hola, este es un pedido desde Cubaclick:%0A%0A` +
    `🧾 *Detalle de compra*%0A` +
    `${itemsText.replace(/\n/g, "%0A")}%0A%0A` +
    `Total: ${total.toFixed(2)} USD%0A%0A` +
    `👤 *Familiar:* ${nombre}%0A` +
    `📱 *Teléfono:* ${telefono}%0A` +
    `📍 *Dirección:* ${direccion}%0A` +
    (nota ? `📝 *Nota al mensajero:* ${nota}%0A%0A` : "%0A") +
    `Enviado automáticamente desde la web de Cubaclick.`;

  const wpDestino = data.remesas.wpDestino || "";
  if (!wpDestino) {
    alert("Falta configurar el número de WhatsApp para recibir pedidos en Administración > Remesas.");
    return;
  }

  registrarVenta(total);
  descontarStock();
  renderCategorias();
  renderFeatured();

  const url = `https://wa.me/${encodeURIComponent(wpDestino)}?text=${mensaje}`;
  window.open(url, "_blank");

  cart = [];
  renderCart();
  closeModal("checkoutModal");
}

// Admin
const ADMIN_PASSWORD = "Cubaclick2020@*";

function setupAdmin() {
  const adminBtn = document.getElementById("adminBtn");
  const closeAdminBtn = document.getElementById("closeAdminBtn");
  const loginBtn = document.getElementById("adminLoginBtn");

  adminBtn.addEventListener("click", () => {
    openModal("adminModal");
    playClick();
  });

  closeAdminBtn.addEventListener("click", () => {
    closeModal("adminModal");
  });

  loginBtn.addEventListener("click", () => {
    const input = document.getElementById("adminPassword");
    if (input.value === ADMIN_PASSWORD) {
      document.getElementById("adminLogin").classList.add("hidden");
      document.getElementById("adminPanel").classList.remove("hidden");
      const urlSpan = document.getElementById("storeUrl");
      if (urlSpan) urlSpan.textContent = window.location.href;
      renderAdminProductos();
      renderAdminCombos();
      renderAdminRemesas();
      renderAdminPortada();
      renderReportes();
    } else {
      alert("Contraseña incorrecta.");
    }
  });

  document.querySelectorAll(".admin-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".admin-tab").forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");

      const target = tab.dataset.adminTarget;
      document.querySelectorAll(".admin-section").forEach((s) => s.classList.remove("active"));
      const sec = document.getElementById(target);
      if (sec) sec.classList.add("active");
      playClick();
    });
  });
}

function renderAdminProductos() {
  const tbody = document.querySelector("#adminProductsTable tbody");
  tbody.innerHTML = "";
  data.productos.forEach((p, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input value="${p.nombre || ""}" data-index="${index}" data-field="nombre" /></td>
      <td><input value="${p.categoria || ""}" data-index="${index}" data-field="categoria" /></td>
      <td><input type="number" step="0.01" value="${p.precio || 0}" data-index="${index}" data-field="precio" /></td>
      <td><input type="number" value="${p.stock || 0}" data-index="${index}" data-field="stock" /></td>
      <td><input value="${p.unidad || ""}" data-index="${index}" data-field="unidad" /></td>
      <td><input value="${p.imagen || ""}" data-index="${index}" data-field="imagen" /></td>
      <td><button type="button" class="danger" data-index="${index}">X</button></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      const idx = Number(input.dataset.index);
      const field = input.dataset.field;
      const p = data.productos[idx];
      if (!p) return;
      if (field === "precio") p.precio = parseFloat(input.value || "0");
      else if (field === "stock") p.stock = parseInt(input.value || "0", 10);
      else p[field] = input.value;
      saveData();
      renderCategorias();
      renderFeatured();
    });
  });

  tbody.querySelectorAll("button.danger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.index);
      data.productos.splice(idx, 1);
      saveData();
      renderAdminProductos();
      renderCategorias();
      renderFeatured();
    });
  });

  document.getElementById("addProductBtn").onclick = () => {
    data.productos.push({
      id: "p" + Date.now().toString(36),
      nombre: "Nuevo producto",
      categoria: "Otros",
      precio: 0,
      stock: 0,
      unidad: "",
      imagen: ""
    });
    saveData();
    renderAdminProductos();
    renderCategorias();
    renderFeatured();
  };
}

function renderAdminCombos() {
  const tbody = document.querySelector("#adminCombosTable tbody");
  tbody.innerHTML = "";
  data.combos.forEach((c, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input value="${c.nombre || ""}" data-index="${index}" data-field="nombre" /></td>
      <td><input value="${c.descripcion || ""}" data-index="${index}" data-field="descripcion" /></td>
      <td><input type="number" step="0.01" value="${c.precio || 0}" data-index="${index}" data-field="precio" /></td>
      <td><input value="${c.imagen || ""}" data-index="${index}" data-field="imagen" /></td>
      <td><button type="button" class="danger" data-index="${index}">X</button></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll("input").forEach((input) => {
    input.addEventListener("change", () => {
      const idx = Number(input.dataset.index);
      const field = input.dataset.field;
      const c = data.combos[idx];
      if (!c) return;
      if (field === "precio") c.precio = parseFloat(input.value || "0");
      else c[field] = input.value;
      saveData();
      renderCombos();
    });
  });

  tbody.querySelectorAll("button.danger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.index);
      data.combos.splice(idx, 1);
      saveData();
      renderAdminCombos();
      renderCombos();
    });
  });

  document.getElementById("addComboBtn").onclick = () => {
    data.combos.push({
      id: "c" + Date.now().toString(36),
      nombre: "Nuevo combo",
      descripcion: "",
      precio: 0,
      imagen: ""
    });
    saveData();
    renderAdminCombos();
    renderCombos();
  };
}

function renderAdminRemesas() {
  const cupInput = document.getElementById("adminCupRate");
  const mlcInput = document.getElementById("adminMlcRate");
  const wpInput = document.getElementById("adminWpDestino");
  cupInput.value = data.remesas.cupRate || "";
  mlcInput.value = data.remesas.mlcRate || "";
  wpInput.value = data.remesas.wpDestino || "";

  const form = document.getElementById("adminRemesasForm");
  form.onsubmit = (e) => {
    e.preventDefault();
    data.remesas.cupRate = parseFloat(cupInput.value || "0") || 0;
    data.remesas.mlcRate = parseFloat(mlcInput.value || "0") || 0;
    data.remesas.wpDestino = wpInput.value.trim();
    saveData();
    alert("Configuración guardada.");
  };
}

function renderAdminPortada() {
  const input = document.getElementById("adminPortadaUrl");
  input.value = data.portadaUrl || "";
  const hero = document.getElementById("heroPortada");

  if (data.portadaUrl && hero) {
    hero.style.backgroundImage = `url("${data.portadaUrl}")`;
  }

  document.getElementById("savePortadaBtn").onclick = () => {
    data.portadaUrl = input.value.trim();
    saveData();
    if (hero) {
      hero.style.backgroundImage = data.portadaUrl
        ? `url("${data.portadaUrl}")`
        : 'url("https://images.pexels.com/photos/5632406/pexels-photo-5632406.jpeg?auto=compress&cs=tinysrgb&w=1200")';
    }
    alert("Portada actualizada.");
  };
}

// Reportes
function renderReportes() {
  const cont = document.getElementById("reportesTop");
  cont.innerHTML = "";
  if (!data.ventas.length) {
    cont.innerHTML = "<p>Todavía no hay ventas registradas.</p>";
    return;
  }
  const contador = {};
  data.ventas.forEach((v) => {
    (v.items || []).forEach((i) => {
      const key = i.nombre;
      contador[key] = (contador[key] || 0) + (i.cantidad || 0);
    });
  });
  const lista = Object.entries(contador)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);

  lista.forEach(([nombre, cantidad]) => {
    const item = document.createElement("div");
    item.className = "sales-item";
    item.textContent = `${nombre} · ${cantidad} uds`;
    cont.appendChild(item);
  });
}

// Init
function setupNav() {
  document.querySelectorAll(".nav-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.target;
      showSection(target);
      playClick();
    });
  });

  document.getElementById("viewCartBtn").addEventListener("click", () => {
    openCart();
    playClick();
  });

  document.getElementById("closeCartBtn").addEventListener("click", () => {
    closeCart();
  });

  document.getElementById("overlay").addEventListener("click", () => {
    closeCart();
    closeModal("checkoutModal");
    closeModal("adminModal");
  });

  document.getElementById("checkoutBtn").addEventListener("click", () => {
    if (!cart.length) {
      alert("El carrito está vacío.");
      return;
    }
    openModal("checkoutModal");
    playClick();
  });

  document.getElementById("closeCheckoutBtn").addEventListener("click", () => {
    closeModal("checkoutModal");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  renderCategorias();
  renderFeatured();
  renderCombos();
  renderCart();
  setupNav();
  setupAdmin();

  const remCup = document.getElementById("remesasCupRate");
  const remMlc = document.getElementById("remesasMlcRate");
  if (remCup) remCup.value = data.remesas.cupRate;
  if (remMlc) remMlc.value = data.remesas.mlcRate;

  const remForm = document.getElementById("remesasForm");
  remForm.addEventListener("submit", handleRemesasSubmit);

  const checkoutForm = document.getElementById("checkoutForm");
  checkoutForm.addEventListener("submit", handleCheckoutSubmit);

  // Portada inicial
  if (data.portadaUrl) {
    const hero = document.getElementById("heroPortada");
    if (hero) hero.style.backgroundImage = `url("${data.portadaUrl}")`;
  }
});
