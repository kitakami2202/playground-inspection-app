import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { useProjectStore } from '../../store/projectStore'

const navItems = [
  { path: '/', label: 'ホーム', icon: '🏠' },
  { path: '/facility', label: '施設情報', icon: '📋' },
  { path: '/inspection', label: '点検表', icon: '✅' },
  { path: '/photo-album', label: '写真台帳', icon: '📷' },
  { path: '/repair-report', label: '修繕報告', icon: '🔧' },
  { path: '/blackboard', label: '工事黒板', icon: '🏗️' },
  { path: '/export', label: '出力', icon: '📤' }
]

export default function MainLayout() {
  const location = useLocation()
  const { project, isDirty } = useProjectStore()

  const currentPage = navItems.find(item => item.path === location.pathname)

  return (
    <div className="flex h-screen bg-gray-100">
      {/* サイドバー */}
      <aside className="w-64 bg-white shadow-lg flex flex-col">
        <div className="p-4 border-b">
          <h1 className="text-lg font-bold text-gray-800">遊具点検管理</h1>
          <p className="text-xs text-gray-500 mt-1">
            {project.facility.facilityName || '新規プロジェクト'}
            {isDirty && <span className="text-orange-500 ml-1">*</span>}
          </p>
        </div>

        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navItems.map((item) => (
              <li key={item.path}>
                <NavLink
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 font-medium'
                        : 'text-gray-600 hover:bg-gray-50'
                    }`
                  }
                >
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.label}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <div className="p-4 border-t text-xs text-gray-400">
          <div className="flex items-center gap-1 mb-1">
            <span className="w-2 h-2 bg-green-500 rounded-full"></span>
            <span>自動保存: オン</span>
          </div>
          <div>v1.0.0</div>
        </div>
      </aside>

      {/* メインコンテンツ */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* ヘッダー */}
        <header className="bg-white shadow-sm px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">
            {currentPage?.icon} {currentPage?.label}
          </h2>
          <div className="text-sm text-gray-500">
            {project.facility.inspectionDate && (
              <span>点検日: {project.facility.inspectionDate}</span>
            )}
          </div>
        </header>

        {/* コンテンツエリア */}
        <div className="flex-1 overflow-auto p-6">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
