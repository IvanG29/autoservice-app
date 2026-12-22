"use client";

import * as React from "react";
import { Area, AreaChart, CartesianGrid, XAxis } from "recharts";
import {
    ChartConfig,
    ChartContainer,
    ChartLegend,
    ChartLegendContent,
    ChartTooltip,
    ChartTooltipContent,
} from "@/components/ui/chart";

export type ReportChartPoint = {
    date: string;
    labor: number;
    parts: number;
};

const chartConfig = {
    labor: {
        label: "Работы мастеров (₽)",
        color: "#60a5fa", // Светло-голубой градиент (верхняя волна)
    },
    parts: {
        label: "Продажа запчастей (₽)",
        color: "#2563eb", // Насыщенный синий градиент (нижняя волна)
    },
} satisfies ChartConfig;

export function ReportsLineChart({ data }: { data: ReportChartPoint[] }) {
    const [timeRange, setTimeRange] = React.useState<"30d" | "14d" | "7d">("30d");

    const filteredData = React.useMemo(() => {
        if (timeRange === "7d") return data.slice(-7);
        if (timeRange === "14d") return data.slice(-14);
        return data;
    }, [data, timeRange]);

    return (
        <div className="bg-[#11161D] border border-[#1E2530] rounded-xl overflow-hidden">
            {/* Шапка графика с фильтром периода */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#1E2530] px-6 py-4">
                <div>
                    <h2 className="text-base font-semibold text-zinc-100">
                        Динамика выручки автосервиса (Area Chart)
                    </h2>
                    <p className="text-xs text-zinc-500 mt-0.5">
                        Сравнение поступлений от работ и продажи запчастей за выбранный период
                    </p>
                </div>

                <select
                    value={timeRange}
                    onChange={(e) => setTimeRange(e.target.value as "30d" | "14d" | "7d")}
                    className="px-3 py-1.5 rounded-lg bg-[#0B0E11] border border-[#1E2530] text-xs text-zinc-200 focus:outline-none focus:border-blue-500 self-start sm:self-auto"
                >
                    <option value="30d">Последние 30 дней</option>
                    <option value="14d">Последние 14 дней</option>
                    <option value="7d">Последние 7 дней</option>
                </select>
            </div>

            {/* Тело графика с двойным градиентом */}
            <div className="p-4 sm:p-6">
                <ChartContainer config={chartConfig} className="aspect-auto h-[260px] w-full">
                    <AreaChart data={filteredData} margin={{ left: 12, right: 12, top: 10 }}>
                        <defs>
                            <linearGradient id="fillLabor" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--color-labor)" stopOpacity={0.65} />
                                <stop offset="95%" stopColor="var(--color-labor)" stopOpacity={0.02} />
                            </linearGradient>
                            <linearGradient id="fillParts" x1="0" y1="0" x2="0" y2="1">
                                <stop offset="5%" stopColor="var(--color-parts)" stopOpacity={0.75} />
                                <stop offset="95%" stopColor="var(--color-parts)" stopOpacity={0.05} />
                            </linearGradient>
                        </defs>

                        <CartesianGrid vertical={false} stroke="#1E2530" />

                        <XAxis
                            dataKey="date"
                            tickLine={false}
                            axisLine={false}
                            tickMargin={10}
                            minTickGap={24}
                            tick={{ fill: "#71717a", fontSize: 11 }}
                        />

                        <ChartTooltip
                            cursor={{ stroke: "#2D3748", strokeWidth: 1 }}
                            content={
                                <ChartTooltipContent
                                    className="bg-[#0B0E11] border-[#1E2530] text-zinc-100"
                                    indicator="dot"
                                />
                            }
                        />

                        <Area
                            dataKey="parts"
                            type="natural"
                            fill="url(#fillParts)"
                            stroke="var(--color-parts)"
                            strokeWidth={2}
                            stackId="a"
                        />
                        <Area
                            dataKey="labor"
                            type="natural"
                            fill="url(#fillLabor)"
                            stroke="var(--color-labor)"
                            strokeWidth={2}
                            stackId="a"
                        />

                        <ChartLegend
                            content={<ChartLegendContent className="text-zinc-400 text-xs pt-3" />}
                        />
                    </AreaChart>
                </ChartContainer>
            </div>
        </div>
    );
}
