"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
    LayoutDashboard,
    CalendarDays,
    Users,
    Wrench,
    Package,
    CreditCard,
    BarChart3,
    Zap,
    Settings,
    LogOut,
    Cog,
    ChevronsUpDown,
    type LucideIcon,
} from "lucide-react";
import { GlobalSearch } from "./global-search";
import { logoutAction } from "@/app/auth-actions";

type NavItem = {
    href: string;
    label: string;
    icon: LucideIcon;
};

const mainNav: NavItem[] = [
    { href: "/dashboard", label: "Дашборд", icon: LayoutDashboard },
    { href: "/appointments", label: "Записи", icon: CalendarDays },
    { href: "/customers", label: "Клиенты и авто", icon: Users },
    { href: "/work-orders", label: "Заказ-наряды", icon: Wrench },
    { href: "/inventory", label: "Запчасти и склад", icon: Package },
    { href: "/invoices", label: "Продажи и счета", icon: CreditCard },
    { href: "/reports", label: "Отчеты", icon: BarChart3 },
];

const adminNav: NavItem[] = [
    { href: "/automations", label: "Автоматизации", icon: Zap },
    { href: "/settings", label: "Настройки", icon: Settings },
];

const PUBLIC_PATHS = ["/", "/login", "/portal"];

export function Sidebar() {
    const pathname = usePathname();

    if (PUBLIC_PATHS.includes(pathname)) {
        return null;
    }

    const renderNavItem = (item: NavItem) => {
        const active = pathname === item.href;
        const Icon = item.icon;

        return (
            <Link
                key={item.href}
                href={item.href}
                className={`relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-300 ease-out overflow-hidden ${active
                        ? "bg-[#192320] text-zinc-100 translate-x-1.5 shadow-sm"
                        : "text-zinc-400 hover:text-zinc-200 hover:bg-[#11161D] hover:translate-x-1"
                    }`}
            >
                {/* Изумрудная полоса-индикатор слева */}
                <span
                    className={`absolute left-0 top-0 bottom-0 w-1 rounded-r-full bg-emerald-400 transition-all duration-300 ${active ? "opacity-100 scale-y-100" : "opacity-0 scale-y-50"
                        }`}
                />

                <Icon
                    className={`w-4 h-4 shrink-0 transition-colors duration-300 ${active ? "text-emerald-400" : "text-zinc-400 group-hover:text-zinc-200"
                        }`}
                    strokeWidth={1.9}
                />
                <span>{item.label}</span>
            </Link>
        );
    };

    return (
        <aside className="w-60 bg-[#0B0E11] border-r border-[#1E2530] flex flex-col justify-between p-3.5 shrink-0 select-none">
            <div className="space-y-5">
                {/* Бренд */}
                <div className="flex items-center justify-between px-1.5 pt-1">
                    <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-lg bg-emerald-500 flex items-center justify-center text-[#0B0E11]">
                            <Cog className="w-4 h-4 stroke-[2.5]" />
                        </div>
                        <span className="text-sm font-bold tracking-wide text-zinc-100">СТО-КОНТРОЛЬ</span>
                    </div>
                    <ChevronsUpDown className="w-3.5 h-3.5 text-zinc-500" />
                </div>

                {/* Глобальный поиск */}
                <GlobalSearch />

                {/* Разделы */}
                <div>
                    <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                        Разделы
                    </div>
                    <nav className="space-y-1 pr-1.5">{mainNav.map(renderNavItem)}</nav>
                </div>

                {/* Управление */}
                <div>
                    <div className="px-2 mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                        Управление
                    </div>
                    <nav className="space-y-1 pr-1.5">{adminNav.map(renderNavItem)}</nav>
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
                        className="flex items-center gap-2.5 px-2.5 py-1.5 text-xs text-zinc-400 hover:text-zinc-200 transition w-full"
                    >
                        <LogOut className="w-4 h-4" />
                        <span>Выйти</span>
                    </button>
                </form>
            </div>
        </aside>
    );
}
