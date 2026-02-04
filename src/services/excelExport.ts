// Excel出力サービス
import ExcelJS from 'exceljs'
import type { Project, Photo } from '../types'
import { getEquipmentById } from '../data/equipmentMaster'
import { inspectionCategories } from '../data/inspectionItemsMaster'

// 画像をBase64で読み込むヘルパー
async function loadImageAsBase64(filePath: string): Promise<{ base64: string; extension: string } | null> {
  if (!filePath) return null
  try {
    const result = await window.electronAPI.readImageAsBase64(filePath)
    if (result.success && result.data && result.extension) {
      return { base64: result.data, extension: result.extension }
    }
    return null
  } catch {
    return null
  }
}

// 点検表をExcel出力
export async function exportInspectionToExcel(project: Project, outputPath: string): Promise<void> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = '遊具点検管理アプリ'
  workbook.created = new Date()

  // 表紙シート
  const coverSheet = workbook.addWorksheet('表紙')
  createCoverSheet(coverSheet, project)

  // 各遊具の点検シート
  for (const equipmentId of project.inspection.selectedEquipment) {
    const equipment = getEquipmentById(equipmentId)
    if (!equipment) continue

    const results = project.inspection.results[equipmentId]
    if (!results) continue

    const sheet = workbook.addWorksheet(equipment.name.substring(0, 31)) // シート名は31文字まで
    createInspectionSheet(sheet, project, equipment, results)
  }

  // 集計シート
  const summarySheet = workbook.addWorksheet('集計')
  createSummarySheet(summarySheet, project)

  // ファイル保存
  const buffer = await workbook.xlsx.writeBuffer()
  await window.electronAPI.saveBinaryFile(outputPath, bufferToBase64(buffer as ArrayBuffer))
}

// 写真台帳をExcel出力
export async function exportPhotoAlbumToExcel(project: Project, outputPath: string): Promise<void> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = '遊具点検管理アプリ'
  workbook.created = new Date()

  // 各ページをシートとして作成
  for (const page of project.photoAlbum.pages) {
    const sheet = workbook.addWorksheet(`ページ${page.pageNumber}`)
    await createPhotoAlbumSheet(workbook, sheet, project, page)
  }

  // ファイル保存
  const buffer = await workbook.xlsx.writeBuffer()
  await window.electronAPI.saveBinaryFile(outputPath, bufferToBase64(buffer as ArrayBuffer))
}

// 修繕報告書をExcel出力
export async function exportRepairReportToExcel(project: Project, outputPath: string): Promise<void> {
  const workbook = new ExcelJS.Workbook()
  workbook.creator = '遊具点検管理アプリ'
  workbook.created = new Date()

  const sheet = workbook.addWorksheet('修繕報告書')
  await createRepairReportSheet(workbook, sheet, project)

  // ファイル保存
  const buffer = await workbook.xlsx.writeBuffer()
  await window.electronAPI.saveBinaryFile(outputPath, bufferToBase64(buffer as ArrayBuffer))
}

// 表紙シート作成
function createCoverSheet(sheet: ExcelJS.Worksheet, project: Project) {
  // 列幅設定
  sheet.columns = [
    { width: 20 },
    { width: 40 },
  ]

  // タイトル
  sheet.mergeCells('A1:B1')
  const titleCell = sheet.getCell('A1')
  titleCell.value = '遊具点検報告書'
  titleCell.font = { size: 24, bold: true }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  sheet.getRow(1).height = 50

  // 施設情報
  const { facility } = project
  const facilityData = [
    ['施設番号', facility.facilityNumber || '-'],
    ['施設名', facility.facilityName || '-'],
    ['住所', facility.address || '-'],
    ['点検日', facility.inspectionDate || '-'],
    ['点検会社', facility.companyName || '-'],
    ['点検員', facility.inspectorName || '-'],
  ]

  let row = 3
  for (const [label, value] of facilityData) {
    sheet.getCell(`A${row}`).value = label
    sheet.getCell(`A${row}`).font = { bold: true }
    sheet.getCell(`A${row}`).fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FFE0E0E0' }
    }
    sheet.getCell(`B${row}`).value = value
    addBorders(sheet.getCell(`A${row}`))
    addBorders(sheet.getCell(`B${row}`))
    row++
  }

  // 点検対象遊具一覧
  row += 2
  sheet.getCell(`A${row}`).value = '点検対象遊具'
  sheet.getCell(`A${row}`).font = { bold: true, size: 14 }
  row++

  for (const equipmentId of project.inspection.selectedEquipment) {
    const equipment = getEquipmentById(equipmentId)
    if (equipment) {
      sheet.getCell(`A${row}`).value = `${equipment.icon} ${equipment.name}`
      row++
    }
  }
}

