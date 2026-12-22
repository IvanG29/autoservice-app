"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { GlobalSearch } from "./global-search";
import { logoutAction } from "@/app/auth-actions";

const mainNav = [
    { href: "/dashboard", label: "Дашборд", icon: "⊞" },
    { href: "/appointments", label: "Записи", icon: "📅" },
    { href: "/customers", label: "Клиенты и авто", icon: "👤" },
    { href: "/work-orders", label: "Заказ-наряды", icon: "🔧" },
    { href: "/inventory", label: "Запчасти и склад", icon: "📦" },
    { href: "/invoices", label: "Продажи и счета", icon: "💳" },
    { href: "/reports", label: "Отчеты", icon: "📊" },
];

const adminNav = [
    { href: "/automations", label: "Автоматизации", icon: "⚡" },
    { href: "/settings", label: "Настройки", icon: "⚙️" },
];

// Страницы, на которых боковая панель CRM скрыта
const PUBLIC_PATHS = ["/", "/login", "/portal"];

export function Sidebar() {
    const pathname = usePathname();

    if (PUBLIC_PATHS.includes(pathname)) {
        return null;
    }

    return (
        <aside className="w-60 bg-[#0B0E11] border-r border-[#1E2530] flex flex-col justify-between p-3.5 shrink-0 select-none">
            <div className="space-y-5">
                {/* Бренд */}
                <div className="flex items-center justify-between px-1.5 pt-1">
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0B0E11] font-black text-xs">
                            ⚙
                        </div>
                        <span className="text-sm font-bold tracking-wide text-zinc-100">СТО-КОНТРОЛЬ</span>
                    </div>
                    <span className="text-zinc-500 text-xs">⌄</span>
                </div>

                {/* Глобальный поиск */}
                <GlobalSearch />

                {/* Разделы */}
                <div>
                    <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                        Разделы
                    </div>
                    <nav className="space-y-0.5">
                        {mainNav.map((item) => {
                            const active = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition ${active
                                            ? "bg-[#15221E] text-emerald-400 border border-emerald-500/30"
                                            : "text-zinc-400 hover:text-zinc-200 hover:bg-[#11161D]"
                                        }`}
                                >
                                    <span className="text-sm opacity-80">{item.icon}</span>
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>

                {/* Управление */}
                <div>
                    <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                        Управление
                    </div>
                    <nav className="space-y-0.5">
                        {adminNav.map((item) => {
                            const active = pathname === item.href;
                            return (
                                <Link
                                    key={item.href}
                                    href={item.href}
                                    className={`flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-xs font-medium transition ${active
                                            ? "bg-[#15221E] text-emerald-400 border border-emerald-500/30"
                                            : "text-zinc-400 hover:text-zinc-200 hover:bg-[#11161D]"
                                        }`}
                                >
                                    <span className="text-sm opacity-80">{item.icon}</span>
                                    <span>{item.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            </div>

            {/* Нижний блок рабочей зоны и выход */}
            <div className="space-y-3">
                <div className="px-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    Рабочая зона
                </div>
                <div className="p-3 rounded-xl bg-[#11161D] border border-[#1E2530] space-y-1">
                    <div className="text-xs font-semibold text-zinc-100">Автосервис «СТО-КОНТРОЛЬ»</div>
                    <div className="text-[11px] text-zinc-500">Панель управления</div>
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 pt-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        <span>Автосервис открыт</span>
                    </div>
                </div>

                <form action={logoutAction}>
                    <button
                        type="submit"
                        className="flex items-center gap-2 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition w-full"
                    >
                        <span>↪</span>
                        <span>Выйти</span>
                    </button>
                </form>
            </div>
        </aside>
    );
}
