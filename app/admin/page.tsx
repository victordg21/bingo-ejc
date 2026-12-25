import AdminClient from "@/components/AdminClient";
import { natalCards } from "@/lib/natal";

export const metadata = {
  title: "Admin — Bingo do São João",
};

export default function AdminPage() {
  return <AdminClient cards={natalCards()} />;
}
