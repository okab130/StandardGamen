import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import {
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  Info,
  Loader2,
  Ban,
  ArrowRight,
} from "lucide-react";

// ステータスバッジのパターン集
const orderStatuses = [
  { value: "draft", label: "下書き", variant: "outline" as const, icon: Clock },
  { value: "pending", label: "承認待ち", variant: "secondary" as const, icon: Clock },
  { value: "approved", label: "承認済", variant: "default" as const, icon: CheckCircle2 },
  { value: "processing", label: "処理中", variant: "secondary" as const, icon: Loader2 },
  { value: "completed", label: "完了", variant: "default" as const, icon: CheckCircle2 },
  { value: "rejected", label: "却下", variant: "destructive" as const, icon: XCircle },
  { value: "cancelled", label: "取消", variant: "outline" as const, icon: Ban },
];

const taskStatuses = [
  { label: "未着手", color: "bg-slate-200 text-slate-700" },
  { label: "進行中", color: "bg-blue-100 text-blue-700" },
  { label: "レビュー中", color: "bg-yellow-100 text-yellow-700" },
  { label: "完了", color: "bg-green-100 text-green-700" },
  { label: "ブロック中", color: "bg-red-100 text-red-700" },
];

const progressItems = [
  { label: "ファイルアップロード", value: 85, color: "default" },
  { label: "データ検証", value: 100, color: "success" },
  { label: "レポート生成", value: 42, color: "default" },
  { label: "メール送信", value: 0, color: "default" },
];

const timelineEvents = [
  {
    id: 1,
    title: "申請受付",
    description: "申請が受け付けられました",
    time: "2025-03-10 09:00",
    status: "done",
  },
  {
    id: 2,
    title: "一次審査",
    description: "担当者による審査が完了しました",
    time: "2025-03-11 14:30",
    status: "done",
  },
  {
    id: 3,
    title: "二次審査",
    description: "管理者による最終審査中です",
    time: "2025-03-12 10:00",
    status: "current",
  },
  {
    id: 4,
    title: "承認・通知",
    description: "申請者へ結果を通知します",
    time: "—",
    status: "pending",
  },
  {
    id: 5,
    title: "処理完了",
    description: "すべての手続きが完了します",
    time: "—",
    status: "pending",
  },
];

