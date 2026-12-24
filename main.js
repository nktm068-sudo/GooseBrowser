"use strict";

const {
    app,
    BrowserWindow,
    WebContentsView,
    ipcMain
} = require("electron");

const path = require("path");
const crypto = require("crypto");

const APP_NAME = "Goose Browser";
const HOME_URL = "https://goosesearch.onrender.com";
const ICON_PATH = path.join(__dirname, "goose.ico");

app.setAppUserModelId("com.goosebrowser.app");

let mainWindow = null;
let activeTabId = null;

let browserBounds = {
    x: 0,
    y: 95,
    width: 1200,
    height: 705
};

const tabs = new Map();

// ==========================================
// СОСТОЯНИЕ ВКЛАДОК
// ==========================================

function getActiveTab() {
    return tabs.get(activeTabId) || null;
}

function getTabState(tab) {
    const webContents = tab.view.webContents;
    const history = webContents.navigationHistory;

    return {
        id: tab.id,
        title: webContents.getTitle() || "Новая вкладка",
        url: webContents.getURL() || "",
        loading: webContents.isLoading(),
        canGoBack: history.canGoBack(),
        canGoForward: history.canGoForward()
    };
}

function sendState() {
    if (!mainWindow || mainWindow.isDestroyed()) return;

    mainWindow.webContents.send("browser:state", {
        activeTabId,
        tabs: Array.from(tabs.values()).map(getTabState)
    });
}

function sendWindowState() {
    if (!mainWindow || mainWindow.isDestroyed()) return;

    const maximized = mainWindow.isMaximized();

    mainWindow.webContents.send("window:state", {
        isMaximized: maximized,
        maximized
    });
}

// ==========================================
// РАЗМЕРЫ ОБЛАСТИ САЙТА
// ==========================================

function updateBounds() {
    const tab = getActiveTab();

    if (!tab || !tab.attached || !mainWindow || mainWindow.isDestroyed()) {
        return;
    }

    const [winWidth, winHeight] = mainWindow.getContentSize();

    const x = browserBounds.x || 0;
    const y = browserBounds.y || 95;

    const width = Math.max(0, winWidth - x);
    const height = Math.max(0, winHeight - y);

    tab.view.setBounds({
        x,
        y,
        width,
        height
    });
}

// ==========================================
// ОБРАБОТКА АДРЕСОВ
// ==========================================

function normalizeURL(input) {
    let value = String(input || "").trim();

    if (!value) return HOME_URL;

    if (/^https?:\/\//i.test(value)) {
        return value;
    }

    if (/^localhost(:\d+)?([/].*)?$/i.test(value)) {
        return "http://" + value;
    }

    if (/^(\d{1,3}\.){3}\d{1,3}(:\d+)?([/].*)?$/.test(value)) {
        return "http://" + value;
    }

    if (value.includes(" ") || !value.includes(".")) {
        return HOME_URL + "?q=" + encodeURIComponent(value);
    }

    return "https://" + value;
}

// ==========================================
// ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК
// ==========================================

function attachTab(tab) {
    if (!mainWindow || mainWindow.isDestroyed()) return;

    const previous = getActiveTab();

    if (previous && previous.id === tab.id && tab.attached) {
        updateBounds();
        return;
    }

    if (previous && previous.attached) {
        mainWindow.contentView.removeChildView(previous.view);
        previous.attached = false;
    }

    mainWindow.contentView.addChildView(tab.view);

    tab.attached = true;
    activeTabId = tab.id;

    updateBounds();
    sendState();
}

// ==========================================
// СОЗДАНИЕ ВКЛАДКИ
// ==========================================

