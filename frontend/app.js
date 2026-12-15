const API_BASE_URL = String(window.SYNTAX_TERROR_API_BASE || "").replace(/\/+$/, "");
const HISTORY_KEY = "syntax-terror-games-v1";
const LANGUAGE_KEY = "syntax-terror-language";
const app = document.querySelector("#app");
const translations = {
  es: {
    documentTitle: "Syntax Terror — Expediente de investigación",
    documentDescription: "Un juego de deducción criminal. Interroga, reúne pistas y acusa.",
    historyReadWarning: "No se pudo leer el historial local.",
    historyCleanupWarning: "No se pudo limpiar el historial local.",
    historySaveWarning: "No se pudo guardar el historial local.",
    gameHistorySaveNotice: "La partida se creó, pero este navegador no pudo guardar su acceso en el historial.",
    transcriptReadWarning: "No se pudo leer el historial de entrevistas.",
    transcriptSaveWarning: "No se pudo guardar el historial de entrevistas.",
    transcriptSaveNotice: "No se pudo guardar el historial de esta conversación en el navegador.",
    apiUrlMissing: "Configura la URL de API en frontend/config.js.",
    networkError: "No se pudo conectar con la API. Revisa su URL y la configuración CORS.",
    invalidResponse: "La API devolvió una respuesta inválida (HTTP {status}).",
    requestFailed: "La solicitud falló (HTTP {status}).",
    statusWon: "Caso resuelto",
    statusLost: "Caso sin resolver",
    statusInProgress: "En curso",
    mastheadDefault: "Expedientes de investigación",
    brandSubtitle: "Archivo de crímenes inexplicables",
    switchLanguage: "Cambiar idioma a inglés",
    menuMasthead: "Agencia de investigación · acceso restringido",
    fileTab: "Expediente central",
    stampLabel: "Confidencial",
    suspectLabel: "SOSPECHOSO #?",
    tapeText: "ESCENA DEL CRIMEN — NO PASAR",
    menuEyebrow: "Una verdad entre cinco versiones",
    menuTitle: "Punto de presión",
    menuIntro: "Cada quien tiene una coartada. Interroga a los sospechosos, estudia sus contradicciones y descubre quién cometió el crimen antes de que desaparezca.",
    preparingCase: "Preparando caso…",
    newGame: "Nueva partida",
    previousGames: "Ver partidas anteriores",
    gameRules: "Tres rondas · Una acusación por ronda · No dejes escapar al culpable",
    personalArchive: "Archivo personal",
    savedGames: "Partidas de este navegador",
    previousCases: "Casos anteriores",
    back: "Volver",
    loadingHistory: "Consultando los expedientes guardados…",
    emptyHistory: "Todavía no hay partidas guardadas en este navegador.",
    unavailable: "No disponible",
    continue: "Continuar",
    viewCase: "Ver caso",
    savedInBrowser: "Partida guardada en este navegador",
    roundOf: "Ronda {round} de {max}",
    historyStorageNote: "Los datos de cada partida se recuperan desde el backend y S3. Los expedientes se eliminan automáticamente después de 7 días.",
    pressure: "Presión",
    pressureAria: "Presión {value} de 5",
    yearsOld: "{age} años",
    departed: "SE MARCHÓ",
    noUsefulData: "SIN DATOS ÚTILES",
    ask: "Preguntar",
    messages: "Mensajes",
    accuse: "Acusar",
    interview: "Interrogatorio",
    chooseWhoToAsk: "Elige a quién preguntar",
    chooseCharacterHelp: "Selecciona “Mensajes” en la ficha de un personaje para iniciar la entrevista.",
    detective: "Detective",
    interviewInProgress: "Interrogatorio en curso",
    noQuestionsYet: "Aún no has hecho preguntas a este personaje.",
    noQuestionsLeft: "Ya no te quedan preguntas en esta ronda. Acusa a alguien o termina la ronda.",
    questionsRemaining: "Preguntas restantes: {remaining} / {max}",
    pressureMaxNotice: "La presión está al máximo. Puedes seguir preguntando, pero no obtendrás información útil.",
    yourQuestion: "Tu pregunta",
    questionPlaceholder: "Escribe tu pregunta…",
    waiting: "Esperando…",
    round: "Ronda",
    endRound: "Terminar ronda",
    menu: "Menú",
    file: "Expediente",
    caseFile: "Expediente",
    confidential: "Confidencial",
    warning: "Aviso",
    questionsPerRound: "Tienes {count} preguntas por ronda",
    context: "Contexto",
    whatHappened: "Qué pasó",
    where: "Dónde",
    when: "Cuándo",
    openingClue: "Pista inicial",
    suspects: "Sospechosos",
    pressureCanSilence: "La presión puede hacer que dejen de hablar.",
    unknown: "Desconocido",
    caseClosed: "Expediente cerrado",
    caughtDetective: "Lo atrapaste, detective.",
    unresolvedCase: "El caso queda sin resolver.",
    correctAccusationCopy: "Tu acusación fue correcta. El expediente queda cerrado.",
    lostAccusationCopy: "El culpable escapó o se agotaron las rondas. Esta vez no hubo justicia.",
    culprit: "El culpable",
    motive: "El motivo",
    motiveMissing: "El expediente no incluyó el motivo.",
    newCase: "Nuevo caso",
    finalCase: "Caso #{case} · Expediente cerrado",
    finalRound: "Caso #{case} · Ronda {round} de {max}",
    gameStatusWon: "Caso cerrado",
    gameStatusLost: "Sin resolver",
    noCharacterAnswer: "El personaje no respondió.",
    conversationEnded: "{name} ha cortado la conversación.",
    confirmEndRound: "¿Terminar la ronda? Un personaje se irá al azar.",
    characterDeparted: "{name} se ha marchado.",
    confirmAccuse: "¿Acusar a {name}? La acusación terminará la ronda.",
    accusationCorrect: "La acusación fue correcta.",
    accusationFailedDeparted: "La acusación falló. {name} se ha marchado.",
    accusationIncorrect: "La acusación fue incorrecta.",
    wrongAccusation: "{name} no era el culpable. Se ha marchado de la investigación.",
    wrongAccusationTitle: "Acusación incorrecta",
  },
  en: {
    documentTitle: "Syntax Terror — Case File",
    documentDescription: "A criminal deduction game. Interrogate, gather clues, and accuse.",
    historyReadWarning: "Could not read local game history.",
    historyCleanupWarning: "Could not clear local game history.",
    historySaveWarning: "Could not save local game history.",
    gameHistorySaveNotice: "The game was created, but this browser could not save it to your history.",
    transcriptReadWarning: "Could not read the interview history.",
    transcriptSaveWarning: "Could not save the interview history.",
    transcriptSaveNotice: "Could not save this conversation in the browser.",
    apiUrlMissing: "Set the API URL in frontend/config.js.",
    networkError: "Could not connect to the API. Check its URL and CORS configuration.",
    invalidResponse: "The API returned an invalid response (HTTP {status}).",
    requestFailed: "The request failed (HTTP {status}).",
    statusWon: "Case solved",
    statusLost: "Case unsolved",
    statusInProgress: "In progress",
    mastheadDefault: "Investigation files",
    brandSubtitle: "Archive of unexplained crimes",
    switchLanguage: "Cambiar idioma a español",
    menuMasthead: "Investigation agency · restricted access",
    fileTab: "Central case file",
    stampLabel: "Classified",
    suspectLabel: "SUSPECT #?",
    tapeText: "CRIME SCENE — DO NOT CROSS",
    menuEyebrow: "One truth among five accounts",
    menuTitle: "Pressure Point",
    menuIntro: "Everyone has an alibi. Interrogate the suspects, study their contradictions, and discover who committed the crime before they disappear.",
    preparingCase: "Preparing case…",
    newGame: "New game",
    previousGames: "Previous games",
    gameRules: "Three rounds · One accusation per round · Don’t let the culprit escape",
    personalArchive: "Personal archive",
    savedGames: "Games on this browser",
    previousCases: "Previous cases",
    back: "Back",
    loadingHistory: "Retrieving saved case files…",
    emptyHistory: "There are no games saved in this browser yet.",
    unavailable: "Unavailable",
    continue: "Continue",
    viewCase: "View case",
    savedInBrowser: "Game saved in this browser",
    roundOf: "Round {round} of {max}",
    historyStorageNote: "Game data is retrieved from the backend and S3. Case files are automatically deleted after 7 days.",
    pressure: "Pressure",
    pressureAria: "Pressure {value} out of 5",
    yearsOld: "{age} years old",
    departed: "LEFT",
    noUsefulData: "NO USEFUL DATA",
    ask: "Ask",
    messages: "Messages",
    accuse: "Accuse",
    interview: "Interview",
    chooseWhoToAsk: "Choose someone to question",
    chooseCharacterHelp: "Select “Messages” on a character’s file to start an interview. You can later go back with the same button to check the conversations again.",
    detective: "Detective",
    interviewInProgress: "Interview in progress",
    noQuestionsYet: "You haven’t asked this character anything yet.",
    noQuestionsLeft: "You have no questions left this round. Accuse someone or end the round.",
    questionsRemaining: "Questions remaining: {remaining} / {max}",
    pressureMaxNotice: "Pressure is at its maximum. You can keep asking, but you won’t get useful information.",
    yourQuestion: "Your question",
    questionPlaceholder: "Type your question…",
    waiting: "Waiting…",
    round: "Round",
    endRound: "End round",
    menu: "Menu",
    file: "Case file",
    caseFile: "Case file",
    confidential: "Confidential",
    warning: "Warning",
    questionsPerRound: "You have {count} questions per round",
    context: "Context",
    whatHappened: "What happened",
    where: "Where",
    when: "When",
    openingClue: "Opening clue",
    suspects: "Suspects",
    pressureCanSilence: "Pressure may make them stop talking.",
    unknown: "Unknown",
    caseClosed: "Case closed",
    caughtDetective: "You caught them, detective.",
    unresolvedCase: "The case remains unsolved.",
    correctAccusationCopy: "Your accusation was correct. The case is closed.",
    lostAccusationCopy: "The culprit escaped or the rounds ran out. Justice will have to wait.",
    culprit: "The culprit",
    motive: "The motive",
    motiveMissing: "The case file did not include a motive.",
    newCase: "New case",
    finalCase: "Case #{case} · Case file closed",
    finalRound: "Case #{case} · Round {round} of {max}",
    gameStatusWon: "Case closed",
    gameStatusLost: "Unsolved",
    noCharacterAnswer: "The character did not respond.",
    conversationEnded: "{name} has ended the conversation.",
    confirmEndRound: "End the round? One character will leave at random.",
    characterDeparted: "{name} has left.",
    confirmAccuse: "Accuse {name}? The accusation will end the round.",
    accusationCorrect: "The accusation was correct.",
    accusationFailedDeparted: "The accusation failed. {name} has left.",
    accusationIncorrect: "The accusation was incorrect.",
    wrongAccusation: "{name} was not the culprit. {name} is out of the investigation.",
    wrongAccusationTitle: "Wrong accusation",
  },
};

