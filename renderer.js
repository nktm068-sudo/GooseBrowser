"use strict";

// ==========================================
// GOOSE BROWSER — RENDERER
// ==========================================

// ==========================================
// ЭЛЕМЕНТЫ ИНТЕРФЕЙСА
// ==========================================

const tabsContainer = document.getElementById("tabs");
const addressInput = document.getElementById("address");
const addressForm = document.getElementById("address-form");
const browserArea = document.getElementById("browser-area");

const newTabButton = document.getElementById("new-tab");

const backButton = document.getElementById("back");
const forwardButton = document.getElementById("forward");
const reloadButton = document.getElementById("reload");
const homeButton = document.getElementById("home");

// Управление окном
const minimizeButton = document.getElementById("minimize");
const maximizeButton = document.getElementById("maximize");
const closeWindowButton = document.getElementById("close-window");

// ==========================================
// СОСТОЯНИЕ БРАУЗЕРА
// ==========================================

let browserState = {
    tabs: [],
    activeTabId: null
};

let windowState = {
    isMaximized: false
};

// ==========================================
// РАЗМЕРЫ ОБЛАСТИ САЙТА
// ==========================================

function updateBounds() {
    if (!browserArea) return;

    const rect = browserArea.getBoundingClientRect();

    window.browserAPI.setBounds({
        x: Math.round(rect.left),
        y: Math.round(rect.top),
        width: Math.round(rect.width),
        height: Math.round(rect.height)
    });
}

// ==========================================
// ОТОБРАЖЕНИЕ ВКЛАДОК
// ==========================================

function renderTabs() {
    if (!tabsContainer) return;

    tabsContainer.innerHTML = "";

    for (const tab of browserState.tabs) {
        const tabElement = document.createElement("div");

        tabElement.className =
            "tab" +
            (tab.id === browserState.activeTabId ? " active" : "");

        const title = document.createElement("span");

        title.className = "tab-title";

        title.textContent =
            (tab.loading ? "⟳ " : "") +
            (tab.title || "Новая вкладка");

        const closeButton = document.createElement("button");

        closeButton.className = "tab-close";
        closeButton.textContent = "×";
        closeButton.title = "Закрыть вкладку";
        closeButton.type = "button";

        closeButton.addEventListener("click", async event => {
            event.stopPropagation();

            await window.browserAPI.closeTab(tab.id);
        });

        tabElement.addEventListener("click", () => {
            window.browserAPI.activateTab(tab.id);
        });

        tabElement.appendChild(title);
        tabElement.appendChild(closeButton);

        tabsContainer.appendChild(tabElement);
    }
}

// ==========================================
// ОБНОВЛЕНИЕ ПАНЕЛИ НАВИГАЦИИ
// ==========================================

function updateToolbar() {
    const activeTab = browserState.tabs.find(
        tab => tab.id === browserState.activeTabId
    );

    if (!activeTab) {
        if (addressInput && document.activeElement !== addressInput) {
            addressInput.value = "";
        }

        if (backButton) backButton.disabled = true;
        if (forwardButton) forwardButton.disabled = true;

        return;
    }

    if (document.activeElement !== addressInput) {
        addressInput.value = activeTab.url || "";
    }

    backButton.disabled = !activeTab.canGoBack;
    forwardButton.disabled = !activeTab.canGoForward;

    backButton.style.opacity =
        activeTab.canGoBack ? "1" : "0.4";

    forwardButton.style.opacity =
        activeTab.canGoForward ? "1" : "0.4";
}

// ==========================================
// ОБНОВЛЕНИЕ ИНТЕРФЕЙСА
// ==========================================

function updateInterface(state) {
    if (!state) return;

    browserState = state;

    renderTabs();
    updateToolbar();
    updateBounds();
}

// ==========================================
// СОСТОЯНИЕ ОКНА
// ==========================================

function updateWindowControls(state) {
    if (!state) return;

    windowState = state;

    if (!maximizeButton) return;

    const icon = maximizeButton.querySelector("svg");

    if (windowState.isMaximized) {
        maximizeButton.title = "Восстановить окно";

        if (icon) {
            icon.innerHTML = `
                <rect x="4" y="7" width="10" height="10"
                    rx="1" fill="none"
                    stroke="currentColor" stroke-width="1.5"/>
                <path d="M8 7V5a1 1 0 0 1 1-1h9
                    a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1h-4"
                    fill="none" stroke="currentColor"
                    stroke-width="1.5"/>
            `;
        }
    } else {
        maximizeButton.title = "Развернуть окно";

        if (icon) {
            icon.innerHTML = `
                <rect x="5" y="5" width="14" height="14"
                    rx="1" fill="none"
                    stroke="currentColor" stroke-width="1.5"/>
            `;
        }
    }
}

// ==========================================
// ПОЛУЧЕНИЕ СОСТОЯНИЯ ОТ MAIN.JS
// ==========================================

window.browserAPI.onState(updateInterface);

window.browserAPI.onWindowState(updateWindowControls);

// ==========================================
// АДРЕСНАЯ СТРОКА
// ==========================================

addressForm.addEventListener("submit", async event => {
    event.preventDefault();

    const value = addressInput.value.trim();

    if (!value) return;

    await window.browserAPI.navigate(value);

    addressInput.blur();
});

// ==========================================
// СОЗДАНИЕ ВКЛАДКИ
// ==========================================

newTabButton.addEventListener("click", async () => {
    await window.browserAPI.createTab();
});

// ==========================================
// НАВИГАЦИЯ
// ==========================================

backButton.addEventListener("click", () => {
    window.browserAPI.back();
});

forwardButton.addEventListener("click", () => {
    window.browserAPI.forward();
});

reloadButton.addEventListener("click", () => {
    window.browserAPI.reload();
});

homeButton.addEventListener("click", () => {
    window.browserAPI.home();
});

// ==========================================
// УПРАВЛЕНИЕ ОКНОМ
// ==========================================

if (minimizeButton) {
    minimizeButton.addEventListener("click", () => {
        window.browserAPI.minimize();
    });
}

if (maximizeButton) {
    maximizeButton.addEventListener("click", () => {
        window.browserAPI.toggleMaximize();
    });
}

if (closeWindowButton) {
    closeWindowButton.addEventListener("click", () => {
        window.browserAPI.closeWindow();
    });
}

// ==========================================
// ИЗМЕНЕНИЕ РАЗМЕРОВ ОКНА
// ==========================================

const resizeObserver = new ResizeObserver(() => {
    updateBounds();
});

resizeObserver.observe(browserArea);

window.addEventListener("resize", updateBounds);

window.addEventListener("DOMContentLoaded", () => {
    updateBounds();
});

// ==========================================
// ПЕРВИЧНОЕ ОБНОВЛЕНИЕ
// ==========================================

requestAnimationFrame(() => {
    updateBounds();
});