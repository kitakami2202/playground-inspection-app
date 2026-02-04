// PDF出力サービス
import { jsPDF } from 'jspdf'
import html2canvas from 'html2canvas'
import type { Project } from '../types'

// 黒板のHTML要素を動的に作成
function createBlackboardElement(project: Project): HTMLElement {
  const { blackboard } = project

  const container = document.createElement('div')
  container.style.cssText = `
    position: fixed;
    left: -9999px;
    top: 0;
    width: 500px;
    font-family: sans-serif;
  `

  container.innerHTML = `
    <div style="border: 4px solid #1f2937; border-radius: 8px; padding: 16px; background-color: #166534; color: white;">
      <div style="text-align: center; border-bottom: 1px solid white; padding-bottom: 8px; margin-bottom: 16px;">
        <h4 style="font-size: 18px; font-weight: bold; margin: 0;">工事用黒板</h4>
      </div>
      <div style="font-size: 14px;">
        <div style="display: flex; margin-bottom: 8px;">
          <span style="width: 80px; flex-shrink: 0;">工事名:</span>
          <span>${blackboard.workName || '―'}</span>
        </div>
        <div style="display: flex; margin-bottom: 8px;">
          <span style="width: 80px; flex-shrink: 0;">場　所:</span>
          <span>${blackboard.location || '―'}</span>
        </div>
        <div style="display: flex; margin-bottom: 8px;">
          <span style="width: 80px; flex-shrink: 0;">日　付:</span>
          <span>${blackboard.date || '―'}</span>
        </div>
        <div style="display: flex; margin-bottom: 8px;">
          <span style="width: 80px; flex-shrink: 0;">会社名:</span>
          <span>${blackboard.companyName || '―'}</span>
        </div>
        <div style="display: flex; margin-bottom: 8px;">
          <span style="width: 80px; flex-shrink: 0;">遊具名:</span>
          <span>${blackboard.equipmentName || '―'}</span>
        </div>
      </div>
      <div style="margin-top: 16px; padding-top: 16px; border-top: 1px solid white;">
        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; font-size: 12px; text-align: center;">
          ${blackboard.processes.map((process, index) => `
            <div style="border: 1px solid white; padding: 8px; height: 50px; display: flex; align-items: center; justify-content: center;">
              ${process || `工程${index + 1}`}
            </div>
          `).join('')}
        </div>
      </div>
    </div>
  `

  return container
}

// 工事用黒板をPDF出力（HTML要素からキャプチャ）
export async function exportBlackboardToPDF(
  project: Project,
  outputPath: string,
  element?: HTMLElement
): Promise<void> {
  // 要素が渡されない場合は動的に作成
  let targetElement = element
  let shouldRemove = false

  if (!targetElement) {
    targetElement = createBlackboardElement(project)
    document.body.appendChild(targetElement)
    shouldRemove = true
  }

  try {
    // html2canvasでHTMLをキャプチャ
    const canvas = await html2canvas(targetElement, {
      scale: 2, // 高解像度
      backgroundColor: null,
      useCORS: true,
    })

    // A4横向き
    const doc = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4'
    })

    const pageWidth = doc.internal.pageSize.getWidth()
    const pageHeight = doc.internal.pageSize.getHeight()
    const margin = 20

    // キャンバスの縦横比を維持しながらページに収める
    const maxWidth = pageWidth - margin * 2
    const maxHeight = pageHeight - margin * 2
    const canvasRatio = canvas.width / canvas.height

    let imgWidth: number
    let imgHeight: number

    if (maxWidth / maxHeight > canvasRatio) {
      // 高さで制約
      imgHeight = maxHeight
      imgWidth = imgHeight * canvasRatio
    } else {
      // 幅で制約
      imgWidth = maxWidth
      imgHeight = imgWidth / canvasRatio
    }

    // 中央配置
    const x = (pageWidth - imgWidth) / 2
    const y = (pageHeight - imgHeight) / 2

    const imgData = canvas.toDataURL('image/png')
    doc.addImage(imgData, 'PNG', x, y, imgWidth, imgHeight)

    // PDFをBase64で出力
    const pdfBase64 = doc.output('datauristring').split(',')[1]
    await window.electronAPI.saveBinaryFile(outputPath, pdfBase64)
  } finally {
    // 動的に作成した要素を削除
    if (shouldRemove && targetElement) {
      document.body.removeChild(targetElement)
    }
  }
}
