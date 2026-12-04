import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  CO_CHE_HOP_LE,
  NEN_TANG_HOP_LE,
  boQuaNgayCatalog,
  boQuaNgayLlms,
  renderLlmsTxt,
  taoCatalog,
  validateData,
} from './lib.mjs'

function muc(ghiDe = {}) {
  // Mặc định đủ ba nền tảng vì helper data() dưới đây đưa mục này vào
  // chon_nhanh của cả ba OS, mà validateData bắt gợi ý phải chạy được trên OS
  // tương ứng. Test nào cần một nền tảng thì tự khai đè.
  return {
    id: 'a', ten: 'A', repo: 'chu/kho',
    nen_tang: [...NEN_TANG_HOP_LE], nhom: 'bo_go', ghi_chu: 'ghi chú',
    ...ghiDe,
  }
}

function data(ds = [muc(), muc({ id: 'b', ten: 'B' })]) {
  return {
    muc: ds,
    chon_nhanh: { macos: ['a', 'b'], windows: ['a', 'b'], linux: ['a', 'b'] },
  }
}

test('validateData: dữ liệu hợp lệ không ném lỗi', () => {
  assert.doesNotThrow(() => validateData(data()))
})

test('validateData: id trùng thì ném lỗi', () => {
  assert.throws(() => validateData(data([muc(), muc()])), /id trùng "a"/)
})

test('validateData: thiếu trường bắt buộc thì ném lỗi', () => {
  const m = muc(); delete m.ghi_chu
  assert.throws(() => validateData(data([m, muc({ id: 'b', ten: 'B' })])), /thiếu trường "ghi_chu"/)
})

test('validateData: nen_tang rỗng thì ném lỗi', () => {
  assert.throws(
    () => validateData(data([muc({ nen_tang: [] }), muc({ id: 'b', ten: 'B' })])),
    /nen_tang phải là mảng không rỗng/,
  )
})

test('validateData: nen_tang lạ thì ném lỗi', () => {
  assert.throws(
    () => validateData(data([muc({ nen_tang: ['bsd'] }), muc({ id: 'b', ten: 'B' })])),
    /nen_tang lạ "bsd"/,
  )
})

test('validateData: nhom lạ thì ném lỗi', () => {
  assert.throws(
    () => validateData(data([muc({ nhom: 'khac' }), muc({ id: 'b', ten: 'B' })])),
    /nhom lạ "khac"/,
  )
})

test('validateData: repo null hợp lệ, repo sai định dạng thì ném lỗi', () => {
  assert.doesNotThrow(() =>
    validateData(data([muc({ repo: null, trang_chu: 'https://vi.du' }), muc({ id: 'b', ten: 'B' })])))
  assert.throws(
    () => validateData(data([muc({ repo: 'khong-co-gach-cheo' }), muc({ id: 'b', ten: 'B' })])),
    /repo phải dạng "owner\/name"/,
  )
})

test('validateData: chon_nhanh trỏ id không tồn tại thì ném lỗi', () => {
  const d = data(); d.chon_nhanh.linux = ['a', 'khong-ton-tai']
  assert.throws(() => validateData(d), /chon_nhanh\.linux: id không tồn tại "khong-ton-tai"/)
})

test('validateData: chon_nhanh thiếu số lượng thì ném lỗi', () => {
  const d = data(); d.chon_nhanh.macos = ['a']
  assert.throws(() => validateData(d), /chon_nhanh\.macos: phải có 2–3 id/)
})

test('validateData: ghi_chu quá 90 ký tự thì ném lỗi', () => {
  assert.throws(
    () => validateData(data([muc({ ghi_chu: 'x'.repeat(91) }), muc({ id: 'b', ten: 'B' })])),
    /ghi_chu quá 90 ký tự/,
  )
})

import { phanLoaiTrangThai } from './lib.mjs'

const NGAY = 86_400_000
const BAY_GIO = Date.parse('2026-08-09T00:00:00Z')

function truoc(soNgay) {
  return new Date(BAY_GIO - soNgay * NGAY).toISOString()
}

function mucApi(ghiDe = {}) {
  return { repo: 'chu/kho', archived: false, pushed_at: truoc(0), loi_truy_cap: false, ...ghiDe }
}

test('phanLoaiTrangThai: mới push hôm nay là hoạt động', () => {
  assert.equal(phanLoaiTrangThai(mucApi(), BAY_GIO).nhan, '🟢')
})

test('phanLoaiTrangThai: biên 183 ngày vẫn hoạt động, 184 ngày là chậm', () => {
  assert.equal(phanLoaiTrangThai(mucApi({ pushed_at: truoc(183) }), BAY_GIO).nhan, '🟢')
  assert.equal(phanLoaiTrangThai(mucApi({ pushed_at: truoc(184) }), BAY_GIO).nhan, '🟡')
})

test('phanLoaiTrangThai: biên 730 ngày vẫn chậm, 731 ngày là ngưng', () => {
  assert.equal(phanLoaiTrangThai(mucApi({ pushed_at: truoc(730) }), BAY_GIO).nhan, '🟡')
  assert.equal(phanLoaiTrangThai(mucApi({ pushed_at: truoc(731) }), BAY_GIO).nhan, '🔴')
})

test('phanLoaiTrangThai: archived đè lên mọi mốc ngày', () => {
  assert.equal(phanLoaiTrangThai(mucApi({ archived: true, pushed_at: truoc(1) }), BAY_GIO).nhan, '📦')
})