let language = "es";
try {
  language = localStorage.getItem(LANGUAGE_KEY) === "en" ? "en" : "es";
} catch (error) {
  console.warn("Could not read the saved language preference.", error);
}
let screen = "menu";
let gameId = null;
let gameState = null;
let selectedCharacter = null;
let dialogue = [];
let historyItems = [];
let busy = false;
let notice = "";
let wrongAccused = ""; // nombre del último acusado equivocado; se limpia con la siguiente acción
let errorMessage = "";

function t(key, values = {}) {
  const template = translations[language][key] || translations.es[key] || key;
  return template.replace(/\{(\w+)\}/g, (_, name) => String(values[name] ?? ""));
}

function updateDocumentLanguage() {
  document.documentElement.lang = language;
  document.title = t("documentTitle");
  document.querySelector('meta[name="description"]').content = t("documentDescription");
}

function renderLanguageButton() {
  return `<button class="button button-small button-light language-toggle"
    data-action="toggle-language" aria-label="${t("switchLanguage")}">${language.toUpperCase()}</button>`;
}

function toggleLanguage() {
  language = language === "es" ? "en" : "es";
  try {
    localStorage.setItem(LANGUAGE_KEY, language);
  } catch (error) {
    console.warn("Could not save the language preference.", error);
  }
  updateDocumentLanguage();
  render();
}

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
    console.warn(t("historyReadWarning"), error);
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
    console.warn(t("historyCleanupWarning"), error);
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
    console.warn(t("historySaveWarning"), error);
    notice = t("gameHistorySaveNotice");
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
    console.warn(t("transcriptReadWarning"), error);
    return {};
  }
}

