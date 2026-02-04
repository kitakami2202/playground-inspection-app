import { contextBridge, ipcRenderer } from 'electron'

// レンダラープロセスに公開するAPI
contextBridge.exposeInMainWorld('electronAPI', {
  // ファイル保存ダイアログ
  saveFileDialog: (defaultName: string) =>
    ipcRenderer.invoke('save-file-dialog', defaultName),

  // PDF保存ダイアログ
  savePdfDialog: (defaultName: string) =>
    ipcRenderer.invoke('save-pdf-dialog', defaultName),

  // Excel保存ダイアログ
  saveExcelDialog: (defaultName: string) =>
    ipcRenderer.invoke('save-excel-dialog', defaultName),

  // ファイル選択ダイアログ
  openFileDialog: () =>
    ipcRenderer.invoke('open-file-dialog'),

  // 画像選択ダイアログ
  openImageDialog: () =>
    ipcRenderer.invoke('open-image-dialog'),

  // ファイル保存
  saveFile: (filePath: string, data: string) =>
    ipcRenderer.invoke('save-file', filePath, data),

  // バイナリファイル保存（Base64形式）
  saveBinaryFile: (filePath: string, base64Data: string) =>
    ipcRenderer.invoke('save-binary-file', filePath, base64Data),

  // ファイル読み込み
  readFile: (filePath: string) =>
    ipcRenderer.invoke('read-file', filePath),

  // フォルダ選択ダイアログ
  selectFolderDialog: () =>
    ipcRenderer.invoke('select-folder-dialog'),

  // 画像ファイルをBase64で読み込む
  readImageAsBase64: (filePath: string) =>
    ipcRenderer.invoke('read-image-as-base64', filePath)
})
