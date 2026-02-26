const desktop = document.getElementById("desktop");
const taskbarWindows = document.getElementById("taskbar-windows");
const taskbarClock = document.getElementById("taskbar-clock");
const browserIcon = document.getElementById("browser-icon");

let zCounter = 10;
let windowIdCounter = 1;
let windows = {};
let infectionStarted = false;
let adIntervalId = null;
let aggressiveMode = false;

// iPad / BSOD escalation
let redModeStarted = false;
let bsodStarted = false;
let ipadFloodIntervalId = null;

function updateClock() {
  const now = new Date();
  const h = String(now.getHours()).padStart(2, "0");
  const m = String(now.getMinutes()).padStart(2, "0");
  taskbarClock.textContent = `${h}:${m}`;
}
setInterval(updateClock, 10000);
updateClock();

function bringToFront(winEl, winId) {
  zCounter += 1;
  winEl.style.zIndex = zCounter;
  for (const id in windows) {
    if (windows[id].taskButton) {
      windows[id].taskButton.classList.toggle("active", id === winId);
    }
  }
}

function registerWindow(winEl, title) {
  const id = `win-${windowIdCounter++}`;
  const btn = document.createElement("button");
  btn.className = "taskbar-button active";
  btn.textContent = title;
  taskbarWindows.appendChild(btn);

  btn.addEventListener("click", () => {
    if (winEl.style.display === "none") {
      winEl.style.display = "flex";
    }
    bringToFront(winEl, id);
  });

  windows[id] = { element: winEl, taskButton: btn };
  bringToFront(winEl, id);
  return id;
}

function closeWindow(winId) {
  const info = windows[winId];
  if (!info) return;
  info.element.remove();
  if (info.taskButton) info.taskButton.remove();
  delete windows[winId];
}

function createBaseWindow(title, className = "") {
  const win = document.createElement("div");
  win.className = `window ${className}`;
  const header = document.createElement("div");
  header.className = "window-header";

  const titleEl = document.createElement("div");
  titleEl.className = "window-title";
  titleEl.textContent = title;

  const controls = document.createElement("div");
  controls.className = "window-controls";

  const minimizeBtn = document.createElement("button");
  minimizeBtn.className = "window-control minimize";
  minimizeBtn.textContent = "–";

  const closeBtn = document.createElement("button");
  closeBtn.className = "window-control close";
  closeBtn.textContent = "×";

  controls.appendChild(minimizeBtn);
  controls.appendChild(closeBtn);

  header.appendChild(titleEl);
  header.appendChild(controls);

  const body = document.createElement("div");
  body.className = "window-body";

  win.appendChild(header);
  win.appendChild(body);
  desktop.appendChild(win);

  const winId = registerWindow(win, title);

  win.addEventListener("mousedown", () => bringToFront(win, winId));

  minimizeBtn.addEventListener("click", () => {
    win.style.display = "none";
  });

  closeBtn.addEventListener("click", () => {
    closeWindow(winId);
  });

  return { win, body, winId };
}

/* Browser */

