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
      title="Chính Sách Thanh Toán & Giao Nhận Vé Điện Tử"
      subtitle="Công bố công khai theo Điều 33 và Điều 34 Nghị định 52/2013/NĐ-CP"
      activePath="thanh-toan"
    >
      <PaymentPolicyContent />
    </PolicyLayout>
  );
}
