"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import {
  Folder,
  FolderOpen,
  File,
  FileText,
  FileImage,
  FileArchive,
  FileSpreadsheet,
  ChevronRight,
  Search,
  Upload,
  MoreHorizontal,
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TreeNode {
  id: string;
  name: string;
  type: "folder" | "file";
  ext?: string;
  size?: string;
  updatedAt?: string;
  children?: TreeNode[];
}

const fileTree: TreeNode[] = [
  {
    id: "1",
    name: "プロジェクト資料",
    type: "folder",
    children: [
      {
        id: "1-1",
        name: "設計書",
        type: "folder",
        children: [
          { id: "1-1-1", name: "基本設計書.docx", type: "file", ext: "docx", size: "1.2 MB", updatedAt: "2025-03-01" },
          { id: "1-1-2", name: "詳細設計書.docx", type: "file", ext: "docx", size: "3.4 MB", updatedAt: "2025-03-05" },
        ],
      },
      {
        id: "1-2",
        name: "画像素材",
        type: "folder",
        children: [
          { id: "1-2-1", name: "logo.png", type: "file", ext: "png", size: "256 KB", updatedAt: "2025-02-15" },
          { id: "1-2-2", name: "banner.jpg", type: "file", ext: "jpg", size: "512 KB", updatedAt: "2025-02-20" },
        ],
      },
      { id: "1-3", name: "議事録_2025-03.xlsx", type: "file", ext: "xlsx", size: "88 KB", updatedAt: "2025-03-10" },
    ],
  },
  {
    id: "2",
    name: "データ",
    type: "folder",
    children: [
      { id: "2-1", name: "マスタデータ.csv", type: "file", ext: "csv", size: "2.1 MB", updatedAt: "2025-03-12" },
      { id: "2-2", name: "バックアップ.zip", type: "file", ext: "zip", size: "15 MB", updatedAt: "2025-03-01" },
    ],
  },
  { id: "3", name: "README.md", type: "file", ext: "md", size: "4 KB", updatedAt: "2025-01-10" },
];

function getFileIcon(ext?: string) {
  switch (ext) {
    case "png":
    case "jpg":
    case "jpeg":
    case "gif":
      return <FileImage className="h-4 w-4 text-purple-500 shrink-0" />;
    case "xlsx":
    case "csv":
      return <FileSpreadsheet className="h-4 w-4 text-green-600 shrink-0" />;
    case "zip":
    case "tar":
      return <FileArchive className="h-4 w-4 text-yellow-600 shrink-0" />;
    case "docx":
    case "md":
    case "txt":
      return <FileText className="h-4 w-4 text-blue-500 shrink-0" />;
    default:
      return <File className="h-4 w-4 text-muted-foreground shrink-0" />;
  }
}

