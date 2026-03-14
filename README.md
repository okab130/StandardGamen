# 画面設計標準 — React + shadcn/ui + Tailwind CSS

Next.js (App Router) + TypeScript + shadcn/ui + Tailwind CSS を使用した画面設計標準のサンプル実装です。

## 🚀 起動方法

```bash
npm install
npm run dev
```

ブラウザで http://localhost:3000 を開いてください。

---

## 📋 画面一覧

| ルート | 画面名 | 説明 |
|--------|--------|------|
| `/` | ダッシュボード | KPIカード、グラフ、通知、タスク進捗 |
| `/master` | マスタ一覧・検索 | テーブル + フィルタ + ページネーション + 削除確認ダイアログ |
| `/master/new` | マスタ新規登録 | フォーム（バリデーション付き） |
| `/master/[id]` | マスタ編集 | フォーム（既存データ編集） |
| `/status` | ステータス・状態表示 | バッジ、プログレス、アラート、タイムライン |
| `/files` | ファイル管理 | フォルダツリー、ファイル一覧、検索 |
| `/download` | ダウンロード | ファイル選択、個別/一括ダウンロード、進捗表示 |

---

## 🖥 各画面の詳細説明

### ダッシュボード（`/`）

システム全体の概況を一覧表示する画面です。

**構成要素**

| エリア | コンポーネント | 内容 |
|--------|--------------|------|
| KPIカード | `Card` × 4列 | 数値指標と前月比トレンド |
| 月次グラフ | `ChartContainer` + `BarChart` | 売上実績と目標の比較 |
| 通知リスト | アイコン + テキスト | error/warning/success/info の4種類 |
| 日次グラフ | `ChartContainer` + `LineChart` | 折れ線グラフ |
| タスク進捗 | `Progress` + `Badge` | 各タスクの進捗率とステータス |

**実装ポイント**

- `"use client"` 必須（recharts はブラウザ専用ライブラリ）
- KPIカードのトレンドは `text-green-600` / `text-red-500` で色分け
- グラフは `ChartContainer` で囲み、`chartConfig` でカラーを一元定義

```tsx
const chartConfig = {
  売上: { label: "売上", color: "hsl(var(--chart-1))" },
  目標: { label: "目標", color: "hsl(var(--chart-2))" },
};

<ChartContainer config={chartConfig} className="h-52 w-full">
  <BarChart data={data}>
    <Bar dataKey="売上" fill="var(--color-売上)" radius={[4, 4, 0, 0]} />
  </BarChart>
</ChartContainer>
```

---

### マスタ一覧・検索（`/master`）

マスタデータの検索・一覧表示・操作を行う画面です。

**構成要素**

```
[新規登録ボタン]
┌─ 検索条件 Card ──────────────────────────────┐
│  [🔍 テキスト検索] [カテゴリSelect] [ステータスSelect] │
└──────────────────────────────────────────────┘
┌─ データテーブル ──────────────────────────────┐
│  コード | 名称 | カテゴリ | ステータス | 更新日 | 操作 │
│  ...                              [✏️][🗑️] │
└──────────────────────────────────────────────┘
[N件中 X〜Y件] [< 1/3 >]
[削除確認 Dialog]
```

**実装ポイント**

- 検索・フィルタ変更時は `setPage(1)` でページを1に戻す
- 削除ボタンは `Dialog` で確認を必須とする（即削除禁止）
- ページネーションは `ChevronLeft/Right` + `Button variant="outline" size="icon"`
- 空データは `<TableCell colSpan={6}>` でメッセージ表示

