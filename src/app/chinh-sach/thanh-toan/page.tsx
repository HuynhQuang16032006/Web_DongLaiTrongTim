import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { LEGAL_INFO } from "@/lib/legal-config";

export const metadata: Metadata = {
  title: `Chính sách Thanh toán & Giao nhận vé | ${LEGAL_INFO.eventName}`,
  description: "Hướng dẫn phương thức thanh toán chuyển khoản VietQR tự động và quy trình giao nhận vé điện tử E-Ticket cho Đọng Lại Trong Tim 2027.",
};

export default function PaymentPolicyPage() {
  return (
    <PolicyLayout
      title="Chính Sách Thanh Toán & Giao Nhận Vé Điện Tử"
      subtitle="Công bố công khai theo Điều 33 và Điều 34 Nghị định 52/2013/NĐ-CP"
      activePath="thanh-toan"
    >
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
    </PolicyLayout>
  );
}