test('phanLoaiTrangThai: không có repo là không rõ', () => {
  assert.equal(phanLoaiTrangThai(mucApi({ repo: null, pushed_at: null }), BAY_GIO).nhan, '⚫')
})

test('phanLoaiTrangThai: lỗi truy cập đè lên tất cả', () => {
  assert.equal(
    phanLoaiTrangThai(mucApi({ loi_truy_cap: true, archived: true, pushed_at: null }), BAY_GIO).nhan,
    '❓',
  )
})

import { chonNhom, sapXep } from './lib.mjs'

test('chonNhom: một nền tảng thì vào nhóm OS đó', () => {
  assert.equal(chonNhom(muc({ nen_tang: ['macos'] })), 'macos')
  assert.equal(chonNhom(muc({ nen_tang: ['windows'] })), 'windows')
  assert.equal(chonNhom(muc({ nen_tang: ['linux'] })), 'linux')
})

test('chonNhom: từ hai nền tảng trở lên thì vào đa nền tảng', () => {
  assert.equal(chonNhom(muc({ nen_tang: ['macos', 'windows'] })), 'da_nen')
  assert.equal(chonNhom(muc({ nen_tang: ['macos', 'windows', 'linux'] })), 'da_nen')
})

test('chonNhom: thư viện luôn vào nhóm thư viện dù đa nền tảng', () => {
  assert.equal(chonNhom(muc({ nhom: 'thu_vien', nen_tang: ['macos', 'linux'] })), 'thu_vien')
})

test('sapXep: sao giảm dần', () => {
  const ds = [
    { ten: 'A', sao: 10 }, { ten: 'B', sao: 300 }, { ten: 'C', sao: 50 },
  ]
  assert.deepEqual(sapXep(ds).map(m => m.ten), ['B', 'C', 'A'])
})

test('sapXep: bằng sao thì theo tên, đúng thứ tự tiếng Việt', () => {
  const ds = [{ ten: 'Ước', sao: 5 }, { ten: 'Ánh', sao: 5 }, { ten: 'Đông', sao: 5 }]
  assert.deepEqual(sapXep(ds).map(m => m.ten), ['Ánh', 'Đông', 'Ước'])
})

test('sapXep: mục không có sao xuống cuối', () => {
  const ds = [{ ten: 'A', sao: null }, { ten: 'B', sao: 0 }, { ten: 'C', sao: 7 }]
  assert.deepEqual(sapXep(ds).map(m => m.ten), ['C', 'B', 'A'])
})

test('sapXep: không sửa mảng đầu vào', () => {
  const ds = [{ ten: 'A', sao: 1 }, { ten: 'B', sao: 9 }]
  sapXep(ds)
  assert.deepEqual(ds.map(m => m.ten), ['A', 'B'])
})

import { escapeBang, renderReadme } from './lib.mjs'

test('escapeBang: gạch đứng phải được thoát', () => {
  assert.equal(escapeBang('a | b'), 'a \\| b')
})

test('escapeBang: xuống dòng thành khoảng trắng', () => {
  assert.equal(escapeBang('a\nb\r\nc'), 'a b c')
})

function mucDay(ghiDe = {}) {
  return {
    id: 'a', ten: 'A', repo: 'chu/kho', nen_tang: ['macos'], nhom: 'bo_go',
    ghi_chu: 'ghi chú', sao: 10, giay_phep: 'MIT',
    pushed_at: truoc(1), archived: false, loi_truy_cap: false,
    ...ghiDe,
  }
}

function renderThu(ds) {
  return renderReadme({
    muc: ds,
    chon_nhanh: {
      macos: [ds[0].id, ds[1].id], windows: [ds[0].id, ds[1].id], linux: [ds[0].id, ds[1].id],
    },
    bayGio: BAY_GIO,
  })
}

test('renderReadme: mỗi mục chỉ nằm trong đúng một bảng', () => {
  const ds = [mucDay(), mucDay({ id: 'b', ten: 'BeeKey', nen_tang: ['macos', 'linux'] })]
  const phanBang = renderThu(ds).split('## Bộ gõ')[1]
  assert.equal(phanBang.split('BeeKey').length - 1, 1, 'không được lặp ở nhiều nhóm')
  assert.ok(
    phanBang.split('### Đa nền tảng')[1].includes('BeeKey'),
    'hai nền tảng thì phải nằm ở nhóm Đa nền tảng',
  )
})

test('renderReadme: giấy phép null và NOASSERTION đều thành gạch ngang', () => {
  const ds = [mucDay({ giay_phep: null }), mucDay({ id: 'b', ten: 'B', giay_phep: 'NOASSERTION' })]
  const out = renderThu(ds)
  assert.ok(!out.includes('null'), 'không được lọt chữ null')
  assert.ok(!out.includes('NOASSERTION'), 'không được lọt NOASSERTION')
})

test('renderReadme: sao bằng 0 hiện số 0, không phải gạch ngang', () => {
  const ds = [mucDay({ sao: 0 }), mucDay({ id: 'b', ten: 'B' })]
  assert.ok(renderThu(ds).includes('| 0 |'))
})

test('renderReadme: mục không có repo dùng trang_chu làm liên kết', () => {
  const ds = [
    mucDay({ repo: null, trang_chu: 'https://unikey.org', sao: null, giay_phep: null, pushed_at: null }),
    mucDay({ id: 'b', ten: 'B' }),
  ]
  assert.ok(renderThu(ds).includes('[A](https://unikey.org)'))
})

