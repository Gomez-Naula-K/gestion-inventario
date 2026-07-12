const API = '/api';

const healthBadge = document.getElementById('health-badge');
const productForm = document.getElementById('product-form');
const movementForm = document.getElementById('movement-form');
const productError = document.getElementById('product-error');
const movementError = document.getElementById('movement-error');
const productsBody = document.querySelector('#products-table tbody');
const movementsBody = document.querySelector('#movements-table tbody');
const productsEmpty = document.getElementById('products-empty');
const movementsEmpty = document.getElementById('movements-empty');
const productSelect = document.getElementById('productId');

async function checkHealth() {
  try {
    const res = await fetch('/health');
    if (!res.ok) throw new Error();
    healthBadge.textContent = '● Servidor conectado';
    healthBadge.className = 'badge badge-ok';
  } catch {
    healthBadge.textContent = '● Servidor no disponible';
    healthBadge.className = 'badge badge-error';
  }
}

async function loadProducts() {
  const res = await fetch(`${API}/products`);
  const { data } = await res.json();

  productsBody.innerHTML = '';
  productSelect.innerHTML = '';

  productsEmpty.hidden = data.length > 0;

  data.forEach((product) => {
    const row = document.createElement('tr');
    row.innerHTML = `
      <td>${product.id}</td>
      <td>${escapeHtml(product.name)}</td>
      <td>${escapeHtml(product.sku)}</td>
      <td><strong>${product.quantity}</strong></td>
      <td>${new Date(product.createdAt).toLocaleString()}</td>
    `;
    productsBody.appendChild(row);

    const option = document.createElement('option');
    option.value = product.id;
    option.textContent = `#${product.id} — ${product.name} (${product.sku})`;
    productSelect.appendChild(option);
  });
}

async function loadMovements() {
  const res = await fetch(`${API}/movements`);
  const { data } = await res.json();

  movementsBody.innerHTML = '';
  movementsEmpty.hidden = data.length > 0;

  data
    .slice()
    .reverse()
    .forEach((mov) => {
      const row = document.createElement('tr');
      const tagClass = mov.type === 'ENTRADA' ? 'tag-entrada' : 'tag-salida';
      row.innerHTML = `
        <td>${mov.id}</td>
        <td>#${mov.productId}</td>
        <td><span class="tag ${tagClass}">${mov.type}</span></td>
        <td>${mov.quantity}</td>
        <td>${mov.resultingStock}</td>
        <td>${escapeHtml(mov.reason || '-')}</td>
        <td>${new Date(mov.timestamp).toLocaleString()}</td>
      `;
      movementsBody.appendChild(row);
    });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

productForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  productError.textContent = '';

  const name = document.getElementById('name').value.trim();
  const sku = document.getElementById('sku').value.trim();
  const quantity = Number(document.getElementById('quantity').value) || 0;

  const res = await fetch(`${API}/products`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name, sku, quantity }),
  });
  const body = await res.json();

  if (!res.ok) {
    productError.textContent = body.error;
    return;
  }

  productForm.reset();
  await loadProducts();
});

movementForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  movementError.textContent = '';

  const productId = Number(document.getElementById('productId').value);
  const type = document.getElementById('type').value;
  const quantity = Number(document.getElementById('movQuantity').value);
  const reason = document.getElementById('reason').value.trim();

  if (!productId) {
    movementError.textContent = 'Primero registra al menos un producto.';
    return;
  }

  const res = await fetch(`${API}/movements`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ productId, type, quantity, reason }),
  });
  const body = await res.json();

  if (!res.ok) {
    movementError.textContent = body.error;
    return;
  }

  movementForm.reset();
  await Promise.all([loadProducts(), loadMovements()]);
});

async function init() {
  await checkHealth();
  await loadProducts();
  await loadMovements();
}

init();
setInterval(checkHealth, 10000);