// 点検シート作成
function createInspectionSheet(
  sheet: ExcelJS.Worksheet,
  project: Project,
  equipment: { id: string; name: string; icon: string },
  results: { items: { category: string; itemId: string; itemName: string; result: string; comment: string }[] }
) {
  // 列幅設定
  sheet.columns = [
    { width: 15 },  // カテゴリ
    { width: 30 },  // 点検項目
    { width: 10 },  // 判定
    { width: 40 },  // コメント
  ]

  // ヘッダー
  sheet.mergeCells('A1:D1')
  const titleCell = sheet.getCell('A1')
  titleCell.value = `${equipment.icon} ${equipment.name} 点検表`
  titleCell.font = { size: 16, bold: true }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  sheet.getRow(1).height = 30

  // 施設情報
  sheet.getCell('A2').value = `施設: ${project.facility.facilityName || '-'}`
  sheet.getCell('C2').value = `点検日: ${project.facility.inspectionDate || '-'}`

  // テーブルヘッダー
  const headerRow = 4
  const headers = ['カテゴリ', '点検項目', '判定', 'コメント']
  headers.forEach((header, index) => {
    const cell = sheet.getCell(headerRow, index + 1)
    cell.value = header
    cell.font = { bold: true }
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    }
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    addBorders(cell)
  })

  // データ行
  let row = headerRow + 1
  let currentCategory = ''

  for (const item of results.items) {
    const categoryName = inspectionCategories.find(c => c.id === item.category)?.name || item.category

    // カテゴリセル
    if (categoryName !== currentCategory) {
      sheet.getCell(row, 1).value = categoryName
      currentCategory = categoryName
    }

    // 項目名
    sheet.getCell(row, 2).value = item.itemName

    // 判定
    const resultCell = sheet.getCell(row, 3)
    resultCell.value = item.result || '-'
    resultCell.alignment = { horizontal: 'center' }

    // 判定による色分け
    if (item.result === 'A') {
      resultCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF92D050' } }
    } else if (item.result === 'B') {
      resultCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFF00' } }
    } else if (item.result === 'C') {
      resultCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFC000' } }
    } else if (item.result === 'D') {
      resultCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFF0000' } }
      resultCell.font = { color: { argb: 'FFFFFFFF' } }
    }

    // コメント
    sheet.getCell(row, 4).value = item.comment || ''

    // ボーダー
    for (let col = 1; col <= 4; col++) {
      addBorders(sheet.getCell(row, col))
    }

    row++
  }

  // 判定凡例
  row += 2
  sheet.getCell(`A${row}`).value = '判定凡例:'
  sheet.getCell(`A${row}`).font = { bold: true }
  row++
  sheet.getCell(`A${row}`).value = 'A: 異常なし  B: 経過観察  C: 要修繕  D: 使用禁止'
}