test('renderReadme: gạch đứng trong ghi chú không làm vỡ bảng', () => {
  const ds = [mucDay({ ghi_chu: 'Telex | VNI' }), mucDay({ id: 'b', ten: 'B' })]
  const dong = renderThu(ds).split('\n').find(d => d.includes('Telex'))
  assert.ok(dong.includes('Telex \\| VNI'), 'dấu | trong ghi chú phải được thoát')
  assert.equal(
    dong.split(/(?<!\\)\|/).length - 1, 6,
    'chỉ 6 dấu | chưa thoát = 6 biên cột, dấu đã thoát không sinh cột lạ',
  )
})

test('renderReadme: không lọt undefined hay NaN', () => {
  const out = renderThu([mucDay(), mucDay({ id: 'b', ten: 'B' })])
  assert.ok(!out.includes('undefined'))
  assert.ok(!out.includes('NaN'))
})

test('renderReadme: nhóm rỗng vẫn có tiêu đề và ghi chú trống', () => {
  const ds = [mucDay(), mucDay({ id: 'b', ten: 'B' })]
  const out = renderThu(ds)
  assert.ok(out.includes('### Windows'))
  assert.ok(out.includes('_Chưa có mục nào._'))
})

test('renderReadme: chân trang có ngày chốt', () => {
  const out = renderThu([mucDay(), mucDay({ id: 'b', ten: 'B' })])
  assert.ok(out.includes('Số liệu chốt ngày 2026-08-09'))
})

test('renderReadme: đoạn mở đầu cũng có ngày chốt, không chỉ chân trang', () => {
  const out = renderThu([mucDay(), mucDay({ id: 'b', ten: 'B' })])
  assert.ok(
    out.includes('(chốt lần cuối: 2026-08-09)'),
    'câu tuyên bố "tự cập nhật hàng tuần" phải kèm bằng chứng ngay tại chỗ',
  )
})

test('renderReadme: Chọn nhanh hiện nhãn trạng thái, không chỉ tên trần', () => {
  const ds = [
    mucDay({ pushed_at: truoc(1000) }), // quá 730 ngày -> Ngưng
    mucDay({ id: 'b', ten: 'B' }),
  ]
  const out = renderReadme({
    muc: ds,
    chon_nhanh: { macos: ['a', 'b'], windows: ['a', 'b'], linux: ['a', 'b'] },
    bayGio: BAY_GIO,
  })
  const dongChonNhanh = out.split('\n').find(d => d.startsWith('| macOS |'))
  assert.ok(
    dongChonNhanh.includes('🔴'),
    'mục Chọn nhanh đã ngưng hoạt động phải hiện nhãn 🔴, không được im lặng gợi ý',
  )
})

import { phanLoaiLoi, vuotNguong } from './lib.mjs'

function hdr(obj = {}) {
  return { get: k => obj[k] ?? null }
}

test('phanLoaiLoi: 404 là lỗi của riêng mục đó', () => {
  assert.equal(phanLoaiLoi({ status: 404, headers: hdr() }), 'muc')
})

test('phanLoaiLoi: 403 khi còn quota là repo riêng tư, lỗi của mục', () => {
  assert.equal(phanLoaiLoi({ status: 403, headers: hdr({ 'x-ratelimit-remaining': '4998' }) }), 'muc')
})

test('phanLoaiLoi: 403 khi hết quota là lỗi hạ tầng', () => {
  assert.equal(phanLoaiLoi({ status: 403, headers: hdr({ 'x-ratelimit-remaining': '0' }) }), 'ha_tang')
})

test('phanLoaiLoi: 429 hết quota là lỗi hạ tầng', () => {
  assert.equal(phanLoaiLoi({ status: 429, headers: hdr({ 'x-ratelimit-remaining': '0' }) }), 'ha_tang')
})

test('phanLoaiLoi: 401 token hỏng là lỗi hạ tầng', () => {
  assert.equal(phanLoaiLoi({ status: 401, headers: hdr() }), 'ha_tang')
})

test('phanLoaiLoi: 5xx là tạm thời, đáng thử lại', () => {
  assert.equal(phanLoaiLoi({ status: 502, headers: hdr() }), 'tam_thoi')
})

test('vuotNguong: dưới 30% thì không vượt', () => {
  assert.equal(vuotNguong(30, 9), false)
})

test('vuotNguong: đúng 30% thì chưa vượt', () => {
  assert.equal(vuotNguong(10, 3), false)
})

test('vuotNguong: trên 30% thì vượt', () => {
  assert.equal(vuotNguong(10, 4), true)
})

test('vuotNguong: không có repo nào thì không bao giờ vượt', () => {
  assert.equal(vuotNguong(0, 0), false)
})

// ---------------------------------------------------------------------------
// Nhãn cho repo chưa có commit nào
// ---------------------------------------------------------------------------

test('phanLoaiTrangThai: pushed_at null mà repo vẫn sống thì là ⚪, KHÔNG phải 🔴', () => {
  // GitHub trả pushed_at: null cho repo tạo xong chưa push gì. Date.parse(null)
  // ra NaN, mọi so sánh <= thành false, và nếu không chặn thì rơi thẳng xuống
  // nhánh cuối 🔴 "quá 24 tháng" — README khẳng định một điều nó không hề biết.
  assert.equal(phanLoaiTrangThai(mucApi({ pushed_at: null }), BAY_GIO).nhan, '⚪')
  assert.equal(phanLoaiTrangThai(mucApi({ pushed_at: 'khong-phai-ngay' }), BAY_GIO).nhan, '⚪')
})

