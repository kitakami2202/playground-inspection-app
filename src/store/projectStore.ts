import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { v4 as uuidv4 } from 'uuid'
import type { Project, Facility, Inspection, PhotoAlbum, RepairReport, Blackboard } from '../types'

// 初期状態を生成する関数
function createInitialProject(): Project {
  return {
    version: '1.0',
    projectId: uuidv4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    facility: {
      facilityNumber: '',
      facilityName: '',
      address: '',
      inspectionDate: new Date().toISOString().split('T')[0],
      companyName: '',
      inspectorName: ''
    },
    inspection: {
      selectedEquipment: [],
      results: {}
    },
    photoAlbum: {
      pages: []
    },
    repairReport: {
      corporateName: '',
      workerName: '',
      repairDate: '',
      workLocation: '',
      workName: '',
      processes: []
    },
    blackboard: {
      workName: '',
      location: '',
      date: new Date().toISOString().split('T')[0],
      companyName: '',
      equipmentName: '',
      processes: ['', '', '', '', '', '']
    }
  }
}

interface ProjectState {
  project: Project
  isDirty: boolean
  lastAutoSave: string | null

  // アクション
  newProject: () => void
  loadProject: (project: Project) => void
  updateFacility: (facility: Partial<Facility>) => void
  updateInspection: (inspection: Partial<Inspection>) => void
  updatePhotoAlbum: (photoAlbum: Partial<PhotoAlbum>) => void
  updateRepairReport: (repairReport: Partial<RepairReport>) => void
  updateBlackboard: (blackboard: Partial<Blackboard>) => void
  setFilePath: (filePath: string) => void
  markSaved: () => void
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set) => ({
      project: createInitialProject(),
      isDirty: false,
      lastAutoSave: null,

      newProject: () => {
        set({
          project: createInitialProject(),
          isDirty: false,
          lastAutoSave: new Date().toISOString()
        })
      },

      loadProject: (project: Project) => {
        set({
          project,
          isDirty: false,
          lastAutoSave: new Date().toISOString()
        })
      },

      updateFacility: (facility: Partial<Facility>) => {
        set((state) => ({
          project: {
            ...state.project,
            facility: { ...state.project.facility, ...facility },
            updatedAt: new Date().toISOString()
          },
          isDirty: true,
          lastAutoSave: new Date().toISOString()
        }))
      },

      updateInspection: (inspection: Partial<Inspection>) => {
        set((state) => ({
          project: {
            ...state.project,
            inspection: { ...state.project.inspection, ...inspection },
            updatedAt: new Date().toISOString()
          },
          isDirty: true,
          lastAutoSave: new Date().toISOString()
        }))
      },

      updatePhotoAlbum: (photoAlbum: Partial<PhotoAlbum>) => {
        set((state) => ({
          project: {
            ...state.project,
            photoAlbum: { ...state.project.photoAlbum, ...photoAlbum },
            updatedAt: new Date().toISOString()
          },
          isDirty: true,
          lastAutoSave: new Date().toISOString()
        }))
      },

      updateRepairReport: (repairReport: Partial<RepairReport>) => {
        set((state) => ({
          project: {
            ...state.project,
            repairReport: { ...state.project.repairReport, ...repairReport },
            updatedAt: new Date().toISOString()
          },
          isDirty: true,
          lastAutoSave: new Date().toISOString()
        }))
      },

      updateBlackboard: (blackboard: Partial<Blackboard>) => {
        set((state) => ({
          project: {
            ...state.project,
            blackboard: { ...state.project.blackboard, ...blackboard },
            updatedAt: new Date().toISOString()
          },
          isDirty: true,
          lastAutoSave: new Date().toISOString()
        }))
      },

      setFilePath: (filePath: string) => {
        set((state) => ({
          project: { ...state.project, filePath }
        }))
      },

      markSaved: () => {
        set({ isDirty: false })
      }
    }),
    {
      name: 'playground-inspection-project',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        project: state.project,
        lastAutoSave: state.lastAutoSave
      })
    }
  )
)
