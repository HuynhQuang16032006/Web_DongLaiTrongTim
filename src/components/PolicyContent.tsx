import { LEGAL_INFO } from "@/lib/legal-config";

export type PolicyModalKey = "dieu-khoan" | "thanh-toan" | "bao-mat";

export const POLICY_MODAL_META: Record<
  PolicyModalKey,
  {
    shortLabel: string;
    title: string;
    subtitle: string;
    href: string;
  }
> = {
  "dieu-khoan": {
    shortLabel: "Điều kiện giao dịch",
    title: "Điều Kiện Giao Dịch Chung & Chính Sách Hoàn / Đổi Vé",
    subtitle: "Công bố công khai theo Điều 32 Nghị định 52/2013/NĐ-CP (sửa đổi bởi Nghị định 85/2021/NĐ-CP)",
    href: "/chinh-sach/dieu-khoan",
  },
  "thanh-toan": {
    shortLabel: "Thanh toán & Giao vé",
    title: "Chính Sách Thanh Toán & Giao Nhận Vé Điện Tử",
    subtitle: "Công bố công khai theo Điều 33 và Điều 34 Nghị định 52/2013/NĐ-CP",
    href: "/chinh-sach/thanh-toan",
  },
  "bao-mat": {
    shortLabel: "Bảo mật thông tin",
    title: "Chính Sách Bảo Mật Thông Tin Cá Nhân",
    subtitle: "Tuân thủ Điều 68 – 73 Nghị định 52/2013/NĐ-CP và Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân",
    href: "/chinh-sach/bao-mat",
  },
};

export function TermsPolicyContent() {
  return (
    <>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">1. Thông tin chương trình &amp; Cơ cấu giá vé</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Tên chương trình:</strong> {LEGAL_INFO.eventName} ({LEGAL_INFO.eventType}).
          </li>
          <li>
            <strong>Thời gian:</strong> {LEGAL_INFO.eventTime}.
          </li>
          <li>
            <strong>Địa điểm:</strong> {LEGAL_INFO.eventVenue}, {LEGAL_INFO.eventAddress}.
          </li>
          <li>
            <strong>Giới hạn quy mô:</strong> Tối đa <strong>{LEGAL_INFO.maxTickets} vé</strong> nhằm đảm bảo không gian acoustic ấm cúng.
          </li>
          <li>
            <strong>Giá vé niêm yết:</strong> <strong>89.000 VNĐ / vé</strong> (đã bao gồm trọn gói, không phát sinh phụ phí ẩn), trong đó:
            <ul className="list-circle pl-5 mt-1 space-y-1">
              <li>
                <strong>45.000 VNĐ:</strong> Tiền 01 phần nước uống thanh toán trực tiếp cho {LEGAL_INFO.eventVenue}.
              </li>
              <li>
                <strong>44.000 VNĐ:</strong> Phần đóng góp vào quỹ thiện nguyện (Ban Tổ Chức hoạt động hoàn toàn phi lợi nhuận).
              </li>
            </ul>
          </li>
          <li>
            <strong>Quyên góp thêm (Tùy tâm):</strong> Khán giả có thể đóng góp thêm tùy nguyện cùng đơn vé; 100% số tiền quyên góp thêm được chuyển vào quỹ thiện nguyện của chương trình.
          </li>
        </ul>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-warm-dark">2. Chính sách Hủy vé, Hoàn tiền &amp; Chuyển nhượng vé</h2>

        <div className="p-4 rounded-2xl bg-warm-cream border border-warm-sand space-y-1.5">
          <h3 className="font-bold text-warm-dark">a) Từ phía khán giả:</h3>
          <p>
            Do giới hạn <strong>{LEGAL_INFO.maxTickets} chỗ ngồi</strong> và phần nước được đặt trước với địa điểm, vé đã thanh toán thành công{" "}
            <strong>không áp dụng hủy vé hoặc hoàn tiền theo yêu cầu cá nhân</strong>. Tuy nhiên, khán giả được phép{" "}
            <strong>tự do chuyển nhượng / tặng lại mã QR cho người khác tham dự mà không mất phí</strong>.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1.5">
          <h3 className="font-bold text-emerald-900">b) Từ phía Ban Tổ Chức:</h3>
          <ul className="list-disc pl-5 space-y-1.5 text-emerald-950">
            <li>
              <strong>Trường hợp chương trình bị hủy do sự kiện bất khả kháng:</strong> Ban Tổ Chức cam kết{" "}
              <strong>hoàn trả 100% tiền vé (89.000 VNĐ/vé)</strong> qua chuyển khoản ngân hàng trong vòng{" "}
              <strong>07 ngày làm việc</strong> kể từ ngày thông báo hủy.
            </li>
            <li>
              <strong>Trường hợp dời lịch tổ chức:</strong> Vé đã mua được <strong>giữ nguyên giá trị</strong> cho ngày tổ chức mới, hoặc khán giả có quyền yêu cầu{" "}
              <strong>hoàn 100% tiền vé trong vòng 03 ngày</strong> kể từ thời điểm Ban Tổ Chức phát thông báo đổi lịch.
            </li>
          </ul>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">3. Quy định Check-in &amp; Quyền lợi đồ uống</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Mỗi đơn hàng được cấp 01 ảnh vé điện tử kèm <strong>mã QR duy nhất</strong> (gửi qua Email và cho phép tải trực tiếp ngay sau khi thanh toán thành công).</li>
          <li>Nếu 01 đơn hàng gồm nhiều vé (tối đa 10 vé/đơn), nhóm khán giả có thể check-in từng phần theo số người có mặt thực tế tại cửa sự kiện.</li>
          <li>Sau khi hoàn tất check-in tại cửa, mỗi vé tương ứng được chọn <strong>01 phần nước miễn phí</strong> theo thực đơn của chương trình thông qua mã QR đặt nước tại bàn.</li>
          <li>Khán giả có trách nhiệm tự bảo mật mã QR vé của mình để tránh bị người khác sử dụng trước khi check-in.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">4. Quyền và nghĩa vụ của các bên</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Nghĩa vụ của Ban Tổ Chức:</strong> Cung cấp đúng thông tin chương trình, xuất vé điện tử hợp lệ ngay sau khi nhận thanh toán, đảm bảo quyền lợi chỗ ngồi &amp; phần nước đi kèm, giải quyết kịp thời mọi thắc mắc qua hotline{" "}
            <strong>{LEGAL_INFO.phone}</strong> hoặc email <strong>{LEGAL_INFO.email}</strong>, và công khai sao kê thu – chi thiện nguyện đúng cam kết.
          </li>
          <li>
            <strong>Nghĩa vụ của Khán giả:</strong> Cung cấp chính xác Họ tên, Số điện thoại và Email khi đặt vé; thanh toán đúng số tiền và nội dung mã đơn hàng; tuân thủ nội quy văn minh tại không gian biểu diễn của {LEGAL_INFO.eventVenue}.
          </li>
        </ul>
      </section>
    </>
  );
}

