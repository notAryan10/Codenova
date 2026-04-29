/* global process */
import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs/promises';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// --- CONFIGURATION ---
const IS_DEV = process.env.NODE_ENV === 'development' || !app.isPackaged;
const VITE_DEV_SERVER_URL = process.env.VITE_DEV_SERVER_URL;

let mainWindow = null;

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: false, // Required for some IPC features
    },
    backgroundColor: '#1e1e1e', // Match app background
    frame: true, // Temporarily set to true for debugging as suggested
    titleBarStyle: 'default', // Temporarily set to default for debugging
    show: false, // Don't show until ready-to-show
  });

  if (IS_DEV) {
    console.log(`Connecting to Vite at: ${VITE_DEV_SERVER_URL || 'http://localhost:5173'}`);
    try {
      await mainWindow.loadURL(VITE_DEV_SERVER_URL || 'http://localhost:5173');
      mainWindow.webContents.openDevTools();
    } catch (err) {
      console.error('Failed to load Vite dev server:', err);
    }
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
    mainWindow.focus();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

// --- IPC HANDLERS ---

ipcMain.handle('open-folder', async () => {
  if (!mainWindow) return null;
  const { canceled, filePaths } = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory', 'createDirectory'],
    title: 'Select Project Folder',
    buttonLabel: 'Open Folder',
  });
  if (canceled) return null;
  return filePaths[0];
});

ipcMain.handle('read-directory', async (event, dirPath) => {
  try {
    const entries = await fs.readdir(dirPath, { withFileTypes: true });
    return entries
      .filter(entry => !entry.name.startsWith('.') && entry.name !== 'node_modules')
      .map(entry => ({
        name: entry.name,
        isDirectory: entry.isDirectory(),
        path: path.join(dirPath, entry.name),
      }))
      .sort((a, b) => (b.isDirectory === a.isDirectory ? a.name.localeCompare(b.name) : b.isDirectory ? 1 : -1));
  } catch (error) {
    console.error('FS Error:', error);
    throw error;
  }
});

ipcMain.handle('list-all-files', async (event, rootPath) => {
  const allFiles = [];
  const walk = async (dir) => {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else {
        allFiles.push({
          name: entry.name,
          path: fullPath,
          relativeDir: path.relative(rootPath, dir)
        });
      }
    }
  };
  try {
    await walk(rootPath);
    return allFiles;
  } catch (error) {
    console.error('Walk Error:', error);
    return [];
  }
});

ipcMain.handle('search-in-files', async (event, rootPath, query) => {
  if (!query) return [];
  const results = [];
  
  const searchFile = async (filePath) => {
    try {
      const content = await fs.readFile(filePath, 'utf-8');
      const lines = content.split('\n');
      lines.forEach((line, index) => {
        if (line.toLowerCase().includes(query.toLowerCase())) {
          results.push({
            path: filePath,
            name: path.basename(filePath),
            line: index + 1,
            content: line.trim(),
            relativeDir: path.relative(rootPath, path.dirname(filePath))
          });
        }
      });
    } catch {
      // Skip binary or unreadable files
    }
  };

  const walk = async (dir) => {
    const entries = await fs.readdir(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
      const fullPath = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        await walk(fullPath);
      } else {
        await searchFile(fullPath);
      }
    }
  };

  try {
    await walk(rootPath);
    return results;
  } catch (error) {
    console.error('Search Error:', error);
    return [];
  }
});

ipcMain.handle('read-file', async (event, filePath) => {
  try {
    return await fs.readFile(filePath, 'utf-8');
  } catch (error) {
    console.error('Read Error:', error);
    throw error;
  }
});

ipcMain.handle('write-file', async (event, filePath, content) => {
  try {
    await fs.writeFile(filePath, content, 'utf-8');
    return true;
  } catch (error) {
    console.error('Write Error:', error);
    throw error;
  }
});

// App Control
ipcMain.on('close-window', () => {
  if (mainWindow) mainWindow.close();
});
ipcMain.on('minimize-window', () => {
  if (mainWindow) mainWindow.minimize();
});
ipcMain.on('maximize-window', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) mainWindow.unmaximize();
    else mainWindow.maximize();
  }
});
