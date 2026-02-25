"use client";

import React, { ReactNode, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import {
    LayoutDashboard,
    Users,
    Receipt,
    BarChart3,
    LogOut,
    Menu,
    X,
    Wallet,
} from "lucide-react";

const navItems = [
    { href: "/dashboard", label: "Boshqaruv paneli", icon: LayoutDashboard },
    { href: "/dashboard/users", label: "Foydalanuvchilar", icon: Users },
    { href: "/dashboard/expenses", label: "Xarajatlar", icon: Receipt },
    { href: "/dashboard/reports", label: "Hisobotlar", icon: BarChart3 },
];

export default function Sidebar({ children }: { children: ReactNode }) {
    const pathname = usePathname();
    const { logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <div className="flex h-screen bg-gray-950">
            {/* Mobile overlay */}
            {mobileOpen && (
                <div
                    className="fixed inset-0 bg-black/60 z-40 lg:hidden backdrop-blur-sm"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`fixed lg:static inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-gray-900 via-gray-900 to-gray-950 border-r border-gray-800/50 flex flex-col transform transition-transform duration-300 ease-in-out ${mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
                    }`}
            >
                {/* Logo */}
                <div className="p-6 border-b border-gray-800/50">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                            <Wallet className="w-5 h-5 text-white" />
                        </div>
                        <div>
                            <h1 className="text-lg font-bold text-white tracking-tight">
                                Hisoblayman
                            </h1>
                            <p className="text-xs text-gray-500">Admin Panel</p>
                        </div>
                    </div>
                </div>

                {/* Nav */}
                <nav className="flex-1 px-4 py-6 space-y-1.5 overflow-y-auto">
                    {navItems.map((item) => {
                        const isActive =
                            pathname === item.href ||
                            (item.href !== "/dashboard" && pathname?.startsWith(item.href));
                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setMobileOpen(false)}
                                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group ${isActive
                                        ? "bg-gradient-to-r from-emerald-500/15 to-cyan-500/10 text-emerald-400 border border-emerald-500/20 shadow-lg shadow-emerald-500/5"
                                        : "text-gray-400 hover:text-white hover:bg-gray-800/60"
                                    }`}
                            >
                                <item.icon
                                    className={`w-5 h-5 transition-colors ${isActive
                                            ? "text-emerald-400"
                                            : "text-gray-500 group-hover:text-gray-300"
                                        }`}
                                />
                                {item.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* Logout */}
                <div className="p-4 border-t border-gray-800/50">
                    <button
                        onClick={logout}
                        className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-400 hover:text-red-400 hover:bg-red-500/10 transition-all duration-200 w-full"
                    >
                        <LogOut className="w-5 h-5" />
                        Chiqish
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Top bar */}
                <header className="h-16 bg-gray-900/80 backdrop-blur-xl border-b border-gray-800/50 flex items-center px-6 lg:px-8 shrink-0">
                    <button
                        onClick={() => setMobileOpen(true)}
                        className="lg:hidden text-gray-400 hover:text-white mr-4"
                    >
                        <Menu className="w-6 h-6" />
                    </button>
                    <div className="flex-1" />
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-gradient-to-br from-emerald-400 to-cyan-500 rounded-full flex items-center justify-center text-xs font-bold text-white">
                            A
                        </div>
                        <span className="text-sm text-gray-300 hidden sm:block">Admin</span>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-950">
                    {children}
                </div>
            </main>
        </div>
    );
}
