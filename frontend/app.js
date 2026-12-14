const API_BASE_URL = String(window.SYNTAX_TERROR_API_BASE || "").replace(/\/+$/, "");
const HISTORY_KEY = "syntax-terror-games-v1";
const app = document.querySelector("#app");

let screen = "menu";
let gameId = null;
let gameState = null;
let selectedCharacter = null;
let dialogue = [];
let historyItems = [];
let busy = false;
let notice = "";
let errorMessage = "";

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character]);
}

function readSavedGames() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
    return Array.isArray(saved)
      ? saved.filter((entry) => entry && typeof entry.id === "string")
      : [];
  } catch (error) {
    console.warn("No se pudo leer el historial local.", error);
    return [];
  }
}

// Quita del historial una partida que ya no existe en el backend (p. ej. borrada de S3).
function forgetGame(id) {
  try {
    const entries = readSavedGames().filter((entry) => entry.id !== id);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries));
    localStorage.removeItem(transcriptKey(id));
  } catch (error) {
    console.warn("No se pudo limpiar el historial local.", error);
  }
}

function rememberGame(state) {
  const entries = readSavedGames().filter((entry) => entry.id !== state.game_id);
  entries.unshift({
    id: state.game_id,
    case_number: state.case_number,
    setting: state.setting,
    created_at: new Date().toISOString(),
  });
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(entries.slice(0, 30)));
  } catch (error) {
    console.warn("No se pudo guardar el historial local.", error);
    notice = "La partida se creó, pero este navegador no pudo guardar su acceso en el historial.";
  }
}

function transcriptKey(id) {
  return `syntax-terror-transcript-${id}`;
}

