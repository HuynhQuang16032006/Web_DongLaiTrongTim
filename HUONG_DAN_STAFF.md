# 🎵 HƯỚNG DẪN SỬ DỤNG HỆ THỐNG DÀNH CHO THÀNH VIÊN BTC (STAFF)
### Show Âm Nhạc Gây Quỹ **Đọng Lại Trong Tim 2027** — Đọng Band

- **Thời gian:** 17h30 Thứ Bảy, ngày 09/01/2027
- **Địa điểm:** Nhà hàng hoa viên Đệ Nhất — 21 Hoàng Việt, Phường Tân Sơn Nhất, TP. Hồ Chí Minh
- **Đường dẫn đăng nhập Admin:** `https://<link-web-vercel-cua-ban>/admin` *(thay bằng link web chính thức Trưởng BTC gửi trong nhóm)*
- **Bản đẹp để in / xuất PDF gửi Zalo:** Mở file [`docs/staff-guide/HUONG_DAN_STAFF.html`](docs/staff-guide/HUONG_DAN_STAFF.html) bằng Chrome/Edge rồi bấm **"In / Lưu thành PDF"**.

---

## 📑 Mục lục
1. [Thông tin tài khoản & Quyền hạn của Staff](#1-thông-tin-tài-khoản--quyền-hạn-của-staff)
2. [Sơ đồ quy trình vận hành đêm diễn](#2-sơ-đồ-quy-trình-vận-hành-đêm-diễn)
3. [Bước 1: Đăng nhập & Bắt buộc đổi mật khẩu lần đầu](#3-bước-1-đăng-nhập--bắt-buộc-đổi-mật-khẩu-lần-đầu)
4. [Bước 2: Sử dụng Dashboard, Tìm kiếm & Lọc trạng thái Check-in](#4-bước-2-sử-dụng-dashboard-tìm-kiếm--lọc-trạng-thái-check-in)
5. [Bước 3: Soát vé & Quét mã QR Check-in tại cửa](#5-bước-3-soát-vé--quét-mã-qr-check-in-tại-cửa)
6. [Bước 4: Vận hành Quầy Bar / Bếp & Xem Lịch sử đã giao](#6-bước-4-vận-hành-quầy-bar--bếp--xem-lịch-sử-đã-giao)
7. [Bước 5: Theo dõi Thống kê đồ uống (Đã giao n/m)](#7-bước-5-theo-dõi-thống-kê-đồ-uống-đã-giao-nm)
8. [Xử lý sự cố thường gặp & Lưu ý đêm diễn](#8-xử-lý-sự-cố-thường-gặp--lưu-ý-đêm-diễn)

---

## 1. Thông tin tài khoản & Quyền hạn của Staff

### Danh sách tên đăng nhập thành viên BTC
| Thành viên | Tên đăng nhập | Cấp bậc | Mật khẩu lần đầu |
|---|---|---|---|
| **Quốc Việt** | `quocvietDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |
| **Ngọc Huyền** | `ngochuyenDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |
| **Quỳnh Như** | `quynhnhuDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |
| **Trí Trung** | `tritrungDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |
| **Ngọc Quý** | `ngocquyDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |

> **Lưu ý quan trọng:** Mỗi thành viên **sử dụng đúng tài khoản cá nhân của mình** trên điện thoại/máy tính riêng. Mọi thao tác **Check-in** và **Xác nhận giao nước** đều tự động gắn đúng tên của bạn để BTC kiểm soát minh bạch và đồng bộ tức thì (3 giây/lần) giữa tất cả các máy!

### Phân quyền của tài khoản Thành viên BTC (`STAFF`)
- ✅ **Được phép sử dụng:**
  - Xem **Dashboard** (Tổng vé đã bán `/ 120`, Số khách đã check-in, Danh sách khách hàng, Tìm kiếm & Bộ lọc trạng thái).
  - **Check-in vé** (quét mã QR bằng camera hoặc nhập mã thủ công).
  - **Quầy nước / Bếp** (nhận đơn mới kèm chuông báo, bấm *"Đã giao xong"*, xem *"Lịch sử đã giao"*).
  - **Thống kê món** (xem tiến độ `Đã giao n/m` cho từng loại nước).
  - **Đổi mật khẩu** cá nhân bất cứ lúc nào.
- 🔒 **Giới hạn (chỉ dành cho Super Admin — Trưởng BTC Nhật Quang & Phó BTC Quỳnh Anh):**
  - Không xem được Tổng tiền quyên góp, Tổng doanh thu, số tiền trong cột Chi tiết vé và mục Sao kê.
  - Không thao tác Xác nhận tiền tay, Gửi lại vé, Xóa đơn hoặc Quản lý tài khoản.

---

## 2. Sơ đồ quy trình vận hành đêm diễn

```mermaid
flowchart LR
    A["1. Đăng nhập<br/>(/admin)"] --> B["2. Đổi mật khẩu<br/>lần đầu"]
    B --> C["3. Dashboard chung<br/>(Đồng bộ mỗi 3 giây)"]
    C --> D["4. Quầy Check-in<br/>Quét QR / Nhập mã"]
    D --> E["Khách quét QR tại bàn<br/>đặt nước (/menu)"]
    E --> F["5. Quầy Bar / Bếp<br/>Nghe chuông → Giao xong"]
    F --> G["6. Thống kê món<br/>Theo dõi Đã giao n/m"]
```

---

## 3. Bước 1: Đăng nhập & Bắt buộc đổi mật khẩu lần đầu

1. Mở trình duyệt điện thoại (**Chrome** trên Android hoặc **Safari** trên iPhone) và truy cập đường dẫn `/admin`.
2. Nhập **Tên đăng nhập** (ví dụ: `quocvietDLTT` — chú ý viết hoa chữ `DLTT`) và **Mật khẩu mặc định** `DLTT2027`, sau đó bấm **Đăng nhập**.

![Màn hình đăng nhập Admin](docs/staff-guide/01-login.png)

3. Ngay ở **lần đăng nhập đầu tiên**, hệ thống sẽ tự động bật hộp thoại **Đổi mật khẩu lần đầu**:
   - **Mật khẩu hiện tại:** Nhập `DLTT2027`.
   - **Mật khẩu mới:** Tự chọn mật khẩu cá nhân (tối thiểu **6 ký tự**, khác `DLTT2027`).
   - **Xác nhận mật khẩu mới:** Nhập lại giống ô trên.
   - Bấm **Lưu mật khẩu mới** để vào hệ thống làm việc.

![Hộp thoại bắt buộc đổi mật khẩu lần đầu](docs/staff-guide/02-first-login-password.png)

> 💡 **Mẹo:** Sau này nếu muốn đổi lại mật khẩu, bạn chỉ cần bấm nút **Đổi mật khẩu** ở góc trên bên phải Dashboard. Nếu lỡ quên mật khẩu, hãy báo **Nhật Quang** hoặc **Quỳnh Anh** (Super Admin) để đặt lại giúp bạn.

---

## 4. Bước 2: Sử dụng Dashboard, Tìm kiếm & Lọc trạng thái Check-in

Sau khi đổi mật khẩu thành công, bạn sẽ vào màn hình **Dashboard** chính:

![Giao diện Dashboard dành cho Staff](docs/staff-guide/03-dashboard-staff.png)

### Cách đọc thông tin trên Dashboard
- **Thanh trạng thái trên cùng:** Hiển thị tên của bạn (`Thành viên BTC`), nhãn **● Đồng bộ tự động** (cứ **3 giây** tự tải lại dữ liệu mới nhất từ tất cả các máy khác) và các nút chuyển nhanh sang **Check-in Vé**, **Quầy nước / Bếp**, **Thống kê món**, **Đổi mật khẩu**, **Đăng xuất**.
- **2 thẻ số liệu tổng quan:**
  - `Tổng vé đã bán`: Số vé đã thanh toán trên tổng giới hạn `120` vé.
  - `Khách đã đến (Checkin)`: Số khách đã check-in so với tổng vé đã bán.
- **Cột Trạng thái Checkin (có ghi rõ tên Admin):**
  - `Đã thanh toán`: Khách đã có vé hợp lệ nhưng chưa đến.
  - `Quốc Việt - Checkin toàn bộ`: Khách đã đến đủ toàn bộ vé do 1 Admin soát.
  - `Quốc Việt - Checkin 2/3`: Khách mua 3 vé nhưng mới có 2 người đến.
  - Nếu sau đó **Ngọc Huyền** check-in nốt 1 vé còn lại, hệ thống hiển thị rõ cả 2 người (`Nhật Quang - Checkin 1/2`, `Hào Võ - Checkin 1/2`) kèm nhãn tổng `Check-in toàn bộ (2/2)`.
- **Cột Gọi món:**
  - `Chưa gọi`: Khách chưa đặt nước.
  - `Đã gọi n món`: Khách vừa đặt nước, đang chờ Quầy Bar làm/giao.
  - `Quốc Việt - Đã giao n món`: Quầy Bar đã xác nhận giao xong kèm tên Admin xác nhận.

### Tìm kiếm & Lọc danh sách khách nhanh
- **Ô Tìm kiếm:** Gõ trực tiếp (không cần bấm Enter), lọc tức thì theo:
  - **Tên khách không dấu** (ví dụ gõ `nhat quang` vẫn ra `Huỳnh Nhật Quang`).
  - **Số điện thoại** (chỉ cần gõ 4 số cuối như `3806` vẫn ra).
  - **Mã vé** (ví dụ `DLTT58C138` hoặc chỉ cần gõ `58C138`).
- **4 tab lọc trạng thái (kèm số lượng đơn thực tế):**
  - `Tất cả`: Toàn bộ đơn.
  - `Đã check-in toàn bộ`: Các đơn đã đến đủ 100% số vé.
  - `Chưa check-in / Chưa đủ`: **Chỉ gồm đơn đã thanh toán** nhưng khách chưa tới hoặc tới chưa đủ — rất tiện để BTC rà soát khách còn thiếu trước giờ mở màn.
  - `Chờ thanh toán / Hết hạn`: Các đơn chưa hoàn tất chuyển khoản.
- Bấm **× Xóa bộ lọc** để quay lại toàn bộ danh sách. Bộ lọc và chữ bạn đang tìm sẽ **tự động được giữ nguyên** dù bảng vẫn đồng bộ ngầm mỗi 3 giây.

![Tìm kiếm và lọc khách chưa check-in](docs/staff-guide/04-dashboard-filter.png)

---

## 5. Bước 3: Soát vé & Quét mã QR Check-in tại cửa

Từ Dashboard, bấm nút màu cam **Check-in Vé** (hoặc vào `/admin/checkin`):

![Màn hình Kiểm soát vé Check-in](docs/staff-guide/05-checkin.png)

### Quy trình soát vé chuẩn (4 bước)
1. **Cấp quyền Camera:** Lần đầu mở trang, bấm **Request Camera Permissions** → chọn **Cho phép (Allow)** để bật camera sau quét mã QR.
2. **Quét mã QR trên vé khách** *(hoặc nhập mã vé kiểu `DLTT123456` vào ô bên dưới nếu màn hình khách quá tối/vỡ kính)*.
   - Hệ thống sẽ phát **tiếng bíp vui + rung nhẹ** nếu mã vé hợp lệ.
   - Nếu vé chưa thanh toán hoặc đã check-in hết, hệ thống sẽ phát **tiếng báo trầm + khung cảnh báo đỏ**.
3. **Kiểm tra thông tin & nhập số khách ĐANG CÓ MẶT:**
   - Màn hình sẽ hiển thị: Tên khách hàng, Tổng số vé mua, Số vé đã Check-in trước đó (kèm tên Admin nào đã check-in nếu có người trong nhóm đến trước).
   - **Rất quan trọng:** Nếu khách mua **3 vé** nhưng hiện mới có **2 người đến**, hãy chỉnh ô *"Số khách ĐANG CÓ MẶT (bây giờ)"* thành **`2`** (đừng để mặc định `3`), để người thứ 3 đến sau vẫn dùng đúng mã QR đó check-in thêm `1` vé còn lại!
4. Bấm **Xác nhận cho X khách vào** → Khi hiện màn hình xanh thành công, bấm **Tiếp tục quét** để đón khách kế tiếp.

> ⚠️ **Lưu ý kỹ thuật:** Hệ thống có cơ chế khóa chống trùng lặp — nếu 2 Staff lỡ quét cùng 1 mã vé cùng lúc, chỉ người bấm xác nhận đầu tiên được ghi nhận, tuyệt đối không bị check-in dư vé!

---

## 6. Bước 4: Vận hành Quầy Bar / Bếp & Xem Lịch sử đã giao

Từ Dashboard, bấm nút **Quầy nước / Bếp** (hoặc vào `/admin/kitchen`). Trang tự động cập nhật **mỗi 3 giây**.

### Tab 1 — Đang chờ làm
![Màn hình Quầy Bar đang chờ làm](docs/staff-guide/06-kitchen-pending.png)

1. **Bật chuông báo đơn mới:** Giữ nút **🔊 Chuông báo: Bật** ở góc trên bên phải (nên bấm thử 1 lần vào màn hình điện thoại lúc mở trang để trình duyệt cho phép phát âm thanh). Mỗi khi có khách tại bàn gửi đơn nước mới, máy sẽ **tự đổ chuông báo** kèm thông báo số bàn!
2. **Làm & giao nước đúng bàn:** Mỗi thẻ đơn hiển thị rõ:
   - **Số bàn**, **Tên khách hàng**, **Mã vé**
   - **Thời gian chờ** (VD: *"2 phút trước"*)
   - **Danh sách món**, **Số lượng (`x1`, `x2`...)** và **Ghi chú của khách** *(ít đá, ít ngọt...)*
3. **Xác nhận đã giao:** Ngay khi nhân viên mang nước ra đúng bàn xong, bấm nút **Đã giao xong**.
   - Tên của bạn sẽ tự động lưu lại trên Dashboard (`Quốc Việt - Đã giao 2 món`) và chuyển đơn sang tab **Lịch sử đã giao**.
   - Nếu 2 bạn cùng bấm *"Đã giao xong"* cho cùng 1 đơn, hệ thống sẽ tự báo rõ *"Đơn này đã được [Tên Admin] xác nhận giao trước đó!"*.

### Tab 2 — Lịch sử đã giao
![Màn hình Lịch sử đã giao tại Quầy Bar](docs/staff-guide/07-kitchen-history.png)

- Khi khách hỏi lại *"Bàn 5 gọi nước nãy giờ ai giao chưa?"*, bạn chỉ cần bấm sang tab **Lịch sử đã giao** để đối chiếu ngay: **Bàn nào — Khách nào — Món gì — Ai đã giao — Giao lúc mấy giờ**.

---

## 7. Bước 5: Theo dõi Thống kê đồ uống (Đã giao n/m)

Từ Dashboard, bấm nút màu tím **Thống kê món** (hoặc vào `/admin/food-stats`):

![Màn hình Thống kê đồ uống Đã giao n/m](docs/staff-guide/08-food-stats.png)

- **3 thẻ tổng quan trên cùng:**
  - `Tổng số ly khách gọi`
  - `Đã giao xong` (`n / m`)
  - `Đang chờ giao`
- **Chi tiết từng món nước:**
  - Mỗi thẻ món có nhãn **`Đã giao n/m`**, thanh tiến độ trực quan và dòng **`Còn chờ: x ly`** (màu cam) hoặc **`Đã giao đủ`** (màu xanh lá).
  - Các món **đang còn ly chờ giao** sẽ tự động được đẩy lên trên đầu để quầy Bar dễ gom pha chế 1 lượt cho nhanh!

---

## 8. Xử lý sự cố thường gặp & Lưu ý đêm diễn

| Tình huống thực tế | Cách xử lý nhanh cho Staff |
|---|---|
| **Khách báo chưa nhận được email vé / gõ sai email** | Hỏi SĐT hoặc Tên khách → tìm trên Dashboard. Nếu trạng thái là `Đã thanh toán`, đọc mã vé `DLTT...` để nhập tay check-in ngay; đồng thời báo **Nhật Quang / Quỳnh Anh (Super Admin)** bấm nút *"Gửi lại vé"* trên Dashboard để cập nhật lại email cho khách. |
| **Khách nói đã chuyển khoản nhưng trên máy vẫn hiện "Chờ thanh toán"** | Báo ngay **Nhật Quang hoặc Quỳnh Anh** đối chiếu sao kê ngân hàng và bấm **Xác nhận tiền** (Staff không có quyền duyệt tiền tay). |
| **Camera trên iPhone/Android không mở được ở trang Check-in** | Kiểm tra 2 điểm: (1) Trang web phải mở bằng **`https://`** (link Vercel chính thức); (2) Mở trực tiếp bằng **Safari / Chrome**, không mở qua trình duyệt nhúng bên trong Zalo/Messenger. Nếu vẫn chưa bật được camera, dùng ô **Nhập mã vé thủ công** ngay bên dưới. |
| **Quầy Bar không nghe tiếng chuông báo đơn nước mới** | Bấm tắt rồi bật lại nút **Chuông báo: Bật** trên trang `/admin/kitchen` (trình duyệt di động yêu cầu chạm vào màn hình 1 lần đầu để kích hoạt âm thanh) và kiểm tra máy không bị gạt nút Im lặng. |
| **Khách gọi nước nhưng trang `/menu` báo chưa check-in** | Khách **bắt buộc phải check-in tại cửa trước** thì mới được chọn số ly nước tương ứng với số người đã đến. Hãy check-in cho khách trước rồi hướng dẫn khách bấm tải lại trang `/menu`. |
| **Quên mật khẩu tài khoản Staff** | Nhắn **Nhật Quang** hoặc **Quỳnh Anh** vào mục **Tài khoản** (`/admin/users`) đặt lại mật khẩu mới cho bạn trong 10 giây. |

---

> 💛 **Chúc cả team Đọng Band có một đêm nhạc _Đọng Lại Trong Tim 2027_ thật trọn vẹn, mượt mà và đong đầy yêu thương!**
