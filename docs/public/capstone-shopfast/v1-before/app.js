// LỖI 1: Tạo dữ liệu nặng đồng bộ ngay lúc parse <head> -> chặn HTML Parser!
const CATEGORIES = ['Laptop', 'Phone', 'Tai nghe', 'Bàn phím', 'Màn hình', 'Chuột gaming'];
const PRODUCTS = Array.from({ length: 20000 }, (_, i) => ({
  id: i + 1,
  name: `${CATEGORIES[i % CATEGORIES.length]} Pro Model #${i + 1}`,
  price: 500000 + (i % 50) * 250000,
  rating: (3.5 + (i % 15) * 0.1).toFixed(1),
}));

// Giả lập mã thừa (Unused JS) để xuất hiện màu đỏ trong Coverage Tab
function unusedLegacyExportReport(rows) {
  return rows.map(r => `${r.id},${r.name},${r.price}`).join('\n');
}

function makeThumbSvg(label, hue) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="400" height="240" fill="hsl(${hue},65%,92%)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="22" fill="hsl(${hue},55%,28%)">${label}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// LỖI 2: Hàm tính điểm nặng đồng bộ gây Long Task (>200ms) trên Main Thread
function heavyScore(item, query) {
  let hash = 0;
  for (let k = 0; k < 260; k++) {
    hash = (hash * 31 + item.name.charCodeAt(k % item.name.length)) % 1000003;
  }
  return item.name.toLowerCase().includes(query) ? hash + 1 : 0;
}

document.addEventListener('DOMContentLoaded', () => {
  const input = document.getElementById('search-input');
  const stats = document.getElementById('search-stats');
  const grid = document.getElementById('product-grid');

  // LỖI 3: Chèn banner trễ sau 600ms không đặt chiều cao trước -> gây CLS (Layout Shift)!
  setTimeout(() => {
    const slot = document.getElementById('promo-slot');
    slot.innerHTML = '<div class="promo-banner">⚡ Khuyến mãi chèn trễ gây nhảy bố cục (CLS)! Hãy kiểm tra track Layout Shifts trong Performance Tab.</div>';
  }, 600);

  function renderList(list) {
    // LỖI 4: Ảnh thiếu width/height và không có loading="lazy"
    grid.innerHTML = list.slice(0, 40).map((p, idx) => `
      <article class="card">
        <img src="${makeThumbSvg('SP #' + p.id, (idx * 37) % 360)}" alt="${p.name}" />
        <h3>${p.name}</h3>
        <div class="price">${p.price.toLocaleString('vi-VN')} ₫</div>
      </article>
    `).join('');
  }

  renderList(PRODUCTS);

  // LỖI 5: Chạy tìm kiếm nặng đồng bộ trên MỖI phím gõ (không debounce, không yield) -> INP cực tệ!
  input.addEventListener('input', (e) => {
    const t0 = performance.now();
    const q = e.target.value.trim().toLowerCase();
    const matched = [];
    for (let i = 0; i < PRODUCTS.length; i++) {
      if (!q || heavyScore(PRODUCTS[i], q) > 0) {
        matched.push(PRODUCTS[i]);
      }
    }
    renderList(matched);
    const dt = (performance.now() - t0).toFixed(1);
    stats.textContent = `Tìm thấy ${matched.length.toLocaleString()} sản phẩm (Chạy đồng bộ 1 Long Task mất ${dt} ms)`;
  });
});
