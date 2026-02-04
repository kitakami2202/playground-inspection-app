// プロジェクトデータの型定義

export interface Facility {
  facilityNumber: string
  facilityName: string
  address: string
  inspectionDate: string
  companyName: string
  inspectorName: string
}

export interface InspectionItem {
  category: string
  itemId: string
  itemName: string
  result: 'A' | 'B' | 'C' | 'D' | ''
  comment: string
}

export interface InspectionResult {
  [equipmentId: string]: {
    items: InspectionItem[]
  }
}

export interface Inspection {
  selectedEquipment: string[]
  results: InspectionResult
}

export interface Photo {
  photoId: string
  photoNumber: number
  filePath: string
  location: string
  shootingDate: string
  equipmentName: string
  condition: string
}

export interface PhotoPage {
  pageNumber: number
  photos: Photo[]
}

export interface PhotoAlbum {
  pages: PhotoPage[]
}

export interface RepairProcess {
  processId: string
  processNumber: number
  processName: string
  beforePhoto: string
  afterPhoto: string
  condition: string
}

export interface RepairReport {
  corporateName: string
  workerName: string
  repairDate: string
  workLocation: string
  workName: string
  processes: RepairProcess[]
}

export interface Blackboard {
  workName: string
  location: string
  date: string
  companyName: string
  equipmentName: string
  processes: string[]
}

export interface Project {
  version: string
  projectId: string
  createdAt: string
  updatedAt: string
  filePath?: string
  facility: Facility
  inspection: Inspection
  photoAlbum: PhotoAlbum
  repairReport: RepairReport
  blackboard: Blackboard
}

// Electron API の型定義
declare global {
  interface Window {
    electronAPI: {
      saveFileDialog: (defaultName: string) => Promise<string | undefined>
      savePdfDialog: (defaultName: string) => Promise<string | undefined>
      saveExcelDialog: (defaultName: string) => Promise<string | undefined>
      openFileDialog: () => Promise<string | undefined>
      openImageDialog: () => Promise<string[]>
      saveFile: (filePath: string, data: string) => Promise<{ success: boolean; error?: string }>
      saveBinaryFile: (filePath: string, base64Data: string) => Promise<{ success: boolean; error?: string }>
      readFile: (filePath: string) => Promise<{ success: boolean; data?: string; error?: string }>
      selectFolderDialog: () => Promise<string | undefined>
      readImageAsBase64: (filePath: string) => Promise<{ success: boolean; data?: string; extension?: string; error?: string }>
    }
  }
}

export {}