export default function StatusPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ステータス・状態表示</h1>
        <p className="text-muted-foreground text-sm mt-1">
          バッジ、プログレス、アラート、タイムラインのデザインパターン
        </p>
      </div>

      <Tabs defaultValue="badges">
        <TabsList>
          <TabsTrigger value="badges">ステータスバッジ</TabsTrigger>
          <TabsTrigger value="progress">プログレス</TabsTrigger>
          <TabsTrigger value="alerts">アラート</TabsTrigger>
          <TabsTrigger value="timeline">タイムライン</TabsTrigger>
        </TabsList>

        {/* バッジ */}
        <TabsContent value="badges" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">注文・申請ステータス</CardTitle>
              <CardDescription>
                shadcn/ui の Badge コンポーネントを使用。variant で色を制御。
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {orderStatuses.map((s) => (
                <div key={s.value} className="flex items-center gap-1.5">
                  <Badge variant={s.variant}>
                    <s.icon className="h-3 w-3 mr-1" />
                    {s.label}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">カスタムカラーバッジ</CardTitle>
              <CardDescription>
                Tailwind クラスで自由に色を設定するパターン。
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-3">
              {taskStatuses.map((s) => (
                <span
                  key={s.label}
                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${s.color}`}
                >
                  {s.label}
                </span>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">テーブル内ステータス表示例</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="rounded-md border overflow-hidden">
                <table className="w-full text-sm">
                  <thead className="bg-muted/50">
                    <tr>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">注文番号</th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">顧客名</th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">金額</th>
                      <th className="text-left px-4 py-2 font-medium text-muted-foreground">ステータス</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {[
                      { no: "ORD-001", name: "田中 太郎", amount: "¥12,000", status: orderStatuses[4] },
                      { no: "ORD-002", name: "鈴木 花子", amount: "¥8,500", status: orderStatuses[2] },
                      { no: "ORD-003", name: "山田 次郎", amount: "¥32,000", status: orderStatuses[1] },
                      { no: "ORD-004", name: "佐藤 三郎", amount: "¥5,200", status: orderStatuses[5] },
                    ].map((row) => (
                      <tr key={row.no}>
                        <td className="px-4 py-2 font-mono">{row.no}</td>
                        <td className="px-4 py-2">{row.name}</td>
                        <td className="px-4 py-2">{row.amount}</td>
                        <td className="px-4 py-2">
                          <Badge variant={row.status.variant}>{row.status.label}</Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* プログレス */}
        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">処理進捗バー</CardTitle>
              <CardDescription>バッチ処理・ファイル操作などの進捗表示</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {progressItems.map((item) => (
                <div key={item.label} className="space-y-1.5">
                  <div className="flex justify-between text-sm">
                    <span className="font-medium">{item.label}</span>
                    <span className="text-muted-foreground">
                      {item.value === 100 ? (
                        <span className="text-green-600 flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5" />完了
                        </span>
                      ) : item.value === 0 ? (
                        <span className="text-muted-foreground">待機中</span>
                      ) : (
                        `${item.value}%`
                      )}
                    </span>
                  </div>
                  <Progress value={item.value} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">ステップ進捗</CardTitle>
              <CardDescription>ウィザード形式の手順進捗表示</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2">
                {["基本情報", "詳細設定", "確認", "完了"].map((step, i) => (
                  <div key={step} className="flex items-center gap-2">
                    <div className="flex flex-col items-center gap-1">
                      <div
                        className={`h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium ${
                          i < 2
                            ? "bg-primary text-primary-foreground"
                            : i === 2
                            ? "bg-primary/20 text-primary border-2 border-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {i < 2 ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
                      </div>
                      <span className="text-xs text-muted-foreground whitespace-nowrap">{step}</span>
                    </div>
                    {i < 3 && <ArrowRight className="h-4 w-4 text-muted-foreground mb-4" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* アラート */}
        <TabsContent value="alerts" className="space-y-4">
          <Alert>
            <Info className="h-4 w-4" />
            <AlertTitle>お知らせ</AlertTitle>
            <AlertDescription>
              システムメンテナンスを2025年3月20日 02:00〜04:00 に実施します。
            </AlertDescription>
          </Alert>
          <Alert variant="destructive">
            <XCircle className="h-4 w-4" />
            <AlertTitle>エラー</AlertTitle>
            <AlertDescription>
              データの保存に失敗しました。入力内容を確認して再度お試しください。
            </AlertDescription>
          </Alert>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">カスタムアラートパターン</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { icon: CheckCircle2, title: "保存完了", msg: "変更内容が正常に保存されました。", cls: "border-green-200 bg-green-50 text-green-800" },
                { icon: AlertTriangle, title: "警告", msg: "未保存の変更があります。ページを離れる前に保存してください。", cls: "border-yellow-200 bg-yellow-50 text-yellow-800" },
                { icon: Info, title: "ヒント", msg: "Ctrl+S でいつでも保存できます。", cls: "border-blue-200 bg-blue-50 text-blue-800" },
              ].map((a) => (
                <div key={a.title} className={`flex gap-3 rounded-md border p-3 ${a.cls}`}>
                  <a.icon className="h-5 w-5 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">{a.title}</p>
                    <p className="text-sm mt-0.5 opacity-90">{a.msg}</p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* タイムライン */}
        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">申請フロータイムライン</CardTitle>
              <CardDescription>申請の進捗をタイムライン形式で表示</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="relative ml-4">
                {timelineEvents.map((event, index) => (
                  <div key={event.id} className="relative flex gap-4 pb-8 last:pb-0">
                    {/* 縦線 */}
                    {index < timelineEvents.length - 1 && (
                      <div
                        className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${
                          event.status === "done" ? "bg-primary" : "bg-border"
                        }`}
                      />
                    )}
                    {/* アイコン */}
                    <div
                      className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                        event.status === "done"
                          ? "bg-primary text-primary-foreground"
                          : event.status === "current"
                          ? "bg-primary/20 border-2 border-primary"
                          : "bg-muted border-2 border-border"
                      }`}
                    >
                      {event.status === "done" ? (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      ) : event.status === "current" ? (
                        <Loader2 className="h-3 w-3 text-primary animate-spin" />
                      ) : (
                        <div className="h-2 w-2 rounded-full bg-muted-foreground/30" />
                      )}
                    </div>
                    {/* コンテンツ */}
                    <div className="flex-1 pt-0.5">
                      <p
                        className={`font-medium text-sm ${
                          event.status === "pending" ? "text-muted-foreground" : ""
                        }`}
                      >
                        {event.title}
                        {event.status === "current" && (
                          <Badge variant="secondary" className="ml-2 text-xs">
                            現在
                          </Badge>
                        )}
                      </p>
                      <p className="text-sm text-muted-foreground mt-0.5">
                        {event.description}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {event.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