function saveTranscript() {
  if (!gameId) return;
  try {
    localStorage.setItem(transcriptKey(gameId), JSON.stringify(dialogue));
  } catch (error) {
    console.warn(t("transcriptSaveWarning"), error);
    notice = t("transcriptSaveNotice");
  }
}

async function request(path, { method = "GET", body } = {}) {
  if (!API_BASE_URL) {
    throw new Error(t("apiUrlMissing"));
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
    throw new Error(t("networkError"));
  }

  const text = await response.text();
  let data = {};
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      throw new Error(t("invalidResponse", { status: response.status }));
    }
  }
  if (!response.ok) {
    const failure = new Error(data.error || t("requestFailed", { status: response.status }));
    failure.status = response.status;
    throw failure;
  }
  return data;
}

function statusText(status) {
  if (status === "won") return t("statusWon");
  if (status === "lost") return t("statusLost");
  return t("statusInProgress");
}

function renderMasthead(note = t("mastheadDefault")) {
  return `
    <header class="masthead">
      <div>
        <p class="brand">Syntax Terror</p>
        <p class="brand-subtitle">${t("brandSubtitle")}</p>
      </div>
      <div class="masthead-note">${escapeHtml(note)}</div>
      ${renderLanguageButton()}
    </header>`;
}


// ---- Atmósfera noir de la portada (todo decorativo: aria-hidden y sin eventos) ----
function evidencePhoto(cls, scene) {
  return `<div class="ev-photo ${cls}"><svg viewBox="0 0 100 100" focusable="false">
    <rect width="100" height="100" fill="#4b4338"/>${scene}</svg></div>`;
}

