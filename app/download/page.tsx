"use client";

import { useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Download,
  FileText,
  FileSpreadsheet,
  FileArchive,
  CheckCircle2,
  Search,
} from "lucide-react";

interface DownloadFile {
  id: string;
  name: string;
  type: "xlsx" | "csv" | "pdf" | "zip";
  size: string;
  updatedAt: string;
  category: string;
}

const files: DownloadFile[] = [
  { id: "1", name: "月次売上レポート_2025-03.xlsx", type: "xlsx", size: "1.2 MB", updatedAt: "2025-03-14", category: "レポート" },
  { id: "2", name: "ユーザーマスタ.csv", type: "csv", size: "340 KB", updatedAt: "2025-03-12", category: "マスタ" },
  { id: "3", name: "請求書_2025-02.pdf", type: "pdf", size: "256 KB", updatedAt: "2025-03-01", category: "帳票" },
  { id: "4", name: "システムログ_2025-03.zip", type: "zip", size: "8.4 MB", updatedAt: "2025-03-14", category: "ログ" },
  { id: "5", name: "商品マスタ.csv", type: "csv", size: "2.1 MB", updatedAt: "2025-03-10", category: "マスタ" },
  { id: "6", name: "週次集計レポート.xlsx", type: "xlsx", size: "640 KB", updatedAt: "2025-03-13", category: "レポート" },
  { id: "7", name: "バックアップ_20250314.zip", type: "zip", size: "52 MB", updatedAt: "2025-03-14", category: "バックアップ" },
  { id: "8", name: "売上明細_2025-Q1.xlsx", type: "xlsx", size: "3.8 MB", updatedAt: "2025-03-14", category: "レポート" },
];

function getIcon(type: DownloadFile["type"]) {
  switch (type) {
    case "xlsx":
    case "csv":
      return <FileSpreadsheet className="h-4 w-4 text-green-600" />;
    case "zip":
      return <FileArchive className="h-4 w-4 text-yellow-600" />;
    default:
      return <FileText className="h-4 w-4 text-red-500" />;
  }
}

type DownloadStatus = "idle" | "downloading" | "done";

