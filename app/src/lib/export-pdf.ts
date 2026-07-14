import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

interface ExportPdfOptions {
  filename: string
  title?: string
  layout?: 'report' | 'visual'
}

function stripClassNames(node: Element) {
  node.removeAttribute('class')

  for (const child of Array.from(node.children)) {
    stripClassNames(child)
  }
}

function createPdfClone(element: HTMLElement, title?: string, layout: ExportPdfOptions['layout'] = 'report'): HTMLElement {
  const clone = element.cloneNode(true) as HTMLElement
  const originalWidth = element.getBoundingClientRect().width || 760
  const sourceWidth = layout === 'visual'
    ? Math.max(760, Math.min(originalWidth, 1120))
    : 760

  Object.assign(clone.style, {
    width: `${sourceWidth}px`,
    maxWidth: `${sourceWidth}px`,
    boxSizing: 'border-box',
    padding: layout === 'visual' ? '28px' : '32px',
    background: '#17142a',
    color: '#e9e4f5',
    fontFamily: '"KaiTi", "STKaiti", "Microsoft YaHei", serif',
    fontSize: layout === 'visual' ? '18px' : '22px',
    lineHeight: layout === 'visual' ? '1.65' : '1.85',
    borderRadius: '0',
    overflow: 'visible',
  })

  if (title) {
    const titleElement = document.createElement('h1')
    titleElement.textContent = title
    Object.assign(titleElement.style, {
      color: '#f6c945',
      fontFamily: '"Noto Serif SC", "Microsoft YaHei", serif',
      fontSize: layout === 'visual' ? '30px' : '34px',
      fontWeight: '700',
      lineHeight: '1.35',
      margin: '0 0 22px',
    })
    clone.insertBefore(titleElement, clone.firstChild)
  }

  const applyReportStyles = (node: Element) => {
    const el = node as HTMLElement
    const tagName = el.tagName.toLowerCase()

    Object.assign(el.style, {
      color: '#e9e4f5',
      fontFamily: '"KaiTi", "STKaiti", "Microsoft YaHei", serif',
      letterSpacing: '0',
      overflowWrap: 'break-word',
      wordBreak: 'break-word',
    })

    if (tagName === 'h1' || tagName === 'h2' || tagName === 'h3') {
      Object.assign(el.style, {
        color: '#f6c945',
        fontFamily: '"Noto Serif SC", "Microsoft YaHei", serif',
        fontWeight: '700',
        margin: '22px 0 12px',
        lineHeight: '1.45',
      })
    }

    if (tagName === 'h1') el.style.fontSize = '34px'
    if (tagName === 'h2') el.style.fontSize = '29px'
    if (tagName === 'h3') el.style.fontSize = '25px'

    if (tagName === 'p') {
      el.style.margin = '0 0 14px'
      el.style.fontSize = '22px'
      el.style.lineHeight = '1.85'
    }

    if (tagName === 'strong') {
      el.style.color = '#f6c945'
      el.style.fontWeight = '700'
    }

    if (tagName === 'ul') {
      el.style.margin = '0 0 14px'
      el.style.paddingLeft = '28px'
      el.style.listStyleType = 'disc'
    }

    if (tagName === 'ol') {
      el.style.margin = '0 0 14px'
      el.style.paddingLeft = '28px'
      el.style.listStyleType = 'decimal'
    }

    if (tagName === 'li') {
      el.style.margin = '8px 0'
      el.style.paddingLeft = '4px'
      el.style.fontSize = '22px'
      el.style.lineHeight = '1.75'
    }

    if (tagName === 'blockquote') {
      Object.assign(el.style, {
        margin: '16px 0',
        padding: '10px 16px',
        borderLeft: '3px solid #d4af37',
        color: '#d8d0ea',
        background: '#211d38',
      })
    }

    if (tagName === 'hr') {
      Object.assign(el.style, {
        height: '1px',
        border: '0',
        margin: '24px 0',
        background: '#6d5ca8',
      })
    }

    for (const child of Array.from(el.children)) {
      applyReportStyles(child)
    }
  }

  const applyVisualStyles = (node: Element) => {
    const el = node as HTMLElement
    Object.assign(el.style, {
      overflow: 'visible',
      boxShadow: 'none',
      textShadow: 'none',
    })

    for (const child of Array.from(el.children)) {
      applyVisualStyles(child)
    }
  }

  if (layout === 'report') {
    for (const child of Array.from(clone.children)) {
      applyReportStyles(child)
    }

    stripClassNames(clone)
  } else {
    applyVisualStyles(clone)
  }

  return clone
}

export async function exportElementToPdf(
  element: HTMLElement,
  { filename, title, layout = 'report' }: ExportPdfOptions
): Promise<void> {
  await document.fonts.ready

  const safeClone = createPdfClone(element, title, layout)
  safeClone.style.position = 'fixed'
  safeClone.style.left = '-10000px'
  safeClone.style.top = '0'
  safeClone.style.zIndex = '-1'
  document.body.appendChild(safeClone)

  try {
    const canvas = await html2canvas(safeClone, {
      backgroundColor: '#17142a',
      scale: 2,
      useCORS: true,
      allowTaint: true,
      logging: false,
    })

    const pdf = new jsPDF('p', 'mm', 'a4')
    const pageWidth = pdf.internal.pageSize.getWidth()
    const pageHeight = pdf.internal.pageSize.getHeight()
    const margin = layout === 'visual' ? 10 : 14
    const contentWidth = pageWidth - margin * 2
    const headerHeight = 0
    const contentHeight = pageHeight - margin * 2 - headerHeight

    const sourceWidth = canvas.width
    const sourcePageHeight = Math.floor((contentHeight * sourceWidth) / contentWidth)
    let sourceY = 0
    let pageIndex = 0

    while (sourceY < canvas.height) {
      const sliceHeight = Math.min(sourcePageHeight, canvas.height - sourceY)
      const pageCanvas = document.createElement('canvas')
      pageCanvas.width = sourceWidth
      pageCanvas.height = sliceHeight

      const context = pageCanvas.getContext('2d')
      if (!context) {
        throw new Error('无法创建 PDF 画布')
      }

      context.drawImage(
        canvas,
        0,
        sourceY,
        sourceWidth,
        sliceHeight,
        0,
        0,
        sourceWidth,
        sliceHeight
      )

      if (pageIndex > 0) {
        pdf.addPage()
      }

      pdf.setFillColor(23, 20, 42)
      pdf.rect(0, 0, pageWidth, pageHeight, 'F')

      const imageData = pageCanvas.toDataURL('image/png')
      const imageHeight = (sliceHeight * contentWidth) / sourceWidth
      pdf.addImage(
        imageData,
        'PNG',
        margin,
        margin + headerHeight,
        contentWidth,
        imageHeight
      )

      sourceY += sliceHeight
      pageIndex += 1
    }

    pdf.save(filename)
  } finally {
    document.body.removeChild(safeClone)
  }
}