function createTab(url = HOME_URL) {
    const id = crypto.randomUUID();

    const view = new WebContentsView({
        webPreferences: {
            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    view.setBackgroundColor("#ffffff");

    const tab = {
        id,
        view,
        attached: false
    };

    tabs.set(id, tab);

    view.webContents.setWindowOpenHandler(({ url }) => {
        createTab(url);
        return { action: "deny" };
    });

    const events = [
        "page-title-updated",
        "did-start-loading",
        "did-stop-loading",
        "did-navigate",
        "did-navigate-in-page"
    ];

    for (const event of events) {
        view.webContents.on(event, sendState);
    }

    view.webContents.on("did-fail-load", (_event, errorCode) => {
        if (errorCode !== -3) {
            sendState();
        }
    });

    attachTab(tab);

    view.webContents.loadURL(normalizeURL(url)).catch(error => {
        console.error("Navigation error:", error);
    });

    sendState();

    return id;
}

// ==========================================
// АКТИВАЦИЯ ВКЛАДКИ
// ==========================================

function activateTab(id) {
    const tab = tabs.get(id);

    if (!tab) return;

    attachTab(tab);
}

// ==========================================
// ЗАКРЫТИЕ ВКЛАДКИ
// ==========================================

function closeTab(id) {
    const tab = tabs.get(id);

    if (!tab) return;

    const tabIds = Array.from(tabs.keys());
    const index = tabIds.indexOf(id);

    if (tab.attached && mainWindow && !mainWindow.isDestroyed()) {
        mainWindow.contentView.removeChildView(tab.view);
        tab.attached = false;
    }

    tabs.delete(id);

    tab.view.webContents.close();

    if (activeTabId === id) {
        activeTabId = null;

        const remaining = Array.from(tabs.values());

        if (remaining.length > 0) {
            const next = remaining[Math.max(0, index - 1)] || remaining[0];
            attachTab(next);
        } else {
            createTab(HOME_URL);
        }
    }

    sendState();
}

// ==========================================
// НАВИГАЦИЯ
// ==========================================

function navigate(url) {
    const tab = getActiveTab();

    if (!tab) return;

    tab.view.webContents.loadURL(normalizeURL(url)).catch(error => {
        console.error("Navigation error:", error);
    });
}

function goBack() {
    const tab = getActiveTab();

    if (!tab) return;

    const history = tab.view.webContents.navigationHistory;

    if (history.canGoBack()) {
        history.goBack();
    }
}

function goForward() {
    const tab = getActiveTab();

    if (!tab) return;

    const history = tab.view.webContents.navigationHistory;

    if (history.canGoForward()) {
        history.goForward();
    }
}

function reload() {
    const tab = getActiveTab();

    if (tab) {
        tab.view.webContents.reload();
    }
}

function goHome() {
    navigate(HOME_URL);
}

// ==========================================
// УПРАВЛЕНИЕ ОКНОМ
// ==========================================

function minimizeWindow() {
    if (!mainWindow || mainWindow.isDestroyed()) return;

    mainWindow.minimize();
}

function toggleMaximizeWindow() {
    if (!mainWindow || mainWindow.isDestroyed()) return;

    if (mainWindow.isMaximized()) {
        mainWindow.unmaximize();
    } else {
        mainWindow.maximize();
    }

    sendWindowState();
}

function closeWindow() {
    if (!mainWindow || mainWindow.isDestroyed()) return;

    mainWindow.close();
}

// ==========================================
// СОЗДАНИЕ ОКНА
// ==========================================

function createWindow() {
    mainWindow = new BrowserWindow({
        width: 1200,
        height: 800,

        minWidth: 750,
        minHeight: 500,

        title: APP_NAME,

        // Фирменная иконка Goose Browser
        icon: ICON_PATH,

        frame: false,
        autoHideMenuBar: true,

        backgroundColor: "#101114",

        webPreferences: {
            preload: path.join(__dirname, "preload.js"),

            nodeIntegration: false,
            contextIsolation: true,
            sandbox: true
        }
    });

    mainWindow.loadFile(path.join(__dirname, "index.html"));

    mainWindow.webContents.on("did-finish-load", () => {
        sendState();
        sendWindowState();
        updateBounds();

        if (tabs.size === 0) {
            createTab(HOME_URL);
        }
    });

    mainWindow.on("resize", () => {
        updateBounds();
        sendWindowState();
    });

    mainWindow.on("maximize", sendWindowState);
    mainWindow.on("unmaximize", sendWindowState);

    mainWindow.on("closed", () => {
        for (const tab of tabs.values()) {
            if (!tab.view.webContents.isDestroyed()) {
                tab.view.webContents.close();
            }
        }

        tabs.clear();
        activeTabId = null;
        mainWindow = null;
    });
}

// ==========================================
// IPC: ВКЛАДКИ
// ==========================================

ipcMain.handle("tabs:create", (_event, url) => {
    return createTab(url || HOME_URL);
});

ipcMain.handle("tabs:activate", (_event, id) => {
    activateTab(id);
});

ipcMain.handle("tabs:close", (_event, id) => {
    closeTab(id);
});

// ==========================================
// IPC: НАВИГАЦИЯ
// ==========================================

ipcMain.handle("browser:navigate", (_event, url) => {
    navigate(url);
});

ipcMain.handle("browser:back", goBack);
ipcMain.handle("browser:forward", goForward);
ipcMain.handle("browser:reload", reload);
ipcMain.handle("browser:home", goHome);

// ==========================================
// IPC: УПРАВЛЕНИЕ ОКНОМ
// ==========================================

ipcMain.on("window:minimize", () => {
    minimizeWindow();
});

ipcMain.on("window:toggle-maximize", () => {
    toggleMaximizeWindow();
});

ipcMain.on("window:close", () => {
    closeWindow();
});

// ==========================================
// IPC: РАЗМЕРЫ СТРАНИЦЫ
// ==========================================

ipcMain.on("browser:set-bounds", (_event, bounds) => {
    if (!bounds) return;

    const values = [
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height
    ];

    if (!values.every(Number.isFinite)) return;

    browserBounds = {
        x: Math.max(0, Math.round(bounds.x)),
        y: Math.max(0, Math.round(bounds.y)),
        width: Math.max(0, Math.round(bounds.width)),
        height: Math.max(0, Math.round(bounds.height))
    };

    updateBounds();
});

// ==========================================
// ЗАПУСК ПРИЛОЖЕНИЯ
// ==========================================

app.whenReady().then(() => {
    createWindow();

    app.on("activate", () => {
        if (BrowserWindow.getAllWindows().length === 0) {
            createWindow();
        }
    });
});

app.on("window-all-closed", () => {
    if (process.platform !== "darwin") {
        app.quit();
    }
});