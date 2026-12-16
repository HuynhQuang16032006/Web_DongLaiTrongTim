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
        <h2 className="text-lg font-bold text-warm-dark">2. Đơn vị tiếp nhận chính thức &amp; Cơ sở pháp lý (Nghị định 93/2021/NĐ-CP)</h2>
        <p>
          Toàn bộ nguồn quỹ thiện nguyện thu được sau khi thanh toán phần nước uống cho địa điểm tổ chức sẽ được trao tặng trực tiếp tới{" "}
          <strong>{LEGAL_INFO.intendedBeneficiary}</strong>.
        </p>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Thông báo chính quyền địa phương:</strong> Cá nhân đứng ra vận động (<strong>{LEGAL_INFO.ownerName}</strong>) đã gửi thông báo chính thức đến <strong>UBND Phường Bảy Hiền, TP. Hồ Chí Minh</strong> theo Mục 2 Nghị định 93/2021/NĐ-CP (đã được tiếp nhận, <strong>Số công văn đến 1929 ngày 10/12/2026</strong>).
          </li>
          <li>
            <strong>Xác nhận từ đơn vị thụ hưởng:</strong> Chương trình đã nhận được <strong>email xác nhận đồng ý tiếp nhận chính thức</strong> từ <strong>Làng Trẻ em SOS Gò Vấp</strong> ngày <strong>10/12/2026</strong>.
          </li>
          <li>
            <strong>Xác nhận tài khoản riêng từ ngân hàng:</strong> Tài khoản MB Bank <strong className="font-mono">{LEGAL_INFO.bankAccountNumber}</strong> đã có <strong>Giấy xác nhận số dư ban đầu 0 VNĐ</strong> có dấu đỏ từ MB Bank Chi nhánh Thống Nhất ngày <strong>10/12/2026</strong>.
          </li>
        </ul>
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
            <strong>Nguyên tắc quản lý dòng tiền:</strong> Tài khoản bắt đầu từ số dư <strong>0 VNĐ</strong> khi mở bán vé, <strong>0% khấu trừ chi phí tổ chức</strong> của Ban Tổ Chức và <strong>không phát sinh bất kỳ giao dịch cá nhân nào khác</strong> trong suốt thời gian tiếp nhận đến khi hoàn tất thanh toán chi phí nước tại nhà hàng và trao quà thiện nguyện.
          </li>
          <li>
            <strong>Thời hạn công khai sao kê:</strong> Trong vòng{" "}
            <strong>{LEGAL_INFO.statementPublishDays} ngày sau đêm diễn (chậm nhất ngày 16/01/2027)</strong>, Ban Tổ Chức sẽ đăng tải công khai toàn bộ bản sao kê ngân hàng chi tiết, hóa đơn/biên nhận thanh toán với {LEGAL_INFO.eventVenue}, chứng từ trao tặng thiện nguyện trên website này và Fanpage chính thức của{" "}
            <a
              href={LEGAL_INFO.facebookUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-warm-orange font-semibold underline"
            >
              Đọng Band
            </a>{" "}
            đồng thời gửi báo cáo kết quả tiếp nhận – phân phối về UBND Phường Bảy Hiền để niêm yết công khai theo quy định.
          </li>
        </ul>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-bold text-warm-dark">4. Xử lý khoản quyên góp thêm khi chương trình bị hủy hoặc dời lịch</h2>
        <ul className="list-disc pl-5 space-y-1.5">
          <li>
            <strong>Trường hợp dời lịch:</strong> Khoản quyên góp thêm tiếp tục được giữ nguyên trong tài khoản thiện nguyện riêng MB Bank <strong className="font-mono">{LEGAL_INFO.bankAccountNumber}</strong> để trao tặng đến <strong>{LEGAL_INFO.intendedBeneficiary}</strong>. Nếu người đóng góp yêu cầu hoàn lại trong vòng <strong>03 ngày làm việc</strong> kể từ thông báo dời lịch, BTC hoàn trả <strong>100%</strong> về đúng tài khoản đã chuyển trong vòng <strong>03 ngày làm việc</strong>.
          </li>
          <li>
            <strong>Trường hợp hủy chương trình (dù do hay không do sự kiện bất khả kháng):</strong> Trong vòng <strong>03 ngày làm việc</strong> kể từ thông báo hủy, BTC liên hệ trực tiếp người đóng góp qua Email/Zalo để lựa chọn: <strong>(1) hoàn trả 100%</strong> khoản quyên góp thêm về đúng tài khoản đã chuyển trong vòng <strong>03 – 05 ngày làm việc</strong>; hoặc <strong>(2) tiếp tục trao tặng 100%</strong> đến <strong>{LEGAL_INFO.intendedBeneficiary}</strong> (theo Điều 18 Nghị định 93/2021/NĐ-CP) khi có xác nhận đồng ý rõ ràng của người đóng góp, kèm công khai sao kê minh bạch.
          </li>
        </ul>
      </section>
    </PolicyLayout>
  );
}