// 集計シート作成
function createSummarySheet(sheet: ExcelJS.Worksheet, project: Project) {
  sheet.columns = [
    { width: 25 },
    { width: 10 },
    { width: 10 },
    { width: 10 },
    { width: 10 },
    { width: 10 },
  ]

  // タイトル
  sheet.mergeCells('A1:F1')
  const titleCell = sheet.getCell('A1')
  titleCell.value = '点検結果集計'
  titleCell.font = { size: 16, bold: true }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  sheet.getRow(1).height = 30

  // ヘッダー
  const headers = ['遊具名', '項目数', 'A', 'B', 'C', 'D']
  const headerRow = 3
  headers.forEach((header, index) => {
    const cell = sheet.getCell(headerRow, index + 1)
    cell.value = header
    cell.font = { bold: true }
    cell.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF4472C4' }
    }
    cell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    addBorders(cell)
  })

  // データ
  let row = headerRow + 1
  let totalItems = 0
  let totalA = 0, totalB = 0, totalC = 0, totalD = 0

  for (const equipmentId of project.inspection.selectedEquipment) {
    const equipment = getEquipmentById(equipmentId)
    const results = project.inspection.results[equipmentId]

    if (!equipment || !results) continue

    const items = results.items
    const countA = items.filter(i => i.result === 'A').length
    const countB = items.filter(i => i.result === 'B').length
    const countC = items.filter(i => i.result === 'C').length
    const countD = items.filter(i => i.result === 'D').length

    sheet.getCell(row, 1).value = equipment.name
    sheet.getCell(row, 2).value = items.length
    sheet.getCell(row, 3).value = countA
    sheet.getCell(row, 4).value = countB
    sheet.getCell(row, 5).value = countC
    sheet.getCell(row, 6).value = countD

    // ボーダーと配置
    for (let col = 1; col <= 6; col++) {
      const cell = sheet.getCell(row, col)
      addBorders(cell)
      if (col > 1) cell.alignment = { horizontal: 'center' }
    }

    totalItems += items.length
    totalA += countA
    totalB += countB
    totalC += countC
    totalD += countD

    row++
  }

  // 合計行
  sheet.getCell(row, 1).value = '合計'
  sheet.getCell(row, 1).font = { bold: true }
  sheet.getCell(row, 2).value = totalItems
  sheet.getCell(row, 3).value = totalA
  sheet.getCell(row, 4).value = totalB
  sheet.getCell(row, 5).value = totalC
  sheet.getCell(row, 6).value = totalD

  for (let col = 1; col <= 6; col++) {
    const cell = sheet.getCell(row, col)
    addBorders(cell)
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } }
    if (col > 1) cell.alignment = { horizontal: 'center' }
  }
}