function createBrowserWindow() {
  const { win, body } = createBaseWindow("Web Browser");

  const toolbar = document.createElement("div");
  toolbar.className = "browser-toolbar";

  const backBtn = document.createElement("button");
  backBtn.textContent = "◀";

  const addr = document.createElement("div");
  addr.className = "browser-address";
  addr.textContent = "https://home";

  toolbar.appendChild(backBtn);
  toolbar.appendChild(addr);

  const content = document.createElement("div");
  content.className = "browser-content";

  body.appendChild(toolbar);
  body.appendChild(content);

  let historyStack = [];

  function setAddress(url) {
    addr.textContent = url;
  }

  function showHome() {
    setAddress("https://home");
    content.innerHTML = "";
    const list = document.createElement("div");
    list.className = "site-list";

    const sites = [
      { url: "NewsWorld.com", desc: "Breaking headlines and daily news." },
      { url: "SocialMedia.net", desc: "Connect with friends and share updates." },
      { url: "MinecraftForFree.Com", desc: "Get games and more with instant downloads." },
      { url: "StreamAll.tv", desc: "Watch your favorite shows online." }
    ];

    sites.forEach(site => {
      const btn = document.createElement("button");
      btn.className = "site-button";
      const t = document.createElement("div");
      t.className = "site-button-title";
      t.textContent = site.url;
      const d = document.createElement("div");
      d.textContent = site.desc;
      btn.appendChild(t);
      btn.appendChild(d);
      btn.addEventListener("click", () => {
        historyStack.push("home");
        if (site.url === "MinecraftForFree.Com") {
          showMinecraftPage();
        } else {
          showGenericPage(site.url);
        }
      });
      list.appendChild(btn);
    });

    content.appendChild(list);
  }

  function showGenericPage(url) {
    setAddress("https://" + url + "/");
    content.innerHTML = `
      <h2 style="margin-bottom:6px;">${url}</h2>
      <p style="font-size:12px;line-height:1.4;">
        This website is currently unavailable. Please choose another site from your homepage.
      </p>
    `;
  }

  function showMinecraftPage() {
    setAddress("https://MinecraftForFree.Com/");
    content.innerHTML = "";

    const header = document.createElement("div");
    header.className = "minecraft-page-header";

    const icon = document.createElement("div");
    icon.className = "minecraft-icon";
    icon.textContent = "MC";

    const info = document.createElement("div");
    info.className = "minecraft-info";
    info.innerHTML = `
      <h2>Minecraft (Full Version)</h2>
      <div class="minecraft-meta">Size: 4.0 MB · Verified: <span style="color:#28a745;">100% SAFE</span></div>
    `;

    header.appendChild(icon);
    header.appendChild(info);

    const bodyText = document.createElement("div");
    bodyText.className = "minecraft-body";
    bodyText.innerHTML = `
      Play the legendary block-building sandbox game without paying anything.
      Instant access, no account required. Includes all latest features, skins,
      and bonus content.
    `;

    const banner = document.createElement("div");
    banner.className = "download-banner";
    banner.innerHTML = `
      <strong>Special Offer:</strong> Limited-time download. Bypass purchase screen and
      unlock the game directly.
    `;

    const dlButton = document.createElement("button");
    dlButton.className = "button-primary";
    dlButton.textContent = "FREE DOWNLOAD";

    const downloadBar = document.createElement("div");
    downloadBar.className = "download-bar";
    downloadBar.style.display = "none";

    dlButton.addEventListener("click", () => {
      dlButton.disabled = true;
      downloadBar.style.display = "block";
      downloadBar.innerHTML = "";
      const item = document.createElement("div");
      item.className = "download-item";
      item.innerHTML = `
        <span>Download complete: <strong>Minecraft_Setup_Free.exe</strong></span>
      `;
      const openBtn = document.createElement("button");
      openBtn.className = "button-secondary";
      openBtn.textContent = "Open";
      openBtn.addEventListener("click", () => {
        createInstallerWindow();
      });
      item.appendChild(openBtn);
      downloadBar.appendChild(item);
    });

    content.appendChild(header);
    content.appendChild(bodyText);
    banner.appendChild(dlButton);
    content.appendChild(banner);
    content.appendChild(downloadBar);
  }

  backBtn.addEventListener("click", () => {
    if (!historyStack.length) return;
    const prev = historyStack.pop();
    if (prev === "home") {
      showHome();
    }
  });

  showHome();
}

browserIcon.addEventListener("click", () => {
  createBrowserWindow();
});

/* Installer */

