"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

type SearchResult = {
    id: string;
    category: string;
    title: string;
    subtitle: string;
    href: string;
};

const staticPages: SearchResult[] = [
    { id: "p-dash", category: "Разделы", title: "Дашборд автосервиса", subtitle: "Выручка, загрузка постов, KPI", href: "/" },
    { id: "p-appt", category: "Разделы", title: "Записи (Календарь)", subtitle: "Расписание визитов и смен мастеров", href: "/appointments" },
    { id: "p-cust", category: "Разделы", title: "Клиенты и авто", subtitle: "База владельцев и история пробега", href: "/customers" },
    { id: "p-wo", category: "Разделы", title: "Заказ-наряды (#WO)", subtitle: "Управление ремонтом и списание деталей", href: "/work-orders" },
    { id: "p-inv", category: "Разделы", title: "Запчасти и склад", subtitle: "Остатки, артикулы SKU и оприходование", href: "/inventory" },
    { id: "p-sales", category: "Разделы", title: "Продажи и счета", subtitle: "Контроль оплат и выставленных счетов", href: "/invoices" },
    { id: "p-rep", category: "Разделы", title: "Отчеты и аналитика", subtitle: "Средний чек, маржа и выработка мастеров", href: "/reports" },
    { id: "p-auto", category: "Разделы", title: "Автоматизации", subtitle: "SMS-напоминания и автозаказ склада", href: "/automations" },
    { id: "p-set", category: "Разделы", title: "Настройки и график смен", subtitle: "Боксы, прайс-лист услуг и смены персонала", href: "/settings" },
];

export function GlobalSearch() {
    const [open, setOpen] = useState(false);
    const [query, setQuery] = useState("");
    const [dbResults, setDbResults] = useState<SearchResult[]>([]);
    const [loading, setLoading] = useState(false);

    const inputRef = useRef<HTMLInputElement>(null);
    const router = useRouter();

    // Горячие клавиши Ctrl+K / Cmd+K и Esc
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
                e.preventDefault();
                setOpen((prev) => !prev);
            } else if (e.key === "Escape") {
                setOpen(false);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, []);

    // Автофокус при открытии
    useEffect(() => {
        if (open) {
            setTimeout(() => inputRef.current?.focus(), 50);
        } else {
            setQuery("");
            setDbResults([]);
        }
    }, [open]);

    // Поиск по БД с debounce 250ms
    useEffect(() => {
        const trimmed = query.trim();
        if (trimmed.length < 2) {
            setDbResults([]);
            return;
        }

        const timer = setTimeout(async () => {
            setLoading(true);
            try {
                const res = await fetch(`/api/search?q=${encodeURIComponent(trimmed)}`);
                const data = await res.json();
                setDbResults(data.results || []);
            } catch {
                setDbResults([]);
            } finally {
                setLoading(false);
            }
        }, 250);

        return () => clearTimeout(timer);
    }, [query]);

    // Фильтрация разделов и отчетов
    const matchedPages = query.trim()
        ? staticPages.filter(
            (p) =>
                p.title.toLowerCase().includes(query.toLowerCase()) ||
                p.subtitle.toLowerCase().includes(query.toLowerCase())
        )
        : staticPages.slice(0, 5);

    const allResults = [...matchedPages, ...dbResults];

    const handleSelect = (href: string) => {
        setOpen(false);
        router.push(href);
    };

    return (
        <>
            {/* Кнопка-триггер в боковом меню */}
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="w-full relative flex items-center bg-[#11161D] border border-[#1E2530] hover:border-emerald-500/50 rounded-lg pl-8 pr-10 py-1.5 text-xs text-zinc-400 transition text-left"
            >
                <span className="absolute left-2.5 text-zinc-500 text-xs">🔍</span>
                <span>Поиск</span>
                <span className="absolute right-2 text-[10px] text-zinc-500 bg-[#1A202C] px-1.5 py-0.5 rounded">
                    ⌘K
                </span>
            </button>

            {/* Модальное окно быстрого поиска */}
            {open && (
                <div
                    onClick={() => setOpen(false)}
                    className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-start justify-center pt-20 p-4 z-50"
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        className="w-full max-w-xl bg-[#11161D] border border-[#1E2530] rounded-2xl shadow-2xl overflow-hidden"
                    >
                        {/* Поле ввода */}
                        <div className="flex items-center px-4 border-b border-[#1E2530]">
                            <span className="text-zinc-400 text-sm mr-3">🔍</span>
                            <input
                                ref={inputRef}
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Поиск по клиентам, госномерам, #WO, мастерам, деталям и отчетам..."
                                className="w-full py-3.5 bg-transparent text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none"
                            />
                            {loading && (
                                <span className="text-[11px] text-emerald-400 mr-2 animate-pulse">Поиск...</span>
                            )}
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="text-[11px] text-zinc-500 bg-[#1A202C] px-2 py-0.5 rounded hover:text-zinc-300"
                            >
                                ESC
                            </button>
                        </div>

                        {/* Список результатов */}
                        <div className="max-h-96 overflow-y-auto p-2 space-y-1">
                            {allResults.length > 0 ? (
                                allResults.map((item) => (
                                    <button
                                        key={item.id}
                                        type="button"
                                        onClick={() => handleSelect(item.href)}
                                        className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl hover:bg-[#171E27] text-left transition group"
                                    >
                                        <div>
                                            <div className="text-xs font-semibold text-zinc-100 group-hover:text-emerald-400 transition">
                                                {item.title}
                                            </div>
                                            <div className="text-[11px] text-zinc-400 mt-0.5">{item.subtitle}</div>
                                        </div>
                                        <span className="px-2 py-0.5 rounded-md bg-[#0B0E11] border border-[#1E2530] text-[10px] text-zinc-400 shrink-0 ml-3">
                                            {item.category}
                                        </span>
                                    </button>
                                ))
                            ) : (
                                <div className="py-10 text-center text-xs text-zinc-500">
                                    По запросу «{query}» ничего не найдено
                                </div>
                            )}
                        </div>

                        {/* Подсказка снизу */}
                        <div className="px-4 py-2 bg-[#0B0E11] border-t border-[#1E2530] flex items-center justify-between text-[10px] text-zinc-500">
                            <span>Введите от 2 символов для поиска по базе данных</span>
                            <span>Закрыть: Esc</span>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}