const EVIDENCE_SCENES = {
  silhouette: `<circle cx="50" cy="38" r="17" fill="#17130f"/><path d="M14 100c2-26 17-36 36-36s34 10 36 36z" fill="#17130f"/>`,
  key: `<circle cx="34" cy="40" r="15" fill="none" stroke="#c8b27a" stroke-width="7"/><path d="M47 49L88 82M72 70l9-9M80 77l8-8" stroke="#c8b27a" stroke-width="7" fill="none" stroke-linecap="round"/>`,
  lens: `<circle cx="44" cy="44" r="25" fill="#6d6455" stroke="#17130f" stroke-width="8"/><path d="M63 63l25 25" stroke="#17130f" stroke-width="11" stroke-linecap="round"/>`,
  window: `<rect x="22" y="14" width="56" height="72" fill="#1d1813"/><path d="M50 14v72M22 50h56" stroke="#4b4338" stroke-width="4"/><circle cx="64" cy="30" r="8" fill="#d8c68e"/>`,
  prints: `<g fill="#17130f"><ellipse cx="36" cy="30" rx="8" ry="13" transform="rotate(-12 36 30)"/><ellipse cx="38" cy="58" rx="6" ry="8" transform="rotate(-12 38 58)"/><ellipse cx="64" cy="44" rx="8" ry="13" transform="rotate(10 64 44)"/><ellipse cx="62" cy="72" rx="6" ry="8" transform="rotate(10 62 72)"/></g>`,
};

