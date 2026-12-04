#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import {
  RE_NGAY_CHOT,
  boQuaNgayCatalog,
  boQuaNgayChot,
  boQuaNgayLlms,
  chonGiayPhep,
  lechGiayPhep,
  mocRender,
  phanLoaiLoi,
  renderLlmsTxt,
  renderReadme,
  taoCatalog,
  validateData,
  vuotNguong,
} from './lib.mjs'

const GOC = join(dirname(fileURLToPath(import.meta.url)), '..')
const TRANG_WEB = 'https://xom11.github.io/awesome-vietnamese-ime/'
const TOKEN = process.env.GITHUB_TOKEN
const SO_LAN_THU = 3
const CHO_GIUA_HAI_LAN = 2000

const canhBao = []

function nghi(ms) {
  return new Promise(r => setTimeout(r, ms))
}

async function layRepo(repo) {
  const headers = {
    accept: 'application/vnd.github+json',
    'user-agent': 'awesome-vietnamese-ime',
  }
  if (TOKEN) headers.authorization = `Bearer ${TOKEN}`

  for (let lan = 1; lan <= SO_LAN_THU; lan++) {
    let res
    try {
      res = await fetch(`https://api.github.com/repos/${repo}`, { headers })
    } catch (e) {
      if (lan === SO_LAN_THU) throw new Error(`mạng hỏng khi gọi ${repo}: ${e.message}`)
      await nghi(CHO_GIUA_HAI_LAN)
      continue
    }

    if (res.ok) return await res.json()

    const loai = phanLoaiLoi(res)
    if (loai === 'muc') return null
    if (loai === 'ha_tang')
      throw new Error(`GitHub API trả ${res.status} khi gọi ${repo} — dừng, giữ nguyên README cũ`)
    if (lan === SO_LAN_THU)
      throw new Error(`GitHub API lỗi ${res.status} khi gọi ${repo} sau ${SO_LAN_THU} lần thử`)
    await nghi(CHO_GIUA_HAI_LAN)
  }
}

function mucTrong(m, loiTruyCap) {
  return {
    ...m,
    sao: null, giay_phep: null, pushed_at: null,
    archived: false, loi_truy_cap: loiTruyCap,
  }
}

async function inCanhBao() {
  if (canhBao.length === 0) return
  const noiDung = '### Cảnh báo dữ liệu\n\n' + canhBao.map(c => `- ${c}`).join('\n') + '\n'
  if (process.env.GITHUB_STEP_SUMMARY)
    await writeFile(process.env.GITHUB_STEP_SUMMARY, noiDung, { flag: 'a' })
  console.warn(noiDung)
}

function chuanHoa(s, boQuaNgay) {
  return boQuaNgay(s.replace(/\r\n/g, '\n'))
}

