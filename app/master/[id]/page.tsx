"use client";

import { useParams, useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, Save } from "lucide-react";

const formSchema = z.object({
  code: z
    .string()
    .min(1, "コードは必須です")
    .max(10, "コードは10文字以内で入力してください")
    .regex(/^[A-Z0-9]+$/, "大文字英数字のみ使用できます"),
  name: z
    .string()
    .min(1, "名称は必須です")
    .max(50, "名称は50文字以内で入力してください"),
  category: z.string().min(1, "カテゴリを選択してください"),
  description: z.string().max(200, "説明は200文字以内で入力してください").optional(),
  status: z.enum(["active", "inactive", "pending"]),
  isPublic: z.boolean(),
  sortOrder: z.number().int().min(0, "0以上の値を入力してください"),
});

type FormValues = z.infer<typeof formSchema>;

const defaultValues: FormValues = {
  code: "",
  name: "",
  category: "",
  description: "",
  status: "active",
  isPublic: true,
  sortOrder: 0,
};

const sampleData: Record<string, FormValues> = {
  "1": {
    code: "CD0001",
    name: "マスタ項目 1",
    category: "カテゴリA",
    description: "サンプルの説明文です。",
    status: "active",
    isPublic: true,
    sortOrder: 1,
  },
};

export default function MasterEditPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isNew = id === "new";

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isDirty },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: isNew ? defaultValues : (sampleData[id] ?? defaultValues),
  });

  const onSubmit = (values: FormValues) => {
    console.log("Submit:", values);
    router.push("/master");
  };

  const watchedDescription = watch("description") ?? "";
  const watchedIsPublic = watch("isPublic");
  const watchedCategory = watch("category");
  const watchedStatus = watch("status");

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" onClick={() => router.push("/master")}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <div>
          <h1 className="text-2xl font-bold">
            {isNew ? "マスタ新規登録" : "マスタ編集"}
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            {isNew ? "新しいマスタ項目を登録します" : `ID: ${id} の編集`}
          </p>
        </div>
        {!isNew && (
          <Badge variant="outline" className="ml-auto">
            ID: {id}
          </Badge>
        )}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">基本情報</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* コード */}
              <div className="space-y-1.5">
                <Label htmlFor="code">
                  コード <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="code"
                  placeholder="CD0001"
                  disabled={!isNew}
                  {...register("code")}
                  aria-invalid={!!errors.code}
                />
                {errors.code && (
                  <p className="text-xs text-destructive">{errors.code.message}</p>
                )}
                <p className="text-xs text-muted-foreground">大文字英数字、10文字以内</p>
              </div>

              {/* 表示順 */}
              <div className="space-y-1.5">
                <Label htmlFor="sortOrder">表示順</Label>
                <Input
                  id="sortOrder"
                  type="number"
                  min={0}
                  {...register("sortOrder", { valueAsNumber: true })}
                  aria-invalid={!!errors.sortOrder}
                />
                {errors.sortOrder && (
                  <p className="text-xs text-destructive">{errors.sortOrder.message}</p>
                )}
              </div>
            </div>

            {/* 名称 */}
            <div className="space-y-1.5">
              <Label htmlFor="name">
                名称 <span className="text-destructive">*</span>
              </Label>
              <Input
                id="name"
                placeholder="マスタ項目名称"
                {...register("name")}
                aria-invalid={!!errors.name}
              />
              {errors.name && (
                <p className="text-xs text-destructive">{errors.name.message}</p>
              )}
            </div>

            {/* カテゴリ */}
            <div className="space-y-1.5">
              <Label htmlFor="category">
                カテゴリ <span className="text-destructive">*</span>
              </Label>
              <Select
                value={watchedCategory}
                onValueChange={(v) => { if (v !== null) setValue("category", v, { shouldDirty: true }); }}
              >
                <SelectTrigger id="category" aria-invalid={!!errors.category}>
                  <SelectValue placeholder="カテゴリを選択" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="カテゴリA">カテゴリA</SelectItem>
                  <SelectItem value="カテゴリB">カテゴリB</SelectItem>
                  <SelectItem value="カテゴリC">カテゴリC</SelectItem>
                </SelectContent>
              </Select>
              {errors.category && (
                <p className="text-xs text-destructive">{errors.category.message}</p>
              )}
            </div>

            {/* 説明 */}
            <div className="space-y-1.5">
              <Label htmlFor="description">説明</Label>
              <Textarea
                id="description"
                placeholder="説明文を入力（任意）"
                className="resize-none"
                rows={3}
                {...register("description")}
                aria-invalid={!!errors.description}
              />
              <div className="flex justify-between">
                <p className="text-xs text-muted-foreground">
                  {watchedDescription.length} / 200 文字
                </p>
                {errors.description && (
                  <p className="text-xs text-destructive">{errors.description.message}</p>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">設定</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* ステータス */}
            <div className="space-y-1.5">
              <Label>ステータス</Label>
              <Select
                value={watchedStatus}
                onValueChange={(v) => {
                  if (v !== null) setValue("status", v as FormValues["status"], { shouldDirty: true });
                }}
              >
                <SelectTrigger className="w-40">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">有効</SelectItem>
                  <SelectItem value="inactive">無効</SelectItem>
                  <SelectItem value="pending">保留</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* 公開フラグ */}
            <div className="flex items-center gap-2">
              <Checkbox
                id="isPublic"
                checked={watchedIsPublic}
                onCheckedChange={(checked) =>
                  setValue("isPublic", checked === true, { shouldDirty: true })
                }
              />
              <div>
                <Label htmlFor="isPublic" className="cursor-pointer">
                  公開する
                </Label>
                <p className="text-xs text-muted-foreground">
                  チェックするとユーザーに公開されます
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Separator />

        <div className="flex items-center gap-3">
          <Button type="submit">
            <Save className="h-4 w-4 mr-1" />
            {isNew ? "登録する" : "保存する"}
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/master")}
          >
            キャンセル
          </Button>
          {isDirty && (
            <span className="text-xs text-muted-foreground">未保存の変更があります</span>
          )}
        </div>
      </form>
    </div>
  );
}
