import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { PaymentPolicyContent } from "@/components/PolicyContent";
import { LEGAL_INFO } from "@/lib/legal-config";

export const metadata: Metadata = {
  title: `Chính sách Thanh toán & Giao nhận vé | ${LEGAL_INFO.eventName}`,
  description: "Hướng dẫn phương thức thanh toán chuyển khoản VietQR tự động và quy trình giao nhận vé điện tử E-Ticket cho Đọng Lại Trong Tim 2027.",
};

export default function PaymentPolicyPage() {
  return (
    <PolicyLayout
      title="Chính Sách Thanh Toán, Giao Nhận Vé & Khiếu Nại Thanh Toán"
      subtitle="Công bố công khai theo Luật Thương mại điện tử số 122/2025/QH15 và Nghị định 243/2026/NĐ-CP ngày 30/06/2026"
      activePath="thanh-toan"
    >
      <PaymentPolicyContent />
    </PolicyLayout>
  );
}
