import { useMemo } from "react"
import { useTranslation } from "react-i18next"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Download, Loader2 } from "@/components/icons"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { FormField } from "@/components/common/FormField"
import { fieldA11y } from "@/components/common/field-a11y"
import type { ExportFormat } from "../hooks/useExamExport"

interface Props {
  /** Open when a format is picked. */
  format: ExportFormat | null
  isExporting: boolean
  onCancel: () => void
  onConfirm: (title: string) => void
}

/** Asks the file name before an export (same as the old ExportExamModal). */
export function ExportTitleDialog({ format, isExporting, onCancel, onConfirm }: Props) {
  const { t } = useTranslation()
  return (
    <Dialog open={format !== null} onOpenChange={(next) => !next && !isExporting && onCancel()}>
      <DialogContent className="gap-5 p-6 sm:max-w-md" showCloseButton={!isExporting}>
        <DialogHeader>
          <DialogTitle className="text-xl font-extrabold tracking-tight">{t("review.exportModalHeading")}</DialogTitle>
          <DialogDescription>{format === "docx" ? t("review.exportDocx") : t("review.exportPdf")}</DialogDescription>
        </DialogHeader>
        {/* Mounted only while open, so the default title comes back every time. */}
        <ExportTitleForm isExporting={isExporting} onCancel={onCancel} onConfirm={onConfirm} />
      </DialogContent>
    </Dialog>
  )
}

function ExportTitleForm({ isExporting, onCancel, onConfirm }: Omit<Props, "format">) {
  const { t } = useTranslation()
  const schema = useMemo(() => z.object({ title: z.string().trim().min(1, t("review.exportValidationRequired")) }), [t])
  type Values = z.infer<typeof schema>
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(schema), defaultValues: { title: t("review.exportDefaultTitle") } })
  const error = errors.title?.message

  return (
    <form onSubmit={handleSubmit((v) => onConfirm(v.title))} className="flex flex-col gap-5" noValidate>
      <FormField id="export-exam-title" label={t("review.exportTitleLabel")} error={error}>
        <Input
          {...fieldA11y("export-exam-title", error)}
          {...register("title")}
          autoFocus
          onFocus={(e) => e.currentTarget.select()}
          disabled={isExporting}
          placeholder={t("review.exportTitlePlaceholder")}
        />
      </FormField>
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={isExporting}>
          {t("common.cancel")}
        </Button>
        <Button type="submit" disabled={isExporting} className="min-w-32">
          {isExporting ? <Loader2 className="animate-spin" aria-hidden /> : <Download aria-hidden />}
          {isExporting ? t("review.exporting") : t("review.exportConfirm")}
        </Button>
      </div>
    </form>
  )
}
