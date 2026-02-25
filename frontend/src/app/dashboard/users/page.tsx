"use client";

import React, { useEffect, useState } from "react";
import { usersAPI } from "@/lib/api";
import {
    Users,
    Search,
    ChevronLeft,
    ChevronRight,
    User,
    Phone,
    Calendar,
    Globe,
} from "lucide-react";

interface UserData {
    id: string;
    telegram_id: number;
    first_name: string | null;
    last_name: string | null;
    phone: string | null;
    language: string;
    created_at: string;
}

export default function UsersPage() {
    const [users, setUsers] = useState<UserData[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const limit = 20;

    useEffect(() => {
        loadUsers();
    }, [page]);

    async function loadUsers() {
        setLoading(true);
        try {
            const data = await usersAPI.getAll(page * limit, limit);
            setUsers(data.data);
            setTotal(data.total);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    const filteredUsers = users.filter((u) => {
        const q = search.toLowerCase();
        return (
            u.first_name?.toLowerCase().includes(q) ||
            u.last_name?.toLowerCase().includes(q) ||
            String(u.telegram_id).includes(q) ||
            u.phone?.includes(q)
        );
    });

    const totalPages = Math.ceil(total / limit);
    const langFlags: Record<string, string> = {
        uz: "🇺🇿",
        ru: "🇷🇺",
        en: "🇬🇧",
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Foydalanuvchilar</h1>
                    <p className="text-gray-500 mt-1">
                        Jami {total} foydalanuvchi ro&apos;yxatdan o&apos;tgan
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                    type="text"
                    placeholder="Ism, telefon yoki Telegram ID bo'yicha qidirish..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-gray-900/60 border border-gray-800/50 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all text-sm"
                />
            </div>

            {/* Table */}
            <div className="bg-gray-900/60 backdrop-blur border border-gray-800/50 rounded-2xl overflow-hidden">
                {loading ? (
                    <div className="flex items-center justify-center h-64">
                        <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead>
                                <tr className="bg-gray-800/30">
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        #
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Foydalanuvchi
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Telegram ID
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Telefon
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Til
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Ro&apos;yxatdan o&apos;tgan
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.length > 0 ? (
                                    filteredUsers.map((user, idx) => (
                                        <tr
                                            key={user.id}
                                            className="border-t border-gray-800/30 hover:bg-gray-800/20 transition-colors"
                                        >
                                            <td className="py-4 px-5 text-sm text-gray-500">
                                                {page * limit + idx + 1}
                                            </td>
                                            <td className="py-4 px-5">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-9 h-9 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0">
                                                        {(user.first_name || "?")[0]?.toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="text-sm font-medium text-white">
                                                            {user.first_name || ""} {user.last_name || ""}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="py-4 px-5 text-sm text-gray-400 font-mono">
                                                {String(user.telegram_id)}
                                            </td>
                                            <td className="py-4 px-5 text-sm text-gray-400">
                                                {user.phone || "-"}
                                            </td>
                                            <td className="py-4 px-5 text-sm">
                                                <span className="bg-gray-800 px-2.5 py-1 rounded-lg">
                                                    {langFlags[user.language] || "🌐"} {user.language}
                                                </span>
                                            </td>
                                            <td className="py-4 px-5 text-sm text-gray-500">
                                                {new Date(user.created_at).toLocaleDateString("uz-UZ")}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="py-12 text-center text-gray-500"
                                        >
                                            Foydalanuvchi topilmadi
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                )}

                {/* Pagination */}
                {totalPages > 1 && (
                    <div className="flex items-center justify-between px-5 py-4 border-t border-gray-800/30">
                        <p className="text-sm text-gray-500">
                            {page * limit + 1}-
                            {Math.min((page + 1) * limit, total)} / {total}
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={() => setPage(Math.max(0, page - 1))}
                                disabled={page === 0}
                                className="p-2 rounded-lg bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronLeft className="w-4 h-4" />
                            </button>
                            {Array.from({ length: Math.min(totalPages, 5) }, (_, i) => {
                                const pageNum =
                                    totalPages <= 5
                                        ? i
                                        : Math.max(0, Math.min(page - 2, totalPages - 5)) + i;
                                return (
                                    <button
                                        key={pageNum}
                                        onClick={() => setPage(pageNum)}
                                        className={`w-9 h-9 rounded-lg text-sm font-medium transition-all ${pageNum === page
                                                ? "bg-emerald-500 text-white"
                                                : "bg-gray-800/50 text-gray-400 hover:bg-gray-700/50"
                                            }`}
                                    >
                                        {pageNum + 1}
                                    </button>
                                );
                            })}
                            <button
                                onClick={() =>
                                    setPage(Math.min(totalPages - 1, page + 1))
                                }
                                disabled={page >= totalPages - 1}
                                className="p-2 rounded-lg bg-gray-800/50 text-gray-400 hover:bg-gray-700/50 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                            >
                                <ChevronRight className="w-4 h-4" />
                            </button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
