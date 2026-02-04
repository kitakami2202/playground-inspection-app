import { useNavigate } from 'react-router-dom'
import { useProjectStore } from '../store/projectStore'

export default function Home() {
  const navigate = useNavigate()
  const { project, isDirty, newProject, loadProject, setFilePath, markSaved } = useProjectStore()

  const handleNewProject = () => {
    if (isDirty) {
      const confirmed = window.confirm('保存されていない変更があります。新規作成しますか？')
      if (!confirmed) return
    }
    newProject()
  }

  const handleOpenProject = async () => {
    if (isDirty) {
      const confirmed = window.confirm('保存されていない変更があります。開きますか？')
      if (!confirmed) return
    }

    const filePath = await window.electronAPI.openFileDialog()
    if (!filePath) return

    const result = await window.electronAPI.readFile(filePath)
    if (result.success && result.data) {
      const projectData = JSON.parse(result.data)
      loadProject({ ...projectData, filePath })
    } else {
      alert('ファイルの読み込みに失敗しました')
    }
  }

  const handleSaveProject = async () => {
    let filePath = project.filePath

    if (!filePath) {
      const fileName = project.facility.facilityName
        ? `${project.facility.facilityName}_点検データ.json`
        : '新規プロジェクト.json'
      filePath = await window.electronAPI.saveFileDialog(fileName)
      if (!filePath) return
      setFilePath(filePath)
    }

    const result = await window.electronAPI.saveFile(filePath, JSON.stringify(project, null, 2))
    if (result.success) {
      markSaved()
      alert('保存しました')
    } else {
      alert('保存に失敗しました')
    }
  }

  const menuItems = [
    {
      icon: '📋',
      label: '施設情報',
      description: '施設の基本情報を入力',
      path: '/facility',
      status: project.facility.facilityName ? '入力済み' : '未入力'
    },
    {
      icon: '✅',
      label: '点検表',
      description: '遊具の点検結果を入力',
      path: '/inspection',
      status: `${project.inspection.selectedEquipment.length}件選択`
    },
    {
      icon: '📷',
      label: '写真台帳',
      description: '点検写真を管理',
      path: '/photo-album',
      status: `${project.photoAlbum.pages.reduce((acc, p) => acc + p.photos.length, 0)}枚`
    },
    {
      icon: '🔧',
      label: '修繕報告',
      description: '修繕作業を記録',
      path: '/repair-report',
      status: `${project.repairReport.processes.length}件`
    },
    {
      icon: '🏗️',
      label: '工事黒板',
      description: '現場掲示用黒板を作成',
      path: '/blackboard',
      status: project.blackboard.workName ? '入力済み' : '未入力'
    },
    {
      icon: '📤',
      label: 'Excel出力',
      description: 'データをExcelに出力',
      path: '/export',
      status: ''
    }
  ]

  return (
    <div className="max-w-4xl mx-auto">
      {/* プロジェクト操作 */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="font-medium text-gray-800">
              📁 プロジェクト: {project.facility.facilityName || '新規プロジェクト'}
              {isDirty && <span className="text-orange-500 ml-1">（未保存）</span>}
            </h3>
            {project.filePath && (
              <p className="text-xs text-gray-400 mt-1">{project.filePath}</p>
            )}
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={handleNewProject}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            新規作成
          </button>
          <button
            onClick={handleOpenProject}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            開く
          </button>
          <button
            onClick={handleSaveProject}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            保存
          </button>
        </div>
      </div>

      {/* メインメニュー */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {menuItems.map((item) => (
          <button
            key={item.path}
            onClick={() => navigate(item.path)}
            className="bg-white rounded-lg shadow p-6 text-left hover:shadow-md transition-shadow"
          >
            <div className="text-3xl mb-3">{item.icon}</div>
            <h3 className="font-medium text-gray-800 mb-1">{item.label}</h3>
            <p className="text-sm text-gray-500 mb-2">{item.description}</p>
            {item.status && (
              <span className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                {item.status}
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  )
}
