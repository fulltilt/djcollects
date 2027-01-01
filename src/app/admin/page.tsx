import type { Metadata } from "next";
import { SubscriberAdmin } from "@/components/SubscriberAdmin";

export const metadata: Metadata = {
  title: "Subscriber Admin",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <SubscriberAdmin />;
}
