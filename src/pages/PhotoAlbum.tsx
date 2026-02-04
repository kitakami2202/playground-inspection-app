import { useState } from 'react'
import { v4 as uuidv4 } from 'uuid'
import { useProjectStore } from '../store/projectStore'
import { equipmentMaster } from '../data/equipmentMaster'
import type { Photo, PhotoPage } from '../types'

const PHOTOS_PER_PAGE = 6

export default function PhotoAlbum() {
  const { project, updatePhotoAlbum } = useProjectStore()
  const { pages } = project.photoAlbum
  const [currentPageIndex, setCurrentPageIndex] = useState(0)
  const [editingPhoto, setEditingPhoto] = useState<Photo | null>(null)

  const totalPhotos = pages.reduce((acc, page) => acc + page.photos.length, 0)
  const currentPage = pages[currentPageIndex]

  // ページ追加
  const handleAddPage = () => {
    const newPage: PhotoPage = {
      pageNumber: pages.length + 1,
      photos: []
    }
    updatePhotoAlbum({ pages: [...pages, newPage] })
    setCurrentPageIndex(pages.length)
  }

  // ページ削除
  const handleDeletePage = (index: number) => {
    if (pages.length <= 1) {
      alert('最後のページは削除できません')
      return
    }
    if (!confirm(`ページ ${index + 1} を削除しますか？\nこのページの写真もすべて削除されます。`)) {
      return
    }

    const newPages = pages.filter((_, i) => i !== index).map((page, i) => ({
      ...page,
      pageNumber: i + 1
    }))
    updatePhotoAlbum({ pages: newPages })

    if (currentPageIndex >= newPages.length) {
      setCurrentPageIndex(newPages.length - 1)
    }
  }

  // 写真追加
  const handleAddPhotos = async () => {
    const filePaths = await window.electronAPI.openImageDialog()
    if (!filePaths || filePaths.length === 0) return

    // 現在のページがない場合は作成
    let targetPages = [...pages]
    if (targetPages.length === 0) {
      targetPages = [{ pageNumber: 1, photos: [] }]
    }

    // 写真を追加
    const newPhotos: Photo[] = filePaths.map((filePath, index) => ({
      photoId: uuidv4(),
      photoNumber: totalPhotos + index + 1,
      filePath,
      location: '',
      shootingDate: new Date().toISOString().split('T')[0],
      equipmentName: '',
      condition: ''
    }))

    // ページに振り分け
    let photoIndex = 0
    let pageIndex = currentPageIndex >= 0 ? currentPageIndex : 0

    while (photoIndex < newPhotos.length) {
      // 現在のページが満杯なら次のページへ
      if (pageIndex >= targetPages.length) {
        targetPages.push({
          pageNumber: targetPages.length + 1,
          photos: []
        })
      }

      const currentPage = targetPages[pageIndex]
      const remainingSlots = PHOTOS_PER_PAGE - currentPage.photos.length

      if (remainingSlots > 0) {
        const photosToAdd = newPhotos.slice(photoIndex, photoIndex + remainingSlots)
        targetPages[pageIndex] = {
          ...currentPage,
          photos: [...currentPage.photos, ...photosToAdd]
        }
        photoIndex += photosToAdd.length
      }

      if (targetPages[pageIndex].photos.length >= PHOTOS_PER_PAGE) {
        pageIndex++
      }
    }

    updatePhotoAlbum({ pages: targetPages })

    // ページが追加された場合、最後に追加されたページを表示
    if (targetPages.length > pages.length) {
      setCurrentPageIndex(pageIndex > 0 ? pageIndex - 1 : 0)
    }
  }

  // 写真削除
  const handleDeletePhoto = (photoId: string) => {
    if (!confirm('この写真を削除しますか？')) return

    const newPages = pages.map(page => ({
      ...page,
      photos: page.photos.filter(p => p.photoId !== photoId)
    }))

    // 写真番号を振り直し
    let photoNumber = 1
    const renumberedPages = newPages.map(page => ({
      ...page,
      photos: page.photos.map(photo => ({
        ...photo,
        photoNumber: photoNumber++
      }))
    }))

    updatePhotoAlbum({ pages: renumberedPages })
  }

  // 写真情報更新
  const handleUpdatePhoto = (updatedPhoto: Photo) => {
    const newPages = pages.map(page => ({
      ...page,
      photos: page.photos.map(p =>
        p.photoId === updatedPhoto.photoId ? updatedPhoto : p
      )
    }))
    updatePhotoAlbum({ pages: newPages })
    setEditingPhoto(null)
  }

  // 初期ページがない場合は作成
  if (pages.length === 0) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-center py-12">
            <div className="text-6xl mb-4">📷</div>
            <h3 className="text-xl font-medium text-gray-800 mb-2">写真台帳を開始</h3>
            <p className="text-gray-500 mb-6">
              写真を追加して点検記録を作成しましょう
            </p>
            <button
              onClick={handleAddPhotos}
              className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              写真を追加
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto">
      {/* ヘッダー */}
      <div className="bg-white rounded-lg shadow p-4 mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-medium text-gray-800">写真台帳</h3>
            <p className="text-sm text-gray-500">
              合計 {totalPhotos} 枚 / {pages.length} ページ
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleAddPhotos}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              + 写真追加
            </button>
            <button
              onClick={handleAddPage}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
            >
              + ページ追加
            </button>
          </div>
        </div>
      </div>

      {/* ページナビゲーション */}
      <div className="bg-white rounded-lg shadow p-2 mb-4">
        <div className="flex items-center gap-2 overflow-x-auto">
          {pages.map((page, index) => (
            <button
              key={index}
              onClick={() => setCurrentPageIndex(index)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors whitespace-nowrap ${
                currentPageIndex === index
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <span>ページ {page.pageNumber}</span>
              <span className="text-xs opacity-75">({page.photos.length}枚)</span>
              {pages.length > 1 && (
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleDeletePage(index)
                  }}
                  className={`ml-1 w-5 h-5 rounded-full flex items-center justify-center text-xs ${
                    currentPageIndex === index
                      ? 'bg-blue-500 hover:bg-blue-400'
                      : 'bg-gray-200 hover:bg-gray-300'
                  }`}
                >
                  ×
                </button>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* 写真グリッド */}
      <div className="bg-white rounded-lg shadow p-6">
        {currentPage && currentPage.photos.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {currentPage.photos.map((photo) => (
              <PhotoCard
                key={photo.photoId}
                photo={photo}
                onEdit={() => setEditingPhoto(photo)}
                onDelete={() => handleDeletePhoto(photo.photoId)}
              />
            ))}
            {/* 空のスロット */}
            {Array.from({ length: PHOTOS_PER_PAGE - currentPage.photos.length }).map((_, i) => (
              <div
                key={`empty-${i}`}
                onClick={handleAddPhotos}
                className="aspect-[4/3] border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center cursor-pointer hover:bg-gray-50 transition-colors"
              >
                <div className="text-center text-gray-400">
                  <div className="text-3xl mb-1">+</div>
                  <div className="text-sm">写真追加</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 border-2 border-dashed border-gray-300 rounded-lg">
            <div className="text-4xl mb-4">📷</div>
            <p className="text-gray-500 mb-4">このページには写真がありません</p>
            <button
              onClick={handleAddPhotos}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              写真を追加
            </button>
          </div>
        )}
      </div>

      {/* 写真編集モーダル */}
      {editingPhoto && (
        <PhotoEditModal
          photo={editingPhoto}
          onSave={handleUpdatePhoto}
          onClose={() => setEditingPhoto(null)}
        />
      )}
    </div>
  )
}

// 写真カードコンポーネント
interface PhotoCardProps {
  photo: Photo
  onEdit: () => void
  onDelete: () => void
}

function PhotoCard({ photo, onEdit, onDelete }: PhotoCardProps) {
  const [imageError, setImageError] = useState(false)

  return (
    <div className="border rounded-lg overflow-hidden bg-white">
      {/* 画像プレビュー */}
      <div className="aspect-[4/3] bg-gray-100 relative">
        {!imageError ? (
          <img
            src={`file://${photo.filePath}`}
            alt={`写真 ${photo.photoNumber}`}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-400">
            <div className="text-center">
              <div className="text-3xl mb-1">🖼️</div>
              <div className="text-xs">画像を読み込めません</div>
            </div>
          </div>
        )}
        <div className="absolute top-2 left-2 bg-black bg-opacity-60 text-white text-xs px-2 py-1 rounded">
          No.{photo.photoNumber}
        </div>
      </div>

      {/* 写真情報 */}
      <div className="p-3">
        <div className="text-sm space-y-1">
          <div className="flex justify-between">
            <span className="text-gray-500">遊具:</span>
            <span className="text-gray-800 truncate ml-2">{photo.equipmentName || '未設定'}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-500">撮影日:</span>
            <span className="text-gray-800">{photo.shootingDate || '未設定'}</span>
          </div>
        </div>
        <div className="flex gap-2 mt-3">
          <button
            onClick={onEdit}
            className="flex-1 px-3 py-1.5 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors"
          >
            編集
          </button>
          <button
            onClick={onDelete}
            className="px-3 py-1.5 text-sm bg-red-100 text-red-600 rounded hover:bg-red-200 transition-colors"
          >
            削除
          </button>
        </div>
      </div>
    </div>
  )
}

// 写真編集モーダル
interface PhotoEditModalProps {
  photo: Photo
  onSave: (photo: Photo) => void
  onClose: () => void
}

function PhotoEditModal({ photo, onSave, onClose }: PhotoEditModalProps) {
  const [editedPhoto, setEditedPhoto] = useState<Photo>({ ...photo })
  const [imageError, setImageError] = useState(false)

  const handleChange = (field: keyof Photo, value: string | number) => {
    setEditedPhoto(prev => ({ ...prev, [field]: value }))
  }

  const handleSave = () => {
    onSave(editedPhoto)
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-medium text-gray-800">
              写真 No.{photo.photoNumber} の編集
            </h3>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* 画像プレビュー */}
            <div className="aspect-[4/3] bg-gray-100 rounded-lg overflow-hidden">
              {!imageError ? (
                <img
                  src={`file://${photo.filePath}`}
                  alt={`写真 ${photo.photoNumber}`}
                  className="w-full h-full object-contain"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-gray-400">
                  <div className="text-center">
                    <div className="text-4xl mb-2">🖼️</div>
                    <div className="text-sm">画像を読み込めません</div>
                  </div>
                </div>
              )}
            </div>

            {/* 編集フォーム */}
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  撮影位置・場所
                </label>
                <input
                  type="text"
                  value={editedPhoto.location}
                  onChange={(e) => handleChange('location', e.target.value)}
                  placeholder="例: 公園北側入口付近"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  撮影日
                </label>
                <input
                  type="date"
                  value={editedPhoto.shootingDate}
                  onChange={(e) => handleChange('shootingDate', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  遊具名
                </label>
                <select
                  value={editedPhoto.equipmentName}
                  onChange={(e) => handleChange('equipmentName', e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">選択してください</option>
                  <option value="全景">全景</option>
                  {equipmentMaster.map((eq) => (
                    <option key={eq.id} value={eq.name}>
                      {eq.icon} {eq.name}
                    </option>
                  ))}
                  <option value="その他">その他</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  状況・コメント
                </label>
                <textarea
                  value={editedPhoto.condition}
                  onChange={(e) => handleChange('condition', e.target.value)}
                  placeholder="例: 塗装の剥離あり、要補修"
                  rows={3}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                />
              </div>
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
