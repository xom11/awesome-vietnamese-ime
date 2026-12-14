# Awesome Vietnamese IME

Danh sách bộ gõ tiếng Việt cho máy tính bàn, kèm thư viện cho người muốn tự viết bộ gõ.

Số liệu ★, lần push cuối và giấy phép do GitHub Action sinh lại hàng tuần từ [`data/ime.json`](data/ime.json). Vài giấy phép GitHub đọc không ra thì khai tay, có ghi rõ trong [CONTRIBUTING.md](CONTRIBUTING.md) (chốt lần cuối: 2026-12-14).

Nhãn theo lần push gần nhất: 🟢 trong 6 tháng · 🟡 6–24 tháng · 🔴 quá 24 tháng · 📦 repo đã lưu trữ · ⚪ repo chưa có commit · ⚫ không có repo GitHub chứa mã nguồn bộ gõ · ❓ không truy cập được repo.

Lần push cuối trả lời "còn ai đụng vào không", **không** phải "bản tải về còn mới không" — repo có commit mà bản phát hành cũ mèm thì cột Ghi chú nói.

🌐 **Bản web lọc nhanh theo OS & cơ chế:** [xom11.github.io/awesome-vietnamese-ime](https://xom11.github.io/awesome-vietnamese-ime/) · 🤖 **Cho bot/AI:** [catalog.json](data/catalog.json) · [llms.txt](llms.txt) · [schema](data/ime.schema.json)

## Chọn nhanh

Không muốn đọc hết thì lấy một trong những cái này:

| Hệ điều hành | Gợi ý |
|---|---|
| macOS | 🟢 [Gõ Nhanh](https://gonhanh.org) 789★ · 🟢 [XKey](https://github.com/xmannv/xkey) 559★ · 🟢 [Vikey](https://vikey.app) 312★ |
| Windows | 🟢 [VKey](https://github.com/phatMT97/VKey) 184★ · 🟢 [VietTelex](https://viettelex.com) 109★ · ⚫ [UniKey](https://www.unikey.org) |
| Linux | 🟢 [Fcitx5 Lotus](https://lotusinputmethod.github.io/) 585★ · 🟢 [Ngó Sen](https://ngosen.github.io) 121★ · 🟢 [IBus Bamboo](https://github.com/BambooEngine/ibus-bamboo) 1516★ |

Nhảy nhanh: [macOS (15)](#macos) · [Windows (6)](#windows) · [Linux (23)](#linux) · [Đa nền tảng (18)](#đa-nền-tảng) · [Thư viện & engine (9)](#thư-viện--engine)

## Bộ gõ

### macOS

Ngoài ra còn 17 bộ gõ đa nền tảng cũng chạy trên macOS — xem [Đa nền tảng](#đa-nền-tảng).

| Tên | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---:|---|---|---|
| [XKey](https://github.com/xmannv/xkey) | 559 | 🟢 2026-12 | MIT | Bộ gõ macOS viết Swift, nhiều tính năng: macro, từ điển, dịch nhanh 30+ ngôn ngữ. |
| [Gõkey](https://github.com/huytd/goxkey) | 279 | 🟢 2026-09 | BSD-3-Clause | Bộ gõ macOS viết Rust, tối giản, không có tính năng nào ngoài gõ tiếng Việt. |
| [PHTV](https://phamhungtien.com/PHTV/) ([repo](https://github.com/PhamHungTien/PHTV)) | 176 | 🟢 2026-12 | AGPL-3.0 | Bộ gõ macOS 14+ viết SwiftUI, xử lý cục bộ, bắt phím CGEventTap, tự cập nhật Sparkle. |
| [v7](https://github.com/ducngg/v7) | 103 | 🟡 2025-05 | Apache-2.0 | Kiểu gõ dự đoán từ phụ âm đầu và dấu (bài IJCAI 2025); app PyQt5, đóng gói macOS. |
| [MKey](https://github.com/maclifevn/mkey) | 51 | 🟢 2026-12 | GPL-3.0 | Dựng lại giao diện SwiftUI từ lõi OpenKey cho macOS 14–26, tự hồi phục event tap. |
| [UVieMac](https://github.com/uvie-project/uvie-mac) | 21 | 🟢 2026-12 | — | App macOS chính chủ của uvie-rs (cũ: UVieKey); nhấn Fn đổi Anh/Việt, có bản Win/Linux. |
| [Caffee](https://caffee.khanhicetea.com/) ([repo](https://github.com/khanhicetea/Caffee)) | 17 | 🟢 2026-11 | GPL-3.0 | Bộ gõ macOS tối giản nhất, chỉ chạy được từ macOS 14 Sonoma trở lên. |
| [84Key](https://github.com/nghialuong/84Key) | 16 | 🟢 2026-08 | GPL-3.0 | Lõi OpenKey + giao diện SwiftUI cho macOS, tự nhận từ tiếng Anh và sửa lỗi Spotlight. |
| [VNKey](https://hoquangthaiholy.github.io/vnkey/) ([repo](https://github.com/hoquangthaiholy/vnkey)) | 8 | 🟢 2026-12 | GPL-3.0 | Viết thuần Swift cho macOS, gõ xen Việt–Anh, gạch chân soát lỗi và trợ lý câu AI. |
| [OreoKey](https://oreokey.vercel.app) ([repo](https://github.com/OreoSolutions/oreokey)) | 6 | 🟢 2026-10 | MIT | Lõi Rust, giao diện Swift; chống dính/nháy chữ bằng Accessibility API theo từng app. |
| [dKey](https://dkey.ninhhaidang.com) ([repo](https://github.com/ninhhaidang/dkey)) | 4 | 🟢 2026-12 | MIT | Bộ gõ macOS viết Swift siêu nhẹ (~2,6MB), kiểm thử hơn 293 nghìn trường hợp Telex/VNI. |
| [GõViệt](https://goviet.kynguyen.cc/) ([repo](https://github.com/nguyenrot/goviet)) | 4 | 🟢 2026-09 | MIT | Bộ gõ macOS kiểu UniKey: lõi Rust + vỏ Swift (CGEventTap), tự nhớ chế độ theo app. |
| [NovaKey](https://github.com/novapizza/novakey) | 4 | 🟢 2026-12 | MIT | Bộ gõ macOS siêu nhẹ (~228KB) viết Rust, chống hỏng dấu thanh URL, có gõ tắt. |
| [Nevikey](https://github.com/Neteko/Nevikey) | 3 | 🟢 2026-11 | GPL-3.0 | Fork từ Vikey cho macOS 26+ Apple Silicon, giữ chế độ V cố định và vá lỗi Spotlight. |

<details>
<summary>Đã ngưng / lưu trữ (1 mục — 🔴 hoặc 📦)</summary>

| Tên | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---:|---|---|---|
| [NAKL](https://github.com/huyphan/NAKL) | 86 | 🔴 2021-07 | GPL-3.0 | Bộ gõ macOS cũ, dùng lại thuật toán và bảng phím của xvnkb; ngừng từ 2021. |

</details>

### Windows

Ngoài ra còn 17 bộ gõ đa nền tảng cũng chạy trên Windows — xem [Đa nền tảng](#đa-nền-tảng).

| Tên | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---:|---|---|---|
| [VKey](https://github.com/phatMT97/VKey) | 184 | 🟢 2026-12 | GPL-3.0 | Bộ gõ Windows nguồn mở, build có ký số qua SignPath, cập nhật rất đều. |
| [FKey](https://github.com/miken90/fkey) | 26 | 🟢 2026-10 | BSD-3-Clause | Fork từ Gõ Nhanh cho Windows, bản portable ~11MB viết Rust, không cần cài đặt. |
| [VIMEK](https://dinhgia2106.github.io/VIMEK/) ([repo](https://github.com/dinhgia2106/VIMEK)) | 19 | 🟢 2026-12 | PolyForm-Noncommercial-1.0.0 | Viết Rust cho Windows, hỗ trợ gõ không dấu gợi ý AI cục bộ và chế độ game; alpha. |
| [Neokey](https://github.com/hoanglinh221191/vietnamese-tsf-ime) | 11 | 🟢 2026-12 | MIT | IME TSF native cho Windows 10/11, gõ song ngữ Việt–Anh (giữ URL/code), gõ tắt động. |
| [UniKey](https://www.unikey.org) | — | ⚫ — | — | Engine lõi nguồn mở GPL tải ở unikey.org/source.html, không có repo GitHub. |

<details>
<summary>Đã ngưng / lưu trữ (1 mục — 🔴 hoặc 📦)</summary>

| Tên | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---:|---|---|---|
| [VietType](https://github.com/dinhngtu/VietType) | 51 | 📦 2026-07 | GPL-3.0 | Bộ gõ Windows nguồn mở có xác thực build (provenance), đã lưu trữ từ 2026-07. |

</details>

### Linux

Ngoài ra còn 14 bộ gõ đa nền tảng cũng chạy trên Linux — xem [Đa nền tảng](#đa-nền-tảng).

| Tên | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---:|---|---|---|
| [IBus Bamboo](https://github.com/BambooEngine/ibus-bamboo) | 1516 | 🟢 2026-07 | GPL-3.0 | Bộ gõ IBus nhiều sao nhất Linux, nhưng tác giả tự nhận dự án đã đình trệ. |
| [Fcitx5 Lotus](https://lotusinputmethod.github.io/) ([repo](https://github.com/LotusInputMethod/fcitx5-lotus)) | 585 | 🟢 2026-12 | GPL-3.0 | Fork từ VMK, gõ không để lại gạch chân preedit, hiện là bản Fcitx5 sống nhất. |
| [IBus Unikey](https://github.com/vn-input/ibus-unikey) | 147 | 🟡 2025-07 | GPL-3.0 | Nhân Unikey chạy trên IBus, có trước fcitx5-unikey; README báo đã ngừng hỗ trợ. |
| [Fcitx5 Unikey](https://github.com/fcitx/fcitx5-unikey) | 135 | 🟢 2026-11 | GPL-2.0-or-later | Nhân Unikey cho Fcitx5; README ibus-bamboo khuyên chuyển sang nếu chạy Wayland. |
| [Ngó Sen](https://ngosen.github.io) ([repo](https://github.com/ngosen/ngosen)) | 121 | 🟢 2026-12 | GPL-3.0 | Fork từ fcitx5-lotus (cũ: LotusVibe), bỏ uinput server, có thêm bản IBus/Wayland. |
| [VMK](https://github.com/thanhpy2009/VMK) | 103 | 🟢 2026-09 | GPL-3.0 | Dựng trên fcitx5-bamboo, thêm cơ chế không gạch chân kiểu UniKey; alpha, tạm dừng. |
| [Fcitx5 Bamboo](https://github.com/fcitx/fcitx5-bamboo) | 79 | 🟢 2026-09 | LGPL-2.1-or-later | Addon Fcitx5 chính chủ dùng lõi bamboo-core (Go); là thượng nguồn của VMK. |
| [Viet+](https://github.com/vndangkhoa/vietc) | 60 | 🟢 2026-11 | MIT | Gõ Linux qua uinput trực tiếp, không qua khung IBus/Fcitx, còn thử nghiệm. |
| [SKey](https://github.com/collyn/skey) | 30 | 🟢 2026-12 | GPL-3.0 | Lõi Rust (skey-engine) + Fcitx5/Qt6, tự chọn 5 chế độ xuất (uinput, libei, preedit). |
| [Areca IME](https://github.com/xhkzeroone/ArecaIME) | 22 | 🟢 2026-12 | MIT | Addon Fcitx5 lõi Bamboo tối ưu Wayland, tự chọn chế độ gõ không gạch chân theo app. |
| [Telebit](https://sonnam0904.github.io/telebit/) ([repo](https://github.com/sonnam0904/telebit)) | 8 | 🟢 2026-12 | MIT | Engine C++ thuần + addon Fcitx5 cho Linux, hỗ trợ Telex/VNI, đóng gói deb và rpm. |
| [VI-IME](https://github.com/nhanth87/vi-ime) | 8 | 🟢 2026-11 | GPL-3.0-only | AppImage cho Wayland niri/Hyprland/Sway, dùng thuật toán NFD/C thay bảng tra vowel. |
| [PinaKey](https://trananhtung.github.io/pinakey-web/) ([repo](https://github.com/trananhtung/pinakey)) | 7 | 🟢 2026-10 | — | Lõi Rust thuần + addon C++ cho Fcitx5, gõ không gạch chân; repo chưa có giấy phép. |
| [VNSnowKey](https://github.com/hotantruyen/VNSnowKey) | 7 | 🟢 2026-12 | GPL-3.0 | Gõ trực tiếp qua evdev/uinput + XKB 8-level dùng lõi Bamboo, không cần IBus/Fcitx. |
| [CodeKey](https://github.com/toilaai2212hp22-lgtm/codekeyvn) | 6 | 🟢 2026-07 | MIT | Viết Rust, chạy cả IBus lẫn Fcitx5, kèm CLI chuyển chữ dùng thẳng trong terminal. |
| [Fcitx5 Lilypad](https://github.com/chiconcota/fcitx5-lilypad) | 6 | 🟢 2026-11 | GPL-3.0 | Addon Fcitx5 dùng lõi Rust bamboo-core, tối ưu chống nuốt/lặp chữ trên Web/Electron. |
| [Bamboo Viet](https://ngkhhuy.github.io/bamboo-viet/) ([repo](https://github.com/ngkhhuy/bamboo-viet)) | 4 | 🟢 2026-08 | GPL-3.0 | Kế thừa ibus-bamboo/ibus-lotus, chạy cả IBus lẫn Fcitx5, vá lỗi lặp từ Electron. |
| [TypeVN](https://github.com/vithanhlam/TypeVN) | 4 | 🟢 2026-10 | MIT | Bộ gõ IBus cho Ubuntu/GNOME viết Rust kèm giao diện GTK4, giữ nguyên từ tiếng Anh. |

<details>
<summary>Đã ngưng / lưu trữ (5 mục — 🔴 hoặc 📦)</summary>

| Tên | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---:|---|---|---|
| [IBus BoGo](https://github.com/BoGoEngine/ibus-bogo) | 92 | 📦 2017-10 | GPL-3.0 | Bộ gõ IBus của engine BoGo, ngưng 2017; cần Qt4 nên không cài được nữa. |
| [Fcitx Unikey](https://github.com/fcitx/fcitx-unikey) | 54 | 📦 2023-04 | GPL-3.0 | Bản Fcitx 4 tiền nhiệm của fcitx5-unikey, lưu trữ từ 2023 khi Fcitx 4 dừng hỗ trợ. |
| [Fcitx BoGo](https://github.com/BoGoEngine/fcitx-bogo) | 12 | 🔴 2017-12 | GPL-3.0-or-later | Cầu nối engine BoGo sang Fcitx, viết Python 2; ngừng phát triển từ 2017. |
| [IBus Teni](https://github.com/teni-ime/ibus-teni) | 10 | 📦 2020-04 | GPL-3.0 | Kiểu gõ Teni gộp Telex và VNI làm một, chỉ bảng mã Unicode, lưu trữ từ 2020. |
| [xvnkb](https://github.com/lamdao/xvnkb) | 5 | 🔴 2015-09 | khác | Bộ gõ X-Window cũ, ngừng phát triển từ 2015, giữ lại vì giá trị lịch sử. |

</details>

### Đa nền tảng

| Tên | Nền tảng | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---|---:|---|---|---|
| [OpenKey](https://open-key.org) ([repo](https://github.com/tuyenvm/OpenKey)) | mac · win | 987 | 🟢 2026-06 | GPL-3.0 | Phổ biến nhất trên macOS, dùng kỹ thuật Backspace; bản cuối 2.0.5 từ 2022. |
| [Gõ Nhanh](https://gonhanh.org) ([repo](https://github.com/khaphanspace/gonhanh.org)) | mac · linux | 789 | 🟢 2026-12 | BSD-3-Clause | Lõi Rust, tối ưu <10ms độ trễ, nhớ chế độ theo app; bản Linux hiện ở dạng beta. |
| [Vikey](https://vikey.app) ([repo](https://github.com/tonyminibot/Vikey)) | mac · win · linux | 312 | 🟢 2026-12 | GPL-3.0 | Fork từ OpenKey, tự chuyển Anh–Việt theo ngữ cảnh, bảo vệ từ khoá lập trình. |
| [VietTelex](https://viettelex.com) ([repo](https://github.com/ptrinh/VietTelex)) | mac · win · linux | 109 | 🟢 2026-12 | MIT | IME native (IMKit/Windows/Linux) không gạch chân, giữ từ tiếng Anh, có app mobile. |
| [VnKey](https://vnkey.app) ([repo](https://github.com/marixdev/vnkey)) | mac · win · linux | 104 | 🟡 2026-04 | GPL-3.0 | Viết Rust, đóng gói sẵn cho cả Fcitx5, IBus, deb/rpm/nixos. |
| [Unikey-Wayland](https://github.com/ubuntu2310fake/Unikey-Wayland) | win · linux | 98 | 🟢 2026-10 | GPL-3.0 | Lõi Bamboo + Qt 6; Linux chạy daemon độc lập kèm XKB, có thêm bản Windows. |
| [Funput](https://funput.app) ([repo](https://github.com/Funput/Funput)) | mac · win · linux | 66 | 🟢 2026-12 | MIT | Dùng chung một lõi cho mọi nền tảng, có cả bàn phím iOS/Android riêng. |
| [VieLotusIM](https://stevedat.github.io/VieLotus-IM/) ([repo](https://github.com/stevedat/VieLotus-IM)) | mac · win · linux | 32 | 🟢 2026-12 | GPL-3.0 | IME native (IMKit, TSF, IBus/Fcitx5) dùng Swift và C++20, hỗ trợ gõ song ngữ. |
| [TextVN](https://github.com/hunglinhpt/TextVN) | mac · win · linux | 14 | 🟢 2026-12 | GPL-3.0-or-later | Lõi Rust cho TSF, IMKit và IBus/Fcitx5; kèm dự đoán cụm từ, soát ngữ pháp offline. |
| [GoTV](https://isthaison.github.io/gotv/) ([repo](https://github.com/isthaison/gotv)) | mac · win · linux | 13 | 🟢 2026-12 | MIT | Lõi C thuần cho IMKit, TSF và IBus/Fcitx5; có từ điển offline (khác GoTiengViet). |
| [Dokey](https://dhtoan.github.io/Dokey/) ([repo](https://github.com/dhtoan/Dokey)) | mac · win | 12 | 🟢 2026-11 | khác | Lõi C++17 viết mới với từ điển 3.759 âm tiết; mã nguồn công khai, giấy phép đóng. |
| [Tui Gõ](https://github.com/captajn/TuiGoTiengViet) | mac · win · linux | 12 | 🟢 2026-12 | GPL-3.0 | Port lõi UniKey sang Go/Swift/Kotlin (IMKit, Fcitx5/IBus, portable); chưa có LICENSE. |
| [BambooMintKey](https://github.com/thatislg/BambooMintKey) | mac · win · linux | 10 | 🟢 2026-12 | MIT | Viết F# và .NET 10 NativeAOT (TSF, Fcitx5, macOS), có gói Flatpak cho Steam Deck. |
| [VietIME](https://github.com/donamvn/viet-ime) | mac · win · linux | 10 | 🟡 2026-02 | — | Portable, không cần cài; bản mac/Linux có từ v1.0.8 nhưng còn thử nghiệm. |
| [buttre](https://github.com/dxsl-org/buttre) | mac · win · linux | 6 | 🟢 2026-12 | GPL-3.0 | Viết Rust (TSF, IMKit, IBus/Fcitx5/Wayland); gõ thêm Chữ Nôm và chữ dân tộc. |
| [Goxvi](https://goxvi.com/) ([repo](https://github.com/vivusk/goxvi)) | mac · win | 3 | 🟢 2026-11 | MIT | Chung lõi C++20 cho Windows (TSF) và macOS (IMKit), không gạch chân, có gõ tắt. |
| [EVKey](https://evkeyvn.com) | mac · win | — | ⚫ — | — | Không có mã nguồn công khai — repo chính chủ chỉ chứa trang web và updater. |
| [GoTiengViet](https://www.trankynam.com/gotv) | mac · win · linux | — | ⚫ — | — | Có kiểm tra chính tả và gợi ý từ ghép; không có mã nguồn công khai. |

## Thư viện & engine

Cho người muốn tự viết bộ gõ chứ không phải đi tìm bộ gõ để dùng.

| Tên | Nền tảng | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---|---:|---|---|---|
| [vi-rs](https://github.com/ZeroX-DG/vi-rs) | mac · win · linux | 155 | 🟢 2026-06 | MIT | Thư viện Rust thuần xử lý dấu, không giao diện, để nhúng vào bộ gõ tự viết. |
| [uvie-rs](https://github.com/uvie-project/uvie-rs) | mac · win · linux | 25 | 🟢 2026-12 | MIT OR Apache-2.0 | Thư viện Rust no_std/no-alloc, tối ưu độ trễ dưới micro-giây mỗi phím gõ. |
| [bamboo-core (Rust)](https://github.com/bamboo-vi/bamboo-core) | mac · win · linux | 10 | 🟢 2026-12 | MIT | Bản port sang Rust của bamboo-core (trên crates.io), dùng trong fcitx5-lilypad. |
| [ViFastKey](https://key.vifast.org) ([repo](https://github.com/vifast-oss/ViFastKey)) | mac · win · linux | 7 | 🟢 2026-11 | MIT OR Apache-2.0 | Lõi xử lý dấu thuần (đặc tả Python + port Rust), có C ABI, WASM và bộ test chuẩn. |
| [skey-engine](https://github.com/collyn/skey-engine) | mac · win · linux | 3 | 🟢 2026-10 | GPL-3.0 | Thư viện Rust không trạng thái (~700 dòng, 10 hàm C FFI), làm lõi cho SKey. |

<details>
<summary>Đã ngưng / lưu trữ (4 mục — 🔴 hoặc 📦)</summary>

| Tên | Nền tảng | ★ | Cập nhật | Giấy phép | Ghi chú |
|---|---|---:|---|---|---|
| [bogoengine](https://github.com/cmpitg/bogoengine) | linux | 26 | 🔴 2013-11 | GPL-3.0 | Thư viện C++ gốc cho bộ gõ Linux, ngừng phát triển từ 2013, có giá trị lịch sử. |
| [bamboo-core](https://github.com/BambooEngine/bamboo-core) | mac · win · linux | 15 | 🔴 2024-09 | MIT | Thư viện Go lõi của họ Bamboo (ibus-bamboo, fcitx5-bamboo, Areca IME, VNSnowKey). |
| [BoGo](https://github.com/BoGoEngine/bogo-python) | linux | 15 | 🔴 2014-08 | GPL-3.0 | Thư viện Python lập trình hàm để viết bộ gõ, ngừng phát triển từ 2014. |
| [libunikey](https://github.com/vn-input/libunikey) | mac · win · linux | 4 | 🔴 2023-06 | LGPL-2.0-only | Thư viện C++ xử lý văn bản tiếng Việt, dựng trên ukengine của UniKey. |

</details>

---

Số liệu chốt ngày 2026-12-14.

Thiếu bộ gõ nào thì sửa [`data/ime.json`](data/ime.json) — xem [CONTRIBUTING.md](CONTRIBUTING.md). **Đừng sửa `README.md`, `data/catalog.json` hay `llms.txt` — các file này do máy sinh.**

Không rành Git thì [mở issue](../../issues/new/choose) kèm tên bộ gõ và liên kết là đủ.

Giấy phép: [CC0-1.0](LICENSE).
