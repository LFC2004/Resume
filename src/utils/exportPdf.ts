import html2canvas from 'html2canvas-pro';
import { jsPDF } from 'jspdf';

const A4_WIDTH_MM = 210;
const A4_HEIGHT_MM = 297;

function sanitizeFilename(raw: string): string {
  const cleaned = raw.trim().replace(/[\\/:*?"<>|]/g, '_');
  return cleaned || '个人简历';
}

/**
 * Renders the resume DOM node offscreen at 1:1 A4 scale (ignoring preview zoom
 * and mobile visibility) and triggers a direct .pdf file download.
 */
export async function downloadResumePdf(
  sourceElement: HTMLElement,
  filename: string
): Promise<number> {
  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Create an isolated offscreen host so zoom transforms, scrollbars, and
  // mobile `display: none` ancestors never distort or break the capture.
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-10000px';
  host.style.top = '0';
  host.style.width = `${A4_WIDTH_MM}mm`;
  host.style.backgroundColor = '#ffffff';
  host.style.zIndex = '-1';
  host.style.pointerEvents = 'none';

  const clone = sourceElement.cloneNode(true) as HTMLElement;
  // Remove screen-only overlays (e.g., dashed A4 page boundary guide)
  clone.querySelectorAll('.no-print').forEach((node) => node.remove());

  const isFitOnePage = clone.dataset.fitOnePage === 'true';
  clone.style.transform = 'none';
  clone.style.width = `${A4_WIDTH_MM}mm`;
  clone.style.minHeight = `${A4_HEIGHT_MM}mm`;
  if (isFitOnePage) {
    clone.style.height = `${A4_HEIGHT_MM}mm`;
    clone.style.overflow = 'hidden';
  }
  clone.style.margin = '0';
  clone.style.boxShadow = 'none';
  clone.style.outline = 'none';
  clone.style.border = 'none';
  clone.style.backgroundColor = '#ffffff';
  clone.classList.remove('ring-1', 'ring-zinc-900/5');

  host.appendChild(clone);
  document.body.appendChild(host);

  try {
    // Allow layout and webfont metrics to settle on the cloned node
    await new Promise<void>((resolve) => requestAnimationFrame(() => resolve()));

    const captureHeight = isFitOnePage ? clone.offsetHeight : clone.scrollHeight;
    const canvas = await html2canvas(clone, {
      scale: 2.5,
      useCORS: true,
      allowTaint: false,
      backgroundColor: '#ffffff',
      logging: false,
      scrollX: 0,
      scrollY: 0,
      width: clone.offsetWidth,
      height: captureHeight,
      windowWidth: clone.offsetWidth,
    });

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const imgWidthMm = A4_WIDTH_MM;
    const totalHeightMm = (canvas.height * imgWidthMm) / canvas.width;

    // Tolerance avoids spawning an empty trailing page due to sub-pixel rounding
    if (totalHeightMm <= A4_HEIGHT_MM + 1.5) {
      const renderHeight = Math.min(totalHeightMm, A4_HEIGHT_MM);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.96);
      pdf.addImage(dataUrl, 'JPEG', 0, 0, imgWidthMm, renderHeight, undefined, 'FAST');
      pdf.save(`${sanitizeFilename(filename)}.pdf`);
      return 1;
    }

    // Multi-page slicing: carve the tall canvas into crisp A4-proportioned bands
    const pageHeightPx = Math.floor((canvas.width * A4_HEIGHT_MM) / A4_WIDTH_MM);
    const totalPages = Math.ceil((canvas.height - 6) / pageHeightPx);

    for (let pageIndex = 0; pageIndex < totalPages; pageIndex++) {
      if (pageIndex > 0) pdf.addPage('a4', 'portrait');

      const srcY = pageIndex * pageHeightPx;
      const sliceHeightPx = Math.min(pageHeightPx, canvas.height - srcY);
      if (sliceHeightPx <= 0) break;

      const sliceCanvas = document.createElement('canvas');
      sliceCanvas.width = canvas.width;
      sliceCanvas.height = sliceHeightPx;
      const ctx = sliceCanvas.getContext('2d');
      if (!ctx) continue;

      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
      ctx.drawImage(
        canvas,
        0,
        srcY,
        canvas.width,
        sliceHeightPx,
        0,
        0,
        canvas.width,
        sliceHeightPx
      );

      const sliceHeightMm = (sliceHeightPx * imgWidthMm) / canvas.width;
      const sliceDataUrl = sliceCanvas.toDataURL('image/jpeg', 0.96);
      pdf.addImage(sliceDataUrl, 'JPEG', 0, 0, imgWidthMm, sliceHeightMm, undefined, 'FAST');
    }

    pdf.save(`${sanitizeFilename(filename)}.pdf`);
    return totalPages;
  } finally {
    document.body.removeChild(host);
  }
}