export function PaymentPolicyContent() {
  return (
    <>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">1. Phương thức thanh toán được chấp nhận</h2>
        <p>
          Website hỗ trợ phương thức <strong>chuyển khoản ngân hàng nhanh 24/7 qua mã VietQR</strong> trực tiếp tới tài khoản tiếp nhận riêng của chương trình:
        </p>
        <div className="p-4 rounded-2xl bg-warm-cream border border-warm-sand space-y-1">
          <p><strong>Ngân hàng:</strong> {LEGAL_INFO.bankName}</p>
          <p><strong>Số tài khoản:</strong> <span className="font-mono font-bold text-warm-dark">{LEGAL_INFO.bankAccountNumber}</span></p>
          <p><strong>Chủ tài khoản:</strong> {LEGAL_INFO.bankAccountHolder}</p>
          <p><strong>Nội dung chuyển khoản:</strong> Mã đơn hàng hệ thống tự sinh (dạng <code>DLTTXXXXXX</code>)</p>
        </div>
        <p className="text-xs sm:text-sm text-warm-brown">
          * Website không lưu trữ thông tin thẻ ngân hàng hay mật khẩu thanh toán của khán giả. Mọi giao dịch được thực hiện trực tiếp trên ứng dụng ngân hàng chính thống của khán giả.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">2. Thời hạn thanh toán &amp; Giữ chỗ</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Sau khi tạo đơn đặt vé, hệ thống giữ chỗ trong vòng <strong>10 phút</strong> để khán giả hoàn tất chuyển khoản.</li>
          <li>Quá thời hạn 10 phút mà hệ thống chưa ghi nhận giao dịch, đơn hàng sẽ tự động chuyển sang trạng thái <strong>Hết hạn (EXPIRED)</strong> và giải phóng lại số lượng vé để khán giả khác có thể đặt.</li>
          <li>Trong trường hợp khán giả lỡ chuyển khoản sau khi đơn báo hết hạn hoặc nhập thiếu/sai nội dung mã đơn hàng, vui lòng liên hệ ngay hotline/Zalo <strong>{LEGAL_INFO.phone}</strong> kèm ảnh biên lai chuyển khoản để Ban Tổ Chức đối soát và kích hoạt vé thủ công.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">3. Quy trình giao nhận vé điện tử (E-Ticket)</h2>
        <p>
          Do sản phẩm là <strong>vé tham dự sự kiện điện tử</strong>, không áp dụng vận chuyển vật lý và không phát sinh phí giao hàng. Ngay khi hệ thống xác nhận đã nhận đủ tiền (thường trong vòng <strong>5 – 30 giây</strong> sau khi chuyển khoản thành công):
        </p>
        <ol className="list-decimal pl-5 space-y-1.5">
          <li><strong>Nhận vé trực tiếp trên màn hình thanh toán:</strong> Giao diện tự động chuyển sang trạng thái <em>&quot;Thanh toán thành công!&quot;</em>, hiển thị hình ảnh vé điện tử mang tên khán giả kèm mã QR và nút <strong>&quot;Tải ảnh vé về máy&quot;</strong>.</li>
          <li><strong>Nhận vé qua Email:</strong> Hệ thống đồng thời gửi 01 email xác nhận đính kèm tệp ảnh vé (<code>.png</code>) và chi tiết đơn hàng tới địa chỉ Email khán giả đã đăng ký.</li>
          <li><strong>Hỗ trợ khi không nhận được email:</strong> Khán giả vui lòng kiểm tra mục <em>Thư rác (Spam / Quảng cáo)</em> hoặc nhắn Zalo <strong>{LEGAL_INFO.phone}</strong> / Email <strong>{LEGAL_INFO.email}</strong> để Ban Tổ Chức hỗ trợ cập nhật lại địa chỉ email và gửi lại vé miễn phí.</li>
        </ol>
      </section>
    </>
  );
}

