import Chat from "../../../../../../components/(Admin)/EvaluasiPeminjaman/Chat";
import { percakapanAdmin } from "@/lib/data/admin/percakapan";

export default async function ChatPage() {
  return <Chat conversations={await percakapanAdmin()} />;
}
