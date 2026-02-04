import { useState } from 'react'
import { useProjectStore } from '../store/projectStore'
import { exportInspectionToExcel, exportPhotoAlbumToExcel, exportRepairReportToExcel } from '../services/excelExport'
import { exportBlackboardToPDF } from '../services/pdfExport'

export default function ExportSettings() {
  const { project } = useProjectStore()
  const [isExporting, setIsExporting] = useState(false)
  const [exportStatus, setExportStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null)

  const exportOptions = [
    {
      id: 'inspection',
      name: '定期点検表',
      description: '点検結果をExcel形式で出力',
      icon: '📋',
      enabled: project.inspection.selectedEquipment.length > 0,
      extension: '.xlsx'
    },
    {
      id: 'photoAlbum',
      name: '写真台帳',
      description: '点検写真をExcel形式で出力',
      icon: '📷',
      enabled: project.photoAlbum.pages.length > 0,
      extension: '.xlsx'
    },
    {
      id: 'repairReport',
      name: '修繕報告書',
      description: '修繕記録をExcel形式で出力',
      icon: '🔧',
      enabled: project.repairReport.processes.length > 0,
      extension: '.xlsx'
    },
    {
      id: 'blackboard',
      name: '工事用黒板',
      description: '工事黒板をPDF形式で出力',
      icon: '🏗️',
      enabled: !!project.blackboard.workName,
      extension: '.pdf'
    }
  ]

  const handleExport = async (type: string) => {
    const option = exportOptions.find(o => o.id === type)
    if (!option) return

    // ファイル名を決定
    const facilityName = project.facility.facilityName || '点検データ'
    const date = project.facility.inspectionDate || new Date().toISOString().split('T')[0]
    const defaultName = `${facilityName}_${option.name}_${date}${option.extension}`

    // 保存先を選択（ファイル形式に応じたダイアログを使用）
    const filePath = option.extension === '.pdf'
      ? await window.electronAPI.savePdfDialog(defaultName)
      : await window.electronAPI.saveExcelDialog(defaultName)
    if (!filePath) return

    setIsExporting(true)
    setExportStatus(null)

    try {
      switch (type) {
        case 'inspection':
          await exportInspectionToExcel(project, filePath)
          break
        case 'photoAlbum':
          await exportPhotoAlbumToExcel(project, filePath)
          break
        case 'repairReport':
          await exportRepairReportToExcel(project, filePath)
          break
        case 'blackboard':
          await exportBlackboardToPDF(project, filePath)
          break
      }
      setExportStatus({ type: 'success', message: `${option.name}を出力しました: ${filePath}` })
    } catch (error) {
      console.error('Export error:', error)
      setExportStatus({ type: 'error', message: `出力に失敗しました: ${String(error)}` })
    } finally {
      setIsExporting(false)
    }
  }

  const handleExportAll = async () => {
    const folderPath = await window.electronAPI.selectFolderDialog()
    if (!folderPath) return

    setIsExporting(true)
    setExportStatus(null)

    const facilityName = project.facility.facilityName || '点検データ'
    const date = project.facility.inspectionDate || new Date().toISOString().split('T')[0]
    const separator = folderPath.includes('/') ? '/' : '\\'
    const results: string[] = []

    try {
      // 有効なオプションを順番に出力
      for (const option of exportOptions) {
        if (!option.enabled) continue

        const filePath = `${folderPath}${separator}${facilityName}_${option.name}_${date}${option.extension}`

        try {
          switch (option.id) {
            case 'inspection':
              await exportInspectionToExcel(project, filePath)
              break
            case 'photoAlbum':
              await exportPhotoAlbumToExcel(project, filePath)
              break
            case 'repairReport':
              await exportRepairReportToExcel(project, filePath)
              break
            case 'blackboard':
              await exportBlackboardToPDF(project, filePath)
              break
          }
          results.push(`${option.name}: 成功`)
        } catch (error) {
          results.push(`${option.name}: 失敗 - ${String(error)}`)
        }
      }

      setExportStatus({
        type: results.every(r => r.includes('成功')) ? 'success' : 'error',
        message: `一括出力完了\n${results.join('\n')}`
      })
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* ステータス表示 */}
      {exportStatus && (
        <div className={`mb-4 p-4 rounded-lg ${
          exportStatus.type === 'success'
            ? 'bg-green-50 border border-green-200 text-green-800'
            : 'bg-red-50 border border-red-200 text-red-800'
        }`}>
          <div className="flex items-start gap-2">
            <span>{exportStatus.type === 'success' ? '✓' : '✕'}</span>
            <p className="whitespace-pre-wrap">{exportStatus.message}</p>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-800 mb-6">出力設定</h3>

        <div className="space-y-4">
          {exportOptions.map((option) => (
            <div
              key={option.id}
              className={`flex items-center justify-between p-4 rounded-lg border ${
                option.enabled
                  ? 'border-gray-200 bg-white'
                  : 'border-gray-100 bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-4">
                <span className="text-2xl">{option.icon}</span>
                <div>
                  <h4 className={`font-medium ${option.enabled ? 'text-gray-800' : 'text-gray-400'}`}>
                    {option.name}
                  </h4>
                  <p className="text-sm text-gray-500">{option.description}</p>
                  {!option.enabled && (
                    <p className="text-xs text-orange-500 mt-1">
                      データがありません
                    </p>
                  )}
                </div>
              </div>
              <button
                onClick={() => handleExport(option.id)}
                disabled={!option.enabled || isExporting}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  option.enabled && !isExporting
                    ? 'bg-blue-600 text-white hover:bg-blue-700'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {isExporting ? '出力中...' : '出力'}
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mt-6">
        <h3 className="text-lg font-medium text-gray-800 mb-4">一括出力</h3>
        <p className="text-sm text-gray-500 mb-4">
          すべてのデータを指定したフォルダに一括出力します。
        </p>
        <button
          onClick={handleExportAll}
          disabled={isExporting || exportOptions.every(o => !o.enabled)}
          className={`w-full px-4 py-3 rounded-lg transition-colors ${
            !isExporting && exportOptions.some(o => o.enabled)
              ? 'bg-green-600 text-white hover:bg-green-700'
              : 'bg-gray-200 text-gray-400 cursor-not-allowed'
          }`}
        >
          {isExporting ? '出力中...' : 'すべて出力'}
        </button>
      </div>

      {/* 出力形式の説明 */}
      <div className="bg-gray-50 rounded-lg p-4 mt-6">
        <h4 className="text-sm font-medium text-gray-700 mb-2">出力形式について</h4>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• 点検表・写真台帳・修繕報告書: Excel形式 (.xlsx)</li>
          <li>• 工事用黒板: PDF形式 (.pdf)</li>
        </ul>
      </div>
    </div>
  )
}