export function PrivacyPolicyContent() {
  return (
    <>
      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">1. Mục đích và phạm vi thu thập thông tin</h2>
        <p>
          Khi đặt vé tham dự đêm nhạc <strong>{LEGAL_INFO.eventName}</strong>, website chỉ thu thập các thông tin cơ bản cần thiết bao gồm:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Họ và tên:</strong> Để in trên ảnh vé điện tử và đối chiếu khi check-in tại cửa sự kiện.</li>
          <li><strong>Số điện thoại:</strong> Để Ban Tổ Chức liên hệ hỗ trợ khẩn cấp khi có thay đổi về lịch diễn hoặc xử lý sự cố vé.</li>
          <li><strong>Địa chỉ Email:</strong> Để gửi xác nhận đơn hàng và đính kèm tệp vé điện tử (E-Ticket).</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">2. Phạm vi sử dụng thông tin</h2>
        <p>Thông tin cá nhân của khán giả chỉ được sử dụng trong phạm vi nội bộ Ban Tổ Chức {LEGAL_INFO.brandName} cho các mục đích sau:</p>
        <ul className="list-disc pl-5 space-y-1">
          <li>Xác nhận thanh toán, phát hành và gửi lại vé điện tử khi có yêu cầu.</li>
          <li>Kiểm soát check-in ra vào sự kiện và phục vụ phần nước uống theo đúng số vé.</li>
          <li>Gửi thông báo quan trọng liên quan trực tiếp đến chương trình {LEGAL_INFO.eventName}.</li>
        </ul>
        <p>
          Ban Tổ Chức cam kết <strong>không bán, cho thuê hoặc chia sẻ thông tin cá nhân của khán giả cho bất kỳ bên thứ ba nào</strong> vì mục đích thương mại, ngoại trừ trường hợp có yêu cầu hợp pháp từ cơ quan nhà nước có thẩm quyền.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">3. Thời gian lưu trữ và biện pháp bảo vệ dữ liệu</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>Dữ liệu đơn vé được truyền tải qua kết nối mã hóa <strong>HTTPS (SSL/TLS)</strong> và lưu trữ bảo mật trên hệ thống cơ sở dữ liệu có phân quyền quản trị chặt chẽ (chỉ thành viên BTC được cấp quyền mới được truy cập phục vụ kiểm soát vé).</li>
          <li>Dữ liệu được lưu giữ phục vụ việc tổ chức đêm diễn, đối soát sao kê minh bạch sau chương trình và tối đa không quá <strong>12 tháng</strong> kể từ ngày kết thúc sự kiện, hoặc được xóa sớm hơn theo yêu cầu của khán giả sau khi hoàn tất sự kiện.</li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">4. Quyền của chủ thể dữ liệu &amp; Tiếp nhận khiếu nại</h2>
        <p>
          Khán giả có quyền yêu cầu kiểm tra, cập nhật, chỉnh sửa (ví dụ sửa lỗi chính tả email/tên trên vé) hoặc yêu cầu xóa thông tin cá nhân của mình bằng cách liên hệ trực tiếp với chủ sở hữu website:
        </p>
        <ul className="list-disc pl-5 space-y-1">
          <li><strong>Người phụ trách:</strong> {LEGAL_INFO.ownerName} ({LEGAL_INFO.ownerRole})</li>
          <li><strong>Số điện thoại / Zalo:</strong> {LEGAL_INFO.phone}</li>
          <li><strong>Email:</strong> {LEGAL_INFO.email}</li>
          <li><strong>Địa chỉ:</strong> {LEGAL_INFO.address}</li>
        </ul>
        <p>Mọi yêu cầu chỉnh sửa hoặc khiếu nại liên quan đến bảo mật thông tin sẽ được tiếp nhận và xử lý trong vòng <strong>24 – 48 giờ làm việc</strong>.</p>
      </section>
    </>
  );
}
