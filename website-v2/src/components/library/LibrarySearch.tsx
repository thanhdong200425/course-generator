import { useTranslation } from "react-i18next"
import { Search } from "@/components/icons"
import { Input } from "@/components/ui/input"

/** Search box for the Library toolbars. */
export function LibrarySearch({ value, onChange, placeholder }: { value: string; onChange: (value: string) => void; placeholder: string }) {
  const { t } = useTranslation()
  return (
    <div className="relative min-w-[200px] flex-1 sm:max-w-sm">
      <Search className="pointer-events-none absolute top-1/2 left-4 size-[18px] -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={t("library.search")}
        className="pl-11"
      />
    </div>
  )
}