```tsx
// 削除確認Dialogパターン
<Dialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>削除の確認</DialogTitle>
      <DialogDescription>「{target?.name}」を削除します。この操作は取り消せません。</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <Button variant="outline" onClick={() => setDeleteTarget(null)}>キャンセル</Button>
      <Button variant="destructive" onClick={handleDelete}>削除する</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

---

### マスタ登録・編集フォーム（`/master/new`, `/master/[id]`）

react-hook-form + zod によるバリデーション付きフォーム画面です。

**構成要素**

```
[← 戻る] マスタ新規登録 / マスタ編集  [ID: xxx]
┌─ 基本情報 Card ──┐
│  コード*  | 表示順 │
│  名称*           │
│  カテゴリ*       │
│  説明（任意）    │
└──────────────────┘
┌─ 設定 Card ──────┐
│  ステータス       │
│  ☑ 公開する      │
└──────────────────┘
[登録する / 保存する] [キャンセル]  ※未保存の変更があります
```

**実装ポイント**

- `react-hook-form` の `register` API を使用（shadcn/ui v4 との互換性のため）
- `Select` / `Checkbox` は `register` 非対応のため `watch` + `setValue` で制御
- 必須項目は `<span className="text-destructive">*</span>` をラベルに追加
- `isDirty` で未保存状態を検知しユーザーに通知
- コードフィールドは編集時 `disabled` にして変更不可

```tsx
const { register, handleSubmit, watch, setValue, formState: { errors, isDirty } } =
  useForm<FormValues>({ resolver: zodResolver(formSchema) });

// Select の値バインディング（register が使えない場合）
<Select
  value={watch("category")}
  onValueChange={(v) => { if (v !== null) setValue("category", v, { shouldDirty: true }); }}
>
```

**バリデーションルール定義（zod）**

```ts
const formSchema = z.object({
  code: z.string().min(1).max(10).regex(/^[A-Z0-9]+$/),
  name: z.string().min(1).max(50),
  category: z.string().min(1),
  description: z.string().max(200).optional(),
  status: z.enum(["active", "inactive", "pending"]),
  isPublic: z.boolean(),
  sortOrder: z.number().int().min(0),
});
```

---

### ステータス・状態表示（`/status`）

バッジ・プログレス・アラート・タイムラインの4パターンを `Tabs` で切り替える参照画面です。

**Tab 1: ステータスバッジ**

shadcn/ui の `Badge` コンポーネントを `variant` で色制御します。

| variant | 色 | 用途 |
|---------|---|------|
| `default` | 黒（プライマリ） | 有効・完了・承認済 |
| `secondary` | グレー | 無効・保留・進行中 |
| `outline` | 枠のみ（白抜き） | 下書き・取消 |
| `destructive` | 赤 | エラー・却下 |

カスタムカラーが必要な場合は Tailwind クラスを直接付与します：

```tsx
// カスタムカラーバッジ（Tailwindクラスで自由に指定）
<span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-blue-100 text-blue-700">
  進行中
</span>
```

**Tab 2: プログレスバー**

```tsx
<Progress value={75} className="h-2" />  // h-2 が標準サイズ
```

ステップ進捗（ウィザード形式）は丸アイコン + `ArrowRight` で構成します。

**Tab 3: アラート**

```tsx
// shadcn/ui 標準
<Alert variant="destructive">
  <XCircle className="h-4 w-4" />
  <AlertTitle>エラー</AlertTitle>
  <AlertDescription>メッセージ</AlertDescription>
</Alert>

// カスタムカラー（success/warning/info）
<div className="flex gap-3 rounded-md border p-3 border-green-200 bg-green-50 text-green-800">
  <CheckCircle2 className="h-5 w-5 shrink-0" />
  <div>
    <p className="font-medium text-sm">保存完了</p>
    <p className="text-sm opacity-90">変更が保存されました</p>
  </div>
</div>
```

**Tab 4: タイムライン**

shadcn/ui にタイムラインコンポーネントはないため、Tailwind で自作します：

```tsx
// 縦線: absolute + border-l でつなぐ
// アイコン: done=primary塗り / current=border+spin / pending=グレー
<div className="relative ml-4">
  {events.map((event, index) => (
    <div className="relative flex gap-4 pb-8 last:pb-0">
      {/* 縦接続線 */}
      <div className="absolute left-[11px] top-6 bottom-0 w-0.5 bg-primary" />
      {/* 状態アイコン */}
      <div className="h-6 w-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
        <CheckCircle2 className="h-3.5 w-3.5" />
      </div>
      <div>{event.title}</div>
    </div>
  ))}