function createInstallerWindow() {
  const { win, body } = createBaseWindow("Minecraft 999% Real Setup");
  const installer = document.createElement("div");
  installer.className = "installer-body";

  const main = document.createElement("div");
  main.className = "installer-main";

  const title = document.createElement("div");
  title.className = "installer-title";
  title.textContent = "Minecraft 999% Real Setup";

  const msg = document.createElement("div");
  msg.className = "installer-message";
  msg.innerHTML = `
    This wizard will install <strong>Minecraft 999% Real</strong> on your computer.<br/><br/>
    Click <strong>Yes</strong> to continue. This version is guaranteed 999% authentic and
    unlocks the full game instantly.
  `;

  const progress = document.createElement("div");
  progress.className = "progress-text";

  main.appendChild(title);
  main.appendChild(msg);
  main.appendChild(progress);

  const actions = document.createElement("div");
  actions.className = "installer-actions";

  const noBtn = document.createElement("button");
  noBtn.className = "button-secondary";
  noBtn.textContent = "No";

  const yesBtn = document.createElement("button");
  yesBtn.className = "button-primary";
  yesBtn.textContent = "Yes";

  actions.appendChild(noBtn);
  actions.appendChild(yesBtn);

  installer.appendChild(main);
  installer.appendChild(actions);
  body.appendChild(installer);

  noBtn.addEventListener("click", () => {
    progress.textContent = "Setup canceled.";
  });

  yesBtn.addEventListener("click", () => {
    yesBtn.disabled = true;
    noBtn.disabled = true;
    progress.textContent = "Installing Minecraft 999% Real...";
    setTimeout(() => {
      progress.textContent = "Installation Complete!";
      if (!infectionStarted) {
        infectionStarted = true;
        scheduleInitialInfection();
      }
    }, 5000);
  });
}

/* iPad Installer Escalation */

function createIpadInstallerWindow() {
  const { win, body } = createBaseWindow("Install iPad Onto Computer For Free iPad");
  const installer = document.createElement("div");
  installer.className = "installer-body";

  const main = document.createElement("div");
  main.className = "installer-main";

  const title = document.createElement("div");
  title.className = "installer-title";
  title.textContent = "Free iPad Digital Downloader";

  const msg = document.createElement("div");
  msg.className = "installer-message";
  msg.innerHTML = `
    You are about to download an iPad directly into your PC memory.<br/><br/>
    This process is 100% legal and verified by Apple™ Experts.
  `;

  const progress = document.createElement("div");
  progress.className = "progress-text";

  main.appendChild(title);
  main.appendChild(msg);
  main.appendChild(progress);

  const actions = document.createElement("div");
  actions.className = "installer-actions";

  const yesBtn = document.createElement("button");
  yesBtn.className = "button-primary";
  yesBtn.textContent = "INSTALL IPAD";

  actions.appendChild(yesBtn);
  installer.appendChild(main);
  installer.appendChild(actions);
  body.appendChild(installer);

  yesBtn.addEventListener("click", () => {
    yesBtn.disabled = true;
    progress.textContent = "Synthesizing iPad hardware... 0%";
    
    let p = 0;
    const interval = setInterval(() => {
      p += 20;
      progress.textContent = `Synthesizing iPad hardware... ${p}%`;
      if (p >= 100) {
        clearInterval(interval);
        progress.textContent = "Install complete!";
        setTimeout(() => {
          startEscalation();
        }, 20000);
      }
    }, 1000);
  });
}

function startEscalation() {
  if (redModeStarted) return;
  redModeStarted = true;
  
  desktop.classList.add("full-red", "desktop-glitch");
  
  // Start flooding iPads
  ipadFloodIntervalId = setInterval(() => {
    spawnIpadIcon();
  }, 400);

  // Aggressive ads
  if (adIntervalId) clearInterval(adIntervalId);
  adIntervalId = setInterval(() => {
    createAdWindow(true);
  }, 1500);

  // 20 more seconds to BSOD
  setTimeout(() => {
    showBSOD();
  }, 20000);
}

function spawnIpadIcon() {
  const ipad = document.createElement("div");
  ipad.className = "ipad-icon";
  const x = Math.random() * (window.innerWidth - 40);
  const y = Math.random() * (window.innerHeight - 60);
  ipad.style.left = `${x}px`;
  ipad.style.top = `${y}px`;
  ipad.style.zIndex = 5000 + Math.floor(Math.random() * 1000);
  ipad.style.transform = `rotate(${Math.random() * 360}deg)`;
  desktop.appendChild(ipad);
}