function readTranscript(id) {
  try {
    const saved = JSON.parse(localStorage.getItem(transcriptKey(id)) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch (error) {
    console.warn("No se pudo leer el historial de entrevistas.", error);
    return {};
  }
}

function saveTranscript() {
  if (!gameId) return;
  try {
    localStorage.setItem(transcriptKey(gameId), JSON.stringify(dialogue));
  } catch (error) {
    console.warn("No se pudo guardar el historial de entrevistas.", error);
    notice = "No se pudo guardar el historial de esta conversación en el navegador.";
  }
}

async function request(path, { method = "GET", body } = {}) {
  if (!API_BASE_URL) {
    throw new Error("Configura la URL de API en frontend/config.js.");
  }

  const options = {
    method,
    headers: { Accept: "application/json" },
  };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${path}`, options);
  } catch {
    throw new Error("No se pudo conectar con la API. Revisa su URL y la configuración CORS.");
  }

  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(`La API devolvió una respuesta inválida (HTTP ${response.status}).`);
    }
  }
  if (!response.ok) {
    const failure = new Error(data.error || `La solicitud falló (HTTP ${response.status}).`);
    failure.status = response.status;
    throw failure;
  }
  return data;
}

function statusText(status) {
  if (status === "won") return "Caso resuelto";
  if (status === "lost") return "Caso sin resolver";
  return "En curso";
}

function renderMasthead(note = "Expedientes de investigación") {
  return `
    <header class="masthead">
      <div>
        <p class="brand">Syntax Terror</p>
        <p class="brand-subtitle">Archivo de crímenes inexplicables</p>
      </div>
      <div class="masthead-note">${escapeHtml(note)}</div>
    </header>`;
}

function renderHome() {
  screen = "menu";
  app.innerHTML = `
    ${renderMasthead("Agencia de investigación · acceso restringido")}
    <section class="paper-panel menu-panel">
      <span class="file-tab">Expediente central</span>
      <p class="eyebrow">Una verdad entre cinco versiones</p>
      <h1 class="display-title">Caso secreto</h1>
      <p class="intro-copy">
        Cada quien tiene una coartada. Interroga a los sospechosos, estudia sus contradicciones y descubre quién
        cometió el crimen antes de que desaparezca.
      </p>
      ${errorMessage ? `<p class="error-notice" role="alert">${escapeHtml(errorMessage)}</p>` : ""}
      ${notice ? `<p class="game-notice" role="status">${escapeHtml(notice)}</p>` : ""}
      <div class="menu-actions">
        ${busy ? '<img class="loading-lupa" src="./lupa.png?v=2" alt="" aria-hidden="true" />' : ""}
        <button class="button button-primary" data-action="new-game" ${busy ? "disabled" : ""}>
          ${busy ? "Preparando caso…" : "Nueva partida"}
        </button>
        <button class="button button-light" data-action="history" ${busy ? "disabled" : ""}>
          Ver partidas anteriores
        </button>
      </div>
      <p class="eyebrow" style="margin-top: 30px; margin-bottom: 0;">
        Tres rondas · Una acusación por ronda · No dejes escapar al culpable
      </p>
    </section>`;
}

async function createGame() {
  errorMessage = "";
  notice = "";
  busy = true;
  renderHome();
  try {
    const state = await request("/games", { method: "POST", body: {} });
    openGame(state, true);
  } catch (error) {
    busy = false;
    errorMessage = error.message;
    renderHome();
  }
}

async function showHistory() {
  screen = "history";
  busy = true;
  errorMessage = "";
  historyItems = [];
  renderHistory();
  const saved = readSavedGames();
  if (saved.length === 0) {
    busy = false;
    historyItems = [];
    renderHistory();
    return;
  }

  // De 3 en 3: con la API local (sam) cada petición abre un contenedor de Docker,
  // y pedir todas a la vez hacía que algunas fallaran con 502.
  const loadEntry = async (entry) => {
    try {
      const state = await request(`/games/${encodeURIComponent(entry.id)}`);
      return { entry, state };
    } catch (error) {
      // 404 = la partida ya no existe: se borra del historial. Un error de
      // conexión no la borra, porque la partida puede seguir existiendo.
      if (error.status === 404) {
        forgetGame(entry.id);
        return null;
      }
      return { entry, error: error.message };
    }
  };
  const loaded = new Array(saved.length);
  let next = 0;
  await Promise.all(Array.from({ length: Math.min(3, saved.length) }, async () => {
    while (next < saved.length) {
      const index = next++;
      loaded[index] = await loadEntry(saved[index]);
    }
  }));
  historyItems = loaded.filter(Boolean);
  busy = false;
  renderHistory();
}

function renderHistory() {
  screen = "history";
  const rows = historyItems.map(({ entry, state, error }) => {
    const title = state
      ? `Caso #${escapeHtml(state.case_number)} · ${escapeHtml(state.setting)}`
      : `Caso #${escapeHtml(entry.case_number || "—")}`;
    const detail = state
      ? `Ronda ${escapeHtml(state.round)} de ${escapeHtml(state.max_rounds)}`
      : escapeHtml(error || entry.setting || "Partida guardada en este navegador");
    const label = state ? statusText(state.status) : "No disponible";
    const labelClass = state?.status === "lost" ? "status-label lost" : "status-label";
    return `
      <article class="history-item">
        <div>
          <h3>${title}</h3>
          <p>${detail}</p>
          <span class="${labelClass}">${escapeHtml(label)}</span>
        </div>
        <button class="button button-small button-light"
          data-action="load-game" data-game-id="${escapeHtml(entry.id)}"
          ${state ? "" : "disabled"}>
          ${state?.status === "in_progress" ? "Continuar" : "Ver caso"}
        </button>
      </article>`;
  }).join("");

  app.innerHTML = `
    ${renderMasthead("Archivo personal")}
    <section class="paper-panel history-panel">
      <div class="history-heading">
        <div>
          <p class="eyebrow">Partidas de este navegador</p>
          <h1>Casos anteriores</h1>
        </div>
        <button class="button button-small button-light" data-action="home">Volver</button>
      </div>
      ${errorMessage ? `<p class="error-notice" role="alert">${escapeHtml(errorMessage)}</p>` : ""}
      ${busy && historyItems.length === 0
        ? '<p class="loading">Consultando los expedientes guardados…</p>'
        : ""}
      ${!busy && historyItems.length === 0
        ? '<p class="empty-state">Todavía no hay partidas guardadas en este navegador.</p>'
        : ""}
      <div class="history-list">${rows}</div>
      <p class="section-note">Los datos de cada partida se recuperan desde el backend y S3. Los expedientes se eliminan automáticamente después de 7 días.</p>
    </section>`;
}

function openGame(state, isNew = false) {
  gameId = state.game_id;
  gameState = state;
  screen = state.status === "in_progress" ? "game" : "final";
  selectedCharacter = null;
  dialogue = isNew ? {} : readTranscript(gameId);
  notice = "";
  errorMessage = "";
  busy = false;
  if (isNew) rememberGame(state);
  render();
}

