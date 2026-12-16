import { useState } from "react"
import { Moon, Plus, Sparkles, Sun } from "@/components/icons"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Progress } from "@/components/ui/progress"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { Celebrate } from "@/components/common/Celebrate"
import { useTheme } from "@/components/theme/theme-context"

const SWATCHES = [
  "background", "card", "foreground", "muted-foreground", "primary", "primary-edge",
  "accent", "progress", "success", "warning", "destructive", "border", "hero",
] as const

/** Dev-only page (/_design): every token and base component in one place, for light/dark checks. */
export default function DesignSheet() {
  const { resolvedTheme, setTheme } = useTheme()
  const [fire, setFire] = useState(0)

  return (
    <main className="mx-auto flex max-w-[1160px] flex-col gap-7 p-10">
      <div className="flex items-end justify-between gap-6">
        <div>
          <p className="text-sm text-muted-foreground">Phase 0 · style B Blue</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Bộ thành phần TestMaker</h1>
        </div>
        <Button
          variant="outline"
          size="icon"
          aria-label="Đổi giao diện sáng/tối"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
        >
          {resolvedTheme === "dark" ? <Sun /> : <Moon />}
        </Button>
      </div>

      <section className="grid grid-cols-[1fr_320px] items-center gap-8 rounded-xl bg-hero p-8 text-hero-foreground shadow-[0_6px_0_var(--hero-edge),0_20px_40px_var(--hero-glow)]">
        <div>
          <h2 className="text-xl font-extrabold">Tạo đề thi mới từ tài liệu của bạn</h2>
          <p className="mt-1 text-sm text-hero-muted">Tải lên giáo trình, chọn chương và độ khó.</p>
          <div className="relative mt-5 inline-flex">
            <Button variant="inverse" onClick={() => setFire((n) => n + 1)}>
              <Plus /> Tạo đề thi mới
            </Button>
            <Celebrate fire={fire} />
          </div>
        </div>
        <div className="rounded-lg bg-white/15 p-4">
          <div className="mb-1 flex justify-between text-sm text-hero-muted"><span>Đang tạo</span><span>62%</span></div>
          <p className="mb-3 font-semibold">Toán 10 – Chương 3: Hàm số</p>
          <Progress value={62} className="bg-white/25" />
        </div>
      </section>

      <div className="grid grid-cols-2 gap-7">
        <Card>
          <CardHeader>
            <CardTitle className="text-base font-extrabold">Button</CardTitle>
            <CardDescription>Nhấn để thấy hiệu ứng lò xo</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button>Mặc định</Button>
            <Button variant="secondary">Phụ</Button>
            <Button variant="outline">Viền</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="destructive" onClick={() => toast.error("Đã xóa đề thi")}>Xóa đề thi</Button>
            <Button variant="link">Xem tất cả</Button>
            <Button size="sm"><Sparkles /> Nhỏ</Button>
            <Button size="lg">Lớn</Button>
            <Button disabled>Đang tắt</Button>
            <Button variant="outline" onClick={() => toast.success("Đã lưu đề thi")}>Toast</Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-extrabold">Badge · Switch · Tabs</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-5">
            <div className="flex flex-wrap gap-2">
              <Badge variant="ready">Sẵn sàng</Badge>
              <Badge variant="draft">Bản nháp</Badge>
              <Badge variant="generating">Đang tạo</Badge>
              <Badge variant="pending">Chờ duyệt</Badge>
              <Badge variant="failed">Thất bại</Badge>
            </div>
            <div className="flex items-center gap-3">
              <Switch id="shuffle" defaultChecked />
              <Label htmlFor="shuffle">Xáo trộn đáp án</Label>
            </div>
            <Tabs defaultValue="medium">
              <TabsList className="w-full">
                <TabsTrigger value="easy">Dễ</TabsTrigger>
                <TabsTrigger value="medium">Trung bình</TabsTrigger>
                <TabsTrigger value="hard">Khó</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-extrabold">Form</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="exam-name">Tên đề thi</Label>
              <Input id="exam-name" placeholder="Ví dụ: Kiểm tra 15 phút" />
            </div>
            <div className="flex flex-col gap-2">
              <Label>Môn học</Label>
              <Select defaultValue="math">
                <SelectTrigger className="w-full"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="math">Toán học</SelectItem>
                  <SelectItem value="physics">Vật lý</SelectItem>
                  <SelectItem value="history">Lịch sử</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="prompt">Yêu cầu</Label>
              <Textarea id="prompt" placeholder="Tạo 20 câu trắc nghiệm chương 2, khoảng 30% câu khó" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base font-extrabold">Color tokens</CardTitle>
          </CardHeader>
          <CardContent className="grid grid-cols-4 gap-3">
            {SWATCHES.map((name) => (
              <div key={name} className="flex flex-col gap-1 text-xs text-muted-foreground">
                <span className="h-10 rounded-md border" style={{ background: `var(--${name})` }} />
                --{name}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </main>
  )
}
