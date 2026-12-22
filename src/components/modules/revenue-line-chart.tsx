"use client";

import * as React from "react";
import { CartesianGrid, Line, LineChart, XAxis } from "recharts";
import {
    ChartConfig,
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";

export type ChartPoint = {
    date: string;
    labor: number;
    parts: number;
};

const chartConfig = {
    labor: {
        label: "Работы (₽)",
        color: "#10b981",
    },
    parts: {
        label: "Запчасти (₽)",
        color: "#60a5fa",
    },
} satisfies ChartConfig;

export function RevenueLineChart({ data }: { data: ChartPoint[] }) {
    const [activeChart, setActiveChart] = React.useState<"labor" | "parts">("labor");

    const totals = React.useMemo(
        () => ({
            labor: data.reduce((acc, curr) => acc + curr.labor, 0),
            parts: data.reduce((acc, curr) => acc + curr.parts, 0),
        }),
        [data]
    );

    return (
        <div className="lg:col-span-2 bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row items-stretch border-b border-[#1E2530]">
                <div className="flex-1 flex flex-col justify-center gap-1 px-6 py-4">
                    <h2 className="text-sm font-semibold text-zinc-100">
                        Динамика выручки — Интерактивный график
                    </h2>
                    <p className="text-xs text-zinc-500">
                        Наведите курсор на линию для просмотра детализации по дням
                    </p>
                </div>

                <div className="flex border-t sm:border-t-0 border-[#1E2530]">
                    {(["labor", "parts"] as const).map((key) => (
                        <button
                            key={key}
                            type="button"
                            onClick={() => setActiveChart(key)}
                            className={`flex-1 sm:flex-none flex flex-col justify-center gap-1 px-6 py-3.5 text-left border-l border-[#1E2530] transition ${activeChart === key ? "bg-[#171E27]" : "hover:bg-[#141A22]"
                                }`}
                        >
                            <span className="text-[11px] text-zinc-400">
                                {key === "labor" ? "Работы" : "Запчасти"}
                            </span>
                            <span className="text-lg sm:text-xl font-bold text-zinc-100 leading-none">
                                {totals[key].toLocaleString("ru-RU")} ₽
                            </span>
                        </button>
                    ))}
                </div>
            </div>

            <div className="p-4 sm:p-6">
                <ChartContainer config={chartConfig} className="aspect-auto h-[230px] w-full">
                    <LineChart data={data} margin={{ left: 12, right: 12, top: 10 }}>
                        <CartesianGrid vertical={false} stroke="#1E2530" />
                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={8}
                            minTickGap={24}
                            tick={{ fill: "#71717a", fontSize: 11 }}
                        />
                        <ChartTooltip
                            content={
                                <ChartTooltipContent
                                    className="bg-[#0B0E11] border-[#1E2530] text-zinc-100"
                                    nameKey={activeChart}
                                />
                            }
                        />
                        <Line
                            dataKey={activeChart}
                            type="monotone"
                            stroke={`var(--color-${activeChart})`}
                            strokeWidth={2}
                            dot={false}
                            activeDot={{ r: 4, fill: "#10b981" }}
                        />
                    </LineChart>
                </ChartContainer>
            </div>
        </div>
    );
}
