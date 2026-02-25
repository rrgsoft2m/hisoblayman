"use client";

import React, { useEffect, useState } from "react";
import { expensesAPI } from "@/lib/api";
import {
    Search,
    ChevronLeft,
    ChevronRight,
    Trash2,
    Receipt,
} from "lucide-react";

interface ExpenseData {
    id: string;
    user_id: string;
    amount: number;
    category: string;
    description: string | null;
    created_at: string;
    input_type: string;
    user?: {
        first_name: string | null;
        last_name: string | null;
        telegram_id: number;
    };
}

const CATEGORY_LABELS: Record<string, string> = {
    "oziq-ovqat": "🍔 Oziq-ovqat",
    transport: "🚗 Transport",
    "uy-joy": "🏠 Uy-joy",
    kiyim: "👕 Kiyim",
    sogliq: "💊 Sog'liq",
    talim: "📚 Ta'lim",
    "kongil-ochar": "🎮 Ko'ngil ochar",
    aloqa: "📱 Aloqa",
    kommunal: "💡 Kommunal",
    boshqa: "🛒 Boshqa",
};

export default function ExpensesPage() {
    const [expenses, setExpenses] = useState<ExpenseData[]>([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(0);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState("");
    const [deleting, setDeleting] = useState<string | null>(null);
    const limit = 20;

    useEffect(() => {
        loadExpenses();
    }, [page]);

    async function loadExpenses() {
        setLoading(true);
        try {
            const data = await expensesAPI.getAll(page * limit, limit);
            setExpenses(data.data);
            setTotal(data.total);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
        }
    }

    async function handleDelete(id: string) {
        if (!confirm("Bu xarajatni o'chirmoqchimisiz?")) return;
        setDeleting(id);
        try {
            await expensesAPI.delete(id);
            setExpenses((prev) => prev.filter((e) => e.id !== id));
            setTotal((prev) => prev - 1);
        } catch (err) {
            console.error(err);
        } finally {
            setDeleting(null);
        }
    }

    const filteredExpenses = expenses.filter((e) => {
        const q = search.toLowerCase();
        return (
            e.category?.toLowerCase().includes(q) ||
            e.description?.toLowerCase().includes(q) ||
            e.user?.first_name?.toLowerCase().includes(q) ||
            String(e.amount).includes(q)
        );
    });

    const totalPages = Math.ceil(total / limit);

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-white">Xarajatlar</h1>
                    <p className="text-gray-500 mt-1">
                        Jami {total} ta xarajat qayd qilingan
                    </p>
                </div>
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                <input
                    type="text"
                    placeholder="Kategoriya, tavsif yoki foydalanuvchi bo'yicha..."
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
                                        Kategoriya
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Miqdor
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Tavsif
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Turi
                                    </th>
                                    <th className="text-left py-4 px-5 text-sm font-medium text-gray-400">
                                        Sana
                                    </th>
                                    <th className="text-right py-4 px-5 text-sm font-medium text-gray-400">
                                        Amal
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredExpenses.length > 0 ? (
                                    filteredExpenses.map((exp, idx) => (
                                        <tr
                                            key={exp.id}
                                            className="border-t border-gray-800/30 hover:bg-gray-800/20 transition-colors"
                                        >
                                            <td className="py-4 px-5 text-sm text-gray-500">
                                                {page * limit + idx + 1}
                                            </td>
                                            <td className="py-4 px-5 text-sm text-gray-300">
                                                {exp.user?.first_name || "Noma'lum"}
                                            </td>
                                            <td className="py-4 px-5 text-sm">
                                                <span className="bg-gray-800 px-2.5 py-1 rounded-lg text-gray-300">
                                                    {CATEGORY_LABELS[exp.category] || exp.category}
                                                </span>
                                            </td>
                                            <td className="py-4 px-5 text-sm text-emerald-400 font-semibold">
                                                {exp.amount.toLocaleString()} so&apos;m
                                            </td>
                                            <td className="py-4 px-5 text-sm text-gray-400 max-w-[180px] truncate">
                                                {exp.description || "-"}
                                            </td>
                                            <td className="py-4 px-5 text-sm">
                                                <span
                                                    className={`px-2.5 py-1 rounded-lg text-xs ${exp.input_type === "voice"
                                                            ? "bg-violet-500/10 text-violet-400 border border-violet-500/20"
                                                            : "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20"
                                                        }`}
                                                >
                                                    {exp.input_type === "voice" ? "🎤 Ovozli" : "✍️ Qo'lda"}
                                                </span>
                                            </td>
                                            <td className="py-4 px-5 text-sm text-gray-500">
                                                {new Date(exp.created_at).toLocaleDateString("uz-UZ")}
                                            </td>
                                            <td className="py-4 px-5 text-right">
                                                <button
                                                    onClick={() => handleDelete(exp.id)}
                                                    disabled={deleting === exp.id}
                                                    className="p-2 rounded-lg text-gray-500 hover:text-red-400 hover:bg-red-500/10 transition-all disabled:opacity-30"
                                                >
                                                    {deleting === exp.id ? (
                                                        <div className="w-4 h-4 border-2 border-red-500/30 border-t-red-500 rounded-full animate-spin" />
                                                    ) : (
                                                        <Trash2 className="w-4 h-4" />
                                                    )}
                                                </button>
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan={8}
                                            className="py-12 text-center text-gray-500"
                                        >
                                            Xarajat topilmadi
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
