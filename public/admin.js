// public/admin.js
// Admin panel logic for Tech Weather Store

document.addEventListener('DOMContentLoaded', () => {
  if (!requireAdmin()) return;
  loadProductsAdmin();
});

/* =========================
   AUTH & GUARDS
========================= */

function requireAdmin() {
  const user = getUser();
  if (!user) {
    showAdminError('Login required');
    return false;
  }
  if (user.role !== 'admin') {
    showAdminError('Admin role required');
    return false;
  }
  return true;
}

/* =========================
   UI HELPERS
========================= */

function showAdminError(msg) {
  const el = document.getElementById('error');
  if (!el) return;
  el.textContent = `❌ ${msg}`;
  el.classList.remove('hidden');
}

function hideAdminError() {
  const el = document.getElementById('error');
  if (!el) return;
  el.classList.add('hidden');
}

function resetForm() {
  document.getElementById('editId').value = '';
  document.getElementById('name').value = '';
  document.getElementById('price').value = '';
  document.getElementById('description').value = '';
  document.getElementById('category').value = '';
  document.getElementById('icon').value = '';
  document.getElementById('weather').value = 'all';
  document.getElementById('stock').value = 0;
  document.getElementById('isActive').value = 'true';
}

function fillForm(p) {
  document.getElementById('editId').value = p._id;
  document.getElementById('name').value = p.name || '';
  document.getElementById('price').value = p.price ?? '';
  document.getElementById('description').value = p.description || '';
  document.getElementById('category').value = p.category || '';
  document.getElementById('icon').value = p.icon || '📦';
  document.getElementById('weather').value = p.weather || 'all';
  document.getElementById('stock').value = p.stock ?? 0;
  document.getElementById('isActive').value = String(p.isActive ?? true);
}

/* =========================
   LOAD PRODUCTS
========================= */

async function loadProductsAdmin() {
  hideAdminError();

  try {
    const res = await apiFetch('/api/products');
    const products = res.data;

    const tbody = document.getElementById('productsTable');
    tbody.innerHTML = '';

    if (!products.length) {
      tbody.innerHTML = `<tr><td colspan="6">No products</td></tr>`;
      return;
    }

    tbody.innerHTML = products.map(p => `
      <tr onclick='selectProduct(${JSON.stringify(p).replace(/'/g, '&apos;')})'>
        <td>${p.icon || '📦'}</td>
        <td>${escapeHtml(p.name)}</td>
        <td>$${p.price}</td>
        <td>${p.weather}</td>
        <td>${p.isActive ? '✅' : '⛔'}</td>
        <td>
          <button class="small-btn" onclick="event.stopPropagation(); editProduct('${p._id}')">Edit</button>
          <button class="small-btn danger-btn" onclick="event.stopPropagation(); deleteProduct('${p._id}')">Delete</button>
        </td>
      </tr>
    `).join('');

  } catch (e) {
    showAdminError(e.message);
  }
}

/* =========================
   CRUD ACTIONS
========================= */

function selectProduct(p) {
  fillForm(p);
}

async function editProduct(id) {
  try {
    const res = await apiFetch(`/api/products/${id}`);
    fillForm(res.data);
  } catch (e) {
    showAdminError(e.message);
  }
}

async function saveProduct() {
  hideAdminError();

  const id = document.getElementById('editId').value.trim();

  const payload = {
    name: document.getElementById('name').value.trim(),
    price: Number(document.getElementById('price').value),
    description: document.getElementById('description').value.trim(),
    category: document.getElementById('category').value.trim(),
    icon: document.getElementById('icon').value.trim() || '📦',
    weather: document.getElementById('weather').value,
    stock: Number(document.getElementById('stock').value),
    isActive: document.getElementById('isActive').value === 'true'
  };

  if (!payload.name || !payload.description || !payload.category) {
    return showAdminError('Please fill all required fields');
  }

  try {
    if (id) {
      await apiFetch(`/api/products/${id}`, {
        method: 'PUT',
        body: payload
      });
    } else {
      await apiFetch('/api/products', {
        method: 'POST',
        body: payload
      });
    }

    resetForm();
    loadProductsAdmin();

  } catch (e) {
    showAdminError(e.message);
  }
}

async function deleteProduct(id) {
  if (!confirm('Delete this product?')) return;

  try {
    await apiFetch(`/api/products/${id}`, { method: 'DELETE' });
    loadProductsAdmin();
  } catch (e) {
    showAdminError(e.message);
  }
}

/* =========================
   UTIL
========================= */

function escapeHtml(text = '') {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
