import { useProjectStore } from '../store/projectStore'

export default function FacilityInfo() {
  const { project, updateFacility } = useProjectStore()
  const { facility } = project

  const handleChange = (field: string, value: string) => {
    updateFacility({ [field]: value })
  }

  // 必須項目の未入力チェック
  const requiredFields = [
    { key: 'facilityName', label: '施設名' },
    { key: 'inspectionDate', label: '点検日' },
    { key: 'companyName', label: '会社名' },
    { key: 'inspectorName', label: '点検者' }
  ]

  const missingFields = requiredFields.filter(
    field => !facility[field.key as keyof typeof facility]
  )

  return (
    <div className="max-w-2xl mx-auto">
      {/* 未入力項目の警告 */}
      {missingFields.length > 0 && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
          <div className="flex items-start gap-2">
            <span className="text-yellow-500">!</span>
            <div>
              <p className="text-sm font-medium text-yellow-800">
                以下の必須項目が未入力です
              </p>
              <ul className="text-sm text-yellow-700 mt-1 list-disc list-inside">
                {missingFields.map(field => (
                  <li key={field.key}>{field.label}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow p-6">
        <h3 className="text-lg font-medium text-gray-800 mb-6">基本情報</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              施設番号
            </label>
            <input
              type="text"
              value={facility.facilityNumber}
              onChange={(e) => handleChange('facilityNumber', e.target.value)}
              placeholder="例: 001"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              施設名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={facility.facilityName}
              onChange={(e) => handleChange('facilityName', e.target.value)}
              placeholder="例: ○○公園"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                !facility.facilityName ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300'
              }`}
            />
            {!facility.facilityName && (
              <p className="text-xs text-yellow-600 mt-1">出力時に必要です</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              所在地
            </label>
            <input
              type="text"
              value={facility.address}
              onChange={(e) => handleChange('address', e.target.value)}
              placeholder="例: ○○市△△町1-2-3"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg shadow p-6 mt-6">
        <h3 className="text-lg font-medium text-gray-800 mb-6">点検情報</h3>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              点検日 <span className="text-red-500">*</span>
            </label>
            <input
              type="date"
              value={facility.inspectionDate}
              onChange={(e) => handleChange('inspectionDate', e.target.value)}
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                !facility.inspectionDate ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300'
              }`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              会社名 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={facility.companyName}
              onChange={(e) => handleChange('companyName', e.target.value)}
              placeholder="例: ○○点検株式会社"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                !facility.companyName ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300'
              }`}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              点検者 <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              value={facility.inspectorName}
              onChange={(e) => handleChange('inspectorName', e.target.value)}
              placeholder="例: 田中太郎"
              className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                !facility.inspectorName ? 'border-yellow-400 bg-yellow-50' : 'border-gray-300'
              }`}
            />
          </div>
        </div>
      </div>

      {/* 入力完了表示 */}
      {missingFields.length === 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4 mt-6">
          <div className="flex items-center gap-2">
            <span className="text-green-500">ok</span>
            <p className="text-sm text-green-800">
              必須項目がすべて入力されました
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
