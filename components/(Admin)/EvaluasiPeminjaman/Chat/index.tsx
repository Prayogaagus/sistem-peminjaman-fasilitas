
"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
    FaArrowLeft,
    FaMagnifyingGlass,
    FaPaperPlane,
    FaUser,
} from "react-icons/fa6";
import styles from "./chat.module.css";

import type { percakapanAdmin } from "@/lib/data/admin/percakapan";
import { kirimBalasanAdmin, tandaiPercakapanDibaca } from "@/app/(Dashboard)/Admin/actions";

export default function Chat({ conversations }: { conversations: Awaited<ReturnType<typeof percakapanAdmin>> }) {
    const router = useRouter();

    const [sending, setSending] = useState(false);
    const [activeConversationId, setActiveConversationId] = useState<number | null>(null);
    const [search, setSearch] = useState("");
    const [message, setMessage] = useState("");

    const filteredConversations = useMemo(() => {
        const keyword = search.toLowerCase().trim();

        return conversations.filter(
            (conversation) =>
                conversation.name.toLowerCase().includes(keyword) ||
                conversation.bookingCode.toLowerCase().includes(keyword) ||
                conversation.facility.toLowerCase().includes(keyword)
        );
    }, [conversations, search]);

    const activeConversation = conversations.find(
        (conversation) => conversation.id === activeConversationId
    ) ?? filteredConversations[0];

    const handleSendMessage = async () => {
        if (!message.trim() || !activeConversation || activeConversation.closed || sending) return;
        setSending(true);
        try {
            const result = await kirimBalasanAdmin({ id: activeConversation.id, message });
            if (result.ok) setMessage("");
            else alert(result.message);
        } finally {
            setSending(false);
        }
    };

    const handleSelectConversation = async (id: number) => {
        setActiveConversationId(id);
        setMessage("");
        await tandaiPercakapanDibaca(id);
    };

    return (
        <main className={styles.page}>
            <header className={styles.pageHeader}>
                <div className={styles.headerTitle}>
                    <button
                        type="button"
                        className={styles.backButton}
                        onClick={() => router.push("/Admin/EvaluasiPeminjaman")}
                        aria-label="Kembali ke Evaluasi Peminjaman"
                    >
                        <FaArrowLeft />
                    </button>

                    <div>
                        <h1>Chat</h1>
                        <p>Komunikasi langsung dengan penyewa fasilitas.</p>
                    </div>
                </div>
            </header>

            <section className={styles.chatContainer}>
                <aside className={styles.conversationPanel}>
                    <div className={styles.conversationHeader}>
                        <div>
                            <h2>Pesan</h2>
                            <span>{conversations.length} percakapan</span>
                        </div>
                    </div>

                    <div className={styles.searchBox}>
                        <FaMagnifyingGlass />
                        <input
                            type="text"
                            placeholder="Cari nama atau percakapan..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />
                    </div>

                    <div className={styles.conversationList}>
                        {filteredConversations.length > 0 ? (
                            filteredConversations.map((conversation) => (
                                <button
                                    type="button"
                                    key={conversation.id}
                                    className={`${styles.conversationItem} ${
                                        activeConversationId === conversation.id
                                            ? styles.activeConversation
                                            : ""
                                    }`}
                                    onClick={() =>
                                        handleSelectConversation(conversation.id)
                                    }
                                >
                                    <div className={styles.avatar}>
                                        <FaUser />
                                    </div>

                                    <div className={styles.conversationInfo}>
                                        <div className={styles.conversationTop}>
                                            <strong>{conversation.name}</strong>
                                            <span>{conversation.time}</span>
                                        </div>

                                        <p>{conversation.lastMessage}</p>

                                        <div className={styles.conversationBottom}>
                                            <small>{conversation.facility}</small>
                                            {conversation.unread > 0 && (
                                                <span className={styles.unreadBadge}>
                                                    {conversation.unread}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            ))
                        ) : (
                            <div className={styles.emptyConversation}>
                                Percakapan tidak ditemukan.
                            </div>
                        )}
                    </div>
                </aside>

                <section className={styles.messagePanel}>
                    {activeConversation ? (
                        <>
                            <div className={styles.messageHeader}>
                                <div className={styles.avatar}>
                                    <FaUser />
                                </div>

                                <div className={styles.messageUserInfo}>
                                    <h2>{activeConversation.name}</h2>
                                    <p>
                                        {activeConversation.bookingCode} ·{" "}
                                        {activeConversation.facility}
                                    </p>
                                </div>
                            </div>

                            <div className={styles.messageBody}>
                                <div className={styles.dateSeparator}>
                                    <span>Riwayat percakapan</span>
                                </div>

                                {activeConversation.messages.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`${styles.messageRow} ${
                                            item.sender === "admin"
                                                ? styles.adminMessageRow
                                                : styles.tenantMessageRow
                                        }`}
                                    >
                                        <div
                                            className={`${styles.messageBubble} ${
                                                item.sender === "admin"
                                                    ? styles.adminBubble
                                                    : styles.tenantBubble
                                            }`}
                                        >
                                            <p>{item.message}</p>
                                            <span>{item.time}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            <form
                                className={styles.messageForm}
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    handleSendMessage();
                                }}
                            >
                                <input
                                    type="text"
                                    placeholder="Tulis pesan..."
                                    value={message}
                                    onChange={(event) =>
                                        setMessage(event.target.value)
                                    }
                                />

                                <button
                                    type="submit"
                                    disabled={!message.trim() || sending || activeConversation.closed}
                                    aria-label="Kirim pesan"
                                >
                                    <FaPaperPlane />
                                </button>
                            </form>
                        </>
                    ) : (
                        <div className={styles.noActiveConversation}>
                            <FaUser />
                            <h2>Pilih Percakapan</h2>
                            <p>Pilih salah satu penyewa untuk melihat pesan.</p>
                        </div>
                    )}
                </section>
            </section>
        </main>
    );
}