// 写真台帳シート作成（画像埋め込み対応）
async function createPhotoAlbumSheet(
  workbook: ExcelJS.Workbook,
  sheet: ExcelJS.Worksheet,
  project: Project,
  page: { pageNumber: number; photos: Photo[] }
) {
  // 列幅設定（3列のレイアウト）
  sheet.columns = [
    { width: 35 },
    { width: 35 },
    { width: 35 },
  ]

  // ヘッダー
  sheet.mergeCells('A1:C1')
  const titleCell = sheet.getCell('A1')
  titleCell.value = `写真台帳 - ${project.facility.facilityName || '施設名未設定'}`
  titleCell.font = { size: 14, bold: true }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }

  sheet.getCell('A2').value = `ページ ${page.pageNumber}`
  sheet.getCell('C2').value = `点検日: ${project.facility.inspectionDate || '-'}`

  // 写真を3列×2行で配置
  let row = 4
  for (let i = 0; i < page.photos.length; i += 3) {
    // 写真番号行
    for (let j = 0; j < 3 && i + j < page.photos.length; j++) {
      const photo = page.photos[i + j]
      const col = j + 1

      const numberCell = sheet.getCell(row, col)
      numberCell.value = `写真 No.${photo.photoNumber}`
      numberCell.font = { bold: true, color: { argb: 'FFFFFFFF' } }
      numberCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } }
      numberCell.alignment = { horizontal: 'center' }
      addBorders(numberCell)
    }
    row++

    // 画像行
    const imageRowStart = row
    sheet.getRow(row).height = 150 // 画像用の高さ

    for (let j = 0; j < 3 && i + j < page.photos.length; j++) {
      const photo = page.photos[i + j]
      const col = j + 1

      // 画像を読み込んで埋め込み
      const imageData = await loadImageAsBase64(photo.filePath)
      if (imageData) {
        try {
          const imageId = workbook.addImage({
            base64: imageData.base64,
            extension: imageData.extension as 'png' | 'jpeg' | 'gif',
          })

          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          sheet.addImage(imageId, {
            tl: { col: col - 1 + 0.1, row: imageRowStart - 1 + 0.1 },
            br: { col: col - 0.1, row: imageRowStart + 0.9 },
          } as any)
        } catch {
          // 画像埋め込み失敗時はファイル名を表示
          const cell = sheet.getCell(row, col)
          cell.value = `[画像: ${photo.filePath.split(/[/\\]/).pop()}]`
          cell.alignment = { horizontal: 'center', vertical: 'middle', wrapText: true }
        }
      } else {
        const cell = sheet.getCell(row, col)
        cell.value = photo.filePath ? `[画像読込失敗]` : '[画像なし]'
        cell.alignment = { horizontal: 'center', vertical: 'middle' }
      }
      addBorders(sheet.getCell(row, col))
    }
    row++

    // 遊具名行
    for (let j = 0; j < 3 && i + j < page.photos.length; j++) {
      const photo = page.photos[i + j]
      const col = j + 1
      const cell = sheet.getCell(row, col)
      cell.value = `遊具: ${photo.equipmentName || '未設定'}`
      cell.font = { bold: true }
      addBorders(cell)
    }
    row++

    // 撮影日行
    for (let j = 0; j < 3 && i + j < page.photos.length; j++) {
      const photo = page.photos[i + j]
      const col = j + 1
      const cell = sheet.getCell(row, col)
      cell.value = `撮影日: ${photo.shootingDate || '未設定'}`
      addBorders(cell)
    }
    row++

    // 状況行
    for (let j = 0; j < 3 && i + j < page.photos.length; j++) {
      const photo = page.photos[i + j]
      const col = j + 1
      const cell = sheet.getCell(row, col)
      cell.value = photo.condition || '-'
      cell.alignment = { wrapText: true }
      addBorders(cell)
    }
    sheet.getRow(row).height = 40
    row += 2 // 空行
  }
}