test('phanLoaiTrangThai: archived vẫn thắng cả khi pushed_at hỏng', () => {
  assert.equal(phanLoaiTrangThai(mucApi({ archived: true, pushed_at: null }), BAY_GIO).nhan, '📦')
})

// ---------------------------------------------------------------------------
// Giấy phép: NOASSERTION, và trường ghi tay cho ca API không biết
// ---------------------------------------------------------------------------

import { chonGiayPhep, lechGiayPhep } from './lib.mjs'

test('renderReadme: NOASSERTION hiện "khác", null vẫn hiện gạch ngang', () => {
  const ds = [mucDay({ giay_phep: 'NOASSERTION' }), mucDay({ id: 'b', ten: 'B', giay_phep: null })]
  const out = renderThu(ds)
  assert.ok(!out.includes('NOASSERTION'), 'không được để lọt chuỗi thô')
  assert.ok(out.includes('| khác |'), 'NOASSERTION = có giấy phép nhưng không chuẩn SPDX')
  assert.ok(out.includes('| — |'), 'null = GitHub không nhận ra giấy phép nào')
})

test('chonGiayPhep: chỉ ghi tay khi API không biết', () => {
  assert.equal(chonGiayPhep({ giay_phep: null, giay_phep_ghi_tay: 'GPL-2.0-or-later' }), 'GPL-2.0-or-later')
  assert.equal(chonGiayPhep({ giay_phep: 'NOASSERTION', giay_phep_ghi_tay: 'BSD-3-Clause' }), 'BSD-3-Clause')
  assert.equal(chonGiayPhep({ giay_phep: null, giay_phep_ghi_tay: undefined }), null)
})

test('chonGiayPhep: API biết một nửa thì ghi tay bù nốt nửa kia', () => {
  // GitHub chỉ trả về một SPDX id, nên repo `MIT OR Apache-2.0` hiện thành
  // `Apache-2.0` — người viết bộ gõ GPLv2 sẽ loại nhầm thư viện đó.
  assert.equal(
    chonGiayPhep({ giay_phep: 'Apache-2.0', giay_phep_ghi_tay: 'MIT OR Apache-2.0' }),
    'MIT OR Apache-2.0',
  )
  assert.equal(lechGiayPhep({ giay_phep: 'Apache-2.0', giay_phep_ghi_tay: 'MIT OR Apache-2.0' }), false)
})

test('lechGiayPhep: so theo token, không phải chuỗi con', () => {
  // 'LGPL-3.0-or-later'.includes('GPL-3.0') là true, mà GPL-3.0 là giấy phép của
  // 12/29 mục trong list — bản so chuỗi con im lặng đúng ca nguy hiểm nhất.
  assert.equal(lechGiayPhep({ giay_phep: 'GPL-3.0', giay_phep_ghi_tay: 'LGPL-3.0-or-later' }), true)
  assert.equal(lechGiayPhep({ giay_phep: 'GPL-3.0', giay_phep_ghi_tay: 'AGPL-3.0-or-later' }), true)
  assert.equal(lechGiayPhep({ giay_phep: 'MIT', giay_phep_ghi_tay: 'MIT-0' }), true)

  // Vẫn phải im lặng với ba ca hợp lệ đang dùng thật trong data/ime.json:
  assert.equal(lechGiayPhep({ giay_phep: 'GPL-2.0', giay_phep_ghi_tay: 'GPL-2.0-or-later' }), false)
  assert.equal(lechGiayPhep({ giay_phep: 'Apache-2.0', giay_phep_ghi_tay: 'MIT OR Apache-2.0' }), false)
  assert.equal(
    lechGiayPhep({ giay_phep: 'Apache-2.0', giay_phep_ghi_tay: 'Apache-2.0 WITH LLVM-exception' }),
    false,
  )
})

test('chonGiayPhep: API biết thì API thắng, trừ hai ngoại lệ API mù và API biết một nửa', () => {
  // Chốt chống lệch: thượng nguồn thêm file LICENSE là giá trị ghi tay thành đồ
  // giả. API thắng, và lechGiayPhep() bật cờ để build.mjs kêu lên.
  assert.equal(chonGiayPhep({ giay_phep: 'MIT', giay_phep_ghi_tay: 'GPL-3.0' }), 'MIT')
  assert.equal(lechGiayPhep({ giay_phep: 'MIT', giay_phep_ghi_tay: 'GPL-3.0' }), true)
  assert.equal(lechGiayPhep({ giay_phep: 'MIT', giay_phep_ghi_tay: 'MIT OR Apache-2.0' }), false)
  assert.equal(lechGiayPhep({ giay_phep: null, giay_phep_ghi_tay: 'GPL-2.0-or-later' }), false)
  assert.equal(lechGiayPhep({ giay_phep: 'MIT' }), false)
})

// ---------------------------------------------------------------------------
// Thoát ký tự: ngoặc vuông trong tên, gạch đứng trong URL
// ---------------------------------------------------------------------------

test('renderReadme: ngoặc vuông trong tên không giết liên kết', () => {
  const ds = [mucDay({ ten: 'Bộ [gõ] X' }), mucDay({ id: 'b', ten: 'B' })]
  assert.ok(renderThu(ds).includes('[Bộ \\[gõ\\] X](https://github.com/chu/kho)'))
})

