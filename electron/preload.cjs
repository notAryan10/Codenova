const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electron', {
  // Folder & File Ops
  openDirectory: () => ipcRenderer.invoke('open-directory'),
  readDirectory: (path) => ipcRenderer.invoke('read-directory', path),
  listAllFiles: (rootPath) => ipcRenderer.invoke('list-all-files', rootPath),
  searchInFiles: (rootPath, query) => ipcRenderer.invoke('search-in-files', rootPath, query),
  readFile: (path) => ipcRenderer.invoke('read-file', path),
  writeFile: (path, content) => ipcRenderer.invoke('write-file', path, content),
  
  // Window Control
  closeWindow: () => ipcRenderer.send('close-window'),
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  maximizeWindow: () => ipcRenderer.send('maximize-window'),
});