</div>
```

---

### ファイル管理（`/files`）

フォルダツリーとファイル一覧を組み合わせた画面です。

**構成要素**

```
[🔍 ファイル名検索]
┌─ フォルダツリー ─┬─ ファイル詳細 / フォルダ内一覧 ─┐
│  > 📁 プロジェクト │  ファイル名.docx               │
│    📁 設計書       │  ────────────────────────    │
│      📄 基本設計書 │  サイズ: 1.2 MB              │
│    📁 画像素材     │  更新日: 2025-03-01          │
│  > 📁 データ       │  [ダウンロード][プレビュー]    │
└────────────────┴──────────────────────────────┘
```

**実装ポイント**

- ツリーは再帰コンポーネントで構築（`TreeNodeRow` を再帰呼び出し）
- 展開状態は `Set<string>` で管理、`padding-left` を深さに応じて動的計算
- ファイル種別によってアイコンを切り替え（`lucide-react`）
- 検索時はフラット一覧に切り替え（`flattenFiles` でパス付きリストを生成）

```tsx
// 深さに応じたインデント
style={{ paddingLeft: `${depth * 16 + 8}px` }}

// ファイルアイコン切り替え
function getFileIcon(ext?: string) {
  switch (ext) {
    case "png": case "jpg": return <FileImage className="text-purple-500" />;
    case "xlsx": case "csv": return <FileSpreadsheet className="text-green-600" />;
    case "zip": return <FileArchive className="text-yellow-600" />;
    default: return <FileText className="text-blue-500" />;
  }
}
```

---

### ダウンロード（`/download`）

ファイルの選択・個別/一括ダウンロードと進捗表示を行う画面です。

**構成要素**

```
[🔍 ファイル名検索] [カテゴリSelect]
┌─ 一括DL バー（選択時のみ表示）───────────────┐
│  3件選択中  [一括ダウンロード]  [選択解除]      │
│  ████████░░░░░░ 65%                         │
└──────────────────────────────────────────────┘
┌─ ファイル一覧テーブル ────────────────────────┐
│  ☑ | ファイル名 | カテゴリ | サイズ | 更新日 | DL │
│    | ████░ 45% |          |       |       |    │  ← 個別進捗
└──────────────────────────────────────────────┘
```

**実装ポイント**

- チェックボックス全選択は `Set<string>` で管理
- ダウンロード進捗はダミーの `setInterval` でシミュレート（実際は XHR/fetch の progress イベント）
- 一括ダウンロードバーは選択数 > 0 のときのみ表示
- ダウンロード完了後は「再DL」ボタンに変化

```tsx
// 進捗シミュレーション（実際はfetchのprogress eventに置き換え）
const simulate = (id: string) => {
  setStatus((prev) => ({ ...prev, [id]: "downloading" }));
  let p = 0;
  const iv = setInterval(() => {
    p += Math.random() * 25;
    if (p >= 100) {
      clearInterval(iv);
      setStatus((prev) => ({ ...prev, [id]: "done" }));
    }
    setProgress((prev) => ({ ...prev, [id]: Math.min(100, Math.round(p)) }));
  }, 200);
};
```

---

## 🎨 設計方針

### コンポーネント選択ガイド

| 用途 | 使用コンポーネント |
|------|-----------------|
| データ一覧表示 | `Table` + ページネーション（Button + ChevronLeft/Right） |
| 検索・絞り込み | `Input` + `Select` を横並び（Card内） |
| ステータス表示 | `Badge`（variant: default/secondary/outline/destructive） |
| 確認ダイアログ | `Dialog` + DialogFooter（キャンセル・実行ボタン） |
| フォーム入力 | `react-hook-form` + `zod` + shadcn/ui の Input/Select/Checkbox |
| 進捗表示 | `Progress` (h-2 が標準サイズ) |
| 通知・エラー | `Alert` + AlertTitle + AlertDescription |
| タブ切替 | `Tabs` + TabsList + TabsTrigger + TabsContent |
| グラフ | `ChartContainer` + recharts (BarChart/LineChart) |
| ファイルツリー | 再帰コンポーネント（shadcn/ui 標準にはない、自作） |

### カラーシステム

shadcn/ui の CSS 変数をそのまま使用します。`app/globals.css` でテーマカラーを変更できます。

```
--primary      : メインカラー（ボタン、アクティブ状態）
--secondary    : サブカラー（バッジ、薄い背景）
--muted        : 補助テキスト、背景（text-muted-foreground）
--destructive  : 削除・エラー系（赤）
--border       : ボーダー
```

カスタムカラー（success/warning/info）は Tailwind のカラークラスを直接使用します：

```
成功（緑）: bg-green-50 text-green-700 border-green-200
警告（黄）: bg-yellow-50 text-yellow-700 border-yellow-200
情報（青）: bg-blue-50 text-blue-700 border-blue-200
エラー（赤）: bg-red-50 text-red-700 border-red-200（または destructive）
```

### レイアウト構成

```
SidebarProvider
└── AppSidebar（左サイドバー、components/layout/app-sidebar.tsx）
└── div.flex-1
    ├── AppHeader（ヘッダー + パンくずナビ、components/layout/app-header.tsx）
    └── main（p-6 bg-muted/30）
        └── {children}（各ページのコンテンツ）