function TreeNodeRow({
  node,
  depth = 0,
  expandedIds,
  onToggle,
  onSelect,
  selectedId,
}: {
  node: TreeNode;
  depth?: number;
  expandedIds: Set<string>;
  onToggle: (id: string) => void;
  onSelect: (node: TreeNode) => void;
  selectedId: string | null;
}) {
  const isExpanded = expandedIds.has(node.id);
  const isSelected = selectedId === node.id;

  return (
    <>
      <button
        className={`flex w-full items-center gap-1.5 rounded-md px-2 py-1 text-sm hover:bg-muted/60 text-left ${
          isSelected ? "bg-muted font-medium" : ""
        }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => {
          onSelect(node);
          if (node.type === "folder") onToggle(node.id);
        }}
      >
        {node.type === "folder" ? (
          <>
            <ChevronRight
              className={`h-3.5 w-3.5 text-muted-foreground transition-transform shrink-0 ${
                isExpanded ? "rotate-90" : ""
              }`}
            />
            {isExpanded ? (
              <FolderOpen className="h-4 w-4 text-yellow-500 shrink-0" />
            ) : (
              <Folder className="h-4 w-4 text-yellow-500 shrink-0" />
            )}
          </>
        ) : (
          <>
            <span className="w-3.5 shrink-0" />
            {getFileIcon(node.ext)}
          </>
        )}
        <span className="truncate">{node.name}</span>
      </button>
      {node.type === "folder" && isExpanded && node.children?.map((child) => (
        <TreeNodeRow
          key={child.id}
          node={child}
          depth={depth + 1}
          expandedIds={expandedIds}
          onToggle={onToggle}
          onSelect={onSelect}
          selectedId={selectedId}
        />
      ))}
    </>
  );
}

function flattenFiles(nodes: TreeNode[], path = ""): (TreeNode & { path: string })[] {
  const result: (TreeNode & { path: string })[] = [];
  for (const node of nodes) {
    const fullPath = path ? `${path}/${node.name}` : node.name;
    if (node.type === "file") {
      result.push({ ...node, path: fullPath });
    } else if (node.children) {
      result.push(...flattenFiles(node.children, fullPath));
    }
  }
  return result;
}

export default function FilesPage() {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(new Set(["1"]));
  const [selectedNode, setSelectedNode] = useState<TreeNode | null>(null);
  const [search, setSearch] = useState("");

  const allFiles = flattenFiles(fileTree);
  const filteredFiles = search
    ? allFiles.filter((f) => f.name.toLowerCase().includes(search.toLowerCase()))
    : null;

  const toggle = (id: string) => {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">ファイル管理</h1>
          <p className="text-muted-foreground text-sm mt-1">
            フォルダ・ファイルの表示パターン
          </p>
        </div>
        <Button variant="outline">
          <Upload className="h-4 w-4 mr-1" />
          アップロード
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          className="pl-8"
          placeholder="ファイル名で検索..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {search ? (
        /* 検索結果 */
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm text-muted-foreground">
              検索結果 — {filteredFiles?.length ?? 0} 件
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="divide-y">
              {filteredFiles?.length === 0 ? (
                <p className="text-center text-muted-foreground py-8 text-sm">
                  該当するファイルがありません
                </p>
              ) : (
                filteredFiles?.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center gap-3 px-4 py-2.5 hover:bg-muted/50 text-sm"
                  >
                    {getFileIcon(f.ext)}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{f.name}</p>
                      <p className="text-xs text-muted-foreground truncate">{f.path}</p>
                    </div>
                    <span className="text-xs text-muted-foreground">{f.size}</span>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      ) : (
        /* ツリービュー + 詳細 */
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <Card className="lg:col-span-1">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">フォルダツリー</CardTitle>
            </CardHeader>
            <CardContent className="p-2">
              {fileTree.map((node) => (
                <TreeNodeRow
                  key={node.id}
                  node={node}
                  expandedIds={expandedIds}
                  onToggle={toggle}
                  onSelect={setSelectedNode}
                  selectedId={selectedNode?.id ?? null}
                />
              ))}
            </CardContent>
          </Card>

          <Card className="lg:col-span-2">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">
                {selectedNode
                  ? selectedNode.type === "folder"
                    ? `📁 ${selectedNode.name}`
                    : `📄 ${selectedNode.name}`
                  : "ファイル一覧"}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {!selectedNode || selectedNode.type === "file" ? (
                /* ファイル詳細 or 全ファイル一覧 */
                selectedNode?.type === "file" ? (
                  <div className="space-y-3 text-sm">
                    <div className="flex items-center gap-3">
                      {getFileIcon(selectedNode.ext)}
                      <span className="font-medium text-base">{selectedNode.name}</span>
                      <Badge variant="outline" className="text-xs uppercase">
                        {selectedNode.ext}
                      </Badge>
                    </div>
                    <Separator />
                    <div className="grid grid-cols-2 gap-2 text-muted-foreground">
                      <span>ファイルサイズ</span>
                      <span className="text-foreground">{selectedNode.size}</span>
                      <span>更新日</span>
                      <span className="text-foreground">{selectedNode.updatedAt}</span>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button size="sm">ダウンロード</Button>
                      <Button size="sm" variant="outline">プレビュー</Button>
                    </div>
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    左のツリーからフォルダまたはファイルを選択してください
                  </p>
                )
              ) : (
                /* フォルダ内ファイル一覧 */
                <div className="divide-y">
                  {selectedNode.children?.map((child) => (
                    <div
                      key={child.id}
                      className="flex items-center gap-3 py-2.5 hover:bg-muted/30 rounded-md px-2 -mx-2 cursor-pointer"
                      onClick={() => setSelectedNode(child)}
                    >
                      {child.type === "folder" ? (
                        <Folder className="h-4 w-4 text-yellow-500 shrink-0" />
                      ) : (
                        getFileIcon(child.ext)
                      )}
                      <span className="flex-1 text-sm">{child.name}</span>
                      {child.size && (
                        <span className="text-xs text-muted-foreground">{child.size}</span>
                      )}
                      {child.updatedAt && (
                        <span className="text-xs text-muted-foreground">{child.updatedAt}</span>
                      )}
                      <DropdownMenu>
                        <DropdownMenuTrigger>
                          <Button variant="ghost" size="icon" className="h-6 w-6" type="button">
                            <MoreHorizontal className="h-3.5 w-3.5" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem>ダウンロード</DropdownMenuItem>
                          <DropdownMenuItem>名前の変更</DropdownMenuItem>
                          <DropdownMenuItem className="text-destructive">削除</DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
