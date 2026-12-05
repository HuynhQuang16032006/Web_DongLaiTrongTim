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
      title="Điều Kiện Giao Dịch Chung & Chính Sách Hoàn / Đổi Vé"
      subtitle="Công bố công khai theo Điều 32 Nghị định 52/2013/NĐ-CP (sửa đổi bởi Nghị định 85/2021/NĐ-CP)"
      activePath="dieu-khoan"
    >
      <TermsPolicyContent />
    </PolicyLayout>
  );
}