export default function DownloadPage() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [downloadStatus, setDownloadStatus] = useState<Record<string, DownloadStatus>>({});
  const [progress, setProgress] = useState<Record<string, number>>({});
  const [bulkStatus, setBulkStatus] = useState<"idle" | "downloading" | "done">("idle");
  const [bulkProgress, setBulkProgress] = useState(0);
  const intervals = useRef<Record<string, ReturnType<typeof setInterval>>>({});

  const categories = ["all", ...Array.from(new Set(files.map((f) => f.category)))];

  const filtered = files.filter((f) => {
    const matchSearch = f.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = categoryFilter === "all" || f.category === categoryFilter;
    return matchSearch && matchCat;
  });

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set());
    else setSelected(new Set(filtered.map((f) => f.id)));
  };

  const simulateDownload = (id: string) => {
    setDownloadStatus((prev) => ({ ...prev, [id]: "downloading" }));
    setProgress((prev) => ({ ...prev, [id]: 0 }));
    let p = 0;
    intervals.current[id] = setInterval(() => {
      p += Math.random() * 25;
      if (p >= 100) {
        p = 100;
        clearInterval(intervals.current[id]);
        setProgress((prev) => ({ ...prev, [id]: 100 }));
        setDownloadStatus((prev) => ({ ...prev, [id]: "done" }));
      } else {
        setProgress((prev) => ({ ...prev, [id]: Math.round(p) }));
      }
    }, 200);
  };

  const simulateBulkDownload = () => {
    setBulkStatus("downloading");
    setBulkProgress(0);
    let p = 0;
    const iv = setInterval(() => {
      p += Math.random() * 15;
      if (p >= 100) {
        p = 100;
        clearInterval(iv);
        setBulkProgress(100);
        setBulkStatus("done");
      } else {
        setBulkProgress(Math.round(p));
      }
    }, 150);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ダウンロード</h1>
        <p className="text-muted-foreground text-sm mt-1">
          ファイルの選択・一括ダウンロード
        </p>
      </div>

      {/* 検索・フィルタ */}
      <div className="flex flex-wrap gap-3">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="ファイル名で検索"
            className="pl-8"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Select value={categoryFilter} onValueChange={(v) => { if (v !== null) setCategoryFilter(v); }}>
          <SelectTrigger className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {categories.map((c) => (
              <SelectItem key={c} value={c}>
                {c === "all" ? "すべてのカテゴリ" : c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* 一括ダウンロードバー */}
      {selected.size > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="py-3 flex items-center gap-4">
            <span className="text-sm font-medium">
              {selected.size} 件選択中
            </span>
            {bulkStatus === "idle" && (
              <Button size="sm" onClick={simulateBulkDownload}>
                <Download className="h-4 w-4 mr-1" />
                一括ダウンロード
              </Button>
            )}
            {bulkStatus === "downloading" && (
              <div className="flex items-center gap-3 flex-1">
                <Progress value={bulkProgress} className="flex-1 h-2" />
                <span className="text-sm text-muted-foreground w-10">
                  {bulkProgress}%
                </span>
              </div>
            )}
            {bulkStatus === "done" && (
              <Alert className="border-green-200 bg-green-50 py-2 flex-1">
                <CheckCircle2 className="h-4 w-4 text-green-600" />
                <AlertDescription className="text-green-700 text-sm">
                  ダウンロードが完了しました
                </AlertDescription>
              </Alert>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => { setSelected(new Set()); setBulkStatus("idle"); setBulkProgress(0); }}
            >
              選択解除
            </Button>
          </CardContent>
        </Card>
      )}

      {/* ファイル一覧 */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base">ファイル一覧</CardTitle>
          <CardDescription>{filtered.length} 件</CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-10">
                  <Checkbox
                    checked={selected.size === filtered.length && filtered.length > 0}
                    onCheckedChange={toggleAll}
                    aria-label="すべて選択"
                  />
                </TableHead>
                <TableHead>ファイル名</TableHead>
                <TableHead className="w-28">カテゴリ</TableHead>
                <TableHead className="w-24">サイズ</TableHead>
                <TableHead className="w-32">更新日</TableHead>
                <TableHead className="w-44 text-right">操作</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filtered.map((file) => {
                const status = downloadStatus[file.id] ?? "idle";
                const prog = progress[file.id] ?? 0;
                return (
                  <TableRow key={file.id} className={selected.has(file.id) ? "bg-muted/30" : ""}>
                    <TableCell>
                      <Checkbox
                        checked={selected.has(file.id)}
                        onCheckedChange={() => toggleSelect(file.id)}
                        aria-label={file.name}
                      />
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {getIcon(file.type)}
                        <span className="text-sm font-medium">{file.name}</span>
                        <Badge variant="outline" className="text-xs uppercase">
                          {file.type}
                        </Badge>
                      </div>
                      {status === "downloading" && (
                        <Progress value={prog} className="h-1 mt-1.5" />
                      )}
                      {status === "done" && (
                        <p className="text-xs text-green-600 mt-1 flex items-center gap-1">
                          <CheckCircle2 className="h-3 w-3" />完了
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="secondary" className="text-xs">
                        {file.category}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">{file.size}</TableCell>
                    <TableCell className="text-sm text-muted-foreground">{file.updatedAt}</TableCell>
                    <TableCell className="text-right">
                      <Button
                        variant={status === "done" ? "outline" : "default"}
                        size="sm"
                        onClick={() => simulateDownload(file.id)}
                        disabled={status === "downloading"}
                      >
                        <Download className="h-3.5 w-3.5 mr-1" />
                        {status === "downloading"
                          ? `${prog}%`
                          : status === "done"
                          ? "再DL"
                          : "ダウンロード"}
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
