import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import AdminLayout from "./AdminLayout";
import { adminGetMessages, adminMarkRead, adminDeleteMessage, type ContactMessage } from "@/lib/adminApi";
import { Mail, MailOpen, Trash2, Loader2, RefreshCw, AlertCircle } from "lucide-react";
import { format } from "date-fns";

export default function AdminMessages() {
  const [, navigate] = useLocation();
  const [messages, setMessages] = useState<ContactMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selected, setSelected] = useState<ContactMessage | null>(null);
  const [search, setSearch] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await adminGetMessages();
      setMessages(data);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "Error";
      if (msg === "Unauthorized") { navigate("/admin/login"); return; }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void load(); }, []);

  async function toggleRead(msg: ContactMessage) {
    await adminMarkRead(msg.id, !msg.read);
    setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, read: !m.read } : m));
    if (selected?.id === msg.id) setSelected({ ...msg, read: !msg.read });
  }

  async function deleteMsg(id: number) {
    if (!confirm("Delete this message permanently?")) return;
    await adminDeleteMessage(id);
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (selected?.id === id) setSelected(null);
  }

  async function openMsg(msg: ContactMessage) {
    setSelected(msg);
    if (!msg.read) {
      await adminMarkRead(msg.id, true);
      setMessages((prev) => prev.map((m) => m.id === msg.id ? { ...m, read: true } : m));
    }
  }

  const filtered = messages.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.message.toLowerCase().includes(search.toLowerCase()),
  );
  const unread = messages.filter((m) => !m.read).length;

  return (
    <AdminLayout>
      <div className="p-8 h-full flex flex-col max-h-screen">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-white">Messages</h1>
            <p className="text-gray-400 text-sm mt-0.5">
              {unread > 0 ? `${unread} unread` : "All caught up"} · {messages.length} total
            </p>
          </div>
          <button onClick={load} className="flex items-center gap-2 text-sm text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-2 rounded-xl transition-colors">
            <RefreshCw size={14} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-red-400 bg-red-500/10 border border-red-500/20 rounded-xl p-4 mb-4">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <input
          type="text"
          placeholder="Search messages…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:border-cyan-500 mb-4 transition-colors"
        />

        <div className="flex gap-4 flex-1 min-h-0">
          {/* Message list */}
          <div className="w-80 shrink-0 flex flex-col gap-2 overflow-y-auto pr-1">
            {loading && (
              <div className="flex items-center gap-2 text-gray-400 p-4">
                <Loader2 size={16} className="animate-spin" /> Loading…
              </div>
            )}
            {!loading && filtered.length === 0 && (
              <div className="text-gray-500 text-sm p-4">No messages found.</div>
            )}
            {filtered.map((msg) => (
              <button
                key={msg.id}
                onClick={() => openMsg(msg)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selected?.id === msg.id
                    ? "bg-cyan-500/10 border-cyan-500/30"
                    : msg.read
                    ? "bg-gray-900 border-gray-800 hover:border-gray-700"
                    : "bg-gray-800 border-gray-700 hover:border-cyan-500/30"
                }`}
              >
                <div className="flex items-start gap-2">
                  {msg.read ? (
                    <MailOpen size={14} className="text-gray-500 mt-0.5 shrink-0" />
                  ) : (
                    <Mail size={14} className="text-cyan-400 mt-0.5 shrink-0" />
                  )}
                  <div className="min-w-0 flex-1">
                    <div className={`text-sm font-medium truncate ${msg.read ? "text-gray-300" : "text-white"}`}>
                      {msg.name}
                    </div>
                    <div className="text-xs text-gray-500 truncate">{msg.email}</div>
                    <div className="text-xs text-gray-500 mt-1 line-clamp-2">{msg.message}</div>
                    <div className="text-xs text-gray-600 mt-1.5">
                      {format(new Date(msg.receivedAt), "MMM d, yyyy")}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Detail panel */}
          <div className="flex-1 bg-gray-900 border border-gray-800 rounded-2xl p-6 overflow-y-auto">
            {selected ? (
              <>
                <div className="flex items-start justify-between mb-6">
                  <div>
                    <h2 className="text-xl font-bold text-white">{selected.name}</h2>
                    <a href={`mailto:${selected.email}`} className="text-cyan-400 text-sm hover:underline">
                      {selected.email}
                    </a>
                    <div className="text-gray-500 text-xs mt-1">
                      {format(new Date(selected.receivedAt), "MMMM d, yyyy 'at' h:mm a")}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => toggleRead(selected)}
                      className="flex items-center gap-1.5 text-xs text-gray-400 hover:text-white bg-gray-800 hover:bg-gray-700 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      {selected.read ? <Mail size={12} /> : <MailOpen size={12} />}
                      {selected.read ? "Mark unread" : "Mark read"}
                    </button>
                    <button
                      onClick={() => deleteMsg(selected.id)}
                      className="flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 bg-red-500/10 hover:bg-red-500/20 px-3 py-1.5 rounded-lg transition-colors"
                    >
                      <Trash2 size={12} />
                      Delete
                    </button>
                  </div>
                </div>
                <div className="bg-gray-800 rounded-xl p-5">
                  <p className="text-gray-200 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                </div>
                <a
                  href={`mailto:${selected.email}?subject=Re: Your message`}
                  className="mt-4 inline-flex items-center gap-2 text-sm bg-cyan-500 hover:bg-cyan-400 text-black font-semibold px-5 py-2.5 rounded-xl transition-colors"
                >
                  <Mail size={14} /> Reply via email
                </a>
              </>
            ) : (
              <div className="flex items-center justify-center h-full text-gray-500 text-sm">
                Select a message to read it
              </div>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
