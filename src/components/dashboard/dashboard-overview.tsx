"use client";

import { motion } from "framer-motion";
import {
  Activity,
  Flame,
  Droplets,
  Target,
  TrendingUp,
  HeartPulse,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";
import type { DashboardStats, Symptom } from "@/types";
import { formatDate } from "@/lib/utils";

interface DashboardOverviewProps {
  stats: DashboardStats;
  recentSymptoms: Symptom[];
}

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

export function DashboardOverview({ stats, recentSymptoms }: DashboardOverviewProps) {
  const statCards = [
    {
      title: "Wellness Score",
      value: `${stats.wellnessScore}`,
      suffix: "/100",
      icon: Activity,
      gradient: "from-emerald-glow to-cyan-glow",
      glowClass: "glow-emerald",
    },
    {
      title: "Calories Today",
      value: stats.dailyCalories.toLocaleString(),
      suffix: " kcal",
      icon: Flame,
      gradient: "from-orange-400 to-red-400",
      glowClass: "",
    },
    {
      title: "Water Intake",
      value: `${stats.waterIntake}`,
      suffix: " glasses",
      icon: Droplets,
      gradient: "from-cyan-glow to-blue-400",
      glowClass: "glow-cyan",
    },
    {
      title: "Habit Completion",
      value: `${stats.habitCompletion}`,
      suffix: "%",
      icon: Target,
      gradient: "from-purple-glow to-pink-400",
      glowClass: "glow-purple",
    },
  ];

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-6"
    >
      {/* Page title */}
      <motion.div variants={itemVariants}>
        <h1 className="text-2xl font-bold">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm mt-1">
          Your wellness snapshot for today
        </p>
      </motion.div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((card) => (
          <motion.div
            key={card.title}
            variants={itemVariants}
            className={`glass-card rounded-2xl p-5 ${card.glowClass} transition-all hover:scale-[1.02] duration-300`}
          >
            <div className="flex items-start justify-between">
              <div>
                <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider">
                  {card.title}
                </p>
                <p className="text-3xl font-bold mt-2">
                  {card.value}
                  <span className="text-base font-normal text-muted-foreground">
                    {card.suffix}
                  </span>
                </p>
              </div>
              <div
                className={`w-10 h-10 rounded-xl bg-gradient-to-br ${card.gradient} flex items-center justify-center`}
              >
                <card.icon className="h-5 w-5 text-white" />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Progress Chart */}
        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="h-5 w-5 text-emerald-glow" />
            <h3 className="font-semibold">Weekly Progress</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats.weeklyData}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop
                      offset="5%"
                      stopColor="oklch(0.765 0.177 163.223)"
                      stopOpacity={0.3}
                    />
                    <stop
                      offset="95%"
                      stopColor="oklch(0.765 0.177 163.223)"
                      stopOpacity={0}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                <XAxis
                  dataKey="day"
                  stroke="oklch(0.65 0 0)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="oklch(0.65 0 0)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.17 0.008 285)",
                    border: "1px solid oklch(1 0 0 / 10%)",
                    borderRadius: "12px",
                    color: "oklch(0.94 0.005 285)",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="score"
                  stroke="oklch(0.765 0.177 163.223)"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorScore)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Habit Completion Bar Chart */}
        <motion.div
          variants={itemVariants}
          className="glass-card rounded-2xl p-6"
        >
          <div className="flex items-center gap-2 mb-4">
            <Target className="h-5 w-5 text-purple-glow" />
            <h3 className="font-semibold">Habit Completion (7 Days)</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="oklch(1 0 0 / 5%)" />
                <XAxis
                  dataKey="day"
                  stroke="oklch(0.65 0 0)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="oklch(0.65 0 0)"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "oklch(0.17 0.008 285)",
                    border: "1px solid oklch(1 0 0 / 10%)",
                    borderRadius: "12px",
                    color: "oklch(0.94 0.005 285)",
                  }}
                />
                <Bar
                  dataKey="habits"
                  fill="oklch(0.627 0.265 303.9)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>

      {/* Recent Symptoms */}
      <motion.div variants={itemVariants} className="glass-card rounded-2xl p-6">
        <div className="flex items-center gap-2 mb-4">
          <HeartPulse className="h-5 w-5 text-red-400" />
          <h3 className="font-semibold">Recent Symptoms</h3>
        </div>
        {recentSymptoms.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-8">
            No symptoms logged yet. Great health! 🎉
          </p>
        ) : (
          <div className="space-y-3">
            {recentSymptoms.map((symptom) => (
              <div
                key={symptom.id}
                className="flex items-center justify-between p-3 rounded-xl bg-background/30 border border-border/20"
              >
                <div>
                  <p className="font-medium text-sm">{symptom.symptom_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {formatDate(symptom.created_at)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      symptom.severity >= 7
                        ? "bg-red-500/20 text-red-400"
                        : symptom.severity >= 4
                        ? "bg-yellow-500/20 text-yellow-400"
                        : "bg-emerald-glow/20 text-emerald-glow"
                    }`}
                  >
                    {symptom.severity}/10
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