// Chế độ kiểm: không mạng, không token, không ghi gì. Dựng lại các file sinh
// từ số liệu đã chốt trong data/.snapshot.json rồi so với cây làm việc —
// bắt đúng ca "ai đó sửa README / catalog / llms.txt bằng tay", thứ mà cron
// chỉ dọn được sau một tuần. Cũng là lệnh người đóng góp chạy được ngay.
async function kiem() {
  const data = JSON.parse(await readFile(join(GOC, 'data/ime.json'), 'utf8'))
  validateData(data)

  const snapshot = JSON.parse(await readFile(join(GOC, 'data/.snapshot.json'), 'utf8'))
  const readmeCu = await readFile(join(GOC, 'README.md'), 'utf8')
  const catalogCu = await readFile(join(GOC, 'data/catalog.json'), 'utf8').catch(() => null)
  const llmsCu = await readFile(join(GOC, 'llms.txt'), 'utf8').catch(() => null)

  const idMoi = data.muc.filter(m => !snapshot.muc.some(s => s.id === m.id)).map(m => m.id)
  if (idMoi.length) {
    console.log(
      `Có mục chưa có số liệu trong snapshot (${idMoi.join(', ')}) — bỏ qua so sánh file sinh. ` +
        'Chạy `GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs` để sinh lại.',
    )
    return
  }

  // Nhãn 🟢/🟡/🔴 phụ thuộc thời điểm render, nên phải dựng lại đúng mốc đã
  // chốt trong README — lấy hôm nay thì một mục vừa quá 183 ngày sẽ lật nhãn
  // và làm CI đỏ giả.
  //
  // Thiếu dòng neo là ĐỎ, không phải bỏ qua: chỉ cần thêm một dấu cách cuối
  // dòng chân trang là cổng gác này tự tắt trong khi README có nội dung chèn
  // tay — đúng ca nó sinh ra để chặn.
  const moc = readmeCu.match(RE_NGAY_CHOT)
  if (!moc)
    throw new Error(
      'README.md thiếu dòng "Số liệu chốt ngày YYYY-MM-DD." — README do máy sinh, ' +
        'chạy `GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs` rồi commit lại.',
    )

  // Render HOÀN TOÀN từ snapshot, kể cả chon_nhanh: câu hỏi ở đây là "các file
  // sinh có đúng là bản render của số liệu đã chốt không", không phải "ime.json
  // đã đổi gì". Lấy chon_nhanh từ ime.json thì một PR chỉ sửa gợi ý sẽ đỏ giả,
  // trong khi CONTRIBUTING vừa hứa PR không phải chạy build thật.
  const bayGio = mocRender(Date.parse(`${moc[1]}T00:00:00Z`))
  const dauVao = {
    muc: snapshot.muc,
    chon_nhanh: snapshot.chon_nhanh,
    bayGio,
    trangWeb: TRANG_WEB,
  }

  const readmeMoi = renderReadme(dauVao)
  const catalogMoi = JSON.stringify(taoCatalog(dauVao), null, 2) + '\n'
  const llmsMoi = renderLlmsTxt(dauVao)

  const lech = []
  if (chuanHoa(readmeCu, boQuaNgayChot) !== chuanHoa(readmeMoi, boQuaNgayChot))
    lech.push('README.md')
  if (catalogCu === null || chuanHoa(catalogCu, boQuaNgayCatalog) !== chuanHoa(catalogMoi, boQuaNgayCatalog))
    lech.push('data/catalog.json')
  if (llmsCu === null || chuanHoa(llmsCu, boQuaNgayLlms) !== chuanHoa(llmsMoi, boQuaNgayLlms))
    lech.push('llms.txt')

  if (lech.length)
    throw new Error(
      `${lech.join(', ')} không khớp với data/.snapshot.json — các file này do máy sinh, đừng sửa tay. ` +
        'Chạy `GITHUB_TOKEN=$(gh auth token) node scripts/build.mjs` rồi commit lại.',
    )

  console.log(`README.md, data/catalog.json, llms.txt khớp snapshot — ${snapshot.muc.length} mục.`)
}