function renderNoirBackdrop() {
  // Los pines del tablero están en % del viewport; el hilo (svg) usa las mismas coordenadas.
  return `
    <div class="noir-backdrop" aria-hidden="true">
      <div class="noir-lamp"></div>
      <div class="noir-vignette"></div>
      <div class="noir-board">
        <svg class="ev-thread" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          <path d="M8.5 24 Q30 34 91.5 20" /><path d="M10 58 Q40 70 90 52" />
          <path d="M8.5 24 L10 58" /><path d="M91.5 20 L90 52" /><path d="M90 52 L91.5 77" />
          <path d="M10 58 Q50 50 91.5 77" />
        </svg>
        ${evidencePhoto("ev-l1", EVIDENCE_SCENES.silhouette)}
        ${evidencePhoto("ev-l2", EVIDENCE_SCENES.key)}
        ${evidencePhoto("ev-r1", EVIDENCE_SCENES.lens)}
        ${evidencePhoto("ev-r2", EVIDENCE_SCENES.window)}
        ${evidencePhoto("ev-r3", EVIDENCE_SCENES.prints)}
      </div>
    </div>`;
}

function renderPaperMarks() {
  return `
    <div class="paper-marks" aria-hidden="true">
      <svg class="mark-print" viewBox="0 0 100 120" focusable="false"><g fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round">
        <path d="M22 70c0-22 12-38 28-38s28 16 28 38"/><path d="M30 78c-1-18 7-32 20-32s21 14 20 32"/>
        <path d="M38 88c-2-14 3-26 12-26s14 12 12 26"/><path d="M46 98c-2-10 0-18 4-18s6 8 4 18"/>
        <path d="M14 76c-1-30 14-52 36-52s37 22 36 52"/><path d="M26 100c-6-8-8-16-8-24"/><path d="M74 100c6-8 8-16 8-24"/></g></svg>
      <svg class="mark-ring" viewBox="0 0 120 120" focusable="false"><g fill="none" stroke="currentColor" stroke-linecap="round">
        <circle cx="60" cy="60" r="44" stroke-width="5"/><path d="M20 66a40 40 0 0 0 78 8" stroke-width="2.5"/>
        <circle cx="60" cy="60" r="38" stroke-width="1.5" stroke-dasharray="6 9"/></g></svg>
    </div>`;
}

function renderSuspectPolaroid() {
  return `
    <div class="suspect-polaroid" aria-hidden="true">
      <svg class="sp-clip" viewBox="0 0 30 60" focusable="false"><path d="M9 52V14a8 8 0 0 1 16 0v36a5 5 0 0 1-10 0V20" fill="none" stroke="#9a9a94" stroke-width="3" stroke-linecap="round"/><path d="M9 52V14a8 8 0 0 1 16 0" fill="none" stroke="#d6d6cf" stroke-width="1" stroke-linecap="round"/></svg>
      <div class="sp-photo"><svg viewBox="0 0 100 100" focusable="false">
        <rect width="100" height="100" fill="#3c3935"/>
        <circle cx="50" cy="40" r="19" fill="#0e0d0b"/><path d="M12 100c2-28 18-40 38-40s36 12 38 40z" fill="#0e0d0b"/>
        <text x="50" y="52" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="40" fill="#b8a47a">?</text></svg></div>
      <span class="sp-caption">${t("suspectLabel")}</span>
    </div>`;
}

function renderCrimeTape(extraClass = "") {
  const label = escapeHtml(t("tapeText"));
  const run = Array.from({ length: 7 }, () => `<span>${label}</span>`).join("");
  return `<div class="crime-tape ${extraClass}" aria-hidden="true"><div class="crime-tape-run">${run}</div></div>`;
}

let stampPlayed = false; // el sello cae una sola vez al cargar, no en cada re-render

