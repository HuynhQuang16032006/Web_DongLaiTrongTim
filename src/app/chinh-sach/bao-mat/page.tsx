import type { Metadata } from "next";
import PolicyLayout from "@/components/PolicyLayout";
import { PrivacyPolicyContent } from "@/components/PolicyContent";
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
      <PrivacyPolicyContent />
    </PolicyLayout>
  );
}