async function main() {
  if (process.argv.includes('--kiem')) return kiem()

  const data = JSON.parse(await readFile(join(GOC, 'data/ime.json'), 'utf8'))
  validateData(data)

  const muc = []
  let soCoRepo = 0
  let soLoi = 0

  for (const m of data.muc) {
    if (!m.repo) {
      muc.push(mucTrong(m, false))
      continue
    }
    soCoRepo++
    const r = await layRepo(m.repo)
    if (!r) {
      soLoi++
      canhBao.push(`\`${m.repo}\` không truy cập được (404 hoặc đã thành riêng tư) — sửa \`data/ime.json\``)
      muc.push(mucTrong(m, true))
      continue
    }
    if (r.full_name.toLowerCase() !== m.repo.toLowerCase())
      canhBao.push(`\`${m.repo}\` đã đổi thành \`${r.full_name}\` — cập nhật \`data/ime.json\``)
    if (r.pushed_at == null)
      canhBao.push(`\`${m.repo}\` không có \`pushed_at\` — repo chưa có commit nào, mục hiện nhãn ⚪`)

    const tuApi = r.license?.spdx_id ?? null
    if (lechGiayPhep({ giay_phep: tuApi, giay_phep_ghi_tay: m.giay_phep_ghi_tay }))
      canhBao.push(
        `\`${m.repo}\`: GitHub nay đọc được giấy phép \`${tuApi}\`, không khớp ` +
          `\`giay_phep_ghi_tay\` = \`${m.giay_phep_ghi_tay}\` — bỏ trường ghi tay đi, API biết rồi`,
      )

    muc.push({
      ...m,
      sao: r.stargazers_count,
      giay_phep: chonGiayPhep({ giay_phep: tuApi, giay_phep_ghi_tay: m.giay_phep_ghi_tay }),
      pushed_at: r.pushed_at,
      archived: r.archived,
      loi_truy_cap: false,
    })
  }

  if (vuotNguong(soCoRepo, soLoi))
    throw new Error(`${soLoi}/${soCoRepo} repo lỗi truy cập, quá 30% — nghi sự cố hệ thống, dừng`)

  // mocRender, không phải Date.now(): --kiem dựng lại từ ngày ghi trong README
  // (tức nửa đêm UTC). Hai mốc lệch nhau vài giờ là đủ để một repo vượt mốc 183
  // ngày trong khoảng đó làm --kiem từ chối chính README mà lượt chạy này sinh.
  const dauVao = {
    muc,
    chon_nhanh: data.chon_nhanh,
    bayGio: mocRender(Date.now()),
    trangWeb: TRANG_WEB,
  }
  const readmeMoi = renderReadme(dauVao)
  const catalogMoi = JSON.stringify(taoCatalog(dauVao), null, 2) + '\n'
  const llmsMoi = renderLlmsTxt(dauVao)

  const duongDanReadme = join(GOC, 'README.md')
  const duongDanCatalog = join(GOC, 'data/catalog.json')
  const duongDanLlms = join(GOC, 'llms.txt')

  const [readmeCu, catalogCu, llmsCu] = await Promise.all([
    readFile(duongDanReadme, 'utf8').catch(() => null),
    readFile(duongDanCatalog, 'utf8').catch(() => null),
    readFile(duongDanLlms, 'utf8').catch(() => null),
  ])

  const khongDoi =
    readmeCu !== null &&
    catalogCu !== null &&
    llmsCu !== null &&
    chuanHoa(readmeCu, boQuaNgayChot) === chuanHoa(readmeMoi, boQuaNgayChot) &&
    chuanHoa(catalogCu, boQuaNgayCatalog) === chuanHoa(catalogMoi, boQuaNgayCatalog) &&
    chuanHoa(llmsCu, boQuaNgayLlms) === chuanHoa(llmsMoi, boQuaNgayLlms)

  if (khongDoi) {
    console.log('Số liệu không đổi — không ghi file nào.')
    await inCanhBao()
    return
  }

  const snapshot = JSON.stringify({ muc, chon_nhanh: data.chon_nhanh }, null, 2) + '\n'
  await Promise.all([
    writeFile(duongDanReadme, readmeMoi),
    writeFile(duongDanCatalog, catalogMoi),
    writeFile(duongDanLlms, llmsMoi),
    writeFile(join(GOC, 'data/.snapshot.json'), snapshot),
  ])
  console.log(`Đã ghi README.md, data/catalog.json, llms.txt — ${muc.length} mục, ${soLoi} lỗi truy cập.`)
  await inCanhBao()
}

main().catch(async e => {
  try {
    await inCanhBao()
  } catch (e2) {
    console.error('LỖI khi ghi cảnh báo:', e2.message)
  }
  console.error('LỖI:', e.message)
  process.exit(1)
})
