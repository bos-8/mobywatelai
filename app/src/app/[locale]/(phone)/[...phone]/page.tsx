import { notFound } from "next/navigation";
import { parsePhonePath } from "@/schema/phone-navigation";

export const dynamic = "force-dynamic";

export default async function PhonePage({ params }: { params: Promise<{ locale: string; phone: string[] }> }) {
  const { phone } = await params;
  if (!parsePhonePath(phone)) notFound();
  return null;
}