test('renderReadme: gạch đứng trong URL không đẩy lệch cột', () => {
  const ds = [
    mucDay({ trang_chu: 'https://vi.du/a|b' }),
    mucDay({ id: 'b', ten: 'B' }),
  ]
  // Chọn nhanh cũng chứa liên kết này; lấy đúng dòng của bảng bộ gõ.
  const dong = renderThu(ds).split('\n').find(d => d.startsWith('| [A]') && d.includes('vi.du'))
  assert.ok(dong.includes('%7C'), 'phải percent-encode, không được để | thô trong URL')
  assert.equal(dong.split(/(?<!\\)\|/).length - 1, 6, 'vẫn đúng 6 biên cột')
})

// ---------------------------------------------------------------------------
// validateData: những đường im lặng làm hỏng dữ liệu
// ---------------------------------------------------------------------------

test('validateData: khoá lạ bị chặn, không im lặng bỏ qua', () => {
  // Gõ "trangchu" thay "trang_chu" cho một mục repo:null là mất sạch liên kết
  // mà cả hai cổng CI vẫn xanh.
  assert.throws(
    () => validateData(data([muc({ trangchu: 'https://vi.du' }), muc({ id: 'b', ten: 'B' })])),
    /khoá lạ "trangchu"/,
  )
})

test('validateData: trang_chu phải là URL http(s)', () => {
  assert.doesNotThrow(() =>
    validateData(data([muc({ trang_chu: 'https://vi.du/x' }), muc({ id: 'b', ten: 'B' })])))
  for (const xau of ['vi.du', 'javascript:alert(1)', 'https://vi.du/a b', '']) {
    assert.throws(
      () => validateData(data([muc({ trang_chu: xau }), muc({ id: 'b', ten: 'B' })])),
      /trang_chu/,
      `phải chặn "${xau}"`,
    )
  }
})

test('validateData: trường bắt buộc toàn khoảng trắng cũng là thiếu', () => {
  assert.throws(
    () => validateData(data([muc({ ghi_chu: '   ' }), muc({ id: 'b', ten: 'B' })])),
    /thiếu trường "ghi_chu"/,
  )
})

test('validateData: nen_tang trùng lặp thì ném lỗi', () => {
  assert.throws(
    () => validateData(data([muc({ nen_tang: ['macos', 'macos'] }), muc({ id: 'b', ten: 'B' })])),
    /nen_tang trùng "macos"/,
  )
})

test('validateData: giay_phep_ghi_tay chỉ dùng được cho mục có repo', () => {
  assert.doesNotThrow(() =>
    validateData(data([muc({ giay_phep_ghi_tay: 'MIT OR Apache-2.0' }), muc({ id: 'b', ten: 'B' })])))
  assert.throws(
    () => validateData(data([
      muc({ repo: null, trang_chu: 'https://vi.du', giay_phep_ghi_tay: 'GPL-3.0' }),
      muc({ id: 'b', ten: 'B' }),
    ])),
    /giay_phep_ghi_tay/,
  )
})

test('validateData: repo null mà không có trang_chu thì mục đó không có liên kết nào', () => {
  assert.throws(
    () => validateData(data([muc({ repo: null }), muc({ id: 'b', ten: 'B' })])),
    /repo null thì bắt buộc có trang_chu/,
  )
})

test('validateData: chon_nhanh không được trỏ mục không chạy trên OS đó', () => {
  // Gõ nhầm một id chỉ-macOS vào cột Linux sẽ xuất bản một gợi ý sai kèm nhãn 🟢.
  const d = data([muc({ nen_tang: ['macos'] }), muc({ id: 'b', ten: 'B', nen_tang: ['macos'] })])
  assert.throws(() => validateData(d), /chon_nhanh\.linux: "a" không chạy trên linux/)
})

test('validateData: chon_nhanh nhận mục đa nền tảng cho từng OS nó hỗ trợ', () => {
  // VnKey (mac+win+linux) làm gợi ý Linux là hợp lệ — đừng cấm nhầm.
  const d = data([
    muc({ nen_tang: ['macos', 'windows', 'linux'] }),
    muc({ id: 'b', ten: 'B', nen_tang: ['macos', 'windows', 'linux'] }),
  ])
  assert.doesNotThrow(() => validateData(d))
})

test('validateData: chon_nhanh không được trỏ vào thư viện', () => {
  const d = data([muc({ nhom: 'thu_vien', nen_tang: NEN_TANG_HOP_LE }), muc({ id: 'b', ten: 'B', nen_tang: NEN_TANG_HOP_LE })])
  assert.throws(() => validateData(d), /chon_nhanh\.macos: "a" là thư viện/)
})

test('validateData: chon_nhanh trùng id trong cùng một OS thì ném lỗi', () => {
  const d = data(); d.chon_nhanh.macos = ['a', 'a']
  assert.throws(() => validateData(d), /chon_nhanh\.macos: id trùng "a"/)
})

test('validateData: khoá lạ trong chon_nhanh bị chặn', () => {
  const d = data(); d.chon_nhanh.bsd = ['a', 'b']
  assert.throws(() => validateData(d), /chon_nhanh: khoá lạ "bsd"/)
})

// ---------------------------------------------------------------------------
// README: cột nền tảng, dòng dẫn sang bảng đa nền tảng, ★ trong Chọn nhanh
// ---------------------------------------------------------------------------

