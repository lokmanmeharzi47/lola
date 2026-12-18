import type { Metadata } from "next";
import { MerciReceiptClient } from "@/components/MerciReceiptClient";

export const metadata: Metadata = {
  title: "تأكيد الطلب — Order Confirmation",
  robots: {
    index: false,
    follow: false,
  },
};

export default function MerciPage() {
  return <MerciReceiptClient />;
}
