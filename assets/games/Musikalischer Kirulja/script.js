var settings = {
  sequence: [],
  round: 0,
  lightPosition: 0,
  clicked: 0,
  isBusy: false,
};
var isMuted = false;

var urlParams = new URLSearchParams(window.location.search);
if (urlParams.get("muted") === "true") {
  isMuted = true;
}

window.addEventListener("message", function (event) {
  if (event.data && event.data.type === "SET_MUTED") {
    isMuted = event.data.muted;
  }
});

var sounds = {
  a: new Audio("assets/4.mp3"),
  b: new Audio("assets/1.mp3"),
  c: new Audio("assets/3.mp3"),
  d: new Audio("assets/2.mp3"),
  loser: new Audio(
    "https://www.orangefreesounds.com/wp-content/uploads/2016/02/Wha-wha-wha-sound-effect.mp3",
  ),
  winner: new Audio(
    "https://www.orangefreesounds.com/wp-content/uploads/2015/11/Crowd-cheering.mp3",
  ),
};

Object.keys(sounds).forEach(function (key) {
  sounds[key].preload = "auto";
});

$(document).ready(function () {
  function animate(colorCode) {
    return new Promise(function (resolve) {
      var $el = $("#" + colorCode);
      var audio = sounds[colorCode];

      if (!audio) {
        resolve();
        return;
      }

      $(audio).off("ended error");

      $el.addClass("active");

      function cleanup() {
        $el.removeClass("active");
        $(audio).off("ended error", cleanup);
        resolve();
      }

      if (isMuted) {
        setTimeout(cleanup, 400);
      } else {
        $(audio).one("ended error", cleanup);
        audio.currentTime = 0;

        var playPromise = audio.play();
        if (playPromise !== undefined) {
          playPromise.catch(function (e) {
            cleanup();
          });
        }
      }
    });
  }

  function playEffect(key) {
    if (!isMuted && sounds[key]) {
      sounds[key].currentTime = 0;
      sounds[key].play().catch(function () {});
    }
  }

  function getRandomColor() {
    var colors = ["a", "b", "c", "d"];
    var lastColor = settings.sequence[settings.sequence.length - 1];

    if (lastColor) {
      colors = colors.filter(function (color) {
        return color !== lastColor;
      });
    }

    var randomIndex = Math.floor(Math.random() * colors.length);
    return colors[randomIndex];
  }

  function animateCounter(newRoundValue) {
    return new Promise(function (resolve) {
      var $count = $("#count");
      $count.removeClass("count-animate");
      void $count[0].offsetWidth;

      $count.html(newRoundValue);
      $count.addClass("count-animate");
      setTimeout(function () {
        resolve();
      }, 800);
    });
  }

  function startNextRound() {
    settings.round++;

    if (settings.round === 1) {
      animateCounter(settings.round).then(function () {
        newGame();
      });
    } else {
      animateCounter(settings.round).then(function () {
        newGame();
      });
    }
  }

  function newGame() {
    var nextColor = getRandomColor();
    settings.sequence.push(nextColor);

    function playSequence(index) {
      if (index < settings.sequence.length) {
        settings.isBusy = true;
        animate(settings.sequence[index]).then(function () {
          setTimeout(function () {
            playSequence(index + 1);
          }, 250);
        });
      } else {
        settings.isBusy = false;
        listen();
      }
    }

    if (settings.sequence.length === 21) {
      setTimeout(function () {
        $("#win").css("display", "flex");
        playEffect("winner");
        settings.clicked = 0;
        $("#a, #b, #c, #d").off("mousedown");
      }, 500);
    } else {
      playSequence(0);
    }
  }

  function listen() {
    $("#a, #b, #c, #d")
      .off("mousedown")
      .on("mousedown", function () {
        // Если игра занята (играет анимация или звук), игнорируем нажатие
        if (settings.isBusy) return;

        var clickedId = this.id;

        if (clickedId === settings.sequence[settings.clicked]) {
          if (settings.clicked === settings.sequence.length - 1) {
            // Конец раунда: блокируем кнопки перед переходом на следующий уровень
            settings.isBusy = true;
            $("#a, #b, #c, #d").off("mousedown");
            settings.clicked = 0;
            animate(clickedId).then(function () {
              startNextRound();
            });
          } else {
            // Игрок угадал, но цепочка еще не закончилась
            settings.isBusy = true; // БЛОКИРУЕМ кнопки на время проигрывания звука текущей кнопки
            settings.clicked++;

            animate(clickedId).then(function () {
              settings.isBusy = false; // РАЗБЛОКИРУЕМ кнопки, как только звук отыграл и активный класс снялся
            });
          }
        } else {
          // Ошибка игрока: блокируем всё и показываем экран проигрыша
          settings.isBusy = true;
          $("#fail").css("display", "flex");
          playEffect("loser");

          settings.clicked = 0;
          $("#a, #b, #c, #d").off("mousedown");
        }
      });
  }

  $("#start").on("click", function () {
    $("#start").hide();
    startNextRound();
  });

  $("#fail").on("click", function () {
    $("#fail").hide();
    if (sounds.loser) {
      sounds.loser.pause();
      sounds.loser.currentTime = 0;
    }
    settings.sequence = [];
    settings.round = 0;
    settings.lightPosition = 0;
    settings.clicked = 0;
    startNextRound();
  });

  $("#win").on("click", function () {
    $("#win").hide();

    if (sounds.winner) {
      sounds.winner.pause();
      sounds.winner.currentTime = 0;
    }
    settings.sequence = [];
    settings.round = 0;
    settings.lightPosition = 0;
    settings.clicked = 0;
    startNextRound();
  });
});

// let isMuted = false;

// const urlParams = new URLSearchParams(window.location.search);
// if (urlParams.get("muted") === "true") {
//   isMuted = true;
// }

// window.addEventListener("message", (event) => {
//   if (event.data && event.data.type === "SET_MUTED") {
//     isMuted = event.data.muted;
//   }
// });

