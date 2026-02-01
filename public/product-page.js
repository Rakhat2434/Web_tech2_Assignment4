let productId = null;

function showPageError(msg) {
  const el = document.getElementById('error');
  el.textContent = `❌ Error: ${msg}`;
  el.classList.remove('hidden');
}

function hidePageError() {
  const el = document.getElementById('error');
  el.classList.add('hidden');
}

function getQueryId() {
  const url = new URL(window.location.href);
  return url.searchParams.get('id');
}

function goHome() {
  window.location.href = 'index.html';
}

async function loadProduct() {
  hidePageError();
  productId = getQueryId();
  if (!productId) return showPageError('No product id');

  try {
    const res = await fetch(`${API_BASE}/products/${productId}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to load product');

    const p = data.data;
    document.getElementById('pName').textContent = `${p.icon || '📦'} ${p.name}`;
    document.getElementById('pDesc').textContent = p.description || '';
    document.getElementById('pPrice').textContent = `$${p.price}`;
    document.getElementById('pStock').textContent = p.stock ?? 0;
    document.getElementById('pCategory').textContent = `🏷️ ${p.category}`;
    document.getElementById('pWeather').textContent = `🌦️ ${p.weather}`;
    document.getElementById('pActive').textContent = p.isActive ? '✅ active' : '⛔ inactive';

    await loadReviews();
  } catch (e) {
    showPageError(e.message);
  }
}

async function loadReviews() {
  const list = document.getElementById('reviewsList');
  list.innerHTML = '';

  const res = await fetch(`${API_BASE}/reviews?productId=${encodeURIComponent(productId)}`);
  const data = await res.json();

  if (!data.success) {
    list.innerHTML = `<div class="review-card">No reviews</div>`;
    return;
  }

  if (!data.data.length) {
    list.innerHTML = `<div class="review-card">No reviews yet</div>`;
    return;
  }

  list.innerHTML = data.data.map(r => {
    const date = r.createdAt ? new Date(r.createdAt).toLocaleString() : '';
    return `
      <div class="review-card">
        <div class="review-head">
          <div>⭐ ${r.rating}/5</div>
          <div>${date}</div>
        </div>
        <div class="review-meta">${(r.authorEmail || 'anonymous')}</div>
        <div style="margin-top:8px">${escapeHtml(r.comment || '')}</div>
      </div>
    `;
  }).join('');
}

async function addReview() {
  hidePageError();
  const token = getToken();
  if (!token) return showPageError('Login required to add review');

  const rating = Number(document.getElementById('rating').value);
  const comment = document.getElementById('comment').value.trim();

  try {
    const res = await fetch(`${API_BASE}/reviews`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...authHeader()
      },
      body: JSON.stringify({ product: productId, rating, comment })
    });

    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'Failed to create review');

    document.getElementById('comment').value = '';
    await loadReviews();
  } catch (e) {
    showPageError(e.message);
  }
}

// simple html escape (same as your function idea)
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

document.addEventListener('DOMContentLoaded', loadProduct);
