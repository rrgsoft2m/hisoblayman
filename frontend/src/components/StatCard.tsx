"use client";

import React, { ReactNode } from "react";

interface StatCardProps {
    title: string;
    value: string | number;
    icon: ReactNode;
    trend?: string;
    color?: "emerald" | "cyan" | "violet" | "amber" | "rose";
}

const colorMap = {
    emerald: {
        bg: "from-emerald-500/15 to-emerald-600/5",
        border: "border-emerald-500/20",
        iconBg: "from-emerald-400 to-emerald-600",
        shadow: "shadow-emerald-500/10",
        text: "text-emerald-400",
    },
    cyan: {
        bg: "from-cyan-500/15 to-cyan-600/5",
        border: "border-cyan-500/20",
        iconBg: "from-cyan-400 to-cyan-600",
        shadow: "shadow-cyan-500/10",
        text: "text-cyan-400",
    },
    violet: {
        bg: "from-violet-500/15 to-violet-600/5",
        border: "border-violet-500/20",
        iconBg: "from-violet-400 to-violet-600",
        shadow: "shadow-violet-500/10",
        text: "text-violet-400",
    },
    amber: {
        bg: "from-amber-500/15 to-amber-600/5",
        border: "border-amber-500/20",
        iconBg: "from-amber-400 to-amber-600",
        shadow: "shadow-amber-500/10",
        text: "text-amber-400",
    },
    rose: {
        bg: "from-rose-500/15 to-rose-600/5",
        border: "border-rose-500/20",
        iconBg: "from-rose-400 to-rose-600",
        shadow: "shadow-rose-500/10",
        text: "text-rose-400",
    },
};

export default function StatCard({
    title,
    value,
    icon,
    trend,
    color = "emerald",
}: StatCardProps) {
    const c = colorMap[color];

    return (
        <div
            className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${c.bg} border ${c.border} p-6 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl ${c.shadow}`}
        >
            {/* Background decoration */}
            <div className="absolute -right-4 -top-4 w-24 h-24 bg-gradient-to-br from-white/5 to-transparent rounded-full blur-2xl" />

            <div className="flex items-start justify-between relative z-10">
                <div>
                    <p className="text-sm text-gray-400 mb-1">{title}</p>
                    <p className="text-2xl font-bold text-white">{value}</p>
                    {trend && (
                        <p className={`text-xs mt-2 ${c.text}`}>{trend}</p>
                    )}
                </div>
                <div
                    className={`w-12 h-12 bg-gradient-to-br ${c.iconBg} rounded-xl flex items-center justify-center shadow-lg ${c.shadow}`}
                >
                    {icon}
                </div>
            </div>
        </div>
    );
}
