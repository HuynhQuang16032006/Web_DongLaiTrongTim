import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { LEGAL_INFO } from "@/lib/legal-config";

export const metadata: Metadata = {
  title: `Chính sách Bảo mật thông tin cá nhân | ${LEGAL_INFO.eventName}`,
  description: "Chính sách thu thập, sử dụng, lưu trữ và bảo vệ dữ liệu cá nhân khán giả tại website Đọng Lại Trong Tim 2027.",
};

export default function PrivacyPolicyPage() {
  return (
    <PolicyLayout
      title="Chính Sách Bảo Mật Thông Tin Cá Nhân"
      subtitle="Tuân thủ Điều 68 – 73 Nghị định 52/2013/NĐ-CP và Nghị định 13/2023/NĐ-CP về Bảo vệ dữ liệu cá nhân"
      activePath="bao-mat"
    >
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
    </PolicyLayout>
  );
}