function renderPressure(pressure) {
  const value = Math.max(0, Math.min(5, Number(pressure) || 0));
  return `
    <div class="pressure-row">
      <span class="pressure-label">Presión</span>
      <span class="pressure-value">${value}/5</span>
    </div>
    <div class="pressure-meter" role="img" aria-label="Presión ${value} de 5">
      ${Array.from({ length: 5 }, (_, index) => `
        <span class="${index < value ? `filled${value >= 4 ? " high" : ""}` : ""}"></span>
      `).join("")}
    </div>`;
}

function renderSuspectCard(character) {
  const available = Boolean(character.available);
  const pressure = Number(character.pressure) || 0;
  const isSelected = selectedCharacter === character.name;
  const askDisabled = !available || busy;
  const accuseDisabled = !available || gameState.accusation_used || busy;
  return `
    <article class="suspect-card ${available ? "" : "is-away"} ${isSelected ? "is-selected" : ""}">
      <div class="portrait" aria-hidden="true">${escapeHtml(character.name.slice(0, 1).toUpperCase())}</div>
      <h3 class="suspect-name">
        ${escapeHtml(character.name)}
        <span class="suspect-age">${escapeHtml(character.age)} años</span>
      </h3>
      <p class="suspect-job">${escapeHtml(character.occupation)}</p>
      <p class="suspect-personality">${escapeHtml(character.personality)}</p>
      ${renderPressure(pressure)}
      ${!available
        ? '<span class="no-talk">SE MARCHÓ</span>'
        : pressure >= 5
        ? '<span class="no-talk">SIN DATOS ÚTILES</span>'
          : ""}
      <div class="card-actions">
        <button class="button button-small button-light" data-action="select-character"
          data-character="${escapeHtml(character.name)}" ${askDisabled ? "disabled" : ""}>
          Preguntar
        </button>
        <button class="button button-small button-danger" data-action="accuse"
          data-character="${escapeHtml(character.name)}" ${accuseDisabled ? "disabled" : ""}>
          Acusar
        </button>
      </div>
    </article>`;
}

function renderInterviewPanel() {
  const character = gameState.characters.find((item) => item.name === selectedCharacter);
  if (!character) {
    return `
      <section class="subpanel">
        <p class="eyebrow">Interrogatorio</p>
        <h2>Elige a quién preguntar</h2>
        <p class="empty-state">Selecciona “Preguntar” en la ficha de un personaje para iniciar la entrevista.</p>
      </section>`;
  }

  const messages = Array.isArray(dialogue[character.name]) ? dialogue[character.name] : [];
  const transcript = messages.map((message) => `
    <div class="chat-line ${message.role === "player" ? "player" : ""}">
      <span class="chat-speaker">${message.role === "player" ? "Detective" : escapeHtml(character.name)}</span>
      ${escapeHtml(message.text)}
    </div>`).join("");
  const maxQuestions = Number(gameState.max_questions) || 3;
  const questionsLeft = Math.max(0, maxQuestions - (Number(gameState.questions_used) || 0));
  const outOfQuestions = questionsLeft === 0;
  const disabled = busy || !character.available || outOfQuestions;

  return `
    <section class="subpanel">
      <p class="eyebrow">Interrogatorio en curso</p>
      <h2>${escapeHtml(character.name)}</h2>
      <div class="transcript" aria-live="polite" data-character="${escapeHtml(character.name)}" data-count="${messages.length}">
        ${transcript || '<p class="empty-state">Aún no has hecho preguntas a este personaje.</p>'}
      </div>
      <p class="questions-left ${outOfQuestions ? "questions-left-empty" : ""}">
        ${outOfQuestions
          ? "Ya no te quedan preguntas en esta ronda. Acusa a alguien o termina la ronda."
          : `Preguntas restantes: ${questionsLeft} / ${maxQuestions}`}
      </p>
      ${character.pressure >= 5
        ? '<p class="game-notice">La presión está al máximo. Puedes seguir preguntando, pero no obtendrás información útil.</p>'
        : ""}
      <form id="question-form" class="question-form">
        <label class="sr-only" for="question">Tu pregunta</label>
        <textarea id="question" name="question" class="question-input" rows="2"
          placeholder="Escribe tu pregunta…" required ${disabled ? "disabled" : ""}></textarea>
        <button class="button button-primary" type="submit" ${disabled ? "disabled" : ""}>
          ${busy ? "Esperando…" : "Preguntar"}
        </button>
      </form>`;
}