test('renderReadme: bảng đa nền tảng và thư viện có cột Nền tảng, bảng theo OS thì không', () => {
  const ds = [
    mucDay({ id: 'da', ten: 'Da', nen_tang: ['macos', 'windows'] }),
    mucDay({ id: 'tv', ten: 'Tv', nhom: 'thu_vien', nen_tang: ['linux'] }),
    mucDay({ id: 'm', ten: 'M', nen_tang: ['macos'] }),
  ]
  const out = renderReadme({
    muc: ds,
    chon_nhanh: { macos: ['da', 'm'], windows: ['da', 'm'], linux: ['da', 'tv'] },
    bayGio: BAY_GIO,
  })
  const bangMac = out.split('### macOS')[1].split('###')[0]
  const bangDa = out.split('### Đa nền tảng')[1].split('\n## ')[0]
  assert.ok(!bangMac.includes('Nền tảng'), 'bảng một OS thì cột nền tảng chỉ toàn giá trị giống nhau')
  assert.ok(bangDa.includes('| Tên | Nền tảng |'), 'bảng đa nền tảng phải nói rõ chạy ở đâu')
  assert.ok(bangDa.includes('mac · win'))
  assert.ok(out.split('## Thư viện & engine')[1].includes('| Tên | Nền tảng |'))
})

test('renderReadme: mỗi bảng OS dẫn sang những mục đa nền tảng cũng chạy trên OS đó', () => {
  const ds = [
    mucDay({ id: 'da', ten: 'Da', nen_tang: ['macos', 'windows'] }),
    mucDay({ id: 'm', ten: 'M', nen_tang: ['macos'] }),
  ]
  const out = renderReadme({
    muc: ds,
    chon_nhanh: { macos: ['da', 'm'], windows: ['da', 'm'], linux: ['da', 'm'] },
    bayGio: BAY_GIO,
  })
  const bangMac = out.split('### macOS')[1].split('### ')[0]
  assert.ok(
    /1 bộ gõ đa nền tảng/.test(bangMac),
    'bảng macOS hiện chỉ 1/2 mục chạy macOS — phải nói ra chỗ còn lại',
  )
  assert.ok(bangMac.includes('#đa-nền-tảng'), 'phải neo được sang bảng kia')
  assert.ok(
    bangMac.indexOf('Ngoài ra còn') < bangMac.indexOf('| Tên |'),
    'phải đứng TRƯỚC bảng — đọc xong bảng mới biết mình vừa đọc danh sách bị cắt thì đã muộn',
  )
  const bangLinux = out.split('### Linux')[1].split('### ')[0]
  assert.ok(!/bộ gõ đa nền tảng/.test(bangLinux), 'không có mục nào thì đừng in dòng thừa')
})

test('renderReadme: Chọn nhanh hiện ★ để so được, không chỉ nhãn màu', () => {
  const ds = [mucDay({ sao: 943 }), mucDay({ id: 'b', ten: 'B', sao: null, repo: null, pushed_at: null })]
  const dong = renderThu(ds).split('\n').find(d => d.startsWith('| macOS |'))
  assert.ok(dong.includes('943★'), 'ba gợi ý cùng nhãn 🟢 thì ★ là thứ duy nhất so được')
  assert.ok(!dong.includes('null'), 'mục không có ★ thì bỏ hẳn, không in null★')
})

test('renderReadme: không còn hứa "không lỗi thời"', () => {
  // renderReadme là hàm thuần, không có cách nào biết Action còn sống hay PAT
  // đã hết hạn — nên nó không được phép hứa thay.
  const out = renderThu([mucDay(), mucDay({ id: 'b', ten: 'B' })])
  assert.ok(!out.includes('không lỗi thời'))
  assert.ok(out.includes('(chốt lần cuối: 2026-08-09)'), 'vẫn phải có bằng chứng ngày ngay tại chỗ')
})

test('renderReadme: có lối đóng góp cho người không dùng Git', () => {
  const out = renderThu([mucDay(), mucDay({ id: 'b', ten: 'B' })])
  assert.ok(/issues\/new/.test(out), 'phải mời mở issue')
  assert.ok(!/github\.com\/[a-z0-9-]+\/awesome/i.test(out), 'lib.mjs là file thuần, đừng hardcode URL repo')
})

// ---------------------------------------------------------------------------
// So sánh README cũ/mới: chỉ bỏ qua đúng hai câu ngày chốt
// ---------------------------------------------------------------------------

import { RE_NGAY_CHOT, boQuaNgayChot, mocRender } from './lib.mjs'

test('mocRender: mọi thời điểm trong ngày cho cùng một mốc', () => {
  // build.mjs sinh README lúc 03:00 UTC (cron), còn --kiem dựng lại từ ngày ghi
  // trong README. Không ghim về nửa đêm thì một repo vượt mốc 183 ngày giữa hai
  // thời điểm đó làm --kiem từ chối chính README mà build vừa sinh.
  const nuaDem = Date.parse('2026-08-09T00:00:00Z')
  for (const t of ['2026-08-09T00:00:00Z', '2026-08-09T03:00:00Z', '2026-08-09T23:59:59Z'])
    assert.equal(mocRender(Date.parse(t)), nuaDem)
})

test('RE_NGAY_CHOT: khớp đúng câu renderReadme sinh ra', () => {
  // Hợp đồng giữa ba nơi: renderReadme sinh, boQuaNgayChot trung hoà,
  // build.mjs --kiem đọc ngược ngày. Trôi một chỗ là cổng gác --kiem đỏ hàng loạt.
  const out = renderThu([mucDay(), mucDay({ id: 'b', ten: 'B' })])
  const m = out.match(RE_NGAY_CHOT)
  assert.ok(m, 'renderReadme phải sinh ra dòng mà RE_NGAY_CHOT đọc được')
  assert.equal(m[1], '2026-08-09')
})

