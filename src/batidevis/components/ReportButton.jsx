import { useState } from "react";
import { Download, FileImage, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

const FOOTER_TEXT = "UBUHINGA COLORS   |   Tél/Wtsp : +257 62 198 887   |   Architecture - Construction et fabrication de peinture";
const COMPANY_NAME = "UBUHINGA COLORS";
const COMPANY_SUB = "Architecture · Construction · Fabrication de peinture";
const COMPANY_TEL = "Tél / Wtsp : +257 62 198 887";

function drawFooter(pdf, pageWidth, pageHeight, pageNum, totalPages) {
  const footerY = pageHeight - 10;
  pdf.setFillColor(30, 41, 59);
  pdf.rect(0, pageHeight - 16, pageWidth, 16, "F");

  pdf.setFontSize(7.5);
  pdf.setTextColor(255, 255, 255);
  pdf.text(FOOTER_TEXT, pageWidth / 2, footerY, { align: "center" });

  pdf.setFontSize(7);
  pdf.setTextColor(200, 200, 200);
  pdf.text(`Page ${pageNum} / ${totalPages}`, pageWidth - 8, footerY, { align: "right" });
}

function drawHeader(pdf, pageWidth, date) {
  pdf.setFillColor(30, 41, 59);
  pdf.rect(0, 0, pageWidth, 22, "F");

  pdf.setFontSize(13);
  pdf.setTextColor(251, 191, 36);
  pdf.setFont(undefined, "bold");
  pdf.text(COMPANY_NAME, 10, 9);

  pdf.setFontSize(7.5);
  pdf.setTextColor(200, 200, 200);
  pdf.setFont(undefined, "normal");
  pdf.text(COMPANY_SUB, 10, 15);
  pdf.text(COMPANY_TEL, 10, 20);

  pdf.setFontSize(8);
  pdf.setTextColor(200, 200, 200);
  pdf.text(`Date : ${date}`, pageWidth - 8, 9, { align: "right" });
  pdf.text("Manuel de Chantier — Avant-Métré", pageWidth - 8, 14, { align: "right" });
}

export default function ReportButton({ contentRef }) {
  const [loading, setLoading] = useState(false);

  const generate = async (format) => {
    setLoading(true);
    try {
      const target = contentRef?.current || document.body;

      const canvas = await html2canvas(target, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#f8fafc",
        logging: false,
      });

      const date = new Date().toLocaleDateString("fr-FR");
      const imgData = canvas.toDataURL("image/png");

      if (format === "image") {
        const a = document.createElement("a");
        a.href = imgData;
        a.download = `rapport-chantier-${date.replace(/\//g, "-")}.png`;
        a.click();
      } else {
        // PDF
        const pdfW = 210; // A4 mm
        const margin = 8;
        const headerH = 26;
        const footerH = 18;
        const contentW = pdfW - margin * 2;

        const imgPxW = canvas.width;
        const imgPxH = canvas.height;
        const ratio = contentW / (imgPxW / 2); // scale=2
        const totalImgH = imgPxH / 2 * ratio; // mm height of full image

        const pdfH = 297; // A4
        const usableH = pdfH - headerH - footerH;
        const totalPages = Math.ceil(totalImgH / usableH);

        const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });

        for (let page = 0; page < totalPages; page++) {
          if (page > 0) pdf.addPage();

          // Slice the canvas for this page
          const sliceY = page * usableH;
          const sliceH = Math.min(usableH, totalImgH - sliceY);

          // Create off-screen canvas for this slice
          const sliceCanvas = document.createElement("canvas");
          const srcPxY = (sliceY / ratio) * 2; // back to original px (scale 2)
          const srcPxH = (sliceH / ratio) * 2;
          sliceCanvas.width = imgPxW;
          sliceCanvas.height = srcPxH;
          const ctx = sliceCanvas.getContext("2d");
          ctx.drawImage(canvas, 0, srcPxY, imgPxW, srcPxH, 0, 0, imgPxW, srcPxH);
          const sliceData = sliceCanvas.toDataURL("image/png");

          drawHeader(pdf, pdfW, date);
          pdf.addImage(sliceData, "PNG", margin, headerH, contentW, sliceH);
          drawFooter(pdf, pdfW, pdfH, page + 1, totalPages);
        }

        pdf.save(`rapport-chantier-${date.replace(/\//g, "-")}.pdf`);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col sm:flex-row items-center gap-3 mt-10 pt-8 border-t border-border">
      <div className="flex-1">
        <p className="font-semibold text-sm">Télécharger le rapport</p>
        <p className="text-xs text-muted-foreground mt-0.5">Exporte toutes les sections visibles en PDF ou image PNG.</p>
      </div>
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          disabled={loading}
          onClick={() => generate("image")}
          className="gap-2"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileImage className="h-4 w-4" />}
          Image PNG
        </Button>
        <Button
          size="sm"
          disabled={loading}
          onClick={() => generate("pdf")}
          className="gap-2"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          Télécharger PDF
        </Button>
      </div>
    </div>
  );
}