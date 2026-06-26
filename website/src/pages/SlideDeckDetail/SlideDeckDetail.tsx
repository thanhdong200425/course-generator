import React, { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Chip, Skeleton } from "@heroui/react";
import { ArrowLeft, ChevronDown, Download } from "lucide-react";
import { DashboardLayout } from "../../layouts/DashboardLayout";
import { useSlideDeckByIdQuery } from "../../services/slide.service";
import {
  exportSlidesToPdf,
  exportSlidesToPptx,
} from "../../utils/slideExportUtils";

const SlideDeckDetail: React.FC = () => {
  const { t } = useTranslation();
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: deck, isLoading, isError, error } = useSlideDeckByIdQuery(id);
  const [downloadOpen, setDownloadOpen] = useState(false);

  const handleDownload = async (format: "pptx" | "pdf") => {
    setDownloadOpen(false);
    if (!deck) return;
    try {
      if (format === "pptx") await exportSlidesToPptx(deck);
      else exportSlidesToPdf(deck);
    } catch (e) {
      console.error(`Export to ${format} failed:`, e);
    }
  };

  return (
    <DashboardLayout backgroundColor="#F8F9FA">
      <div className="flex flex-col w-full max-w-5xl mx-auto px-4 py-8">
        <button
          onClick={() => navigate("/generated-slides")}
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 mb-6 w-fit"
        >
          <ArrowLeft size={16} /> {t("slideDeckDetail.backToDecks")}
        </button>

        {isLoading && (
          <div className="flex flex-col gap-5">
            <Skeleton className="h-9 w-1/2 rounded-lg" />
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-40 w-full rounded-xl" />
            ))}
          </div>
        )}

        {isError && (
          <div className="py-10 text-center text-sm text-red-500">
            Failed to load deck: {error?.message ?? "Unknown error"}
          </div>
        )}

        {!isLoading && !isError && deck && (
          <>
            <div className="flex items-start justify-between mb-8 gap-4">
              <div>
                <h1 className="text-[28px] font-extrabold text-slate-900 mb-2">
                  {deck.title}
                </h1>
                <div className="flex items-center gap-2">
                  <Chip size="sm" className="bg-gray-100 text-gray-600">
                    {deck.numSlides} slides
                  </Chip>
                  <Chip size="sm" className="bg-gray-100 text-gray-600 capitalize">
                    {deck.density}
                  </Chip>
                  <Chip size="sm" className="bg-gray-100 text-gray-600 uppercase">
                    {deck.language}
                  </Chip>
                </div>
              </div>
              <div className="relative shrink-0">
                <button
                  onClick={() => setDownloadOpen((o) => !o)}
                  className="border border-slate-200 text-[13px] font-medium text-slate-600 bg-white h-10 px-4 rounded-xl inline-flex items-center gap-2 transition cursor-pointer hover:bg-slate-50"
                >
                  <Download size={16} />
                  {t("slideDeckDetail.export")}
                  <ChevronDown size={16} />
                </button>
                {downloadOpen && (
                  <div className="absolute top-full right-0 mt-2 w-52 bg-white border border-slate-200 rounded-xl shadow-xl z-50 p-1">
                    <button
                      onClick={() => handleDownload("pptx")}
                      className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-between"
                    >
                      PowerPoint (.pptx)
                      <span className="text-[10px] font-bold bg-orange-50 text-orange-500 px-1.5 py-0.5 rounded">
                        PPTX
                      </span>
                    </button>
                    <button
                      onClick={() => handleDownload("pdf")}
                      className="w-full text-left px-3 py-2 rounded-lg text-[13px] font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-600 flex items-center justify-between"
                    >
                      PDF Document (.pdf)
                      <span className="text-[10px] font-bold bg-red-50 text-red-500 px-1.5 py-0.5 rounded">
                        PDF
                      </span>
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-5">
              {deck.slides.map((slide, i) => (
                <div
                  key={i}
                  className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm"
                >
                  <div className="flex items-center gap-2 mb-3">
                    <span className="inline-flex items-center justify-center w-6 h-6 rounded-md bg-blue-50 text-blue-600 text-xs font-bold">
                      {i + 1}
                    </span>
                    <h3 className="text-lg font-bold text-slate-800">
                      {slide.title}
                    </h3>
                  </div>
                  <ul className="list-disc pl-12 flex flex-col gap-1.5">
                    {slide.bullets.map((b, bi) => (
                      <li key={bi} className="text-sm text-slate-700">
                        {b}
                      </li>
                    ))}
                  </ul>
                  {slide.notes && (
                    <div className="mt-4 pl-8">
                      <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400 mb-1">
                        Presenter notes
                      </p>
                      <p className="text-sm text-slate-500 italic">
                        {slide.notes}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
};

export default SlideDeckDetail;