```

- パンくずナビは URL のパスセグメントから自動生成（`routeLabels` でラベルを定義）
- サイドバーはモバイル時に `Sheet` に切り替わる（shadcn/ui Sidebar 標準機能）

### フォーム設計原則

1. **バリデーションライブラリ**: `react-hook-form` + `zod`
2. **必須項目**: ラベルに `<span className="text-destructive">*</span>` を追加
3. **エラーメッセージ**: フィールド直下に `<p className="text-xs text-destructive">` で表示
4. **説明文**: `<p className="text-xs text-muted-foreground">` でヒントを補足
5. **未保存検知**: `formState.isDirty` で変更を検知しユーザーに通知
6. **Select/Checkbox**: `register` が使えないため `watch` + `setValue` で制御

```tsx
// 基本フォームパターン（shadcn/ui v4 対応版）
const { register, handleSubmit, watch, setValue, formState: { errors, isDirty } } =
  useForm<FormValues>({ resolver: zodResolver(formSchema), defaultValues });

// テキスト入力
<Input {...register("name")} aria-invalid={!!errors.name} />
{errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}

// Select（valueAsNumber など register 非対応の場合）
<Select value={watch("category")} onValueChange={(v) => {
  if (v !== null) setValue("category", v, { shouldDirty: true });
}}>
```

### テーブル設計原則

1. 検索条件は `Card` 内にまとめる
2. 操作列（編集・削除）は右寄せ（`text-right`）
3. 削除は必ず `Dialog` で確認を求める
4. 空データ時は `TableCell colSpan` でメッセージを表示
5. ページネーションは件数表示とセットで配置

```tsx
// 空データ表示パターン
<TableBody>
  {data.length === 0 ? (
    <TableRow>
      <TableCell colSpan={6} className="text-center text-muted-foreground py-12">
        該当するデータがありません
      </TableCell>
    </TableRow>
  ) : (
    data.map((row) => <TableRow key={row.id}>...</TableRow>)
  )}
