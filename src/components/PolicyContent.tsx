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
    title: "Điều Kiện Giao Dịch Chung, Chính Sách Hoàn Tiền & Giải Quyết Khiếu Nại",
    subtitle: "Công bố công khai theo Luật Thương mại điện tử số 122/2025/QH15 và Nghị định 243/2026/NĐ-CP (Điều 7, Điều 16)",
    href: "/chinh-sach/dieu-khoan",
  },
  "thanh-toan": {
    shortLabel: "Thanh toán & Giao vé",
    title: "Chính Sách Thanh Toán, Giao Nhận Vé & Khiếu Nại Thanh Toán",
    subtitle: "Công bố công khai theo Luật Thương mại điện tử số 122/2025/QH15 và Nghị định 243/2026/NĐ-CP",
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
        <h2 className="text-lg font-bold text-warm-dark">
          2. Chính sách Chấm dứt dịch vụ, Hủy vé, Hoàn tiền &amp; Chuyển nhượng vé (Điều 16 Nghị định 243/2026/NĐ-CP)
        </h2>

        <div className="p-4 rounded-2xl bg-warm-cream border border-warm-sand space-y-1.5">
          <h3 className="font-bold text-warm-dark">a) Chuyển nhượng / hủy vé theo nhu cầu cá nhân từ phía khán giả:</h3>
          <p>
            Do giới hạn <strong>{LEGAL_INFO.maxTickets} chỗ ngồi</strong> và phần nước được đặt trước với địa điểm, vé đã thanh toán thành công{" "}
            <strong>không áp dụng hủy vé hoặc hoàn tiền theo yêu cầu cá nhân</strong>. Tuy nhiên, khán giả được phép{" "}
            <strong>tự do chuyển nhượng / tặng lại mã QR cho người khác tham dự mà không mất phí</strong> trước giờ diễn.
          </p>
        </div>

        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-2">
          <h3 className="font-bold text-emerald-900">b) Chính sách hoàn tiền vé khi chấm dứt dịch vụ (hủy hoặc dời lịch chương trình):</h3>
          <ul className="list-disc pl-5 space-y-2 text-emerald-950">
            <li>
              <strong>Trường hợp chương trình bị hủy DO sự kiện bất khả kháng</strong>{" "}
              <em>(thiên tai, dịch bệnh, yêu cầu khẩn cấp từ cơ quan nhà nước có thẩm quyền...)</em>: Ban Tổ Chức thông báo công khai trong vòng{" "}
              <strong>24 giờ</strong> và cam kết <strong>hoàn trả 100% tiền vé (89.000 VNĐ/vé)</strong> qua chuyển khoản ngân hàng về đúng tài khoản người thanh toán trong vòng{" "}
              <strong>07 ngày làm việc</strong> kể từ ngày thông báo hủy.
            </li>
            <li>
              <strong>Trường hợp chương trình bị hủy KHÔNG DO sự kiện bất khả kháng</strong>{" "}
              <em>(do lỗi chủ quan từ phía Ban Tổ Chức, thay đổi kế hoạch tổ chức hoặc không đáp ứng điều kiện tổ chức...)</em>: Ban Tổ Chức gửi thông báo chính thức kèm lời xin lỗi công khai và{" "}
              <strong>hoàn trả 100% tiền vé (89.000 VNĐ/vé)</strong> về đúng tài khoản ngân hàng đã thanh toán trong vòng{" "}
              <strong>03 ngày làm việc</strong> (chậm nhất không quá <strong>05 ngày làm việc</strong>) kể từ ngày thông báo hủy,{" "}
              <strong>không khấu trừ bất kỳ khoản phí nào</strong> và chịu trách nhiệm bồi hoàn thiệt hại trực tiếp (nếu có) theo quy định pháp luật.
            </li>
            <li>
              <strong>Trường hợp chương trình dời lịch tổ chức:</strong> Vé đã mua được <strong>giữ nguyên giá trị</strong> cho lịch diễn mới, hoặc khán giả có quyền yêu cầu{" "}
              <strong>hoàn 100% tiền vé (89.000 VNĐ/vé)</strong> trong vòng <strong>03 ngày làm việc</strong> kể từ thời điểm gửi yêu cầu hoàn tiền sau thông báo dời lịch.
            </li>
          </ul>
        </div>

        <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2">
          <h3 className="font-bold text-amber-950">c) Cách xử lý khoản quyên góp thêm (đóng góp tự nguyện) khi chương trình bị hủy hoặc dời lịch:</h3>
          <ul className="list-disc pl-5 space-y-1.5 text-amber-950">
            <li>
              <strong>Khi chương trình dời lịch:</strong> Khoản quyên góp thêm tiếp tục được giữ nguyên tại tài khoản thiện nguyện riêng MB Bank{" "}
              <strong className="font-mono">{LEGAL_INFO.bankAccountNumber}</strong> để trao tặng đến{" "}
              <strong>{LEGAL_INFO.intendedBeneficiary}</strong> theo đúng mục đích cam kết. Trường hợp người đóng góp có yêu cầu hoàn lại trong vòng{" "}
              <strong>03 ngày làm việc</strong> kể từ thông báo dời lịch, Ban Tổ Chức <strong>hoàn trả 100%</strong> về đúng tài khoản đã chuyển trong vòng{" "}
              <strong>03 ngày làm việc</strong>.
            </li>
            <li>
              <strong>Khi chương trình bị hủy (dù do hay không do sự kiện bất khả kháng):</strong> Trong vòng <strong>03 ngày làm việc</strong> kể từ thông báo hủy, Ban Tổ Chức chủ động liên hệ trực tiếp người đóng góp qua Email/Zalo để lựa chọn 01 trong 02 phương án:
              <ul className="list-circle pl-5 mt-1 space-y-1">
                <li>
                  <strong>Phương án 1:</strong> Hoàn trả <strong>100% khoản quyên góp thêm</strong> về đúng tài khoản ngân hàng người đã chuyển (hoàn tất trong vòng <strong>03 – 05 ngày làm việc</strong>).
                </li>
                <li>
                  <strong>Phương án 2:</strong> Tiếp tục trao tặng <strong>100% khoản đóng góp</strong> đến <strong>{LEGAL_INFO.intendedBeneficiary}</strong> (hoặc thực hiện theo Điều 18 Nghị định 93/2021/NĐ-CP) khi có <strong>xác nhận đồng ý rõ ràng</strong> của người đóng góp, kèm công khai sao kê minh bạch.
                </li>
              </ul>
            </li>
          </ul>
          <p className="text-xs sm:text-sm text-amber-900 pt-1">
            * Tài khoản tiếp nhận thiện nguyện riêng MB Bank <strong className="font-mono">{LEGAL_INFO.bankAccountNumber}</strong> (chủ tài khoản {LEGAL_INFO.bankAccountHolder}) đã được thông báo chính thức đến <strong>UBND Phường Bảy Hiền, TP. Hồ Chí Minh (Số công văn đến 1929 ngày 10/12/2026)</strong>, có xác nhận số dư ban đầu <strong>0 VNĐ</strong> của ngân hàng và xác nhận đồng ý tiếp nhận từ <strong>Làng Trẻ em SOS Gò Vấp</strong> theo đúng Nghị định 93/2021/NĐ-CP.
          </p>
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

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-warm-dark">
          5. Phương thức tiếp nhận và giải quyết phản ánh, yêu cầu, khiếu nại (Điều 7 Nghị định 243/2026/NĐ-CP)
        </h2>
        <div className="p-4 rounded-2xl bg-warm-cream border border-warm-sand space-y-1.5">
          <h3 className="font-bold text-warm-dark">a) Kênh tiếp nhận chính thức:</h3>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Hotline / Zalo hỗ trợ trực tiếp:</strong> {LEGAL_INFO.phone} ({LEGAL_INFO.ownerName})</li>
            <li><strong>Email tiếp nhận:</strong> {LEGAL_INFO.email}</li>
            <li>
              <strong>Fanpage chính thức:</strong>{" "}
              <a href={LEGAL_INFO.facebookUrl} target="_blank" rel="noopener noreferrer" className="text-warm-orange font-semibold underline">
                Đọng Band
              </a>
            </li>
            <li><strong>Địa chỉ liên hệ trực tiếp:</strong> {LEGAL_INFO.address}</li>
          </ul>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-bold text-warm-dark">b) Quy trình tiếp nhận và giải quyết khiếu nại về vé, thanh toán và hoàn tiền:</h3>
          <ol className="list-decimal pl-5 space-y-1.5">
            <li>
              <strong>Bước 1 — Tiếp nhận &amp; phản hồi ban đầu:</strong> Khán giả gửi yêu cầu/khiếu nại kèm mã đơn hàng, ảnh chụp biên lai chuyển khoản hoặc mã vé QR qua các kênh trên. Ban Tổ Chức xác nhận tiếp nhận và <strong>phản hồi ban đầu trong vòng 24 giờ</strong> (chậm nhất 01 ngày làm việc).
            </li>
            <li>
              <strong>Bước 2 — Kiểm tra &amp; đối soát:</strong> Ban Tổ Chức kiểm tra sao kê tài khoản MB Bank (<span className="font-mono">{LEGAL_INFO.bankAccountNumber}</span>), dữ liệu đối soát SePay và trạng thái phát hành vé điện tử (E-Ticket) trong vòng <strong>01 – 02 ngày làm việc</strong>.
            </li>
            <li>
              <strong>Bước 3 — Xử lý &amp; giải quyết:</strong>
              <ul className="list-disc pl-5 mt-1 space-y-1">
                <li>Đối với lỗi kỹ thuật chưa nhận được vé điện tử, sai thông tin trên vé hoặc chuyển khoản dư/trùng lệnh: Ban Tổ Chức cấp lại vé điện tử hợp lệ hoặc hoàn trả phần tiền chênh lệch ngay sau khi hoàn tất đối soát.</li>
                <li>Đối với yêu cầu hoàn tiền do hủy/dời lịch chương trình hoặc xử lý khoản quyên góp thêm: Ban Tổ Chức chuyển khoản hoàn trả trực tiếp về đúng tài khoản ngân hàng người đã thanh toán theo chính sách tại Mục 2.</li>
              </ul>
            </li>
            <li>
              <strong>Bước 4 — Thông báo hoàn tất:</strong> Ban Tổ Chức gửi kết quả xử lý (kèm chứng từ chuyển khoản hoàn tiền nếu có) qua Email/Zalo để khán giả xác nhận hoàn tất.
            </li>
          </ol>
        </div>

        <div className="p-4 rounded-2xl bg-sky-50 border border-sky-200 space-y-1 text-sky-950">
          <p><strong>c) Cam kết thời hạn xử lý:</strong></p>
          <ul className="list-disc pl-5 space-y-1">
            <li><strong>Thời hạn phản hồi ban đầu:</strong> Trong vòng <strong>24 giờ</strong> (tối đa 01 ngày làm việc) kể từ thời điểm tiếp nhận phản ánh, yêu cầu, khiếu nại.</li>
            <li><strong>Thời hạn giải quyết hoàn tất:</strong> Từ <strong>02 đến 05 ngày làm việc</strong> (tối đa không quá <strong>07 ngày làm việc</strong> đối với các trường hợp cần tra soát ngân hàng phức tạp).</li>
          </ul>
        </div>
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

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">
          4. Quy trình tiếp nhận &amp; giải quyết phản ánh, khiếu nại về thanh toán và hoàn tiền (Điều 7 Nghị định 243/2026/NĐ-CP)
        </h2>
        <p>
          Mọi phản ánh, khiếu nại phát sinh về giao dịch chuyển khoản, đối soát đơn vé, cấp lại E-Ticket hoặc hoàn tiền (khi hủy/dời lịch) được tiếp nhận qua Hotline/Zalo <strong>{LEGAL_INFO.phone}</strong>, Email <strong>{LEGAL_INFO.email}</strong>, Fanpage Đọng Band hoặc trực tiếp tại <strong>{LEGAL_INFO.address}</strong> theo quy trình 04 bước:
        </p>
        <ol className="list-decimal pl-5 space-y-1.5">
          <li><strong>Tiếp nhận &amp; phản hồi ban đầu:</strong> Xác nhận tiếp nhận trong vòng <strong>24 giờ</strong> (tối đa 01 ngày làm việc) kể từ khi nhận thông tin và ảnh biên lai giao dịch.</li>
          <li><strong>Kiểm tra &amp; đối soát:</strong> Kiểm tra sao kê MB Bank (<span className="font-mono">{LEGAL_INFO.bankAccountNumber}</span>) và lịch sử đối soát SePay trong vòng <strong>01 – 02 ngày làm việc</strong>.</li>
          <li><strong>Xử lý &amp; hoàn tiền:</strong> Kích hoạt/cấp lại vé điện tử ngay nếu lỗi kỹ thuật, hoặc chuyển khoản hoàn trả 100% về đúng tài khoản người thanh toán nếu trùng lệnh/hủy/dời lịch.</li>
          <li><strong>Thông báo kết quả:</strong> Gửi xác nhận kết quả và chứng từ hoàn tiền (nếu có) qua Email/Zalo trong vòng <strong>02 – 05 ngày làm việc</strong> (tối đa không quá <strong>07 ngày làm việc</strong> với giao dịch cần tra soát ngân hàng).</li>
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