function renderHome() {
  screen = "menu";
  const stampClass = stampPlayed ? "" : " case-stamp-in";
  stampPlayed = true;
  app.innerHTML = `
    ${renderNoirBackdrop()}
    ${renderMasthead(t("menuMasthead"))}
    <section class="paper-panel menu-panel">
      ${renderPaperMarks()}
      <span class="file-tab">${t("fileTab")}</span>
      <span class="case-stamp${stampClass}" aria-hidden="true">${t("stampLabel")}</span>
      ${renderSuspectPolaroid()}
      <p class="eyebrow">${t("menuEyebrow")}</p>
      <h1 class="display-title">${t("menuTitle")}</h1>
      <p class="intro-copy">${t("menuIntro")}</p>
      ${errorMessage ? `<p class="error-notice" role="alert">${escapeHtml(errorMessage)}</p>` : ""}
      ${notice ? `<p class="game-notice" role="status">${escapeHtml(notice)}</p>` : ""}
      <div class="menu-actions">
        ${busy ? '<img class="loading-lupa" src="./lupa.png?v=2" alt="" aria-hidden="true" />' : ""}
        <button class="button button-primary" data-action="new-game" ${busy ? "disabled" : ""}>
          ${busy ? t("preparingCase") : t("newGame")}
        </button>
        <button class="button button-light" data-action="history" ${busy ? "disabled" : ""}>
          ${t("previousGames")}
        </button>
      </div>
      <p class="eyebrow menu-rules" style="margin-top: 30px; margin-bottom: 0;">
        ${t("gameRules")}
      </p>
    </section>
    ${renderCrimeTape()}
    <div class="noir-grain" aria-hidden="true"></div>`;
}

