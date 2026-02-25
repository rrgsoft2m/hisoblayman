"use client";

import React, { useState } from "react";
import { exportAPI } from "@/lib/api";
import {
    FileSpreadsheet,
    Download,
    Calendar,
    Users,
    BarChart3,
} from "lucide-react";

export default function ReportsPage() {
    const [selectedPeriod, setSelectedPeriod] = useState("month");

    const periods = [
        { value: "week", label: "Haftalik", desc: "So'nggi 7 kun" },
        { value: "month", label: "Oylik", desc: "So'nggi 30 kun" },
        { value: "year", label: "Yillik", desc: "So'nggi 365 kun" },
    ];

    const handleExportAll = () => {
        const token = localStorage.getItem("token");
        const url = exportAPI.exportAll(selectedPeriod);
        window.open(`${url}&token=${token}`, "_blank");
    };

    return (
        <div className="space-y-8">
            {/* Header */}
            <div>
                <h1 className="text-2xl font-bold text-white">Hisobotlar</h1>
                <p className="text-gray-500 mt-1">
                    Excel formatida hisobotlarni yuklab olish
                </p>
            </div>

            {/* Period Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {periods.map((p) => (
                    <button
                        key={p.value}
                        onClick={() => setSelectedPeriod(p.value)}
                        className={`relative overflow-hidden rounded-2xl p-6 border transition-all duration-300 text-left group ${selectedPeriod === p.value
                                ? "bg-gradient-to-br from-emerald-500/15 to-cyan-500/10 border-emerald-500/30 shadow-lg shadow-emerald-500/10"
                                : "bg-gray-900/60 border-gray-800/50 hover:border-gray-700/50 hover:bg-gray-800/40"
                            }`}
                    >
                        <div className="absolute -right-2 -top-2 w-16 h-16 bg-gradient-to-br from-white/5 to-transparent rounded-full blur-xl" />
                        <div className="relative z-10">
                            <div
                                className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 ${selectedPeriod === p.value
                                        ? "bg-gradient-to-br from-emerald-400 to-cyan-500"
                                        : "bg-gray-800"
                                    }`}
                            >
                                <Calendar
                                    className={`w-5 h-5 ${selectedPeriod === p.value
                                            ? "text-white"
                                            : "text-gray-400"
                                        }`}
                                />
                            </div>
                            <h3
                                className={`text-lg font-semibold ${selectedPeriod === p.value
                                        ? "text-emerald-400"
                                        : "text-white"
                                    }`}
                            >
                                {p.label}
                            </h3>
                            <p className="text-sm text-gray-500 mt-1">{p.desc}</p>
                        </div>
                    </button>
                ))}
            </div>

            {/* Export Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* All Users Report */}
                <div className="bg-gray-900/60 backdrop-blur border border-gray-800/50 rounded-2xl p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-violet-400 to-violet-600 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-violet-500/20">
                            <Users className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-white">
                                Umumiy hisobot
                            </h3>
                            <p className="text-sm text-gray-400 mt-1">
                                Barcha foydalanuvchilar bo&apos;yicha xarajatlar hisoboti
                            </p>
                            <button
                                onClick={handleExportAll}
                                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-violet-500 to-violet-600 text-white text-sm font-medium rounded-xl hover:from-violet-600 hover:to-violet-700 transition-all shadow-lg shadow-violet-500/25 hover:shadow-violet-500/40"
                            >
                                <Download className="w-4 h-4" />
                                Excel yuklab olish
                            </button>
                        </div>
                    </div>
                </div>

                {/* Stats Report */}
                <div className="bg-gray-900/60 backdrop-blur border border-gray-800/50 rounded-2xl p-6">
                    <div className="flex items-start gap-4">
                        <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center shrink-0 shadow-lg shadow-emerald-500/20">
                            <BarChart3 className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                            <h3 className="text-lg font-semibold text-white">
                                Kategoriyalar hisoboti
                            </h3>
                            <p className="text-sm text-gray-400 mt-1">
                                Kategoriyalar bo&apos;yicha batafsil tahlil
                            </p>
                            <button
                                onClick={handleExportAll}
                                className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-emerald-500 to-cyan-500 text-white text-sm font-medium rounded-xl hover:from-emerald-600 hover:to-cyan-600 transition-all shadow-lg shadow-emerald-500/25 hover:shadow-emerald-500/40"
                            >
                                <Download className="w-4 h-4" />
                                Excel yuklab olish
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Info */}
            <div className="bg-gray-900/40 border border-gray-800/30 rounded-2xl p-6">
                <div className="flex items-start gap-3">
                    <FileSpreadsheet className="w-5 h-5 text-emerald-400 mt-0.5 shrink-0" />
                    <div>
                        <h4 className="text-sm font-medium text-white">
                            Excel hisobot haqida
                        </h4>
                        <p className="text-sm text-gray-500 mt-1">
                            Hisobot{" "}
                            <span className="text-gray-400">.xlsx</span> formatida
                            yuklab olinadi. Hisobotda foydalanuvchi ma&apos;lumotlari,
                            xarajatlar miqdori, kategoriyalari va sanalar ko&apos;rsatiladi.
                            Siz tanlagan davr bo&apos;yicha hisobot tayyorlanadi.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
