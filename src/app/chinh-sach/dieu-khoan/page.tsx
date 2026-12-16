import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { TermsPolicyContent } from "@/components/PolicyContent";
import { LEGAL_INFO } from "@/lib/legal-config";

export const metadata: Metadata = {
  title: `Điều kiện giao dịch chung & Hoàn/Đổi vé | ${LEGAL_INFO.eventName}`,
  description: "Điều kiện giao dịch chung, quy định tham dự và chính sách hoàn, hủy, chuyển nhượng vé đêm nhạc Đọng Lại Trong Tim 2027.",
};

export default function TermsPolicyPage() {
  return (
    <PolicyLayout
      title="Điều Kiện Giao Dịch Chung, Chính Sách Hoàn Tiền & Giải Quyết Khiếu Nại"
      subtitle="Công bố công khai theo Luật Thương mại điện tử số 122/2025/QH15 và Nghị định 243/2026/NĐ-CP ngày 30/06/2026 (Điều 7, Điều 16)"
      activePath="dieu-khoan"
    >
      <TermsPolicyContent />
    </PolicyLayout>
  );
}
