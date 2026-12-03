import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { LEGAL_INFO } from "@/lib/legal-config";

export const metadata: Metadata = {
  title: `Cam kết Phi lợi nhuận & Minh bạch Quỹ | ${LEGAL_INFO.eventName}`,
  description: "Công khai cơ cấu giá vé 89.000đ (45.000đ tiền nước + 44.000đ thiện nguyện) và cam kết sao kê minh bạch 100% sau đêm nhạc Đọng Lại Trong Tim 2027.",
};

export default function TransparencyPolicyPage() {
  return (
    <PolicyLayout
      title="Cam Kết Phi Lợi Nhuận & Minh Bạch Quỹ Thiện Nguyện"
      subtitle="Công khai rõ ràng cơ cấu chi phí, tài khoản tiếp nhận và lịch công bố sao kê thu – chi sau đêm diễn"
      activePath="minh-bach-quy"
    >
      <section className="space-y-3">
        <h2 className="text-lg font-bold text-warm-dark">1. Cam kết hoạt động hoàn toàn phi lợi nhuận</h2>
        <p>
          <strong>{LEGAL_INFO.eventName}</strong> là đêm nhạc acoustic gây quỹ thiện nguyện do <strong>{LEGAL_INFO.brandName}</strong> tổ chức, hoạt động <strong>không vì mục đích lợi nhuận thương mại</strong>. Toàn bộ thành viên ban nhạc và Ban Tổ Chức tham gia biểu diễn, vận hành trên tinh thần tự nguyện vì cộng đồng.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-2xl bg-warm-cream border border-warm-sand">
            <p className="text-xs font-bold uppercase tracking-wider text-warm-brown mb-1">Chi phí đồ uống tại địa điểm</p>
            <p className="text-2xl font-bold text-warm-dark mb-1">45.000 VNĐ / vé</p>
            <p className="text-xs sm:text-sm text-warm-brown">
              Thanh toán trực tiếp cho <strong>{LEGAL_INFO.eventVenue}</strong> tương ứng 01 phần nước uống phục vụ khán giả tại bàn (có đầy đủ hóa đơn/biên nhận từ nhà hàng).
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-1">Đóng góp Quỹ thiện nguyện</p>
            <p className="text-2xl font-bold text-warm-orange mb-1">44.000 VNĐ / vé + 100% Quyên góp thêm</p>
            <p className="text-xs sm:text-sm text-amber-950">
              Toàn bộ 44.000đ trên mỗi vé và 100% số tiền khán giả quyên góp thêm tùy tâm được chuyển trọn vẹn vào hoạt động thiện nguyện.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">2. Đơn vị tiếp nhận dự kiến</h2>
        <p>
          Toàn bộ nguồn quỹ thiện nguyện thu được sau khi thanh toán phần nước uống cho địa điểm tổ chức <strong>dự kiến được trao tặng tới {LEGAL_INFO.intendedBeneficiary}</strong>.
        </p>
        <p className="text-xs sm:text-sm text-warm-brown italic">
          * Lưu ý minh bạch: Tại thời điểm mở bán vé, Ban Tổ Chức đang tiến hành thủ tục liên hệ và xác nhận lịch trao quà chính thức với đơn vị tiếp nhận. Thông tin xác nhận, hình ảnh và biên bản bàn giao có xác nhận từ đơn vị tiếp nhận sẽ được cập nhật công khai đầy đủ sau chương trình. Trong trường hợp có thay đổi địa chỉ trao tặng do yếu tố khách quan, Ban Tổ Chức sẽ thông báo công khai và minh bạch đến toàn thể khán giả trước khi thực hiện trao quỹ.
        </p>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">3. Tài khoản tách bạch &amp; Lịch công khai sao kê</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Tài khoản tiếp nhận duy nhất:</strong> {LEGAL_INFO.bankName} — STK{" "}
            <strong className="font-mono">{LEGAL_INFO.bankAccountNumber}</strong> — Chủ tài khoản:{" "}
            <strong>{LEGAL_INFO.bankAccountHolder}</strong>.
          </li>
          <li>
            <strong>Nguyên tắc quản lý dòng tiền:</strong> Tài khoản bắt đầu từ số dư <strong>0 VNĐ</strong> khi mở bán vé và <strong>không phát sinh bất kỳ giao dịch cá nhân nào khác</strong> trong suốt thời gian tiếp nhận đến khi hoàn tất thanh toán chi phí nhà hàng và trao quà thiện nguyện.
          </li>
          <li>
            <strong>Thời hạn công khai sao kê:</strong> Trong vòng{" "}
            <strong>{LEGAL_INFO.statementPublishDays} ngày sau đêm diễn (chậm nhất ngày 16/01/2027)</strong>, Ban Tổ Chức sẽ đăng tải công khai toàn bộ bản sao kê ngân hàng chi tiết, hóa đơn/biên nhận thanh toán với {LEGAL_INFO.eventVenue} và chứng từ trao tặng thiện nguyện trên Fanpage chính thức của{" "}
            <a
              href={LEGAL_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-warm-orange font-semibold underline"
            >
              Đọng Band
            </a>.
          </li>
        </ul>
      </section>
    </PolicyLayout>
  );
}
