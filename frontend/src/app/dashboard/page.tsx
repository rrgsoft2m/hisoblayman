"use client";

import React, { useEffect, useState } from "react";
import { statsAPI } from "@/lib/api";
import StatCard from "@/components/StatCard";
import { Users, Receipt, DollarSign, TrendingUp } from "lucide-react";
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
    BarChart,
    Bar,
    XAxis,
    YAxis,
    CartesianGrid,
} from "recharts";

interface DashboardStats {
    total_users: number;
    total_expenses_count: number;
    total_amount: number;
    recent_expenses: any[];
    expenses_by_category: { category: string; value: number }[];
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

const CHART_COLORS = [
    "#10b981",
    "#06b6d4",
    "#8b5cf6",
    "#f59e0b",
    "#ef4444",
    "#ec4899",
    "#14b8a6",
    "#6366f1",
    "#84cc16",
    "#f97316",
];

export default function DashboardPage() {
    const [stats, setStats] = useState<DashboardStats | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        loadStats();
    }, []);

    async function loadStats() {
        try {
            const data = await statsAPI.getDashboard();
            setStats(data);
        } catch (err: any) {
            setError("Ma'lumotlarni yuklashda xatolik");
        } finally {
            setLoading(false);
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-64">
                <div className="w-10 h-10 border-4 border-emerald-500/30 border-t-emerald-500 rounded-full animate-spin" />
            </div>
        );
    }

    if (error) {
        return (
            <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-xl p-4 text-center">
                {error}
            </div>
        );
    }

    const chartData =
        stats?.expenses_by_category?.map((c) => ({
            name: CATEGORY_LABELS[c.category] || c.category,
            value: c.value,
        })) || [];

    return (
        <div className="space-y-8">
            {/* Page Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Boshqaruv paneli</h1>
                <p className="text-gray-500 mt-1">
                    Umumiy statistika va xarajatlar ko&apos;rinishi
                </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatCard
                    title="Foydalanuvchilar"
                    value={stats?.total_users || 0}
                    icon={<Users className="w-6 h-6 text-white" />}
                    color="emerald"
                />
                <StatCard
                    title="Jami xarajatlar"
                    value={stats?.total_expenses_count || 0}
                    icon={<Receipt className="w-6 h-6 text-white" />}
                    color="cyan"
                />
                <StatCard
                    title="Umumiy summa"
                    value={`${(stats?.total_amount || 0).toLocaleString()} so'm`}
                    icon={<DollarSign className="w-6 h-6 text-white" />}
                    color="violet"
                />
                <StatCard
                    title="O'rtacha xarajat"
                    value={`${stats?.total_expenses_count
                            ? Math.round(
                                (stats.total_amount || 0) / stats.total_expenses_count
                            ).toLocaleString()
                            : 0
                        } so'm`}
                    icon={<TrendingUp className="w-6 h-6 text-white" />}
                    color="amber"
                />
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Pie Chart */}
                <div className="bg-gray-900/60 backdrop-blur border border-gray-800/50 rounded-2xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">
                        Kategoriyalar bo&apos;yicha
                    </h3>
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <PieChart>
                                <Pie
                                    data={chartData}
                                    cx="50%"
                                    cy="50%"
                                    innerRadius={60}
                                    outerRadius={110}
                                    paddingAngle={3}
                                    dataKey="value"
                                >
                                    {chartData.map((_entry, index) => (
                                        <Cell
                                            key={`cell-${index}`}
                                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                                        />
                                    ))}
                                </Pie>
                                <Tooltip
                                    contentStyle={{
                                        background: "#1f2937",
                                        border: "1px solid #374151",
                                        borderRadius: "12px",
                                        color: "white",
                                    }}
                                    formatter={(value: number) =>
                                        `${value.toLocaleString()} so'm`
                                    }
                                />
                            </PieChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-500">
                            Ma&apos;lumot topilmadi
                        </div>
                    )}

                    {/* Legend */}
                    <div className="grid grid-cols-2 gap-2 mt-4">
                        {chartData.map((item, index) => (
                            <div key={item.name} className="flex items-center gap-2 text-sm">
                                <div
                                    className="w-3 h-3 rounded-full shrink-0"
                                    style={{
                                        backgroundColor:
                                            CHART_COLORS[index % CHART_COLORS.length],
                                    }}
                                />
                                <span className="text-gray-400 truncate">{item.name}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Bar Chart */}
                <div className="bg-gray-900/60 backdrop-blur border border-gray-800/50 rounded-2xl p-6">
                    <h3 className="text-lg font-semibold text-white mb-4">
                        Xarajatlar grafigi
                    </h3>
                    {chartData.length > 0 ? (
                        <ResponsiveContainer width="100%" height={300}>
                            <BarChart data={chartData}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#1f2937" />
                                <XAxis
                                    dataKey="name"
                                    stroke="#6b7280"
                                    fontSize={11}
                                    tickLine={false}
                                />
                                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} />
                                <Tooltip
                                    contentStyle={{
                                        background: "#1f2937",
                                        border: "1px solid #374151",
                                        borderRadius: "12px",
                                        color: "white",
                                    }}
                                    formatter={(value: number) =>
                                        `${value.toLocaleString()} so'm`
                                    }
                                />
                                <Bar dataKey="value" radius={[8, 8, 0, 0]}>
                                    {chartData.map((_entry, index) => (
                                        <Cell
                                            key={`bar-${index}`}
                                            fill={CHART_COLORS[index % CHART_COLORS.length]}
                                        />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    ) : (
                        <div className="h-[300px] flex items-center justify-center text-gray-500">
                            Ma&apos;lumot topilmadi
                        </div>
                    )}
                </div>
            </div>

            {/* Recent Expenses */}
            <div className="bg-gray-900/60 backdrop-blur border border-gray-800/50 rounded-2xl p-6">
                <h3 className="text-lg font-semibold text-white mb-4">
                    So&apos;nggi xarajatlar
                </h3>
                <div className="overflow-x-auto">
                    <table className="w-full">
                        <thead>
                            <tr className="border-b border-gray-800/50">
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                                    Foydalanuvchi
                                </th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                                    Kategoriya
                                </th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                                    Miqdor
                                </th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                                    Tavsif
                                </th>
                                <th className="text-left py-3 px-4 text-sm font-medium text-gray-400">
                                    Sana
                                </th>
                            </tr>
                        </thead>
                        <tbody>
                            {stats?.recent_expenses?.length ? (
                                stats.recent_expenses.map((exp: any) => (
                                    <tr
                                        key={exp.id}
                                        className="border-b border-gray-800/30 hover:bg-gray-800/30 transition-colors"
                                    >
                                        <td className="py-3 px-4 text-sm text-gray-300">
                                            {exp.user?.first_name || "Noma'lum"}
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-300">
                                            <span className="bg-gray-800 px-2.5 py-1 rounded-lg text-xs">
                                                {CATEGORY_LABELS[exp.category] || exp.category}
                                            </span>
                                        </td>
                                        <td className="py-3 px-4 text-sm text-emerald-400 font-medium">
                                            {exp.amount?.toLocaleString()} so&apos;m
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-400 max-w-[200px] truncate">
                                            {exp.description || "-"}
                                        </td>
                                        <td className="py-3 px-4 text-sm text-gray-500">
                                            {new Date(exp.created_at).toLocaleDateString("uz-UZ")}
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td
                                        colSpan={5}
                                        className="py-8 text-center text-gray-500"
                                    >
                                        Xarajat topilmadi
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
}