test('boQuaNgayChot: hai câu ngày chốt bị bỏ qua', () => {
  const a = 'x (chốt lần cuối: 2026-08-09) y\nSố liệu chốt ngày 2026-08-09.\n'
  const b = 'x (chốt lần cuối: 2026-09-01) y\nSố liệu chốt ngày 2026-09-01.\n'
  assert.equal(boQuaNgayChot(a), boQuaNgayChot(b))
})

test('boQuaNgayChot: ngày nằm trong ghi chú KHÔNG được nuốt', () => {
  // Regex quét cả file sẽ nuốt luôn đính chính kiểu "ngừng từ 2013-11-05" →
  // build in "Số liệu không đổi", không ghi file, không cảnh báo, CI xanh.
  const a = '| X | 1 | 🔴 2013-11 | MIT | Ngừng từ 2013-11-05. |'
  const b = '| X | 1 | 🔴 2013-11 | MIT | Ngừng từ 2014-08-20. |'
  assert.notEqual(boQuaNgayChot(a), boQuaNgayChot(b))
})


// ---------------------------------------------------------------------------
// co_che, fork_tu, nâng cấp README và xuất catalog.json / llms.txt
// ---------------------------------------------------------------------------

test('validateData: co_che hợp lệ, lạ, trùng, rỗng và cấm trên thư viện', () => {
  assert.doesNotThrow(() =>
    validateData(data([muc({ co_che: [...CO_CHE_HOP_LE] }), muc({ id: 'b', ten: 'B' })])))

  assert.throws(
    () => validateData(data([muc({ co_che: [] }), muc({ id: 'b', ten: 'B' })])),
    /co_che phải là mảng không rỗng/,
  )
  assert.throws(
    () => validateData(data([muc({ co_che: ['kwin'] }), muc({ id: 'b', ten: 'B' })])),
    /co_che lạ "kwin"/,
  )
  assert.throws(
    () => validateData(data([muc({ co_che: ['ibus', 'ibus'] }), muc({ id: 'b', ten: 'B' })])),
    /co_che trùng "ibus"/,
  )
  assert.throws(
    () => validateData({
      muc: [
        muc({ nhom: 'thu_vien', co_che: ['ibus'] }),
        muc({ id: 'b', ten: 'B' }),
        muc({ id: 'c', ten: 'C' }),
      ],
      chon_nhanh: { macos: ['b', 'c'], windows: ['b', 'c'], linux: ['b', 'c'] },
    }),
    /co_che chỉ dùng cho nhóm bo_go/,
  )
})

test('validateData: fork_tu hợp lệ (kể cả khai trước gốc), rỗng, tự trỏ, không tồn tại', () => {
  assert.doesNotThrow(() =>
    validateData(data([muc({ fork_tu: 'b' }), muc({ id: 'b', ten: 'B' })])))

  assert.throws(
    () => validateData(data([muc({ fork_tu: '   ' }), muc({ id: 'b', ten: 'B' })])),
    /fork_tu phải là chuỗi không rỗng/,
  )
  assert.throws(
    () => validateData(data([muc({ fork_tu: 'a' }), muc({ id: 'b', ten: 'B' })])),
    /fork_tu không được tự trỏ chính mình/,
  )
  assert.throws(
    () => validateData(data([muc({ fork_tu: 'khong-co' }), muc({ id: 'b', ten: 'B' })])),
    /fork_tu không tồn tại "khong-co"/,
  )
})

test('renderReadme: có mục lục nhảy nhanh kèm số mục và link bot', () => {
  const ds = [
    mucDay({ id: 'a', ten: 'A', nen_tang: ['macos'] }),
    mucDay({ id: 'b', ten: 'B', nen_tang: ['linux'] }),
    mucDay({ id: 'c', ten: 'C', nen_tang: ['macos', 'windows'] }),
    mucDay({ id: 'd', ten: 'D', nhom: 'thu_vien', nen_tang: ['linux'] }),
  ]
  const out = renderReadme({
    muc: ds,
    chon_nhanh: { macos: ['a', 'c'], windows: ['c', 'a'], linux: ['b', 'c'] },
    bayGio: BAY_GIO,
    trangWeb: 'https://vi.example/',
  })
  assert.ok(out.includes('https://vi.example/'))
  assert.ok(out.includes('[catalog.json](data/catalog.json)'))
  assert.ok(out.includes('[llms.txt](llms.txt)'))
  assert.ok(out.includes('[macOS (1)](#macos)'))
  assert.ok(out.includes('[Windows (0)](#windows)'))
  assert.ok(out.includes('[Linux (1)](#linux)'))
  assert.ok(out.includes('[Đa nền tảng (1)](#đa-nền-tảng)'))
  assert.ok(out.includes('[Thư viện & engine (1)](#thư-viện--engine)'))
})

test('renderReadme: mục có cả trang_chu và repo hiện thêm link repo, không lặp ở mục khác', () => {
  const ds = [
    mucDay({ id: 'a', ten: 'A', repo: 'chu/a', trang_chu: 'https://a.example' }),
    mucDay({ id: 'b', ten: 'B', repo: 'chu/b' }),
    mucDay({ id: 'c', ten: 'C', repo: null, trang_chu: 'https://c.example', sao: null, giay_phep: null, pushed_at: null }),
  ]
  const out = renderReadme({
    muc: ds,
    chon_nhanh: { macos: ['a', 'b'], windows: ['a', 'b'], linux: ['a', 'b'] },
    bayGio: BAY_GIO,
  })
  const phanBang = out.split('## Bộ gõ')[1]
  assert.ok(phanBang.includes('[A](https://a.example) ([repo](https://github.com/chu/a))'))
  assert.ok(phanBang.includes('[B](https://github.com/chu/b) |'))
  assert.ok(!phanBang.includes('[B](https://github.com/chu/b) ([repo]'))
  assert.ok(!phanBang.includes('[C](https://c.example) ([repo]'))
})

