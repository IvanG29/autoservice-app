"use client";

import { useState } from "react";
import { createAppointmentAction, openWorkOrderAction } from "@/app/actions";

type ViewMode = "day" | "week" | "month";

type AppointmentItem = {
    id: string;
    status: string;
    startTime: string;
    endTime: string;
    customerNotes: string | null;
    estimateApproved: boolean;
    smsReminderSent: boolean;
    customer: { fullName: string; phone: string };
    vehicle: { makeModel: string; licensePlate: string; mileage: number };
    technician: {
        id: string;
        fullName: string;
        specialty: string;
        schedules: { shiftStart: string; shiftEnd: string }[];
    };
    bay: { id: string; name: string };
    service: { id: string; name: string; laborPrice: number };
    workOrder: { orderNumber: string; laborTotal: number; partsTotal: number } | null;
};

interface Props {
    appointments: AppointmentItem[];
    bays: { id: string; name: string }[];
    technicians: {
        id: string;
        fullName: string;
        specialty: string;
        schedules: { shiftStart: string; shiftEnd: string }[];
    }[];
    services: { id: string; name: string; laborPrice: number }[];
}

const cardColors: Record<string, string> = {
    CONFIRMED: "bg-[#122620] border-emerald-500/40 text-emerald-300",
    IN_PROGRESS: "bg-[#132036] border-blue-500/40 text-blue-300",
    PARTS_HOLD: "bg-[#2A1D15] border-amber-500/40 text-amber-300",
    CANCELLED: "bg-zinc-900 border-zinc-700 text-zinc-400",
};

const statusLabels: Record<string, { label: string; badge: string }> = {
    CONFIRMED: {
        label: "Подтверждено",
        badge: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
    },
    IN_PROGRESS: {
        label: "В работе",
        badge: "bg-blue-500/15 text-blue-400 border-blue-500/30",
    },
    PARTS_HOLD: {
        label: "Ожидание запчастей",
        badge: "bg-amber-500/15 text-amber-400 border-amber-500/30",
    },
    CANCELLED: {
        label: "Отменено",
        badge: "bg-zinc-800 text-zinc-400 border-zinc-700",
    },
};

const HOURS = Array.from({ length: 14 }, (_, i) => i + 8); // 08:00 - 21:00
const WEEK_DAYS = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

function isSameDay(a: Date, b: Date) {
    return (
        a.getFullYear() === b.getFullYear() &&
        a.getMonth() === b.getMonth() &&
        a.getDate() === b.getDate()
    );
}

function getMonday(date: Date) {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day + (day === 0 ? -6 : 1);
    d.setDate(diff);
    d.setHours(0, 0, 0, 0);
    return d;
}