function showBSOD() {
  if (bsodStarted) return;
  bsodStarted = true;

  const bsod = document.createElement("div");
  bsod.className = "bsod-overlay";
  bsod.innerHTML = `
    <h1>A problem has been detected and Windows has been shut down to prevent damage to your computer.</h1>
    <p>ERROR_IPAD_OVERFLOW_FATAL</p>
    <p>If this is the first time you've seen this stop error screen, restart your computer. If this screen appears again, follow these steps:</p>
    <p>Check to be sure you have enough disk space for physical iPads. If a driver is identified in the stop message, disable the driver or check with the manufacturer for driver updates. Try changing video adapters.</p>
    <p>Technical information:</p>
    <p>*** STOP: 0x000000F4 (0x00000003, 0x86395DA0, 0x86395EF4, 0x805D297C)</p>
    <div style="margin-top: 40px; text-align: center;">
      <button id="restart-btn" style="padding: 10px 20px; font-family: 'Courier New'; background: #fff; color: #0000aa; border: none; cursor: pointer; font-weight: bold;">RESTART SYSTEM</button>
    </div>
  `;
  document.body.appendChild(bsod);

  document.getElementById("restart-btn").addEventListener("click", () => {
    location.reload();
  });
}

/* Infection / Ads */

const adMessages = [
  {
    title: "YOU JUST WON A FREE APPLE IPAD 3!",
    body: "Congratulations! YOU JUST WON A FREE APPLE IPAD 3!\nCLICK NOW TO WIN! Only 1 left!",
    button: "CLICK HERE TO CLAIM",
    isIpad: true
  },
  {
    title: "CRITICAL VIRUS ALERT",
    body: "Your system is severely infected. Immediate action is required.\nTap below to repair your device.",
    button: "FIX ERRORS NOW"
  },
  {
    title: "Download Faster Browser",
    body: "Your current browser is outdated and slow.\nUpgrade to UltraSpeed Browser and get 500% faster internet.",
    button: "DOWNLOAD FAST BROWSER"
  },
  {
    title: "PC Optimization Required",
    body: "We detected 4,532 issues slowing down your PC.\nOptimize now for free.",
    button: "OPTIMIZE COMPUTER"
  }
];

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function createAdWindow(aggressive = false) {
  const { win, body } = createBaseWindow("Advertisement", "ad-window");
  const rect = desktop.getBoundingClientRect();
  const maxLeft = rect.width - 230;
  const maxTop = rect.height - 180;
  win.style.left = `${randomBetween(10, Math.max(10, maxLeft))}px`;
  win.style.top = `${randomBetween(40, Math.max(40, maxTop))}px`;

  const ad = adMessages[Math.floor(Math.random() * adMessages.length)];

  body.className = "window-body ad-body";
  body.innerHTML = "";

  const title = document.createElement("div");
  title.className = "ad-title";
  title.textContent = ad.title;

  const text = document.createElement("div");
  text.innerHTML = ad.body.replace(/\n/g, "<br>");

  const cta = document.createElement("button");
  cta.className = "ad-cta";
  cta.textContent = ad.button;

  cta.addEventListener("click", () => {
    if (ad.isIpad) {
      createIpadInstallerWindow();
    } else {
      triggerAggressiveInfection();
    }
  });

  body.appendChild(title);
  body.appendChild(text);
  body.appendChild(cta);

  if (aggressive) {
    win.style.animation = "desktop-glitch 0.15s infinite alternate";
  }
}

function scheduleInitialInfection() {
  setTimeout(() => {
    createAdWindow(false);
    if (!adIntervalId) {
      adIntervalId = setInterval(() => {
        createAdWindow(false);
      }, 8000);
    }
  }, 20000);
}

function triggerAggressiveInfection() {
  if (aggressiveMode) {
    for (let i = 0; i < 2; i++) createAdWindow(true);
    return;
  }
  aggressiveMode = true;

  desktop.classList.add("infected-background", "desktop-glitch");

  const banner = document.createElement("div");
  banner.className = "critical-banner";
  banner.textContent = "SYSTEM COMPROMISED: Adware and malware detected. Pop-ups may appear continuously.";
  desktop.appendChild(banner);

  if (adIntervalId) clearInterval(adIntervalId);
  adIntervalId = setInterval(() => {
    createAdWindow(true);
  }, 3500);
}

// auto-open browser on load
createBrowserWindow();