import { useState, useEffect } from 'react'
import { useProjectStore } from '../store/projectStore'
import { equipmentMaster, equipmentCategories, getEquipmentById } from '../data/equipmentMaster'
import { getInspectionItemsForEquipment, groupItemsByCategory, inspectionCategories } from '../data/inspectionItemsMaster'
import type { InspectionItem } from '../types'

// 判定ボタンの色定義
const resultColors = {
  A: { bg: 'bg-green-500', hover: 'hover:bg-green-600', text: 'text-white', label: 'A:異常なし' },
  B: { bg: 'bg-yellow-500', hover: 'hover:bg-yellow-600', text: 'text-white', label: 'B:経過観察' },
  C: { bg: 'bg-orange-500', hover: 'hover:bg-orange-600', text: 'text-white', label: 'C:要修繕' },
  D: { bg: 'bg-red-500', hover: 'hover:bg-red-600', text: 'text-white', label: 'D:使用禁止' },
}

export default function InspectionForm() {
  const { project, updateInspection } = useProjectStore()
  const [selectedEquipment, setSelectedEquipment] = useState<string[]>(
    project.inspection.selectedEquipment
  )
  const [activeTab, setActiveTab] = useState<string | null>(null)
  const [expandedCategories, setExpandedCategories] = useState<string[]>([])

  // 選択された遊具が変更されたらタブを更新
  useEffect(() => {
    if (selectedEquipment.length > 0 && !selectedEquipment.includes(activeTab || '')) {
      setActiveTab(selectedEquipment[0])
    } else if (selectedEquipment.length === 0) {
      setActiveTab(null)
    }
  }, [selectedEquipment, activeTab])

  // 遊具選択のトグル
  const handleEquipmentToggle = (equipmentId: string) => {
    const newSelection = selectedEquipment.includes(equipmentId)
      ? selectedEquipment.filter(id => id !== equipmentId)
      : [...selectedEquipment, equipmentId]

    setSelectedEquipment(newSelection)
    updateInspection({ selectedEquipment: newSelection })

    // 新しく選択した場合、結果を初期化
    if (!selectedEquipment.includes(equipmentId)) {
      initializeResults(equipmentId)
    }
  }

  // 点検結果を初期化
  const initializeResults = (equipmentId: string) => {
    const items = getInspectionItemsForEquipment(equipmentId)
    const initialItems: InspectionItem[] = items.map(item => ({
      category: item.category,
      itemId: item.id,
      itemName: item.name,
      result: '',
      comment: ''
    }))

    const newResults = {
      ...project.inspection.results,
      [equipmentId]: { items: initialItems }
    }
    updateInspection({ results: newResults })
  }

  // 点検結果の更新
  const handleResultChange = (equipmentId: string, itemId: string, result: 'A' | 'B' | 'C' | 'D' | '') => {
    const currentResults = project.inspection.results[equipmentId]
    if (!currentResults) return

    const updatedItems = currentResults.items.map(item =>
      item.itemId === itemId ? { ...item, result } : item
    )

    const newResults = {
      ...project.inspection.results,
      [equipmentId]: { items: updatedItems }
    }
    updateInspection({ results: newResults })
  }

  // コメントの更新
  const handleCommentChange = (equipmentId: string, itemId: string, comment: string) => {
    const currentResults = project.inspection.results[equipmentId]
    if (!currentResults) return

    const updatedItems = currentResults.items.map(item =>
      item.itemId === itemId ? { ...item, comment } : item
    )

    const newResults = {
      ...project.inspection.results,
      [equipmentId]: { items: updatedItems }
    }
    updateInspection({ results: newResults })
  }

  // カテゴリの展開/折りたたみ
  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    )
  }

  // 全カテゴリを展開
  const expandAllCategories = () => {
    setExpandedCategories(inspectionCategories.map(c => c.id))
  }

  // 一括判定
  const handleBulkResult = (equipmentId: string, result: 'A' | 'B' | 'C' | 'D') => {
    const currentResults = project.inspection.results[equipmentId]
    if (!currentResults) return

    const updatedItems = currentResults.items.map(item => ({
      ...item,
      result: item.result === '' ? result : item.result
    }))

    const newResults = {
      ...project.inspection.results,
      [equipmentId]: { items: updatedItems }
    }
    updateInspection({ results: newResults })
  }

  // 進捗計算
  const calculateProgress = (equipmentId: string) => {
    const results = project.inspection.results[equipmentId]
    if (!results) return { completed: 0, total: 0, percent: 0 }

    const total = results.items.length
    const completed = results.items.filter(item => item.result !== '').length
    const percent = total > 0 ? Math.round((completed / total) * 100) : 0

    return { completed, total, percent }
  }

  // カテゴリ別にグループ化された遊具を取得
  const groupedEquipment = equipmentCategories.map(cat => ({
    ...cat,
    equipment: equipmentMaster.filter(eq => eq.category === cat.id)
  }))

  return (
    <div className="max-w-6xl mx-auto">
      {/* 遊具選択セクション */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-800">点検対象の遊具を選択</h3>
          <div className="text-sm text-gray-500">
            選択済み: {selectedEquipment.length}件
          </div>
        </div>

        <div className="space-y-4">
          {groupedEquipment.map((group) => (
            <div key={group.id} className="border rounded-lg p-4">
              <h4 className="text-sm font-medium text-gray-700 mb-3">{group.name}</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
                {group.equipment.map((equipment) => (
                  <label
                    key={equipment.id}
                    className={`flex items-center p-2 rounded-lg border cursor-pointer transition-colors text-sm ${
                      selectedEquipment.includes(equipment.id)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selectedEquipment.includes(equipment.id)}
                      onChange={() => handleEquipmentToggle(equipment.id)}
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                    />
                    <span className="ml-2">{equipment.icon}</span>
                    <span className="ml-1 text-gray-700 truncate">{equipment.name}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 点検入力セクション */}
      {selectedEquipment.length > 0 && (
        <div className="bg-white rounded-lg shadow">
          {/* タブナビゲーション */}
          <div className="border-b overflow-x-auto">
            <div className="flex">
              {selectedEquipment.map((eqId) => {
                const equipment = getEquipmentById(eqId)
                const progress = calculateProgress(eqId)
                if (!equipment) return null

                return (
                  <button
                    key={eqId}
                    onClick={() => setActiveTab(eqId)}
                    className={`px-4 py-3 text-sm font-medium whitespace-nowrap border-b-2 transition-colors ${
                      activeTab === eqId
                        ? 'border-blue-500 text-blue-600 bg-blue-50'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    <span className="mr-1">{equipment.icon}</span>
                    {equipment.name}
                    <span className={`ml-2 text-xs ${
                      progress.percent === 100 ? 'text-green-600' : 'text-gray-400'
                    }`}>
                      ({progress.percent}%)
                    </span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* 点検フォーム */}
          {activeTab && (
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-lg font-medium text-gray-800">
                    {getEquipmentById(activeTab)?.name} の点検
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">
                    進捗: {calculateProgress(activeTab).completed} / {calculateProgress(activeTab).total} 項目完了
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={expandAllCategories}
                    className="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200"
                  >
                    全展開
                  </button>
                  <div className="border-l mx-2"></div>
                  <span className="text-xs text-gray-500 self-center">一括判定:</span>
                  {(['A', 'B', 'C', 'D'] as const).map((r) => (
                    <button
                      key={r}
                      onClick={() => handleBulkResult(activeTab, r)}
                      className={`px-2 py-1 text-xs rounded ${resultColors[r].bg} ${resultColors[r].hover} ${resultColors[r].text}`}
                      title={`未入力項目を全て${r}にする`}
                    >
                      {r}
                    </button>
                  ))}
                </div>
              </div>

              {/* 進捗バー */}
              <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all"
                  style={{ width: `${calculateProgress(activeTab).percent}%` }}
                ></div>
              </div>

              {/* 点検項目リスト */}
              <InspectionItemsList
                equipmentId={activeTab}
                results={project.inspection.results[activeTab]}
                expandedCategories={expandedCategories}
                onToggleCategory={toggleCategory}
                onResultChange={handleResultChange}
                onCommentChange={handleCommentChange}
              />
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// 点検項目リストコンポーネント
interface InspectionItemsListProps {
  equipmentId: string
  results: { items: InspectionItem[] } | undefined
  expandedCategories: string[]
  onToggleCategory: (categoryId: string) => void
  onResultChange: (equipmentId: string, itemId: string, result: 'A' | 'B' | 'C' | 'D' | '') => void
  onCommentChange: (equipmentId: string, itemId: string, comment: string) => void
}

function InspectionItemsList({
  equipmentId,
  results,
  expandedCategories,
  onToggleCategory,
  onResultChange,
  onCommentChange
}: InspectionItemsListProps) {
  if (!results) return null

  const items = getInspectionItemsForEquipment(equipmentId)
  const groupedMaster = groupItemsByCategory(items)

  return (
    <div className="space-y-4">
      {inspectionCategories.map((category) => {
        const categoryItems = groupedMaster[category.id]
        if (!categoryItems || categoryItems.length === 0) return null

        const isExpanded = expandedCategories.includes(category.id)
        const categoryResults = results.items.filter(item => item.category === category.id)
        const completedCount = categoryResults.filter(r => r.result !== '').length

        return (
          <div key={category.id} className="border rounded-lg">
            <button
              onClick={() => onToggleCategory(category.id)}
              className="w-full flex items-center justify-between p-4 bg-gray-50 hover:bg-gray-100 rounded-t-lg"
            >
              <div className="flex items-center gap-3">
                <span className={`transform transition-transform ${isExpanded ? 'rotate-90' : ''}`}>
                  ▶
                </span>
                <span className="font-medium text-gray-800">{category.name}</span>
                <span className="text-sm text-gray-500">
                  ({completedCount}/{categoryItems.length})
                </span>
              </div>
              {completedCount === categoryItems.length && (
                <span className="text-green-600 text-sm">完了</span>
              )}
            </button>

            {isExpanded && (
              <div className="p-4 space-y-3">
                {categoryItems.map((masterItem) => {
                  const resultItem = results.items.find(r => r.itemId === masterItem.id)
                  if (!resultItem) return null

                  return (
                    <div key={masterItem.id} className="border-b pb-3 last:border-b-0 last:pb-0">
                      <div className="flex items-start gap-4">
                        <div className="flex-1">
                          <p className="text-sm font-medium text-gray-800">{masterItem.name}</p>
                          <p className="text-xs text-gray-500 mt-1">{masterItem.description}</p>
                        </div>
                        <div className="flex gap-1">
                          {(['A', 'B', 'C', 'D'] as const).map((r) => (
                            <button
                              key={r}
                              onClick={() => onResultChange(equipmentId, masterItem.id, resultItem.result === r ? '' : r)}
                              className={`w-10 h-10 rounded-lg text-sm font-bold transition-all ${
                                resultItem.result === r
                                  ? `${resultColors[r].bg} ${resultColors[r].text} ring-2 ring-offset-2 ring-${r === 'A' ? 'green' : r === 'B' ? 'yellow' : r === 'C' ? 'orange' : 'red'}-500`
                                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                              }`}
                              title={resultColors[r].label}
                            >
                              {r}
                            </button>
                          ))}
                        </div>
                      </div>
                      {(resultItem.result === 'B' || resultItem.result === 'C' || resultItem.result === 'D') && (
                        <div className="mt-2">
                          <input
                            type="text"
                            value={resultItem.comment}
                            onChange={(e) => onCommentChange(equipmentId, masterItem.id, e.target.value)}
                            placeholder="コメントを入力（状況・対応内容など）"
                            className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}
