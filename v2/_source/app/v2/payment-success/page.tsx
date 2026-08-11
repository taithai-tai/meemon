import { PaymentSuccessClient } from "../../components/PaymentSuccessClient";

export const metadata = {
  title: "ชำระเงินสำเร็จ · Meemon",
  description: "ตรวจสอบสถานะการชำระเงินของออเดอร์ Meemon",
};

export default function PaymentSuccessPage() {
  return <section className="content-section payment-success-section"><PaymentSuccessClient /></section>;
}
