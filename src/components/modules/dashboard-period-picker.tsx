"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useRef, useEffect } from "react";
import { Calendar, ChevronDown, Check } from "lucide-react";

export type DashboardPeriod = "today" | "week" | "month" | "prev_month" | "all";

interface Props {
    currentPeriod: DashboardPeriod;
    currentLabel: string;
}

const options: { id: DashboardPeriod; title: string; hint: string }[] = [
    { id: "today", title: "Сегодня", hint: "За текущие сутки" },
    { id: "week", title: "Эта неделя", hint: "Последние 7 дней" },
    { id: "month", title: "Текущий месяц", hint: "С 1 числа месяца" },
    { id: "prev_month", title: "Прошлый месяц", hint: "Предыдущий календарный месяц" },
    { id: "all", title: "За всё время", hint: "Все заказы в базе" },
];

export function DashboardPeriodPicker({ currentPeriod, currentLabel }: Props) {
    const [open, setOpen] = useState(false);
    const router = useRouter();
    const searchParams = useSearchParams();
    const containerRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const handleSelect = (period: DashboardPeriod) => {
        setOpen(false);
        const params = new URLSearchParams(searchParams.toString());
        params.set("period", period);
        router.push(`/dashboard?${params.toString()}`);
    };

    return (
        <div ref={containerRef} className="relative">
            <button
                type="button"
                onClick={() => setOpen((prev) => !prev)}
                className="px-3 py-1.5 rounded-lg bg-[#11161D] hover:bg-[#161C24] border border-[#1E2530] hover:border-zinc-700 text-xs text-zinc-200 flex items-center gap-2 transition"
            >
                <Calendar className="w-3.5 h-3.5 text-zinc-400" strokeWidth={1.9} />
                <span>{currentLabel}</span>
                <ChevronDown
                    className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${open ? "rotate-180" : ""
                        }`}
                />
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-60 bg-[#11161D] border border-[#1E2530] rounded-xl shadow-2xl p-1.5 z-40 animate-modal-in">
                    {options.map((opt) => {
                        const isSelected = currentPeriod === opt.id;
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                onClick={() => handleSelect(opt.id)}
                                className={`w-full text-left px-3 py-2 rounded-lg text-xs transition flex items-center justify-between ${isSelected
                                        ? "bg-[#15221E] text-emerald-400 font-semibold"
                                        : "text-zinc-300 hover:bg-[#171E27]"
                                    }`}
                            >
                                <div>
                                    <div>{opt.title}</div>
                                    <div className="text-[10px] text-zinc-500 font-normal">{opt.hint}</div>
                                </div>
                                {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
