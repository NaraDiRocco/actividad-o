const tray = document.getElementById("tray");
const mouth = document.getElementById("mouth");
const bear = document.getElementById("bear");
const feedback = document.getElementById("feedback");
const scoreEl = document.getElementById("score");

const TOTAL_TOKENS = 16;
const WRONG_TOKENS = Math.round(TOTAL_TOKENS / 3);
const CORRECT_TOKENS = TOTAL_TOKENS - WRONG_TOKENS;
const wrongPool = ["p", "♥", "▲", "■"];
const FLIGHT_MS = 280;
let score = 0;
let isAnimating = false;
let usedCount = 0;

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function buildInitialTokens() {
  const wrongChars = [...wrongPool];
  while (wrongChars.length < WRONG_TOKENS) {
    const randomChar = wrongPool[Math.floor(Math.random() * wrongPool.length)];
    wrongChars.push(randomChar);
  }

  const correctChars = Array.from({ length: CORRECT_TOKENS }, () => "o");
  return shuffle([...correctChars, ...wrongChars.slice(0, WRONG_TOKENS)]);
}

function createToken(char) {
  const token = document.createElement("button");
  token.className = "token";
  token.type = "button";
  token.textContent = char;
  token.dataset.char = char;
  token.dataset.used = "false";

  token.addEventListener("click", () => {
    if (isAnimating || token.dataset.used === "true") return;
    isAnimating = true;
    token.disabled = true;

    const startParent = token.parentNode;
    const startNextSibling = token.nextSibling;
    flyTokenToMouth(token, () => {
      if (token.dataset.char === "o") {
        score += 1;
        usedCount += 1;
        scoreEl.textContent = String(score);
        feedback.textContent = "¡Bien! El oso comió la letra o.";
        mouth.classList.remove("bad-drop");
        mouth.classList.add("good-drop", "eating");
        bear.classList.add("eat-effect");
        spawnConfetti();

        setTimeout(() => {
          mouth.classList.remove("good-drop", "eating");
          bear.classList.remove("eat-effect");
        }, 360);

        token.remove();
        checkGameFinished();
        isAnimating = false;
        return;
      }

      resetTokenPosition(token, startParent, startNextSibling);
      token.dataset.used = "true";
      token.classList.add("wrong-used", "wrong-blink");
      feedback.textContent = "Ese no es alimento. Marcado con X y fuera de juego.";
      mouth.classList.remove("good-drop");
      mouth.classList.add("bad-drop");
      setTimeout(() => mouth.classList.remove("bad-drop"), 300);
      setTimeout(() => token.classList.remove("wrong-blink"), 2200);
      usedCount += 1;
      checkGameFinished();
      isAnimating = false;
    });
  });

  return token;
}

function flyTokenToMouth(token, onDone) {
  const tokenRect = token.getBoundingClientRect();
  const mouthRect = mouth.getBoundingClientRect();
  const targetLeft = mouthRect.left + mouthRect.width / 2 - tokenRect.width / 2;
  const targetTop = mouthRect.top + mouthRect.height / 2 - tokenRect.height / 2;

  token.classList.add("dragging");
  token.style.left = `${tokenRect.left}px`;
  token.style.top = `${tokenRect.top}px`;
  token.style.width = `${tokenRect.width}px`;
  token.style.height = `${tokenRect.height}px`;
  token.style.transition = `left ${FLIGHT_MS}ms ease, top ${FLIGHT_MS}ms ease, transform ${FLIGHT_MS}ms ease`;
  document.body.append(token);

  requestAnimationFrame(() => {
    token.style.left = `${targetLeft}px`;
    token.style.top = `${targetTop}px`;
    token.style.transform = "scale(0.55)";
  });

  setTimeout(onDone, FLIGHT_MS + 20);
}

function resetTokenPosition(token, parent, nextSibling) {
  token.classList.remove("dragging");
  token.style.left = "";
  token.style.top = "";
  token.style.width = "";
  token.style.height = "";
  token.style.transition = "";
  token.style.transform = "";

  if (!parent) return;
  if (nextSibling && nextSibling.parentNode === parent) {
    parent.insertBefore(token, nextSibling);
  } else {
    parent.append(token);
  }
}

function spawnConfetti() {
  const colors = ["#ff5f7e", "#ffd43b", "#25c2a0", "#5aa0ff", "#ff9f1c"];
  const pieces = 120;
  const width = window.innerWidth;
  const height = window.innerHeight;

  for (let i = 0; i < pieces; i += 1) {
    const piece = document.createElement("span");
    piece.className = "confetti";
    piece.style.background = colors[i % colors.length];
    piece.style.left = `${Math.random() * width}px`;
    piece.style.top = `${Math.random() * height}px`;
    piece.style.setProperty("--dx", `${Math.random() * 120 - 60}px`);
    piece.style.setProperty("--dy", `${80 + Math.random() * 220}px`);
    piece.style.setProperty("--rot", `${Math.random() * 360}deg`);
    document.body.append(piece);

    setTimeout(() => piece.remove(), 2600);
  }
}

function checkGameFinished() {
  if (usedCount < TOTAL_TOKENS) return;
  feedback.textContent = `Juego terminado. Aciertos: ${score} de ${CORRECT_TOKENS} letras o.`;
}

buildInitialTokens().forEach((char) => tray.append(createToken(char)));
