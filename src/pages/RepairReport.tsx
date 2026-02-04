import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useProjectStore } from '../store/projectStore'
import type { RepairProcess } from '../types'

export default function RepairReport() {
  const { project, updateRepairReport } = useProjectStore()
  const { repairReport } = project
  const [editingProcess, setEditingProcess] = useState<RepairProcess | null>(null)

  const handleChange = (field: string, value: string) => {
    updateRepairReport({ [field]: value })
  }

  // 工程追加
  const handleAddProcess = () => {
    const newProcess: RepairProcess = {
      processId: uuidv4(),
      processNumber: repairReport.processes.length + 1,
      processName: '',
      beforePhoto: '',
      afterPhoto: '',
      condition: ''
    }
    updateRepairReport({
      processes: [...repairReport.processes, newProcess]
    })
    setEditingProcess(newProcess)
  }

  // 工程削除
  const handleDeleteProcess = (processId: string) => {
    if (!confirm('この工程を削除しますか？')) return

    const newProcesses = repairReport.processes
      .filter(p => p.processId !== processId)
      .map((p, index) => ({ ...p, processNumber: index + 1 }))

    updateRepairReport({ processes: newProcesses })
  }

  // 工程更新
  const handleUpdateProcess = (updatedProcess: RepairProcess) => {
    const newProcesses = repairReport.processes.map(p =>
      p.processId === updatedProcess.processId ? updatedProcess : p
    )
    updateRepairReport({ processes: newProcesses })
    setEditingProcess(null)
  }

  // 写真選択
  const handleSelectPhoto = async (processId: string, type: 'before' | 'after') => {
    const filePaths = await window.electronAPI.openImageDialog()
    if (!filePaths || filePaths.length === 0) return

    const newProcesses = repairReport.processes.map(p => {
      if (p.processId !== processId) return p
      return {
        ...p,
        [type === 'before' ? 'beforePhoto' : 'afterPhoto']: filePaths[0]
      }
    })
    updateRepairReport({ processes: newProcesses })
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* 基本情報 */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h3 className="text-lg font-medium text-gray-800 mb-6">修繕情報</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              法人名
            </label>
            <input
              type="text"
              value={repairReport.corporateName}
              onChange={(e) => handleChange('corporateName', e.target.value)}
              placeholder="例: ○○点検株式会社"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              作業者
            </label>
            <input
              type="text"
              value={repairReport.workerName}
              onChange={(e) => handleChange('workerName', e.target.value)}
              placeholder="例: 田中太郎"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              修繕日
            </label>
            <input
              type="date"
              value={repairReport.repairDate}
              onChange={(e) => handleChange('repairDate', e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              業務場所
            </label>
            <input
              type="text"
              value={repairReport.workLocation}
              onChange={(e) => handleChange('workLocation', e.target.value)}
              placeholder="例: ○○公園"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              業務名
            </label>
            <input
              type="text"
              value={repairReport.workName}
              onChange={(e) => handleChange('workName', e.target.value)}
              placeholder="例: 遊具修繕工事"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* 工程一覧 */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-medium text-gray-800">工程一覧</h3>
            <p className="text-sm text-gray-500">
              {repairReport.processes.length}件の工程
            </p>
          </div>
          <button
            onClick={handleAddProcess}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            + 工程追加
          </button>
        </div>

        {repairReport.processes.length === 0 ? (
          <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="text-4xl mb-4">🔧</div>
            <p className="text-gray-500 mb-4">
              工程がありません
            </p>
            <button
              onClick={handleAddProcess}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              最初の工程を追加
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {repairReport.processes.map((process) => (
              <ProcessCard
                key={process.processId}
                process={process}
                onEdit={() => setEditingProcess(process)}
                onDelete={() => handleDeleteProcess(process.processId)}
                onSelectPhoto={handleSelectPhoto}
              />
            ))}
          </div>
        )}
      </div>

      {/* 工程編集モーダル */}
      {editingProcess && (
        <ProcessEditModal
          process={editingProcess}
          onSave={handleUpdateProcess}
          onClose={() => setEditingProcess(null)}
          onSelectPhoto={handleSelectPhoto}
        />
      )}
    </div>
  )
}

// 工程カードコンポーネント
interface ProcessCardProps {
  process: RepairProcess
  onEdit: () => void
  onDelete: () => void
  onSelectPhoto: (processId: string, type: 'before' | 'after') => void
}

function ProcessCard({ process, onEdit, onDelete, onSelectPhoto }: ProcessCardProps) {
  const [beforeError, setBeforeError] = useState(false)
  const [afterError, setAfterError] = useState(false)

  return (
    <div className="border rounded-lg p-4">
      <div className="flex items-start justify-between mb-4">
        <div>
          <span className="inline-flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full text-sm font-bold mr-2">
            {process.processNumber}
          </span>
          <span className="font-medium text-gray-800">
            {process.processName || '(工程名未設定)'}
          </span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={onEdit}
            className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            編集
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-1 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
          >
            削除
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* 施工前 */}
        <div>
          <p className="text-sm text-gray-600 mb-2">施工前</p>
          {process.beforePhoto ? (
            <div className="aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden relative">
              {!beforeError ? (
                <img
                  src={`file://${process.beforePhoto}`}
                  alt="施工前"
                  className="w-full h-full object-cover"
                  onError={() => setBeforeError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  画像を読み込めません
                </div>
              )}
              <button
                onClick={() => onSelectPhoto(process.processId, 'before')}
                className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded"
              >
                変更
              </button>
            </div>
          ) : (
            <button
              onClick={() => onSelectPhoto(process.processId, 'before')}
              className="aspect-[4/3] w-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <span className="text-gray-400">+ 写真追加</span>
            </button>
          )}
        </div>

        {/* 施工後 */}
        <div>
          <p className="text-sm text-gray-600 mb-2">施工後</p>
          {process.afterPhoto ? (
            <div className="aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden relative">
              {!afterError ? (
                <img
                  src={`file://${process.afterPhoto}`}
                  alt="施工後"
                  className="w-full h-full object-cover"
                  onError={() => setAfterError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  画像を読み込めません
                </div>
              )}
              <button
                onClick={() => onSelectPhoto(process.processId, 'after')}
                className="absolute bottom-2 right-2 px-2 py-1 bg-black bg-opacity-50 text-white text-xs rounded"
              >
                変更
              </button>
            </div>
          ) : (
            <button
              onClick={() => onSelectPhoto(process.processId, 'after')}
              className="aspect-[4/3] w-full border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center hover:bg-gray-50 transition-colors"
            >
              <span className="text-gray-400">+ 写真追加</span>
            </button>
          )}
        </div>
      </div>

      {process.condition && (
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">{process.condition}</p>
        </div>
      )}
    </div>
  )
}

// 工程編集モーダル
interface ProcessEditModalProps {
  process: RepairProcess
  onSave: (process: RepairProcess) => void
  onClose: () => void
  onSelectPhoto: (processId: string, type: 'before' | 'after') => void
}

function ProcessEditModal({ process, onSave, onClose }: ProcessEditModalProps) {
  const [editedProcess, setEditedProcess] = useState<RepairProcess>({ ...process })

  const handleChange = (field: keyof RepairProcess, value: string | number) => {
    setEditedProcess(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    onSave(editedProcess)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-lg w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-800">
              工程 {process.processNumber} の編集
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                工程名
              </label>
              <input
                type="text"
                value={editedProcess.processName}
                onChange={(e) => handleChange('processName', e.target.value)}
                placeholder="例: ボルト交換"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                状況・コメント
              </label>
              <textarea
                value={editedProcess.condition}
                onChange={(e) => handleChange('condition', e.target.value)}
                placeholder="例: ボルトの腐食が進行していたため、ステンレス製ボルトに交換"
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-6 pt-4 border-t">
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              キャンセル
            </button>
            <button
              onClick={handleSave}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              保存
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