export function AppointmentsCalendar({ appointments, bays, technicians, services }: Props) {
    const [viewMode, setViewMode] = useState<ViewMode>("month");
    const [selectedDate, setSelectedDate] = useState<Date>(() => new Date());
    const [selectedApptId, setSelectedApptId] = useState<string | null>(
        appointments[0]?.id ?? null
    );
    const [techFilter, setTechFilter] = useState<string>("ALL");
    const [bayFilter, setBayFilter] = useState<string>("ALL");
    const [isModalOpen, setIsModalOpen] = useState(false);

    const year = selectedDate.getFullYear();
    const month = selectedDate.getMonth();

    // Навигация вперед / назад в зависимости от выбранного режима
    const handleNavigate = (direction: -1 | 1) => {
        const next = new Date(selectedDate);
        if (viewMode === "day") {
            next.setDate(next.getDate() + direction);
        } else if (viewMode === "week") {
            next.setDate(next.getDate() + direction * 7);
        } else {
            next.setMonth(next.getMonth() + direction);
        }
        setSelectedDate(next);
    };

    // Заголовок периода в шапке календаря
    const getHeaderTitle = () => {
        if (viewMode === "day") {
            return selectedDate.toLocaleDateString("ru-RU", {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
            });
        }
        if (viewMode === "week") {
            const start = getMonday(selectedDate);
            const end = new Date(start);
            end.setDate(start.getDate() + 6);
            const startStr = start.toLocaleDateString("ru-RU", { day: "numeric", month: "short" });
            const endStr = end.toLocaleDateString("ru-RU", {
                day: "numeric",
                month: "short",
                year: "numeric",
            });
            return `${startStr} — ${endStr}`;
        }
        return selectedDate.toLocaleDateString("ru-RU", {
            month: "long",
            year: "numeric",
        });
    };

    // Фильтрация записей
    const filteredAppointments = appointments.filter((a) => {
        if (techFilter !== "ALL" && a.technician.id !== techFilter) return false;
        if (bayFilter !== "ALL" && a.bay.id !== bayFilter) return false;
        return true;
    });

    const selectedAppt =
        filteredAppointments.find((a) => a.id === selectedApptId) ?? filteredAppointments[0] ?? null;

    const activeTech =
        technicians.find((t) => t.id === techFilter) ?? selectedAppt?.technician ?? technicians[0];
    const activeShift = activeTech?.schedules[0];

    const selectedDayAppointments = filteredAppointments.filter((a) =>
        isSameDay(new Date(a.startTime), selectedDate)
    );

    // Расчет ячеек для режима "Месяц"
    const firstDayOfMonth = new Date(year, month, 1).getDay();
    const startOffset = firstDayOfMonth === 0 ? 6 : firstDayOfMonth - 1;
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const monthCells: (Date | null)[] = [
        ...Array.from({ length: startOffset }, () => null),
        ...Array.from({ length: daysInMonth }, (_, i) => new Date(year, month, i + 1)),
    ];
    while (monthCells.length % 7 !== 0) {
        monthCells.push(null);
    }

    // Расчет 7 дней для режима "Неделя"
    const monday = getMonday(selectedDate);
    const weekDates = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(monday);
        d.setDate(monday.getDate() + i);
        return d;
    });

    return (
        <div className="flex flex-1 overflow-hidden">
            {/* Основная область календаря */}
            <div className="flex-1 flex flex-col overflow-y-auto">
                {/* Верхний топбар */}
                <header className="h-12 border-b border-[#1E2530] px-6 flex items-center justify-between text-xs shrink-0">
                    <div className="text-zinc-400">
                        Автосервис «СТО-КОНТРОЛЬ» <span className="mx-1.5 text-zinc-600">/</span>{" "}
                        <span className="text-zinc-200 font-medium">Записи</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-md bg-[#11161D] border border-[#1E2530] text-zinc-300">
                        Демо-данные
                    </span>
                </header>

                <div className="p-6 space-y-4 flex-1 flex flex-col">
                    {/* Заголовок и кнопка + Новая запись */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <h1 className="text-2xl font-bold text-zinc-100">Записи</h1>
                            <p className="text-xs text-zinc-400 mt-0.5">
                                Планируйте ремонт и распределяйте работу между мастерами.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setIsModalOpen(true)}
                            className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold text-xs transition self-start sm:self-auto"
                        >
                            + Новая запись
                        </button>
                    </div>

                    {/* Навигация + переключатель День / Неделя / Месяц */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => handleNavigate(-1)}
                                className="w-7 h-7 rounded-lg bg-[#11161D] border border-[#1E2530] text-zinc-300 hover:bg-zinc-800 text-xs"
                            >
                                ‹
                            </button>
                            <button
                                type="button"
                                onClick={() => handleNavigate(1)}
                                className="w-7 h-7 rounded-lg bg-[#11161D] border border-[#1E2530] text-zinc-300 hover:bg-zinc-800 text-xs"
                            >
                                ›
                            </button>
                            <span className="text-base font-bold text-zinc-100 capitalize ml-1">
                                {getHeaderTitle()}
                            </span>
                            <button
                                type="button"
                                onClick={() => setSelectedDate(new Date())}
                                className="ml-2 px-2.5 py-1 rounded-lg bg-[#11161D] border border-[#1E2530] text-xs text-zinc-300 hover:bg-zinc-800"
                            >
                                Сегодня
                            </button>
                        </div>

                        {/* Рабочие кнопки переключения режима */}
                        <div className="flex items-center bg-[#11161D] border border-[#1E2530] rounded-lg p-0.5 text-xs">
                            <button
                                type="button"
                                onClick={() => setViewMode("day")}
                                className={`px-3 py-1 rounded-md transition ${viewMode === "day"
                                    ? "bg-emerald-500 text-[#0B0E11] font-semibold"
                                    : "text-zinc-400 hover:text-zinc-200"
                                    }`}
                            >
                                День
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("week")}
                                className={`px-3 py-1 rounded-md transition ${viewMode === "week"
                                    ? "bg-emerald-500 text-[#0B0E11] font-semibold"
                                    : "text-zinc-400 hover:text-zinc-200"
                                    }`}
                            >
                                Неделя
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("month")}
                                className={`px-3 py-1 rounded-md transition ${viewMode === "month"
                                    ? "bg-emerald-500 text-[#0B0E11] font-semibold"
                                    : "text-zinc-400 hover:text-zinc-200"
                                    }`}
                            >
                                Месяц
                            </button>
                        </div>
                    </div>

                    {/* Фильтры и легенда статусов */}
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2 text-xs">
                            <select
                                value={techFilter}
                                onChange={(e) => setTechFilter(e.target.value)}
                                className="px-3 py-1.5 rounded-lg bg-[#11161D] border border-[#1E2530] text-zinc-200 focus:outline-none"
                            >
                                <option value="ALL">Все мастера ▾</option>
                                {technicians.map((t) => (
                                    <option key={t.id} value={t.id}>
                                        {t.fullName}
                                    </option>
                                ))}
                            </select>

                            <select
                                value={bayFilter}
                                onChange={(e) => setBayFilter(e.target.value)}
                                className="px-3 py-1.5 rounded-lg bg-[#11161D] border border-[#1E2530] text-zinc-200 focus:outline-none"
                            >
                                <option value="ALL">Все посты ▾</option>
                                {bays.map((b) => (
                                    <option key={b.id} value={b.id}>
                                        {b.name}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="flex items-center gap-4 text-[11px] text-zinc-400">
                            <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-emerald-400" />
                                Подтверждено
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-blue-400" />В работе
                            </span>
                            <span className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-amber-400" />
                                Ожидание запчастей
                            </span>
                        </div>
                    </div>

                    {/* Плашка смены мастера */}
                    {activeTech && (
                        <div className="px-4 py-2.5 rounded-xl bg-[#11161D] border border-[#1E2530] flex items-center justify-between max-w-md">
                            <div>
                                <div className="text-[10px] uppercase tracking-wider text-zinc-500">
                                    Смена мастера • График
                                </div>
                                <div className="text-xs font-semibold text-zinc-100 mt-0.5">
                                    {activeTech.fullName}
                                </div>
                            </div>
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[11px] font-medium">
                                {activeShift
                                    ? `На смене ${activeShift.shiftStart}–${activeShift.shiftEnd}`
                                    : "На смене 09:00–21:00"}
                            </span>
                        </div>
                    )}

                    {/* ================= РЕЖИМ 1: ДЕНЬ (Почасовой таймлайн) ================= */}
                    {viewMode === "day" && (
                        <div className="bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden flex-1 divide-y divide-[#1E2530]">
                            {HOURS.map((hour) => {
                                const hourAppts = selectedDayAppointments.filter(
                                    (a) => new Date(a.startTime).getHours() === hour
                                );

                                return (
                                    <div key={hour} className="flex min-h-[58px]">
                                        <div className="w-20 py-3 px-3 text-right font-mono text-xs text-zinc-500 border-r border-[#1E2530] bg-[#0E1319] shrink-0">
                                            {String(hour).padStart(2, "0")}:00
                                        </div>
                                        <div className="flex-1 p-2 flex flex-wrap gap-2 items-center">
                                            {hourAppts.map((appt) => {
                                                const colorCls = cardColors[appt.status] ?? cardColors.CONFIRMED;
                                                const activeCard = selectedAppt?.id === appt.id;
                                                const timeRange = `${new Date(appt.startTime).toLocaleTimeString("ru-RU", {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}–${new Date(appt.endTime).toLocaleTimeString("ru-RU", {
                                                    hour: "2-digit",
                                                    minute: "2-digit",
                                                })}`;

                                                return (
                                                    <div
                                                        key={appt.id}
                                                        onClick={() => setSelectedApptId(appt.id)}
                                                        className={`flex-1 min-w-[240px] p-2.5 rounded-lg border cursor-pointer transition ${colorCls} ${activeCard ? "ring-1 ring-white/60" : ""
                                                            }`}
                                                    >
                                                        <div className="flex items-center justify-between text-xs font-semibold">
                                                            <span>
                                                                {timeRange} · {appt.service.name}
                                                            </span>
                                                            <span className="text-[11px] opacity-80">{appt.bay.name}</span>
                                                        </div>
                                                        <div className="text-[11px] text-zinc-300/80 mt-1">
                                                            {appt.vehicle.makeModel} ({appt.vehicle.licensePlate}) • Мастер:{" "}
                                                            {appt.technician.fullName}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* ================= РЕЖИМ 2: НЕДЕЛЯ (7 колонок Пн–Вс) ================= */}
                    {viewMode === "week" && (
                        <div className="bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden flex-1 flex flex-col">
                            <div className="grid grid-cols-7 border-b border-[#1E2530] bg-[#0E1319] divide-x divide-[#1E2530]">
                                {weekDates.map((d, idx) => {
                                    const isSelected = isSameDay(d, selectedDate);
                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setSelectedDate(d)}
                                            className={`py-2.5 px-2 text-center transition ${isSelected ? "bg-[#151D26]" : "hover:bg-[#131820]"
                                                }`}
                                        >
                                            <div className="text-[10px] font-medium text-zinc-500">{WEEK_DAYS[idx]}</div>
                                            <div
                                                className={`mt-1 mx-auto w-7 h-7 rounded-lg flex items-center justify-center text-xs font-semibold ${isSelected ? "bg-emerald-500 text-[#0B0E11]" : "text-zinc-200"
                                                    }`}
                                            >
                                                {d.getDate()}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="grid grid-cols-7 flex-1 divide-x divide-[#1E2530]">
                                {weekDates.map((d, idx) => {
                                    const dayAppts = filteredAppointments.filter((a) =>
                                        isSameDay(new Date(a.startTime), d)
                                    );
                                    const isSelected = isSameDay(d, selectedDate);

                                    return (
                                        <div
                                            key={idx}
                                            onClick={() => setSelectedDate(d)}
                                            className={`min-h-[360px] p-2 space-y-2 cursor-pointer transition ${isSelected ? "bg-[#151D26]/70" : ""
                                                }`}
                                        >
                                            {dayAppts.length > 0 ? (
                                                dayAppts.map((appt) => {
                                                    const timeStr = new Date(appt.startTime).toLocaleTimeString("ru-RU", {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    });
                                                    const colorCls = cardColors[appt.status] ?? cardColors.CONFIRMED;
                                                    const activeCard = selectedAppt?.id === appt.id;

                                                    return (
                                                        <div
                                                            key={appt.id}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedDate(d);
                                                                setSelectedApptId(appt.id);
                                                            }}
                                                            className={`p-2 rounded-lg border text-[11px] space-y-1 transition ${colorCls} ${activeCard ? "ring-1 ring-white/60" : ""
                                                                }`}
                                                        >
                                                            <div className="font-mono font-bold text-[10px]">{timeStr}</div>
                                                            <div className="font-semibold leading-snug">{appt.service.name}</div>
                                                            <div className="text-[10px] text-zinc-300/80">
                                                                {appt.vehicle.makeModel}
                                                            </div>
                                                            <div className="text-[10px] text-zinc-400">
                                                                {appt.bay.name} · {appt.technician.fullName.split(" ")[0]}
                                                            </div>
                                                        </div>
                                                    );
                                                })
                                            ) : (
                                                <div className="text-[10px] text-zinc-600 text-center pt-6">Нет записей</div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* ================= РЕЖИМ 3: МЕСЯЦ (Календарная сетка) ================= */}
                    {viewMode === "month" && (
                        <div className="bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden flex-1 flex flex-col">
                            <div className="grid grid-cols-7 border-b border-[#1E2530] bg-[#0E1319] text-[11px] font-medium text-zinc-500 text-center py-2">
                                {WEEK_DAYS.map((wd) => (
                                    <div key={wd}>{wd}</div>
                                ))}
                            </div>

                            <div className="grid grid-cols-7 flex-1 divide-x divide-y divide-[#1E2530]">
                                {monthCells.map((cellDate, idx) => {
                                    if (!cellDate) {
                                        return <div key={idx} className="bg-[#0B0E11]/60 min-h-[105px] p-2" />;
                                    }

                                    const dayAppointments = filteredAppointments.filter((a) =>
                                        isSameDay(new Date(a.startTime), cellDate)
                                    );
                                    const isSelected = isSameDay(cellDate, selectedDate);

                                    return (
                                        <div
                                            key={idx}
                                            onClick={() => setSelectedDate(cellDate)}
                                            className={`min-h-[105px] p-1.5 transition cursor-pointer flex flex-col gap-1 ${isSelected ? "bg-[#151D26]" : "hover:bg-[#131820]"
                                                }`}
                                        >
                                            <div className="flex items-center justify-between px-1">
                                                <span
                                                    className={`text-xs font-medium w-6 h-6 flex items-center justify-center rounded-md ${isSelected
                                                        ? "bg-emerald-500 text-[#0B0E11] font-bold"
                                                        : "text-zinc-400"
                                                        }`}
                                                >
                                                    {cellDate.getDate()}
                                                </span>
                                            </div>

                                            <div className="space-y-1">
                                                {dayAppointments.map((appt) => {
                                                    const timeStr = new Date(appt.startTime).toLocaleTimeString("ru-RU", {
                                                        hour: "2-digit",
                                                        minute: "2-digit",
                                                    });
                                                    const colorCls = cardColors[appt.status] ?? cardColors.CONFIRMED;
                                                    const activeCard = selectedAppt?.id === appt.id;

                                                    return (
                                                        <div
                                                            key={appt.id}
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setSelectedDate(cellDate);
                                                                setSelectedApptId(appt.id);
                                                            }}
                                                            className={`p-1.5 rounded border text-[10px] leading-tight transition ${colorCls} ${activeCard ? "ring-1 ring-white/50" : ""
                                                                }`}
                                                        >
                                                            <div className="font-semibold truncate">
                                                                {timeStr} {appt.service.name}
                                                            </div>
                                                            <div className="text-zinc-300/80 truncate mt-0.5">
                                                                {appt.vehicle.makeModel} · {appt.bay.name}
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Нижняя строка статистики календаря */}
                    <div className="flex items-center justify-between text-[11px] text-zinc-500 pt-1">
                        <span>Всего записей: {filteredAppointments.length}</span>
                        <span>
                            Выбрано:{" "}
                            {selectedDate.toLocaleDateString("ru-RU", { day: "numeric", month: "long" })} ·{" "}
                            {selectedDayAppointments.length} зап.
                        </span>
                        <span>Время сервиса: UTC+3</span>
                    </div>
                </div>
            </div>

            {/* Правая панель: Детали записи */}
            <aside className="w-80 bg-[#0E1319] border-l border-[#1E2530] p-5 flex flex-col justify-between overflow-y-auto shrink-0">
                {selectedAppt ? (
                    <div className="space-y-5">
                        <div className="flex items-center justify-between border-b border-[#1E2530] pb-3">
                            <span className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                                Детали записи
                            </span>
                            <span className="text-zinc-500 text-xs">••• ✕</span>
                        </div>

                        <div>
                            <span
                                className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${(statusLabels[selectedAppt.status] ?? statusLabels.CONFIRMED).badge
                                    }`}
                            >
                                {(statusLabels[selectedAppt.status] ?? statusLabels.CONFIRMED).label}
                            </span>
                            <h2 className="text-lg font-bold text-zinc-100 mt-2.5 leading-snug">
                                {selectedAppt.service.name}
                            </h2>
                            <div className="text-xs text-zinc-400 mt-0.5">
                                Заказ-наряд{" "}
                                {selectedAppt.workOrder ? `#${selectedAppt.workOrder.orderNumber}` : "не открыт"}
                            </div>
                        </div>

                        <div className="space-y-3 pt-2 border-t border-[#1E2530] text-xs">
                            <div>
                                <div className="text-[10px] uppercase text-zinc-500">Клиент</div>
                                <div className="font-semibold text-zinc-100 mt-0.5">
                                    {selectedAppt.customer.fullName}
                                </div>
                                <div className="text-zinc-400">{selectedAppt.customer.phone}</div>
                            </div>

                            <div>
                                <div className="text-[10px] uppercase text-zinc-500">Автомобиль</div>
                                <div className="font-semibold text-zinc-100 mt-0.5">
                                    {selectedAppt.vehicle.makeModel}
                                </div>
                                <div className="text-zinc-400 font-mono">
                                    {selectedAppt.vehicle.licensePlate} ·{" "}
                                    {selectedAppt.vehicle.mileage.toLocaleString("ru-RU")} км
                                </div>
                            </div>

                            <div>
                                <div className="text-[10px] uppercase text-zinc-500">Дата и время</div>
                                <div className="font-semibold text-zinc-100 mt-0.5">
                                    {new Date(selectedAppt.startTime).toLocaleDateString("ru-RU", {
                                        weekday: "short",
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                    })}{" "}
                                    ·{" "}
                                    {new Date(selectedAppt.startTime).toLocaleTimeString("ru-RU", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                    –
                                    {new Date(selectedAppt.endTime).toLocaleTimeString("ru-RU", {
                                        hour: "2-digit",
                                        minute: "2-digit",
                                    })}
                                </div>
                            </div>

                            <div>
                                <div className="text-[10px] uppercase text-zinc-500">Мастер и пост</div>
                                <div className="font-semibold text-zinc-100 mt-0.5">
                                    {selectedAppt.technician.fullName} · {selectedAppt.bay.name}
                                </div>
                                <span className="inline-block mt-1.5 px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-400 text-[10px]">
                                    На смене 09:00–21:00
                                </span>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-xl bg-[#11161D] border border-[#1E2530] space-y-2 text-xs">
                            <div className="font-semibold text-zinc-200">Смета на ремонт</div>
                            <div className="flex justify-between text-zinc-400">
                                <span>Работа</span>
                                <span className="text-zinc-200">
                                    {Number(selectedAppt.service.laborPrice).toLocaleString("ru-RU")} ₽
                                </span>
                            </div>
                            {selectedAppt.workOrder && Number(selectedAppt.workOrder.partsTotal) > 0 && (
                                <div className="flex justify-between text-zinc-400">
                                    <span>Запчасти</span>
                                    <span className="text-zinc-200">
                                        {Number(selectedAppt.workOrder.partsTotal).toLocaleString("ru-RU")} ₽
                                    </span>
                                </div>
                            )}
                            <div className="border-t border-[#1E2530] pt-2 flex justify-between items-center font-bold text-zinc-100">
                                <span>Подытог</span>
                                <span className="text-base">
                                    {(
                                        Number(selectedAppt.service.laborPrice) +
                                        Number(selectedAppt.workOrder?.partsTotal ?? 0)
                                    ).toLocaleString("ru-RU")}{" "}
                                    ₽
                                </span>
                            </div>
                        </div>

                        <div className="p-3 rounded-xl bg-[#11161D] border border-[#1E2530] space-y-1.5 text-[11px]">
                            <div className="font-semibold text-zinc-200">Готовность к визиту</div>
                            <div className="text-emerald-400">
                                {selectedAppt.estimateApproved
                                    ? "✓ Смета согласована · запчасти в резерве"
                                    : "• Ожидает согласования сметы"}
                            </div>
                            <div className="text-emerald-400">
                                {selectedAppt.smsReminderSent
                                    ? "✓ СМС-напоминание отправлено за 24 ч"
                                    : "• СМС в очереди на отправку"}
                            </div>
                        </div>

                        {selectedAppt.customerNotes && (
                            <div className="text-xs">
                                <div className="text-[10px] uppercase text-zinc-500 mb-1">Заметки клиента</div>
                                <div className="p-3 rounded-xl bg-[#11161D] border border-[#1E2530] text-zinc-300 leading-relaxed">
                                    {selectedAppt.customerNotes}
                                </div>
                            </div>
                        )}

                        <div className="space-y-2 pt-2">
                            {!selectedAppt.workOrder ? (
                                <form
                                    action={async () => {
                                        await openWorkOrderAction(selectedAppt.id);
                                    }}
                                >
                                    <button
                                        type="submit"
                                        className="w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold text-xs transition"
                                    >
                                        Открыть заказ-наряд
                                    </button>
                                </form>
                            ) : (
                                <a
                                    href="/work-orders"
                                    className="block text-center w-full py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold text-xs transition"
                                >
                                    Перейти в заказ-наряд #{selectedAppt.workOrder.orderNumber}
                                </a>
                            )}
                        </div>
                    </div>
                ) : (
                    <div className="text-xs text-zinc-500 my-auto text-center">
                        Выберите запись в календаре или создайте новую
                    </div>
                )}
            </aside>

            {/* Модальное окно создания новой записи */}
            {isModalOpen && (
                <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 z-50">
                    <form
                        action={async (formData) => {
                            await createAppointmentAction(formData);
                            setIsModalOpen(false);
                        }}
                        className="bg-[#11161D] border border-[#1E2530] rounded-2xl p-6 w-full max-w-lg space-y-4 text-xs"
                    >
                        <div className="flex items-center justify-between border-b border-[#1E2530] pb-3">
                            <h3 className="text-base font-bold text-zinc-100">Новая запись в календарь</h3>
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="text-zinc-400 hover:text-zinc-100 text-sm"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <div>
                                <label className="block text-zinc-400 mb-1">ФИО клиента</label>
                                <input
                                    name="fullName"
                                    required
                                    placeholder="Алексей Алленов"
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                />
                            </div>
                            <div>
                                <label className="block text-zinc-400 mb-1">Телефон</label>
                                <input
                                    name="phone"
                                    required
                                    placeholder="+7 (999) 014-48-21"
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                />
                            </div>
                            <div>
                                <label className="block text-zinc-400 mb-1">Автомобиль</label>
                                <input
                                    name="makeModel"
                                    required
                                    placeholder="2020 Toyota Camry"
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                />
                            </div>
                            <div>
                                <label className="block text-zinc-400 mb-1">Госномер</label>
                                <input
                                    name="licensePlate"
                                    required
                                    placeholder="КХ482177"
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100 font-mono uppercase"
                                />
                            </div>
                            <div>
                                <label className="block text-zinc-400 mb-1">Услуга</label>
                                <select
                                    name="serviceId"
                                    required
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                >
                                    {services.map((s) => (
                                        <option key={s.id} value={s.id}>
                                            {s.name} ({s.laborPrice} ₽)
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-zinc-400 mb-1">Дата и время</label>
                                <input
                                    name="startTime"
                                    type="datetime-local"
                                    required
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                />
                            </div>
                            <div>
                                <label className="block text-zinc-400 mb-1">Пост / Бокс</label>
                                <select
                                    name="bayId"
                                    required
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                >
                                    {bays.map((b) => (
                                        <option key={b.id} value={b.id}>
                                            {b.name}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-zinc-400 mb-1">Мастер</label>
                                <select
                                    name="technicianId"
                                    required
                                    className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                                >
                                    {technicians.map((t) => (
                                        <option key={t.id} value={t.id}>
                                            {t.fullName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                        </div>

                        <div>
                            <label className="block text-zinc-400 mb-1">Заметки клиента</label>
                            <input
                                name="customerNotes"
                                placeholder="Передние тормоза скрипят. Проверить тормозные диски..."
                                className="w-full px-3 py-2 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-zinc-100"
                            />
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button
                                type="button"
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 rounded-lg bg-zinc-800 text-zinc-300"
                            >
                                Отмена
                            </button>
                            <button
                                type="submit"
                                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#0B0E11] font-semibold"
                            >
                                Создать запись
                            </button>
                        </div>
                    </form>
                </div>
            )}
        </div>
    );
}