function renderGame() {
  screen = "game";
  const state = gameState;
  if (!state || state.status !== "in_progress") {
    renderFinal();
    return;
  }

  const characters = Array.isArray(state.characters) ? state.characters : [];
  // Para no perder el scroll del chat al redibujar la pantalla.
  const previousChat = document.querySelector(".transcript");
  const previousScroll = previousChat
    ? {
        top: previousChat.scrollTop,
        character: previousChat.dataset.character,
        count: previousChat.dataset.count,
      }
    : null;
  app.innerHTML = `
    <header class="topbar">
      <div class="topbar-left">
        <div>
          <p class="brand">Syntax Terror</p>
          <p class="brand-subtitle">Expediente #${escapeHtml(state.case_number)} · ${escapeHtml(state.setting)}</p>
        </div>
      </div>
      <div class="topbar-actions">
        <span class="meta-chip">Ronda ${escapeHtml(state.round)} / ${escapeHtml(state.max_rounds)}</span>
        <button class="button button-small button-light" data-action="end-round" ${busy ? "disabled" : ""}>
          Terminar ronda
        </button>
        <button class="button button-small button-light" data-action="home" ${busy ? "disabled" : ""}>
          Menú
        </button>
      </div>
    </header>
    <section class="paper-panel game-paper">
      <div class="case-heading">
        <div>
          <p class="eyebrow">Expediente · ${escapeHtml(state.setting)}</p>
          <h1>${state.case_number ? `Caso #${escapeHtml(state.case_number)}` : "Expediente"}</h1>
        </div>
        <div class="stamp-stack">
          <span class="stamp">Confidencial</span>
          <div class="warning-sign">
            <span class="stamp warning-stamp">Warning</span>
            <p class="warning-text">Tienes ${escapeHtml(state.max_questions || 3)} preguntas por ronda</p>
          </div>
        </div>
      </div>
      ${notice ? `<p class="game-notice" role="status">${escapeHtml(notice)}</p>` : ""}
      ${errorMessage ? `<p class="error-notice" role="alert">${escapeHtml(errorMessage)}</p>` : ""}
      <div class="crime-facts">
        ${state.intro
          ? `<div class="fact-box fact-box-wide"><span class="fact-label">Contexto</span><span class="fact-value">${escapeHtml(state.intro)}</span></div>`
          : ""}
        <div class="fact-box"><span class="fact-label">Qué pasó</span><span class="fact-value">${escapeHtml(state.crime?.description)}</span></div>
        <div class="fact-box"><span class="fact-label">Dónde</span><span class="fact-value">${escapeHtml(state.crime?.location)}</span></div>
        <div class="fact-box"><span class="fact-label">Cuándo</span><span class="fact-value">${escapeHtml(state.crime?.time)}</span></div>
        ${state.opening_clue
          ? `<div class="fact-box fact-box-wide fact-box-clue"><span class="fact-label">Pista inicial</span><span class="fact-value">${escapeHtml(state.opening_clue)}</span></div>`
          : ""}
      </div>
      <div class="section-heading">
        <h2>Sospechosos</h2>
        <span class="section-note">La presión puede hacer que dejen de hablar.</span>
      </div>
      <div class="suspect-grid">${characters.map(renderSuspectCard).join("")}</div>
      <div class="lower-grid">
        ${renderInterviewPanel()}
      </div>
    </section>`;
  scrollChat(previousScroll);
}

// Si hay un mensaje nuevo (o se cambió de personaje) el chat baja hasta lo más
// reciente; si no, respeta el scroll que el jugador haya hecho a mano.
function scrollChat(previous) {
  const chat = document.querySelector(".transcript");
  if (!chat) return;
  const changed = !previous
    || previous.character !== chat.dataset.character
    || previous.count !== chat.dataset.count;
  chat.scrollTop = changed ? chat.scrollHeight : previous.top;
}

function renderFinal() {
  screen = "final";
  const state = gameState || {};
  const won = state.status === "won";
  const culprit = state.solution?.culprit || "Desconocido";
  const culpritCharacter = state.characters?.find((character) => character.name === culprit);
  app.innerHTML = `
    ${renderMasthead(`Caso #${escapeHtml(state.case_number || "—")} · Expediente cerrado`)}
    <section class="paper-panel final-panel">
      <div class="final-heading">
        <div>
          <p class="eyebrow">Caso #${escapeHtml(state.case_number || "—")} · Ronda ${escapeHtml(state.round || "—")} de ${escapeHtml(state.max_rounds || 3)}</p>
          <h1>${won ? "Lo atrapaste, detective." : "El caso queda sin resolver."}</h1>
          <p class="intro-copy">${won
            ? "Tu acusación fue correcta. El expediente queda cerrado."
            : "El culpable escapó o se agotaron las rondas. Esta vez no hubo justicia."}</p>
        </div>
        <span class="stamp ${won ? "stamp-green" : ""}">${won ? "Caso cerrado" : "Sin resolver"}</span>
      </div>
      <div class="solution-card">
        <div class="solution-portrait" aria-hidden="true">${escapeHtml(culprit.slice(0, 1).toUpperCase())}</div>
        <div class="solution-copy">
          <span class="micro-label">El culpable</span>
          <h2>${escapeHtml(culprit)}${culpritCharacter ? `, ${escapeHtml(culpritCharacter.occupation)}` : ""}</h2>
          <span class="micro-label">El motivo</span>
          <p>${escapeHtml(state.solution?.motive || "El expediente no incluyó el motivo.")}</p>
        </div>
      </div>
      ${notice ? `<p class="game-notice">${escapeHtml(notice)}</p>` : ""}
      <div class="final-actions">
        <button class="button button-primary" data-action="new-game">Nuevo caso</button>
        <button class="button button-light" data-action="history">Ver partidas anteriores</button>
      </div>
    </section>`;
}

function render() {
  if (screen === "game") renderGame();
  else if (screen === "final") renderFinal();
  else if (screen === "history") renderHistory();
  else renderHome();
}

async function loadGame(id) {
  busy = true;
  errorMessage = "";
  renderHistory();
  try {
    const state = await request(`/games/${encodeURIComponent(id)}`);
    openGame(state);
  } catch (error) {
    busy = false;
    errorMessage = error.message;
    renderHistory();
  }
}

async function submitQuestion(form) {
  const question = new FormData(form).get("question")?.toString().trim();
  if (!question || !selectedCharacter) return;

  busy = true;
  errorMessage = "";
  renderGame();
  try {
    const response = await request(`/games/${encodeURIComponent(gameId)}/interview`, {
      method: "POST",
      body: { character: selectedCharacter, question },
    });
    const answer = response.result?.answer || "El personaje no respondió.";
    const messages = dialogue[selectedCharacter] || [];
    messages.push({ role: "player", text: question }, { role: "character", text: answer });
    dialogue[selectedCharacter] = messages;
    saveTranscript();
    gameState = response.state;
    notice = response.result?.conversation_ended
      ? `${selectedCharacter} ha cortado la conversación.`
      : "";
    busy = false;
    render();
  } catch (error) {
    busy = false;
    errorMessage = error.message;
    renderGame();
  }
}

async function endRound() {
  if (!window.confirm("¿Terminar la ronda? Un personaje se irá al azar.")) return;
  busy = true;
  errorMessage = "";
  renderGame();
  try {
    const response = await request(`/games/${encodeURIComponent(gameId)}/end-round`, {
      method: "POST",
      body: {},
    });
    gameState = response.state;
    const departed = response.result?.departed_character;
    notice = departed ? `${departed} se ha marchado.` : "";
    busy = false;
    render();
  } catch (error) {
    busy = false;
    errorMessage = error.message;
    renderGame();
  }
}

async function accuse(name) {
  if (!window.confirm(`¿Acusar a ${name}? La acusación terminará la ronda.`)) return;
  busy = true;
  errorMessage = "";
  renderGame();
  try {
    const response = await request(`/games/${encodeURIComponent(gameId)}/accuse`, {
      method: "POST",
      body: { character: name },
    });
    gameState = response.state;
    notice = response.result?.correct
      ? "La acusación fue correcta."
      : response.result?.departed_character
        ? `La acusación falló. ${response.result.departed_character} se ha marchado.`
        : "La acusación fue incorrecta.";
    busy = false;
    render();
  } catch (error) {
    busy = false;
    errorMessage = error.message;
    renderGame();
  }
}

app.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-action]");
  if (!button || button.disabled) return;

  const action = button.dataset.action;
  if (action === "new-game") {
    await createGame();
  } else if (action === "history") {
    await showHistory();
  } else if (action === "home") {
    busy = false;
    notice = "";
    errorMessage = "";
    renderHome();
  } else if (action === "load-game") {
    await loadGame(button.dataset.gameId);
  } else if (action === "select-character") {
    selectedCharacter = button.dataset.character;
    notice = "";
    renderGame();
  } else if (action === "accuse") {
    await accuse(button.dataset.character);
  } else if (action === "end-round") {
    await endRound();
  }
});

app.addEventListener("submit", async (event) => {
  if (event.target.id !== "question-form") return;
  event.preventDefault();
  await submitQuestion(event.target);
});

renderHome();
