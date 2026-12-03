import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { LEGAL_INFO } from "@/lib/legal-config";

export const metadata: Metadata = {
  title: `Điều kiện giao dịch chung & Hoàn/Đổi vé | ${LEGAL_INFO.eventName}`,
  description: "Điều kiện giao dịch chung, quy định tham dự và chính sách hoàn, hủy, chuyển nhượng vé đêm nhạc Đọng Lại Trong Tim 2027.",
};

export default function TermsPolicyPage() {
  return (
    <PolicyLayout
      title="Điều Kiện Giao Dịch Chung & Chính Sách Hoàn / Đổi Vé"
      subtitle="Công bố công khai theo Điều 32 Nghị định 52/2013/NĐ-CP (sửa đổi bởi Nghị định 85/2021/NĐ-CP)"
      activePath="dieu-khoan"
    >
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
              <li><strong>45.000 VNĐ:</strong> Tiền 01 phần nước uống thanh toán trực tiếp cho {LEGAL_INFO.eventVenue}.</li>
              <li><strong>44.000 VNĐ:</strong> Phần đóng góp vào quỹ thiện nguyện (Ban Tổ Chức hoạt động hoàn toàn phi lợi nhuận).</li>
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
    </PolicyLayout>
  );
}