async function createGame() {
  errorMessage = "";
  notice = "";
  busy = true;
  renderHome();
  try {
    const state = await request("/games", { method: "POST", body: { language } });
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
      ? `${t("caseFile")} #${escapeHtml(state.case_number)} · ${escapeHtml(state.setting)}`
      : `${t("caseFile")} #${escapeHtml(entry.case_number || "—")}`;
    const detail = state
      ? t("roundOf", { round: escapeHtml(state.round), max: escapeHtml(state.max_rounds) })
      : escapeHtml(error || entry.setting || t("savedInBrowser"));
    const label = state ? statusText(state.status) : t("unavailable");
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
          ${state?.status === "in_progress" ? t("continue") : t("viewCase")}
        </button>
      </article>`;
  }).join("");

  app.innerHTML = `
    ${renderMasthead(t("personalArchive"))}
    <section class="paper-panel history-panel">
      <div class="history-heading">
        <div>
          <p class="eyebrow">${t("savedGames")}</p>
          <h1>${t("previousCases")}</h1>
        </div>
        <button class="button button-small button-light" data-action="home">${t("back")}</button>
      </div>
      ${errorMessage ? `<p class="error-notice" role="alert">${escapeHtml(errorMessage)}</p>` : ""}
      ${busy && historyItems.length === 0
        ? `<div class="loading" role="status"><img class="loading-lupa" src="./lupa.png?v=2" alt="" aria-hidden="true" /><span>${t("loadingHistory")}</span></div>`
        : ""}
      ${!busy && historyItems.length === 0
        ? `<p class="empty-state">${t("emptyHistory")}</p>`
        : ""}
      <div class="history-list">${rows}</div>
      <p class="section-note">${t("historyStorageNote")}</p>
    </section>`;
}

function openGame(state, isNew = false) {
  if (state.language === "es" || state.language === "en") {
    language = state.language;
    try {
      localStorage.setItem(LANGUAGE_KEY, language);
    } catch (error) {
      console.warn("Could not save the language preference.", error);
    }
    updateDocumentLanguage();
  }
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
      <span class="pressure-label">${t("pressure")}</span>
      <span class="pressure-value">${value}/5</span>
    </div>
    <div class="pressure-meter" role="img" aria-label="${t("pressureAria", { value })}">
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
        <span class="suspect-age">${t("yearsOld", { age: escapeHtml(character.age) })}</span>
      </h3>
      <p class="suspect-job">${escapeHtml(character.occupation)}</p>
      <p class="suspect-personality">${escapeHtml(character.personality)}</p>
      ${renderPressure(pressure)}
      ${!available
        ? `<span class="no-talk">${t("departed")}</span>`
        : pressure >= 5
        ? `<span class="no-talk">${t("noUsefulData")}</span>`
          : ""}
      <div class="card-actions">
        <button class="button button-small button-light" data-action="select-character"
          data-character="${escapeHtml(character.name)}" ${askDisabled ? "disabled" : ""}>
          ${t("messages")}
        </button>
        <button class="button button-small button-danger" data-action="accuse"
          data-character="${escapeHtml(character.name)}" ${accuseDisabled ? "disabled" : ""}>
          ${t("accuse")}
        </button>
      </div>
    </article>`;
}

function renderInterviewPanel() {
  const character = gameState.characters.find((item) => item.name === selectedCharacter);
  if (!character) {
    return `
      <section class="subpanel">
        <p class="eyebrow">${t("interview")}</p>
        <h2>${t("chooseWhoToAsk")}</h2>
        <p class="empty-state">${t("chooseCharacterHelp")}</p>
      </section>`;
  }

  const messages = Array.isArray(dialogue[character.name]) ? dialogue[character.name] : [];
  const transcript = messages.map((message) => `
    <div class="chat-line ${message.role === "player" ? "player" : ""}">
      <span class="chat-speaker">${message.role === "player" ? t("detective") : escapeHtml(character.name)}</span>
      ${escapeHtml(message.text)}
    </div>`).join("");
  const maxQuestions = Number(gameState.max_questions) || 3;
  const questionsLeft = Math.max(0, maxQuestions - (Number(gameState.questions_used) || 0));
  const outOfQuestions = questionsLeft === 0;
  const disabled = busy || !character.available || outOfQuestions;

  return `
    <section class="subpanel">
      <p class="eyebrow">${t("interviewInProgress")}</p>
      <h2>${escapeHtml(character.name)}</h2>
      <div class="transcript" aria-live="polite" data-character="${escapeHtml(character.name)}" data-count="${messages.length}">
        ${transcript || `<p class="empty-state">${t("noQuestionsYet")}</p>`}
      </div>
      <p class="questions-left ${outOfQuestions ? "questions-left-empty" : ""}">
        ${outOfQuestions
          ? t("noQuestionsLeft")
          : t("questionsRemaining", { remaining: questionsLeft, max: maxQuestions })}
      </p>
      ${character.pressure >= 5
        ? `<p class="game-notice">${t("pressureMaxNotice")}</p>`
        : ""}
      <form id="question-form" class="question-form">
        <label class="sr-only" for="question">${t("yourQuestion")}</label>
        <textarea id="question" name="question" class="question-input" rows="2"
          placeholder="${t("questionPlaceholder")}" required ${disabled ? "disabled" : ""}></textarea>
        <button class="button button-primary" type="submit" ${disabled ? "disabled" : ""}>
          ${busy ? t("waiting") : t("ask")}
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
        </div>
      </div>
      <div class="topbar-actions">
        <span class="meta-chip">${t("round")} ${escapeHtml(state.round)} / ${escapeHtml(state.max_rounds)}</span>
        <button class="button button-small button-light" data-action="end-round" ${busy ? "disabled" : ""}>
          ${t("endRound")}
        </button>
        <button class="button button-small button-light" data-action="home" ${busy ? "disabled" : ""}>
          ${t("menu")}
        </button>
      </div>
    </header>
    <section class="paper-panel game-paper">
      <div class="case-heading">
        <div>
          <p class="eyebrow">${t("file")} · ${escapeHtml(state.setting)}</p>
          <h1>${state.case_number ? `${t("caseFile")} #${escapeHtml(state.case_number)}` : t("caseFile")}</h1>
        </div>
        <div class="stamp-stack">
          <span class="stamp">${t("confidential")}</span>
          <div class="warning-sign">
            <span class="stamp warning-stamp">${t("warning")}</span>
            <p class="warning-text">${t("questionsPerRound", { count: escapeHtml(state.max_questions || 3) })}</p>
          </div>
        </div>
      </div>
      ${notice ? `<p class="game-notice" role="status">${escapeHtml(notice)}</p>` : ""}
      ${errorMessage ? `<p class="error-notice" role="alert">${escapeHtml(errorMessage)}</p>` : ""}
      <div class="crime-facts">
        ${state.intro
          ? `<div class="fact-box fact-box-wide"><span class="fact-label">${t("context")}</span><span class="fact-value">${escapeHtml(state.intro)}</span></div>`
          : ""}
        <div class="fact-box"><span class="fact-label">${t("whatHappened")}</span><span class="fact-value">${escapeHtml(state.crime?.description)}</span></div>
        <div class="fact-box"><span class="fact-label">${t("where")}</span><span class="fact-value">${escapeHtml(state.crime?.location)}</span></div>
        <div class="fact-box"><span class="fact-label">${t("when")}</span><span class="fact-value">${escapeHtml(state.crime?.time)}</span></div>
        ${state.opening_clue
          ? `<div class="fact-box fact-box-wide fact-box-clue"><span class="fact-label">${t("openingClue")}</span><span class="fact-value">${escapeHtml(state.opening_clue)}</span></div>`
          : ""}
      </div>
      ${wrongAccused
        ? `<div class="verdict-banner" role="alert"><span class="verdict-title">${t("wrongAccusationTitle")}</span><span>${escapeHtml(t("wrongAccusation", { name: wrongAccused }))}</span></div>`
        : ""}
      <div class="section-heading">
        <h2>${t("suspects")}</h2>
        <span class="section-note">${t("pressureCanSilence")}</span>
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
  const culprit = state.solution?.culprit || t("unknown");
  const culpritCharacter = state.characters?.find((character) => character.name === culprit);
  app.innerHTML = `
    ${renderMasthead(t("finalCase", { case: escapeHtml(state.case_number || "—") }))}
    <section class="paper-panel final-panel">
      <div class="final-heading">
        <div>
          <p class="eyebrow">${t("finalRound", { case: escapeHtml(state.case_number || "—"), round: escapeHtml(state.round || "—"), max: escapeHtml(state.max_rounds || 3) })}</p>
          <h1>${won ? t("caughtDetective") : t("unresolvedCase")}</h1>
          <p class="intro-copy">${won
            ? t("correctAccusationCopy")
            : t("lostAccusationCopy")}</p>
        </div>
        <span class="stamp ${won ? "stamp-green" : ""}">${won ? t("gameStatusWon") : t("gameStatusLost")}</span>
      </div>
      <div class="solution-card">
        <div class="solution-portrait" aria-hidden="true">${escapeHtml(culprit.slice(0, 1).toUpperCase())}</div>
        <div class="solution-copy">
          <span class="micro-label">${t("culprit")}</span>
          <h2>${escapeHtml(culprit)}${culpritCharacter ? `, ${escapeHtml(culpritCharacter.occupation)}` : ""}</h2>
          <span class="micro-label">${t("motive")}</span>
          <p>${escapeHtml(state.solution?.motive || t("motiveMissing"))}</p>
        </div>
      </div>
      ${notice ? `<p class="game-notice">${escapeHtml(notice)}</p>` : ""}
      <div class="final-actions">
        <button class="button button-primary" data-action="new-game">${t("newCase")}</button>
        <button class="button button-light" data-action="history">${t("previousGames")}</button>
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
    const answer = response.result?.answer || t("noCharacterAnswer");
    const messages = dialogue[selectedCharacter] || [];
    messages.push({ role: "player", text: question }, { role: "character", text: answer });
    dialogue[selectedCharacter] = messages;
    saveTranscript();
    gameState = response.state;
    notice = response.result?.conversation_ended
      ? t("conversationEnded", { name: selectedCharacter })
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
  if (!window.confirm(t("confirmEndRound"))) return;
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
    notice = departed ? t("characterDeparted", { name: departed }) : "";
    busy = false;
    render();
  } catch (error) {
    busy = false;
    errorMessage = error.message;
    renderGame();
  }
}

async function accuse(name) {
  if (!window.confirm(t("confirmAccuse", { name }))) return;
  busy = true;
  errorMessage = "";
  renderGame();
  try {
    const response = await request(`/games/${encodeURIComponent(gameId)}/accuse`, {
      method: "POST",
      body: { character: name },
    });
    gameState = response.state;
    if (response.result?.correct) {
      notice = t("accusationCorrect");
    } else {
      notice = "";
      wrongAccused = name;
    }
    busy = false;
    render();
    document.querySelector(".verdict-banner")?.scrollIntoView({ block: "center", behavior: "smooth" });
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
  if (action !== "toggle-language" && action !== "accuse") wrongAccused = "";
  if (action === "toggle-language") {
    toggleLanguage();
  } else if (action === "new-game") {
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
  wrongAccused = "";
  await submitQuestion(event.target);
});

updateDocumentLanguage();
renderHome();