// 修繕報告書シート作成（画像埋め込み対応）
async function createRepairReportSheet(workbook: ExcelJS.Workbook, sheet: ExcelJS.Worksheet, project: Project) {
  const { repairReport, facility } = project

  sheet.columns = [
    { width: 15 },
    { width: 25 },
    { width: 25 },
    { width: 25 },
  ]

  // タイトル
  sheet.mergeCells('A1:D1')
  const titleCell = sheet.getCell('A1')
  titleCell.value = '修繕報告書'
  titleCell.font = { size: 18, bold: true }
  titleCell.alignment = { horizontal: 'center', vertical: 'middle' }
  sheet.getRow(1).height = 40

  // 基本情報
  const basicInfo = [
    ['施設名', facility.facilityName || '-', '修繕日', repairReport.repairDate || '-'],
    ['会社名', repairReport.corporateName || '-', '作業者', repairReport.workerName || '-'],
    ['作業場所', repairReport.workLocation || '-', '工事名', repairReport.workName || '-'],
  ]

  let row = 3
  for (const [label1, value1, label2, value2] of basicInfo) {
    sheet.getCell(`A${row}`).value = label1
    sheet.getCell(`A${row}`).font = { bold: true }
    sheet.getCell(`A${row}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } }
    sheet.getCell(`B${row}`).value = value1
    sheet.getCell(`C${row}`).value = label2
    sheet.getCell(`C${row}`).font = { bold: true }
    sheet.getCell(`C${row}`).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE0E0E0' } }
    sheet.getCell(`D${row}`).value = value2

    for (let col = 1; col <= 4; col++) {
      addBorders(sheet.getCell(row, col))
    }
    row++
  }

  // 工程一覧
  row += 2
  sheet.mergeCells(`A${row}:D${row}`)
  sheet.getCell(`A${row}`).value = '修繕工程'
  sheet.getCell(`A${row}`).font = { size: 14, bold: true }
  row++

  // 工程をひとつずつ縦に配置（画像付き）
  for (const process of repairReport.processes) {
    // 工程ヘッダー
    sheet.mergeCells(`A${row}:D${row}`)
    const processHeader = sheet.getCell(`A${row}`)
    processHeader.value = `工程 ${process.processNumber}: ${process.processName || '(名称未設定)'}`
    processHeader.font = { bold: true, color: { argb: 'FFFFFFFF' } }
    processHeader.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF4472C4' } }
    addBorders(processHeader)
    row++

    // 施工前/施工後ラベル
    sheet.mergeCells(`A${row}:B${row}`)
    sheet.mergeCells(`C${row}:D${row}`)
    sheet.getCell(`A${row}`).value = '施工前'
    sheet.getCell(`A${row}`).font = { bold: true }
    sheet.getCell(`A${row}`).alignment = { horizontal: 'center' }
    sheet.getCell(`C${row}`).value = '施工後'
    sheet.getCell(`C${row}`).font = { bold: true }
    sheet.getCell(`C${row}`).alignment = { horizontal: 'center' }
    addBorders(sheet.getCell(`A${row}`))
    addBorders(sheet.getCell(`C${row}`))
    row++

    // 画像行
    const imageRow = row
    sheet.getRow(row).height = 120
    sheet.mergeCells(`A${row}:B${row}`)
    sheet.mergeCells(`C${row}:D${row}`)

    // 施工前画像
    await addProcessImage(workbook, sheet, process.beforePhoto, 0, imageRow - 1, 2)
    // 施工後画像
    await addProcessImage(workbook, sheet, process.afterPhoto, 2, imageRow - 1, 4)

    addBorders(sheet.getCell(`A${row}`))
    addBorders(sheet.getCell(`C${row}`))
    row++

    // 状況コメント
    if (process.condition) {
      sheet.mergeCells(`A${row}:D${row}`)
      const conditionCell = sheet.getCell(`A${row}`)
      conditionCell.value = `状況: ${process.condition}`
      conditionCell.alignment = { wrapText: true }
      addBorders(conditionCell)
      sheet.getRow(row).height = 30
      row++
    }

    row++ // 工程間の空行
  }

  if (repairReport.processes.length === 0) {
    sheet.mergeCells(`A${row}:D${row}`)
    sheet.getCell(`A${row}`).value = '工程データなし'
    sheet.getCell(`A${row}`).alignment = { horizontal: 'center' }
    addBorders(sheet.getCell(`A${row}`))
  }
}

// 工程画像を追加するヘルパー
async function addProcessImage(
  workbook: ExcelJS.Workbook,
  sheet: ExcelJS.Worksheet,
  filePath: string,
  colStart: number,
  rowIndex: number,
  colEnd: number
) {
  if (!filePath) {
    const cell = sheet.getCell(rowIndex + 1, colStart + 1)
    cell.value = '[画像なし]'
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
    return
  }

  const imageData = await loadImageAsBase64(filePath)
  if (imageData) {
    try {
      const imageId = workbook.addImage({
        base64: imageData.base64,
        extension: imageData.extension as 'png' | 'jpeg' | 'gif',
      })

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      sheet.addImage(imageId, {
        tl: { col: colStart + 0.1, row: rowIndex + 0.1 },
        br: { col: colEnd - 0.1, row: rowIndex + 0.9 },
      } as any)
    } catch {
      const cell = sheet.getCell(rowIndex + 1, colStart + 1)
      cell.value = `[画像: ${filePath.split(/[/\\]/).pop()}]`
      cell.alignment = { horizontal: 'center', vertical: 'middle' }
    }
  } else {
    const cell = sheet.getCell(rowIndex + 1, colStart + 1)
    cell.value = '[画像読込失敗]'
    cell.alignment = { horizontal: 'center', vertical: 'middle' }
  }
}

// ボーダーを追加するヘルパー
function addBorders(cell: ExcelJS.Cell) {
  cell.border = {
    top: { style: 'thin' },
    left: { style: 'thin' },
    bottom: { style: 'thin' },
    right: { style: 'thin' },
  }
}

// ArrayBufferをBase64に変換
function bufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer)
  let binary = ''
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}
