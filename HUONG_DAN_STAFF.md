# 🎵 HƯỚNG DẪN SỬ DỤNG HỆ THỐNG DÀNH CHO THÀNH VIÊN BTC (STAFF)
### Show Âm Nhạc Gây Quỹ **Đọng Lại Trong Tim 2027** — Đọng Band

- **Thời gian:** 17h30 Thứ Bảy, ngày 09/01/2027
- **Địa điểm:** Nhà hàng hoa viên Đệ Nhất — 21 Hoàng Việt, Phường Tân Sơn Nhất, TP. Hồ Chí Minh
- **Đường dẫn đăng nhập Admin:** `https://donglaitrongtim.online/admin`
- **Bản đẹp để in / gửi Zalo:** File [`docs/staff-guide/HUONG_DAN_STAFF.pdf`](docs/staff-guide/HUONG_DAN_STAFF.pdf) (hoặc mở [`docs/staff-guide/HUONG_DAN_STAFF.html`](docs/staff-guide/HUONG_DAN_STAFF.html) bằng trình duyệt).

---

## 📑 Mục lục
1. [Thông tin tài khoản & Phân quyền của Staff](#1-thông-tin-tài-khoản--phân-quyền-của-staff)
2. [Sơ đồ quy trình vận hành đêm diễn](#2-sơ-đồ-quy-trình-vận-hành-đêm-diễn)
3. [Bước 1: Đăng nhập & Bắt buộc đổi mật khẩu lần đầu](#3-bước-1-đăng-nhập--bắt-buộc-đổi-mật-khẩu-lần-đầu)
4. [Bước 2: Sử dụng Dashboard, Tìm kiếm & Bộ lọc 5 trạng thái](#4-bước-2-sử-dụng-dashboard-tìm-kiếm--bộ-lọc-5-trạng-thái)
5. [Bước 3: Soát vé Check-in tại cửa (QR Tiếng Việt & Lọc 0ms đa thiết bị)](#5-bước-3-soát-vé-check-in-tại-cửa-qr-tiếng-việt--lọc-0ms-đa-thiết-bị)
6. [Bước 4: Vận hành Quầy Bar / Bếp (Giao món, Hủy đơn & Hoàn tác)](#6-bước-4-vận-hành-quầy-bar--bếp-giao-món-hủy-đơn--hoàn-tác)
7. [Bước 5: Theo dõi Thống kê đồ uống (Đã giao n/m)](#7-bước-5-theo-dõi-thống-kê-đồ-uống-đã-giao-nm)
8. [Bước 6: Hỗ trợ khách gọi nước qua QR bàn (`/menu`)](#8-bước-6-hỗ-trợ-khách-gọi-nước-qua-qr-bàn-menu)
9. [Xử lý nhanh các tình huống thường gặp](#9-xử-lý-nhanh-các-tình-huống-thường-gặp)

---

## 1. Thông tin tài khoản & Phân quyền của Staff

### Danh sách tài khoản Thành viên BTC
| Thành viên | Tên đăng nhập | Cấp bậc | Mật khẩu lần đầu |
|---|---|---|---|
| **Quốc Việt** | `quocvietDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |
| **Ngọc Huyền** | `ngochuyenDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |
| **Quỳnh Như** | `quynhnhuDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |
| **Trí Trung** | `tritrungDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |
| **Ngọc Quý** | `ngocquyDLTT` | Thành viên BTC (`STAFF`) | `DLTT2027` *(bắt buộc đổi ngay lần đầu)* |

> **Lưu ý quan trọng:** Mỗi thành viên **sử dụng đúng tài khoản cá nhân** trên điện thoại / iPad / laptop riêng. Mọi thao tác **Check-in** và **Giao / Hủy / Hoàn tác món** đều tự động ghi tên của bạn và đồng bộ tức thì (3–5 giây/lần) giữa tất cả các máy trong BTC.

### Phân quyền tài khoản Thành viên BTC (`STAFF`)
- ✅ **Được phép thao tác:**
  - Xem **Dashboard** (Tổng vé đã bán `/ 120`, Số khách đã đến, Tìm kiếm không dấu, 5 tab lọc trạng thái & nút Ẩn/Hiện đơn hết hạn).
  - **Check-in Vé** (bật Camera quét QR, chọn ảnh vé từ máy/Album, hoặc gõ tên/SĐT lọc tức thì 0ms).
  - **Quầy nước / Bếp** (nghe chuông đơn mới, bấm **Đã giao xong**, **Hủy đơn** để hoàn suất ly cho khách, hoặc **Hoàn tác về chờ làm** nếu lỡ bấm nhầm).
  - **Thống kê món** (xem tiến độ `Đã giao n/m` cho từng món nước).
  - Tự **Đổi mật khẩu** cá nhân bất cứ lúc nào.
- 🔒 **Giới hạn (chỉ dành cho Super Admin — Nhật Quang & Quỳnh Anh):**
  - Ẩn toàn bộ số tiền quyên góp, doanh thu, giá tiền từng đơn và mục Sao kê.
  - Không Xác nhận tiền tay, Gửi lại vé, Xóa / Dọn đơn hàng hay Quản lý tài khoản.

---

## 2. Sơ đồ quy trình vận hành đêm diễn

```mermaid
flowchart LR
    A["1. Đăng nhập<br/>(/admin)"] --> B["2. Đổi mật khẩu<br/>lần đầu"]
    B --> C["3. Check-in tại cửa<br/>QR Tiếng Việt / Tìm 0ms"]
    C --> D["4. Khách quét QR bàn<br/>chọn ảnh vé gọi nước"]
    D --> E["5. Quầy Bar / Bếp<br/>Nghe chuông → Giao xong"]
    E --> F["6. Thống kê món<br/>Theo dõi Đã giao n/m"]
```

---

## 3. Bước 1: Đăng nhập & Bắt buộc đổi mật khẩu lần đầu

1. Mở trình duyệt gốc (**Safari** trên iPhone/iPad hoặc **Chrome** trên Android/Laptop — *không mở trong trình duyệt nhúng của Zalo/Messenger để dùng được Camera*).
2. Truy cập **`https://donglaitrongtim.online/admin`**, nhập **Tên đăng nhập** (viết hoa đúng chữ `DLTT`, ví dụ `quocvietDLTT`) và mật khẩu lần đầu `DLTT2027`, bấm **Đăng nhập**.

![Màn hình đăng nhập Admin](docs/staff-guide/01-login.png)

3. Ngay ở **lần đăng nhập đầu tiên**, hệ thống sẽ bật hộp thoại bắt buộc **Đổi mật khẩu lần đầu**:
   - **Mật khẩu hiện tại:** `DLTT2027`
   - **Mật khẩu mới:** Tự chọn mật khẩu cá nhân (tối thiểu 6 ký tự, khác `DLTT2027`)
   - Bấm **Lưu mật khẩu mới** để vào hệ thống.

![Hộp thoại bắt buộc đổi mật khẩu lần đầu](docs/staff-guide/02-first-login-password.png)

---

## 4. Bước 2: Sử dụng Dashboard, Tìm kiếm & Bộ lọc 5 trạng thái

![Giao diện Dashboard dành cho Staff](docs/staff-guide/03-dashboard-staff.png)

### Điểm nổi bật trên giao diện Dashboard mới
- **Thanh trạng thái & đồng bộ 3 giây:** Hiển thị tên bạn, nhãn **● Đồng bộ tự động**, và các nút chuyển nhanh sang **Check-in Vé**, **Quầy nước / Bếp**, **Thống kê món**, **Đổi mật khẩu**.
- **Tìm kiếm tức thì (không dấu):** Gõ tên (VD: `thao vy`), 4 số cuối SĐT, hoặc mã vé (`DLTT...`) — bảng tự lọc ngay khi gõ.
- **5 tab lọc trạng thái rõ ràng:**
  - `Đơn hoạt động` *(mặc định tự ẩn các đơn hết hạn để bảng luôn gọn sạch)*
  - `Đã check-in toàn bộ`
  - `Chưa check-in / Chưa đủ` *(chỉ gồm các đơn đã thanh toán nhưng khách chưa đến đủ)*
  - `Đang chờ chuyển khoản` *(đơn vừa tạo trong 10 phút)*
  - `Hết hạn` *(đơn quá 10 phút không chuyển khoản)*
- **Nút `Đang ẩn X đơn hết hạn`:** Chạm 1 lần để bật hiện lại nếu cần tra cứu đơn quá hạn.
- **Cột Trạng thái Checkin & Gọi món:** Ghi rõ tên từng thành viên BTC đã check-in hoặc giao nước (VD: `Quốc Việt - Checkin 2/3`, `Ngọc Huyền - Checkin 1/3`, `Quốc Việt - Đã giao 2 món`).

![Tìm kiếm và lọc khách chưa check-in trên Dashboard](docs/staff-guide/04-dashboard-filter.png)

---

## 5. Bước 3: Soát vé Check-in tại cửa (QR Tiếng Việt & Lọc 0ms đa thiết bị)

Từ Dashboard bấm nút màu cam **Check-in Vé** (hoặc vào `/admin/checkin`):

![Màn hình Kiểm soát vé Check-in mới](docs/staff-guide/05-checkin.png)

### Giao diện mới tối ưu cho cả Điện thoại, iPad và Laptop
- Trên **iPad & Laptop**, màn hình chia **2 cột song song**: bên trái là khung quét QR, bên phải là thanh tìm kiếm & danh sách khách. Trên **Điện thoại**, giao diện tự xếp gọn 1 cột dễ bấm bằng một tay.
- Góc trên bên phải luôn hiển thị tiến độ trực tiếp: **`Đã vào: X/Y vé`**.

### 3 cách tìm & soát vé cực nhanh
1. **Cách 1 — Quét mã QR bằng Camera (nhanh nhất):**
   - Bấm nút cam **`Bật Camera quét mã QR`** → chọn *Cho phép* nếu máy hỏi quyền → đưa mã QR trên vé khách vào khung hình.
   - Nếu máy có 2 camera, dùng nút **`Đổi camera`**; xong việc bấm **`Tắt camera`** *(100% tiếng Việt)*.
   - Khi quét đúng QR, hệ thống phát **tiếng bíp + rung nhẹ** và mở thẳng màn hình xác nhận.
2. **Cách 2 — Chọn ảnh vé từ máy / Album ảnh:**
   - Bấm **`Chọn ảnh vé từ máy / Album ảnh`** nếu khách gửi ảnh vé qua Zalo hoặc laptop không có camera.
3. **Cách 3 — Gõ Tên, SĐT hoặc Mã vé (Lọc tức thì 0ms, chống nhầm trùng tên):**
   - Gõ trực tiếp **Tên không dấu** (VD: `thao vy`), **SĐT** hoặc **Mã vé** vào ô tìm kiếm — danh sách khách hiện ra **ngay lập tức (0ms)** bên dưới kèm đủ **Họ tên + SĐT + Mã vé + `x/y đã vào`**.
   - Hệ thống **không tự chọn** khi tìm theo tên/SĐT để tránh nhầm khách trùng tên — bạn đối chiếu đúng Tên + SĐT rồi **chạm vào đúng dòng** để mở màn hình xác nhận!
   - Có thể bấm nhanh 2 nút **`Khách chưa vào (X)`** hoặc **`Tất cả (Y)`** để xem danh sách mà không cần gõ chữ.

### Xác nhận số khách đang có mặt (rất quan trọng với nhóm 2–10 vé)
![Màn hình xác nhận Check-in với nút cộng trừ lớn](docs/staff-guide/06-checkin-confirm.png)

1. Kiểm tra lại **Họ tên, Mã vé, SĐT** và khung xanh **Lịch sử check-in trước đó** (nếu nhóm có người đến trước).
2. Dùng 2 nút **`-` / `+`** to để chọn đúng **Số khách ĐANG CÓ MẶT ngay lúc đó** *(VD: khách mua 3 vé, đã vào 1 người, hiện có thêm 1 người nữa tới thì chỉnh về `1`, để người cuối đến sau vẫn check-in nốt được)*.
3. Bấm **`Xác nhận cho X khách vào`** → bấm **`Tiếp tục soát vé tiếp theo`** để đón khách kế tiếp.

---

## 6. Bước 4: Vận hành Quầy Bar / Bếp (Giao món, Hủy đơn & Hoàn tác)

Từ Dashboard bấm nút **Quầy nước / Bếp** (`/admin/kitchen`). Trang tự động đồng bộ mỗi 3 giây.

### Tab 1 — Đang chờ làm
![Màn hình Quầy Bar tab Đang chờ làm](docs/staff-guide/07-kitchen-pending.png)

- **Chuông báo đơn mới:** Giữ nút **`🔊 Chuông báo: Bật`** ở góc phải *(chạm 1 lần vào màn hình khi mới mở trang trên điện thoại để kích hoạt âm thanh)*. Khi có đơn mới từ bàn gửi lên, máy sẽ tự đổ chuông kèm tên bàn.
- **Giao nước xong:** Khi nhân viên bưng nước ra đúng **Số bàn** và đúng **Ghi chú** *(ít đá, ít ngọt...)*, bấm **`Đã giao xong`**.
- **Nút `Hủy` (tính năng mới):** Nếu khách gọi nhầm món và nhờ hủy để đặt lại món khác, bấm nút **`Hủy`** trên thẻ đơn → xác nhận. Hệ thống sẽ hủy đơn nước đó và **tự động hoàn trả lại suất ly** vào mã vé của khách để khách chọn món mới trên `/menu`.

### Tab 2 — Lịch sử đã giao & Hoàn tác
![Màn hình Quầy Bar tab Lịch sử đã giao](docs/staff-guide/08-kitchen-history.png)

- Ghi đầy đủ **Bàn, Tên khách, Mã vé, Món nước, Tên Staff giao và Giờ giao** để đối chiếu khi khách hỏi.
- **Nút `Hoàn tác về chờ làm` (tính năng mới):** Nếu Staff lỡ tay bấm nhầm *"Đã giao xong"* khi nước chưa bưng ra bàn, vào tab này bấm **`Hoàn tác về chờ làm`** để đưa phiếu đơn quay trở lại danh sách chờ làm ngay lập tức!

---

## 7. Bước 5: Theo dõi Thống kê đồ uống (Đã giao n/m)

Từ Dashboard bấm nút màu tím **Thống kê món** (`/admin/food-stats`):

![Màn hình Thống kê đồ uống Đã giao n/m](docs/staff-guide/09-food-stats.png)

- Xem tổng số ly khách gọi, tổng số ly đã giao xong và tiến độ **`Đã giao n/m`** cho từng loại nước.
- Các món **còn ly đang chờ giao** tự động nằm trên cùng để quầy Bar gom pha 1 lượt nhanh nhất.

---

## 8. Bước 6: Hỗ trợ khách gọi nước qua QR bàn (`/menu`)

Trên mỗi bàn tại Nhà hàng Hoa viên Đệ Nhất có đặt phiếu mã QR riêng theo số bàn (ví dụ `Bàn A5` → link `/menu?table=A5`). Khi khách cần hướng dẫn gọi nước, Staff chỉ khách 3 bước đơn giản:

![Giao diện gọi nước bằng Album ảnh cho khách tại bàn](docs/staff-guide/10-menu-guest.png)

1. Mở Camera điện thoại (hoặc Zalo) quét mã QR đặt trên bàn → mở trang **Menu Đồ Uống** *(số bàn đã tự động điền sẵn)*.
2. Bấm nút màu cam **`Chọn ảnh vé từ Album ảnh`** → chọn bức ảnh vé điện tử đã lưu trong máy *(hoặc bấm `Quét mã QR trực tiếp bằng Camera` nếu vé ở máy bạn đi cùng, hoặc gõ tay mã `DLTT...`)*.
3. Chọn đúng số ly nước tương ứng với số người đã check-in, thêm ghi chú (ít đá, ít ngọt...) rồi bấm **`Xác nhận gọi nước`**. Nếu trong bàn có thêm bạn mang mã vé khác, bấm **`Gọi thêm cho mã vé khác`** *(số bàn vẫn được giữ nguyên!)*.

---

## 9. Xử lý nhanh các tình huống thường gặp

| Tình huống thực tế | Cách xử lý nhanh cho Staff |
|---|---|
| **Khách quên tải ảnh vé / không nhớ mã `DLTT...`** | Tại ngay trang **Check-in Vé**, gõ **Tên không dấu** hoặc **4 số cuối SĐT** của khách → đối chiếu đúng Tên + SĐT trong danh sách hiện ra tức thì rồi chạm chọn check-in ngay! |
| **Khách chưa nhận được email vé / nhập sai email** | Check-in cho khách vào trước bằng Tên/SĐT, sau đó báo **Nhật Quang hoặc Quỳnh Anh (Super Admin)** bấm *"Gửi lại vé"* trên Dashboard để sửa email và gửi lại. |
| **Khách báo đã chuyển khoản nhưng đơn vẫn "Chờ thanh toán" hoặc "Hết hạn"** | Báo **Nhật Quang / Quỳnh Anh** kiểm tra sao kê ngân hàng và bấm **Xác nhận tiền** (Super Admin duyệt tay được cả đơn vừa quá hạn 10 phút). |
| **Lỡ bấm nhầm "Đã giao xong" ở Quầy Bar** | Vào tab **Lịch sử đã giao** → bấm **`Hoàn tác về chờ làm`** trên thẻ đơn đó. |
| **Khách gọi nhầm nước muốn đổi món khác** | Tại tab **Đang chờ làm** ở Quầy Bar → bấm nút **`Hủy`** trên thẻ đơn đó để trả lại suất ly cho khách tự chọn lại món mới. |
| **Camera không bật được trên iPhone/Android** | Mở link bằng **Safari / Chrome** (không mở trong cửa sổ Zalo/Messenger), hoặc bấm nút **`Chọn ảnh vé từ máy / Album ảnh`**, hoặc gõ Tên/SĐT tìm nhanh. |
| **Quầy Bar không nghe chuông báo đơn mới** | Chạm tắt rồi bật lại nút **Chuông báo: Bật** và kiểm tra điện thoại không gạt nút Im lặng. |
| **Khách quét gọi nước báo chưa check-in** | Khách phải check-in tại cửa trước thì mới mở suất nước bằng số người đã vào. Check-in cho khách trước rồi bảo khách bấm xác nhận lại mã vé. |

---

> 💛 **Chúc toàn thể team Đọng Band có một đêm nhạc _Đọng Lại Trong Tim 2027_ thật trọn vẹn, mượt mà và đong đầy yêu thương!**
