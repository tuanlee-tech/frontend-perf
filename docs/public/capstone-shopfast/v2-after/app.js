// Đã chạy với `defer` nên không chặn HTML Parser và DOM đã sẵn sàng!
const CATEGORIES = ['Laptop', 'Phone', 'Tai nghe', 'Bàn phím', 'Màn hình', 'Chuột gaming'];
const PRODUCTS = Array.from({ length: 20000 }, (_, i) => ({
  id: i + 1,
  name: `${CATEGORIES[i % CATEGORIES.length]} Pro Model #${i + 1}`,
  nameLower: `${CATEGORIES[i % CATEGORIES.length]} pro model #${i + 1}`,
  price: 500000 + (i % 50) * 250000,
}));

function makeThumbSvg(label, hue) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="240"><rect width="400" height="240" fill="hsl(${hue},65%,92%)"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="22" fill="hsl(${hue},55%,28%)">${label}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

// Helper nhường Main Thread chuẩn (ưu tiên scheduler.yield, fallback setTimeout)
function yieldToMain() {
  if ('scheduler' in window && 'yield' in window.scheduler) {
    return window.scheduler.yield();
  }
  return new Promise(resolve => setTimeout(resolve, 0));
}

function debounce(fn, delay = 180) {
  let timerId;
  return (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
}

function heavyScore(item, query) {
  let hash = 0;
  for (let k = 0; k < 260; k++) {
    hash = (hash * 31 + item.nameLower.charCodeAt(k % item.nameLower.length)) % 1000003;
  }
  return item.nameLower.includes(query) ? hash + 1 : 0;
}

const input = document.getElementById('search-input');
const stats = document.getElementById('search-stats');
const grid = document.getElementById('product-grid');

// Chèn banner vào khung đã giữ sẵn min-height -> CLS = 0!
setTimeout(() => {
  const slot = document.getElementById('promo-slot');
  slot.innerHTML = '<div class="promo-banner">✅ Khuyến mãi chèn vào khung giữ sẵn chiều cao -> CLS = 0.00!</div>';
}, 600);

function renderList(list) {
  // Mọi ảnh đều có width/height tường minh và loading="lazy" + decoding="async"
  grid.innerHTML = list.slice(0, 40).map((p, idx) => `
    <article class="card">
      <img
        src="${makeThumbSvg('SP #' + p.id, (idx * 37) % 360)}"
        width="400"
        height="240"
        loading="${idx < 4 ? 'eager' : 'lazy'}"
        decoding="async"
        alt="${p.name}"
      />
      <h3>${p.name}</h3>
      <div class="price">${p.price.toLocaleString('vi-VN')} ₫</div>
    </article>
  `).join('');
}

renderList(PRODUCTS);

// Biến token giúp hủy tìm kiếm cũ nếu user tiếp tục gõ (Abort stale work)
let activeSearchId = 0;

async function runChunkedSearch(query) {
  const currentId = ++activeSearchId;
  const t0 = performance.now();
  const q = query.trim().toLowerCase();
  const matched = [];
  const DEADLINE = 40; // Nhường Main Thread trước khi chạm ngưỡng Long Task 50ms
  let lastYield = performance.now();
  let yieldCount = 0;

  stats.textContent = 'Đang tìm kiếm mượt (chia nhỏ tác vụ)...';

  for (let i = 0; i < PRODUCTS.length; i++) {
    if (!q || heavyScore(PRODUCTS[i], q) > 0) {
      matched.push(PRODUCTS[i]);
    }
    if (performance.now() - lastYield >= DEADLINE) {
      await yieldToMain();
      if (currentId !== activeSearchId) return; // Hủy bỏ nếu có lượt gõ mới hơn!
      lastYield = performance.now();
      yieldCount++;
    }
  }

  renderList(matched);
  const dt = (performance.now() - t0).toFixed(1);
  stats.textContent = `Tìm thấy ${matched.length.toLocaleString()} sản phẩm (Chia thành ${yieldCount + 1} tác vụ nhỏ, tổng ${dt} ms — KHÔNG đóng băng gõ phím!)`;
}

input.addEventListener('input', debounce((e) => {
  runChunkedSearch(e.target.value);
}, 180));
