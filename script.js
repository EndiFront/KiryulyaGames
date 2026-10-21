const games = [
  {
    id: 9,
    title: "Музыкальный Кирюля",
    tagColor: "badge-blue",
    tag: "НОВИНКА",
    bgClass: "bg-rose",
    cover: "assets/img/Musikalischer Kirulja.png",
    path: "assets/games/Musikalischer Kirulja/index.html",
    orientation: "portrait",
  },
  {
    id: 10,
    title: "Ход Кирюлей",
    tagColor: "badge-purple",
    tag: "НОВИНКА",
    bgClass: "bg-rose",
    cover: "assets/img/Kiryulya’s chess.png",
    path: "assets/games/Kiryulya’s chess/index.html",
    orientation: "portrait",
  },
  {
    id: 3,
    title: "Кирюля против монстров",
    tagColor: "badge-emerald",
    bgClass: "bg-teal",
    tag: "ДОСТУПНА",
    cover: "assets/img/Kiryulu vs Monstr.png",
    path: "assets/games/Kiryulu vs Monstr/index.html",
    orientation: "landscape",
  },
  {
    id: 1,
    title: "Поймай Кирюля",
    tagColor: "badge-red",
    bgClass: "bg-amber",
    cover: "assets/img/Kiryulu Whack a Mole.png",
    path: "assets/games/Kiryulu Whack a Mole/index.html",
    orientation: "portrait",
  },
  {
    id: 2,
    title: "Какой ты Кирюля?",
    tagColor: "badge-purple",
    bgClass: "bg-purple",
    cover: "assets/img/What Kiryalya's are you.png",
    path: "assets/games/What Kiryalya's are you/index.html",
    orientation: "portrait",
  },
  {
    id: 4,
    title: "Найди Кирилю",
    bgClass: "bg-blue",
    cover: "assets/img/Find a Couple Kiryulu.png",
    path: "assets/games/Find a Couple Kiryulu/index.html",
    orientation: "portrait",
  },
  {
    id: 5,
    title: "Кликер Кирюля",
    tagColor: "badge-blue",
    bgClass: "bg-rose",
    cover: "assets/img/Kiryulu Clicker.png",
    path: "assets/games/Kiryulu Clicker/index.html",
    orientation: "portrait",
  },
  {
    id: 6,
    title: "Пятнашки с Кирюлей",
    bgClass: "bg-yellow",
    cover: "assets/img/Kiryulya's Tag.png",
    path: "assets/games/Kiryulya's Tag/index.html",
    orientation: "portrait",
  },
  {
    id: 7,
    title: "Побег Кирюли",
    bgClass: "bg-green",
    cover: "assets/img/Kiryulya's Escape.png",
    path: "assets/games/Kiryulya's Escape/index.html",
    orientation: "portrait",
  },
  {
    id: 8,
    title: "Пенальти Кирюля",
    bgClass: "bg-violet",
    cover: "assets/img/Kiryulu Penalty.png",
    path: "assets/games/Kiryulu Penalty/index.html",
    orientation: "landscape",
  },
];

let isMuted = localStorage.getItem("gamesMuted") === "true";

function updateMuteButtonUI() {
  const btn = document.getElementById("soundToggleBtn");
  if (!btn) return;
  btn.textContent = isMuted ? "🔇" : "🔊";
  btn.classList.toggle("muted", isMuted);
}

function sendMuteToIframe() {
  const iframe = document.getElementById("gameIframe");
  if (iframe && iframe.contentWindow) {
    iframe.contentWindow.postMessage(
      { type: "SET_MUTED", muted: isMuted },
      "*",
    );
  }
}

function toggleMute() {
  isMuted = !isMuted;
  localStorage.setItem("gamesMuted", isMuted);
  updateMuteButtonUI();
  sendMuteToIframe();
}

function isMobileDevice() {
  return (
    /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
      navigator.userAgent,
    ) || window.innerWidth <= 768
  );
}

function openGame(id) {
  const game = games.find((g) => g.id === id);
  if (!game || !game.path) {
    console.log("Игра в разработке или не найден путь");
    return;
  }

  const iframe = document.getElementById("gameIframe");
  const overlay = document.getElementById("gameOverlay");

  // Передаем параметр muted через GET-запрос
  const separator = game.path.includes("?") ? "&" : "?";
  iframe.src = `${game.path}${separator}muted=${isMuted}`;

  // Повторно дублируем статус через postMessage сразу после загрузки DOM фрейма
  iframe.onload = () => {
    sendMuteToIframe();
  };

  overlay.classList.add("active");
  document.body.style.overflow = "hidden";

  if (isMobileDevice() && overlay.requestFullscreen) {
    overlay
      .requestFullscreen()
      .then(() => {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock(game.orientation).catch(() => {});
        }
      })
      .catch(() => {});
  }
}

function closeGame() {
  const iframe = document.getElementById("gameIframe");
  const overlay = document.getElementById("gameOverlay");

  iframe.onload = null;
  iframe.src = "";
  overlay.classList.remove("active");
  document.body.style.overflow = "";

  if (screen.orientation && screen.orientation.unlock) {
    screen.orientation.unlock();
  }

  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => {});
  }
}

function renderCards() {
  const grid = document.getElementById("gamesGrid");
  if (!grid) return;

  grid.innerHTML = games
    .map(
      (game) => `
        <div class="game-card ${game.bgClass}" onclick="openGame(${game.id})">
          ${game.cover ? `<img src="${game.cover}" class="game-cover" alt="${game.title}">` : ""}
          <div class="game-card-content">
            <div>
              ${game.tag ? `<span class="badge ${game.tagColor}">${game.tag}</span>` : ""}
            </div>
            ${!game.cover ? `<div class="game-icon">${game.icon || ""}</div>` : "<div></div>"}
            <div class="game-title">${game.title}</div>
          </div>
        </div>
      `,
    )
    .join("");
}

window.addEventListener("DOMContentLoaded", () => {
  renderCards();
  updateMuteButtonUI();

  const progressBar = document.getElementById("progressBar");
  const splashScreen = document.getElementById("splashScreen");

  if (progressBar) {
    setTimeout(() => {
      progressBar.style.width = "100%";
    }, 50);
  }

  if (splashScreen) {
    setTimeout(() => {
      splashScreen.classList.add("hidden");
    }, 1300);
  }
});