test('renderReadme: tách mục ngưng/lưu trữ vào <details> khi bảng có cả mục sống', () => {
  const ds = [
    mucDay({ id: 'song', ten: 'Song', nen_tang: ['linux'], pushed_at: truoc(1) }),
    mucDay({ id: 'cu', ten: 'Cu', nen_tang: ['linux'], pushed_at: truoc(900) }),
    mucDay({ id: 'luu', ten: 'Luu', nen_tang: ['linux'], archived: true, pushed_at: truoc(5) }),
    mucDay({ id: 'chi-cu', ten: 'ChiCu', nen_tang: ['windows'], pushed_at: truoc(900) }),
    mucDay({ id: 'b', ten: 'B', nen_tang: ['macos'] }),
  ]
  const out = renderReadme({
    muc: ds,
    chon_nhanh: { macos: ['b', 'song'], windows: ['chi-cu', 'song'], linux: ['song', 'cu'] },
    bayGio: BAY_GIO,
  })
  const bangLinux = out.split('### Linux')[1].split('### Đa nền tảng')[0]
  assert.ok(bangLinux.includes('<details>'))
  assert.ok(bangLinux.includes('<summary>Đã ngưng / lưu trữ (2 mục — 🔴 hoặc 📦)</summary>'))
  const truocDetails = bangLinux.split('<details>')[0]
  const trongDetails = bangLinux.split('<details>')[1]
  assert.ok(truocDetails.includes('Song'))
  assert.ok(!truocDetails.includes('Cu'))
  assert.ok(trongDetails.includes('Cu') && trongDetails.includes('Luu'))

  const bangWin = out.split('### Windows')[1].split('### Linux')[0]
  assert.ok(!bangWin.includes('<details>'), 'bảng toàn mục cũ thì không cần gói vào details')
})

test('taoCatalog: đầy đủ trường cho bot/web UI và đếm by_os gồm cả đa nền tảng', () => {
  const ds = [
    mucDay({
      id: 'da', ten: 'Da', repo: 'chu/da', trang_chu: 'https://da.example',
      nen_tang: ['macos', 'windows'], co_che: ['imkit', 'tsf'], sao: 100, giay_phep: 'NOASSERTION',
    }),
    mucDay({
      id: 'cu', ten: 'Cu', repo: 'chu/cu', nen_tang: ['linux'],
      co_che: ['fcitx5'], fork_tu: 'da', archived: true, sao: 20,
    }),
    mucDay({
      id: 'lib', ten: 'Lib', repo: 'chu/lib', nhom: 'thu_vien',
      nen_tang: ['macos', 'windows', 'linux'], sao: 50,
    }),
  ]
  const cat = taoCatalog({
    muc: ds,
    chon_nhanh: { macos: ['da', 'cu'], windows: ['da', 'cu'], linux: ['da', 'cu'] },
    bayGio: BAY_GIO,
    trangWeb: 'https://vi.example/',
  })
  assert.equal(cat.schema_version, 1)
  assert.equal(cat.generated_date, '2026-08-09')
  assert.equal(cat.site_url, 'https://vi.example/')
  assert.deepEqual(cat.counts, {
    total: 3, bo_go: 2, thu_vien: 1, active: 2, inactive_or_archived: 1,
    by_os: { macos: 1, windows: 1, linux: 1 },
  })
  assert.equal(cat.items[0].id, 'da')
  assert.equal(cat.items[0].license, 'other')
  assert.deepEqual(cat.items[0].mechanisms, ['imkit', 'tsf'])
  assert.equal(cat.items[0].github_url, 'https://github.com/chu/da')
  assert.equal(cat.items[0].homepage, 'https://da.example')
  assert.equal(cat.items[2].fork_of, 'da')
  assert.equal(cat.items[2].status, 'archived')
})

test('renderLlmsTxt & boQuaNgayCatalog / boQuaNgayLlms hoạt động chuẩn', () => {
  const ds = [
    mucDay({ id: 'a', ten: 'A', nen_tang: ['macos'], co_che: ['hook'], sao: 12 }),
    mucDay({ id: 'b', ten: 'B', nen_tang: ['linux'], archived: true, sao: 3 }),
  ]
  const llms = renderLlmsTxt({
    muc: ds,
    chon_nhanh: { macos: ['a', 'b'], windows: ['a', 'b'], linux: ['a', 'b'] },
    bayGio: BAY_GIO,
    trangWeb: 'https://vi.example/',
  })
  assert.ok(llms.includes('Updated: 2026-08-09'))
  assert.ok(llms.includes('## Quick Picks'))
  assert.ok(llms.includes('## Active & Maintained Desktop IMEs (1)'))
  assert.ok(llms.includes('## Inactive / Archived Desktop IMEs (1)'))
  assert.ok(llms.includes('A [id:a]'))
  assert.ok(!llms.includes('undefined') && !llms.includes('NaN'))

  assert.equal(
    boQuaNgayCatalog('{\n  "generated_date": "2026-08-09",\n  "x": 1\n}'),
    boQuaNgayCatalog('{\n  "generated_date": "2026-12-04",\n  "x": 1\n}'),
  )
  assert.equal(
    boQuaNgayLlms('# Title\nUpdated: 2026-08-09\nBody'),
    boQuaNgayLlms('# Title\nUpdated: 2026-12-04\nBody'),
  )
})
