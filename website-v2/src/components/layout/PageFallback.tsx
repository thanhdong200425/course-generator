import { Loader2 } from "@/components/icons"
import { cn } from "@/lib/utils"

/** Shown while a lazy page loads. */
export function PageFallback({ fullScreen = false }: { fullScreen?: boolean }) {
  return (
    <div className={cn("grid place-items-center", fullScreen ? "min-h-svh" : "min-h-[50vh]")}>
      <Loader2 className="size-6 animate-spin text-muted-foreground motion-reduce:animate-none" aria-hidden />
    </div>
  )
}
