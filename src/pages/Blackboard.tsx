import { useState, useRef } from 'react'
import { useProjectStore } from '../store/projectStore'
import { exportBlackboardToPDF } from '../services/pdfExport'

export default function Blackboard() {
  const { project, updateBlackboard } = useProjectStore()
  const { blackboard } = project
  const [isExporting, setIsExporting] = useState(false)
  const previewRef = useRef<HTMLDivElement>(null)

  const handleChange = (field: string, value: string) => {
    updateBlackboard({ [field]: value })
  }

  const handleProcessChange = (index: number, value: string) => {
    const newProcesses = [...blackboard.processes]
    newProcesses[index] = value
    updateBlackboard({ processes: newProcesses })
  }

  const handleExportPDF = async () => {
    const facilityName = project.facility.facilityName || '黒板'
    const date = blackboard.date || new Date().toISOString().split('T')[0]
    const defaultName = `${facilityName}_工事用黒板_${date}.pdf`

    const filePath = await window.electronAPI.savePdfDialog(defaultName)
    if (!filePath) return

    setIsExporting(true)
    try {
      await exportBlackboardToPDF(project, filePath, previewRef.current || undefined)
      alert(`PDF出力が完了しました:\n${filePath}`)
    } catch (error) {
      alert(`PDF出力に失敗しました:\n${String(error)}`)
    } finally {
      setIsExporting(false)
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 入力フォーム */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-6">入力</h3>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                工事名
              </label>
              <input
                type="text"
                value={blackboard.workName}
                onChange={(e) => handleChange('workName', e.target.value)}
                placeholder="例: ○○公園遊具点検"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                場所
              </label>
              <input
                type="text"
                value={blackboard.location}
                onChange={(e) => handleChange('location', e.target.value)}
                placeholder="例: ○○市△△町"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                日付
              </label>
              <input
                type="date"
                value={blackboard.date}
                onChange={(e) => handleChange('date', e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                会社名
              </label>
              <input
                type="text"
                value={blackboard.companyName}
                onChange={(e) => handleChange('companyName', e.target.value)}
                placeholder="例: ○○点検株式会社"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                遊具名
              </label>
              <input
                type="text"
                value={blackboard.equipmentName}
                onChange={(e) => handleChange('equipmentName', e.target.value)}
                placeholder="例: 滑り台"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                工程名 (6つまで)
              </label>
              <div className="space-y-2">
                {blackboard.processes.map((process, index) => (
                  <input
                    key={index}
                    type="text"
                    value={process}
                    onChange={(e) => handleProcessChange(index, e.target.value)}
                    placeholder={index === 0 ? '例: 全景' : `工程${index}`}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* プレビュー */}
        <div className="bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-800 mb-6">プレビュー</h3>

          {/* PDF出力用のプレビュー要素 */}
          <div
            ref={previewRef}
            className="border-4 border-gray-800 rounded-lg p-4 bg-green-800 text-white"
            style={{ fontFamily: 'sans-serif' }}
          >
            <div className="text-center border-b border-white pb-2 mb-4">
              <h4 className="text-lg font-bold">工事用黒板</h4>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex">
                <span className="w-20 flex-shrink-0">工事名:</span>
                <span>{blackboard.workName || '―'}</span>
              </div>
              <div className="flex">
                <span className="w-20 flex-shrink-0">場　所:</span>
                <span>{blackboard.location || '―'}</span>
              </div>
              <div className="flex">
                <span className="w-20 flex-shrink-0">日　付:</span>
                <span>{blackboard.date || '―'}</span>
              </div>
              <div className="flex">
                <span className="w-20 flex-shrink-0">会社名:</span>
                <span>{blackboard.companyName || '―'}</span>
              </div>
              <div className="flex">
                <span className="w-20 flex-shrink-0">遊具名:</span>
                <span>{blackboard.equipmentName || '―'}</span>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-white">
              <div className="grid grid-cols-3 gap-2 text-xs text-center">
                {blackboard.processes.map((process, index) => (
                  <div key={index} className="border border-white p-2 h-16 flex items-center justify-center">
                    {process || `工程${index + 1}`}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 space-x-2">
            <button
              onClick={handleExportPDF}
              disabled={isExporting || !blackboard.workName}
              className={`px-4 py-2 rounded-lg transition-colors ${
                !isExporting && blackboard.workName
                  ? 'bg-blue-600 text-white hover:bg-blue-700'
                  : 'bg-gray-200 text-gray-400 cursor-not-allowed'
              }`}
            >
              {isExporting ? 'PDF出力中...' : 'PDF出力'}
            </button>
          </div>
          {!blackboard.workName && (
            <p className="text-orange-500 text-xs mt-2">
              工事名を入力するとPDF出力が可能になります
            </p>
          )}
        </div>
      </div>
    </div>
  )
}