</TableBody>
```

### ステータスバッジ標準

| ステータス | variant | 用途例 |
|-----------|---------|-------|
| `default` | 黒（濃色） | 有効、完了、承認済 |
| `secondary` | グレー | 無効、保留、進行中 |
| `outline` | 枠のみ | 下書き、取消 |
| `destructive` | 赤 | エラー、却下 |

### ファイル・アイコン対応

```
.xlsx / .csv  → FileSpreadsheet（緑）
.png / .jpg   → FileImage（紫）
.zip / .tar   → FileArchive（黄）
.pdf / .docx  → FileText（赤/青）
その他         → File（グレー）
```

---

## ⚠️ shadcn/ui v4（Base UI）固有の注意事項

このプロジェクトは **shadcn/ui v4**（内部が Radix UI から **Base UI** に移行）を使用しています。
v3 以前とは一部 API が異なります。

### `asChild` → `render` プロップへの変更

Radix UI の `asChild` パターンは廃止され、Base UI の `render` プロップに置き換わっています。

```tsx
// ❌ v3 以前（Radix UI）
<Button asChild>
  <Link href="/master">リンク</Link>
</Button>

// ✅ v4（Base UI）
<Button render={<Link href="/master" />}>
  リンク
</Button>

// SidebarMenuButton も同様
<SidebarMenuButton render={<Link href={item.href} />} isActive={isActive}>
  <Icon />
  <span>ラベル</span>
</SidebarMenuButton>
```

### DropdownMenuTrigger の render プロップ

```tsx
// ❌ v3 以前
<DropdownMenuTrigger asChild>
  <Button>メニュー</Button>
</DropdownMenuTrigger>

// ✅ v4
<DropdownMenuTrigger render={<button className="..." />}>
  <Button>メニュー</Button>
</DropdownMenuTrigger>
```

### `"use client"` の必須ケース

以下は必ず `"use client"` を付けてください：

| ファイル | 理由 |
|---------|------|
| recharts を使うページ | ブラウザ専用ライブラリ |
| `useState` / `useEffect` を使うページ | React フック |
| `useRouter` / `usePathname` を使うページ | Next.js クライアントフック |
| フォーム画面（react-hook-form） | ブラウザイベント使用 |

### Select の onValueChange の null 対応

Base UI の Select は値が未選択のとき `null` を返します。型エラーを防ぐためガード処理を入れてください：

```tsx
// ✅ null ガードを入れる
<Select onValueChange={(v) => { if (v !== null) setState(v); }}>
```

---

## 📁 ディレクトリ構成

```
gamen_std/
├── app/
│   ├── layout.tsx          # ルートレイアウト（SidebarProvider + TooltipProvider）
│   ├── globals.css         # グローバルCSS・テーマ変数
│   ├── page.tsx            # ダッシュボード
│   ├── master/
│   │   ├── page.tsx        # マスタ一覧・検索
│   │   └── [id]/
│   │       └── page.tsx    # マスタ登録・編集
│   ├── status/
│   │   └── page.tsx        # ステータス・状態表示
│   ├── files/
│   │   └── page.tsx        # ファイル管理
│   └── download/
│       └── page.tsx        # ダウンロード
├── components/
│   ├── layout/
│   │   ├── app-sidebar.tsx # サイドバーナビゲーション
│   │   └── app-header.tsx  # ヘッダー + パンくずナビ
│   └── ui/                 # shadcn/ui コンポーネント（自動生成 + 手動追加）
│       └── form.tsx        # react-hook-form ラッパー（手動作成）
├── lib/
│   └── utils.ts            # cn() ユーティリティ
└── hooks/
    └── use-mobile.ts       # モバイル判定フック（サイドバー用）
```

---

## 🛠 技術スタック

| ライブラリ | バージョン | 用途 |
|-----------|-----------|------|
| Next.js | 15 (App Router) | フレームワーク |
| TypeScript | 5.x | 型安全 |
| Tailwind CSS | v4 | ユーティリティCSS |
| shadcn/ui | v4（Base UI） | UIコンポーネント |
| react-hook-form | 7.x | フォーム管理 |
| zod | 3.x | スキーマバリデーション |
| @hookform/resolvers | 3.x | zod ↔ react-hook-form 連携 |
| recharts | 2.x | グラフ描画（shadcn/ui chart 経由） |
| lucide-react | — | アイコン |
