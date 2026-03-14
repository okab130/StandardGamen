"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  LineChart,
  Line,
  ResponsiveContainer,
} from "recharts";
import {
  Users,
  TrendingUp,
  ShoppingCart,
  AlertTriangle,
  CheckCircle2,
  Clock,
} from "lucide-react";

const kpiData = [
  {
    title: "総ユーザー数",
    value: "1,284",
    change: "+12%",
    trend: "up",
    icon: Users,
    description: "先月比",
  },
  {
    title: "今月の売上",
    value: "¥4,560,000",
    change: "+8.2%",
    trend: "up",
    icon: TrendingUp,
    description: "先月比",
  },
  {
    title: "注文数",
    value: "342",
    change: "-3%",
    trend: "down",
    icon: ShoppingCart,
    description: "先月比",
  },
  {
    title: "未対応件数",
    value: "18",
    change: "+5件",
    trend: "down",
    icon: AlertTriangle,
    description: "要対応",
  },
];

const monthlyData = [
  { month: "10月", 売上: 3200000, 目標: 3500000 },
  { month: "11月", 売上: 3800000, 目標: 3500000 },
  { month: "12月", 売上: 4100000, 目標: 4000000 },
  { month: "1月", 売上: 3600000, 目標: 4000000 },
  { month: "2月", 売上: 4200000, 目標: 4200000 },
  { month: "3月", 売上: 4560000, 目標: 4500000 },
];

const dailyUsers = [
  { day: "月", users: 120 },
  { day: "火", users: 145 },
  { day: "水", users: 132 },
  { day: "木", users: 168 },
  { day: "金", users: 189 },
  { day: "土", users: 95 },
  { day: "日", users: 78 },
];

const notifications = [
  { id: 1, type: "error", message: "サーバーエラーが発生しました", time: "5分前" },
  { id: 2, type: "warning", message: "ディスク容量が80%を超えました", time: "1時間前" },
  { id: 3, type: "success", message: "バックアップが正常に完了しました", time: "2時間前" },
  { id: 4, type: "info", message: "月次レポートが生成されました", time: "3時間前" },
  { id: 5, type: "success", message: "ユーザー同期が完了しました", time: "昨日" },
];

const tasks = [
  { label: "データ移行", progress: 75, status: "進行中" },
  { label: "テスト実行", progress: 100, status: "完了" },
  { label: "ドキュメント整備", progress: 40, status: "進行中" },
  { label: "セキュリティ監査", progress: 10, status: "未着手" },
];

const chartConfig = {
  売上: { label: "売上", color: "hsl(var(--chart-1))" },
  目標: { label: "目標", color: "hsl(var(--chart-2))" },
  users: { label: "ユーザー数", color: "hsl(var(--chart-1))" },
};

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ダッシュボード</h1>
        <p className="text-muted-foreground text-sm mt-1">
          システム全体の概況を確認できます
        </p>
      </div>

      {/* KPI カード */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {kpiData.map((kpi) => (
          <Card key={kpi.title}>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground">
                {kpi.title}
              </CardTitle>
              <kpi.icon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{kpi.value}</div>
              <p className="text-xs text-muted-foreground mt-1">
                <span
                  className={
                    kpi.trend === "up" ? "text-green-600" : "text-red-500"
                  }
                >
                  {kpi.change}
                </span>{" "}
                {kpi.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 月次売上グラフ */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">月次売上推移</CardTitle>
            <CardDescription>直近6ヶ月の売上と目標の比較</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-52 w-full">
              <BarChart data={monthlyData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="month"
                  tickLine={false}
                  axisLine={false}
                  tickMargin={8}
                  tick={{ fontSize: 12 }}
                />
                <YAxis
                  tickFormatter={(v) => `${(v / 10000).toFixed(0)}万`}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fontSize: 11 }}
                />
                <ChartTooltip
                  content={
                    <ChartTooltipContent
                      formatter={(v) =>
                        `¥${Number(v).toLocaleString()}`
                      }
                    />
                  }
                />
                <Bar dataKey="売上" fill="var(--color-売上)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="目標" fill="var(--color-目標)" radius={[4, 4, 0, 0]} opacity={0.4} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* 通知 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">最新通知</CardTitle>
            <CardDescription>直近のシステム通知</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {notifications.map((n) => (
              <div key={n.id} className="flex items-start gap-2 text-sm">
                {n.type === "error" && (
                  <AlertTriangle className="h-4 w-4 text-red-500 mt-0.5 shrink-0" />
                )}
                {n.type === "warning" && (
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                )}
                {n.type === "success" && (
                  <CheckCircle2 className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                )}
                {n.type === "info" && (
                  <Clock className="h-4 w-4 text-blue-500 mt-0.5 shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <p className="leading-snug">{n.message}</p>
                  <p className="text-muted-foreground text-xs">{n.time}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* 日次ユーザー数 */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">今週のアクセス数</CardTitle>
            <CardDescription>日別ユーザー数</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-36 w-full">
              <LineChart data={dailyUsers}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 12 }} />
                <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 11 }} />
                <ChartTooltip content={<ChartTooltipContent />} />
                <Line
                  type="monotone"
                  dataKey="users"
                  stroke="var(--color-users)"
                  strokeWidth={2}
                  dot={{ r: 3 }}
                />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        {/* タスク進捗 */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">プロジェクト進捗</CardTitle>
            <CardDescription>各タスクの進捗状況</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {tasks.map((task) => (
              <div key={task.label} className="space-y-1">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium">{task.label}</span>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={
                        task.status === "完了"
                          ? "default"
                          : task.status === "進行中"
                          ? "secondary"
                          : "outline"
                      }
                      className="text-xs"
                    >
                      {task.status}
                    </Badge>
                    <span className="text-muted-foreground w-8 text-right">
                      {task.progress}%
                    </span>
                  </div>
                </div>
                <Progress value={task.progress} className="h-2" />
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
