"use strict";

const {
    contextBridge,
    ipcRenderer
} = require("electron");

// ==========================================
// GOOSE BROWSER API
// ==========================================

contextBridge.exposeInMainWorld("browserAPI", {

    // ======================================
    // ВКЛАДКИ
    // ======================================

    createTab: (url) => {
        return ipcRenderer.invoke("tabs:create", url);
    },

    activateTab: (id) => {
        return ipcRenderer.invoke("tabs:activate", id);
    },

    closeTab: (id) => {
        return ipcRenderer.invoke("tabs:close", id);
    },

    // ======================================
    // НАВИГАЦИЯ
    // ======================================

    navigate: (url) => {
        return ipcRenderer.invoke("browser:navigate", url);
    },

    back: () => {
        return ipcRenderer.invoke("browser:back");
    },

    forward: () => {
        return ipcRenderer.invoke("browser:forward");
    },

    reload: () => {
        return ipcRenderer.invoke("browser:reload");
    },

    home: () => {
        return ipcRenderer.invoke("browser:home");
    },

    // ======================================
    // УПРАВЛЕНИЕ ОКНОМ
    // ======================================

    minimize: () => {
        ipcRenderer.send("window:minimize");
    },

    toggleMaximize: () => {
        ipcRenderer.send("window:toggle-maximize");
    },

    closeWindow: () => {
        ipcRenderer.send("window:close");
    },

    // ======================================
    // РАЗМЕРЫ ОБЛАСТИ САЙТА
    // ======================================

    setBounds: (bounds) => {
        ipcRenderer.send("browser:set-bounds", bounds);
    },

    // ======================================
    // СОСТОЯНИЕ БРАУЗЕРА
    // ======================================

    onState: (callback) => {
        if (typeof callback !== "function") return () => {};

        const listener = (_event, state) => {
            callback(state);
        };

        ipcRenderer.on("browser:state", listener);

        return () => {
            ipcRenderer.removeListener("browser:state", listener);
        };
    },

    // ======================================
    // СОСТОЯНИЕ ОКНА
    // ======================================

    onWindowState: (callback) => {
        if (typeof callback !== "function") return () => {};

        const listener = (_event, state) => {
            callback(state);
        };

        ipcRenderer.on("window:state", listener);

        return () => {
            ipcRenderer.removeListener("window:state", listener);
        };
    }

});