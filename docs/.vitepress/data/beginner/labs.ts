export interface LabChecklistItem {
  id: string
  phase: string
  title: string
  detail: string
}

export const CAPSTONE_SHOPFAST_CHECKLIST: LabChecklistItem[] = [
  {
    id: 'phase-1-baseline',
    phase: 'Giai đoạn 1 • Baseline',
    title: 'Đo bản ShopFast v1.0 trong Chrome Incognito',
    detail: 'Mở Network (Slow 4G, Disable cache), Performance (CPU 4x slowdown) và ghi nhận Long Task tam giác đỏ khi gõ ô tìm kiếm 20.000 sản phẩm.',
  },
  {
    id: 'phase-2-crp',
    phase: 'Giai đoạn 2 • CRP',
    title: 'Kiểm chứng tách Render-Blocking & Parser-Blocking trên v2.0',
    detail: 'Đối chiếu print.css có media="print", app.js dùng defer và ảnh Hero <img> có fetchpriority="high" trong Network Tab.',
  },
  {
    id: 'phase-3-cls-lazy',
    phase: 'Giai đoạn 3 • CLS & Lazy Loading',
    title: 'Xác minh Zero CLS (0.00) và Lazy Loading ảnh sản phẩm',
    detail: 'Quan sát #promo-slot giữ chỗ sẵn trên v2.0 và các ảnh sản phẩm phía dưới dùng loading="lazy" với width/height tường minh.',
  },
  {
    id: 'phase-4-yielding',
    phase: 'Giai đoạn 4 • Runtime Yielding',
    title: 'So sánh Flame Chart khi gõ tìm kiếm 20.000 sản phẩm',
    detail: 'Gõ liên tục trên v2.0 ở CPU 4x slowdown và xác nhận Debounce + scheduler.yield() (50ms) đã triệt tiêu Long Task gây đơ bàn phím.',
  },
  {
    id: 'phase-5-report',
    phase: 'Giai đoạn 5 • Nghiệm thu',
    title: 'Hoàn tất đối chiếu Lighthouse & Coverage trước/sau',
    detail: 'So sánh điểm Performance, LCP, TBT, CLS và tỷ lệ Unused Bytes giữa v1-before và v2-after.',
  },
]
