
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

type Message = {
    id: number;
    sender: "admin" | "tenant";
    message: string;
    time: string;
};

type Conversation = {
    id: number;
    name: string;
    bookingCode: string;
    facility: string;
    lastMessage: string;
    time: string;
    unread: number;
    messages: Message[];
};

const initialConversations: Conversation[] = [
    {
        id: 1,
        name: "Andi Saputra",
        bookingCode: "PMJ-2026-001",
        facility: "Aula Pertemuan",
        lastMessage: "Baik, terima kasih atas informasinya.",
        time: "10.42",
        unread: 2,
        messages: [
            {
                id: 1,
                sender: "tenant",
                message: "Selamat pagi Admin, saya ingin menanyakan status peminjaman aula.",
                time: "10.30",
            },
            {
                id: 2,
                sender: "admin",
                message: "Selamat pagi. Bisa diinformasikan kode peminjamannya?",
                time: "10.34",
            },
            {
                id: 3,
                sender: "tenant",
                message: "Kode peminjaman saya PMJ-2026-001.",
                time: "10.38",
            },
            {
                id: 4,
                sender: "admin",
                message: "Baik, permohonan Anda sedang kami periksa.",
                time: "10.40",
            },
            {
                id: 5,
                sender: "tenant",
                message: "Baik, terima kasih atas informasinya.",
                time: "10.42",
            },
        ],
    },
    {
        id: 2,
        name: "Siti Rahmawati",
        bookingCode: "PMJ-2026-002",
        facility: "Lapangan Futsal",
        lastMessage: "Apakah jadwalnya masih tersedia?",
        time: "09.15",
        unread: 1,
        messages: [
            {
                id: 1,
                sender: "tenant",
                message: "Selamat pagi Admin.",
                time: "09.10",
            },
            {
                id: 2,
                sender: "tenant",
                message: "Apakah jadwal lapangan futsal masih tersedia?",
                time: "09.15",
            },
        ],
    },
    {
        id: 3,
        name: "Budi Santoso",
        bookingCode: "PMJ-2026-003",
        facility: "Lapangan Basket",
        lastMessage: "Terima kasih, Admin.",
        time: "Kemarin",
        unread: 0,
        messages: [
            {
                id: 1,
                sender: "tenant",
                message: "Saya ingin memastikan jadwal peminjaman lapangan basket.",
                time: "Kemarin",
            },
            {
                id: 2,
                sender: "admin",
                message: "Jadwal peminjaman Anda sudah tercatat.",
                time: "Kemarin",
            },
            {
                id: 3,
                sender: "tenant",
                message: "Terima kasih, Admin.",
                time: "Kemarin",
            },
        ],
    },
];

export default function Chat() {
    const router = useRouter();

    const [conversations, setConversations] = useState(initialConversations);
    const [activeConversationId, setActiveConversationId] = useState(1);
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
    );

    const handleSendMessage = () => {
        const trimmedMessage = message.trim();

        if (!trimmedMessage || !activeConversation) return;

        const newMessage: Message = {
            id: Date.now(),
            sender: "admin",
            message: trimmedMessage,
            time: new Date().toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
            }),
        };

        setConversations((previous) =>
            previous.map((conversation) =>
                conversation.id === activeConversationId
                    ? {
                          ...conversation,
                          lastMessage: trimmedMessage,
                          time: newMessage.time,
                          messages: [...conversation.messages, newMessage],
                      }
                    : conversation
            )
        );

        setMessage("");
    };

    const handleSelectConversation = (id: number) => {
        setActiveConversationId(id);

        setConversations((previous) =>
            previous.map((conversation) =>
                conversation.id === id
                    ? { ...conversation, unread: 0 }
                    : conversation
            )
        );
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
                                    disabled={!message.trim()}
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
