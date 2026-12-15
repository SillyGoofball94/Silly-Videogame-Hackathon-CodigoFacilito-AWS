const API_BASE_URL = String(window.SYNTAX_TERROR_API_BASE || "").replace(/\/+$/, "");
const HISTORY_KEY = "syntax-terror-games-v1";
const LANGUAGE_KEY = "syntax-terror-language";
const RECORD_KEY = "syntax-terror-record-v1"; // casos jugados y resueltos, por id: sobrevive a los 7 días del backend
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
    backToOffice: "← Volver a la oficina",
    howToPlay: "Cómo jugar",
    rankLabel: "Rango",
    rankRookie: "Novato",
    rankDetective: "Detective",
    rankInspector: "Inspector",
    rankLegend: "Leyenda",
    rankProgress: "{solved} casos resueltos de {total}",
    rankProgressOne: "{solved} caso resuelto de {total}",
    rankNext: "Faltan {n} para {rank}",
    rankNextOne: "Falta 1 para {rank}",
    filtersLabel: "Filtrar casos",
    filterAll: "Todos",
    filterWon: "Resueltos",
    filterLost: "Sin resolver",
    filterOpen: "En curso",
    stampClosed: "Caso cerrado",
    stampEscaped: "Se escapó",
    stampOpen: "Abierto",
    culpritHidden: "Culpable sin revelar",
    openCase: "Abrir →",
    emptyArchive: "Todavía no hay expedientes. Empieza tu primer caso.",
    emptyFilterWon: "Ningún caso resuelto todavía.",
    emptyFilterLost: "Ningún caso sin resolver.",
    emptyFilterOpen: "Ningún caso en curso.",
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
    backToOffice: "← Back to the office",
    howToPlay: "How to play",
    rankLabel: "Rank",
    rankRookie: "Rookie",
    rankDetective: "Detective",
    rankInspector: "Inspector",
    rankLegend: "Legend",
    rankProgress: "{solved} cases solved of {total}",
    rankProgressOne: "{solved} case solved of {total}",
    rankNext: "{n} more to reach {rank}",
    rankNextOne: "1 more to reach {rank}",
    filtersLabel: "Filter cases",
    filterAll: "All",
    filterWon: "Solved",
    filterLost: "Unsolved",
    filterOpen: "In progress",
    stampClosed: "Case closed",
    stampEscaped: "Escaped",
    stampOpen: "Open",
    culpritHidden: "Culprit not revealed",
    openCase: "Open →",
    emptyArchive: "No case files yet. Start your first case.",
    emptyFilterWon: "No solved cases yet.",
    emptyFilterLost: "No unsolved cases.",
    emptyFilterOpen: "No cases in progress.",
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
let historyFilter = "all"; // all | won | lost | open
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

// Récord permanente del detective. A diferencia del historial (máx. 30 partidas, y el backend
// borra cada una a los 7 días), esto solo guarda ids, así que el rango no baja con el tiempo.
function readRecord() {
  try {
    const saved = JSON.parse(localStorage.getItem(RECORD_KEY) || "{}");
    const asMap = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
    return { played: asMap(saved.played), solved: asMap(saved.solved) };
  } catch (error) {
    console.warn(t("historyReadWarning"), error);
    return { played: {}, solved: {} };
  }
}

function recordOutcome(state) {
  const id = state?.game_id;
  if (!id) return;
  const record = readRecord();
  let changed = false;
  if (!record.played[id]) {
    record.played[id] = 1;
    changed = true;
  }
  if (state.status === "won" && !record.solved[id]) {
    record.solved[id] = 1;
    changed = true;
  }
  if (!changed) return;
  try {
    localStorage.setItem(RECORD_KEY, JSON.stringify(record));
  } catch (error) {
    console.warn(t("historySaveWarning"), error);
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

function renderTutorialButton() {
  return `<button class="button button-small button-light tutorial-toggle" data-action="tutorial">${t("howToPlay")}</button>`;
}

// `tutorial: false` oculta "Cómo jugar" (en la propia página del tutorial no hace falta).
function renderMasthead(note = t("mastheadDefault"), { tutorial = true } = {}) {
  return `
    <header class="masthead">
      <div>
        <p class="brand">Syntax Terror</p>
        <p class="brand-subtitle">${t("brandSubtitle")}</p>
      </div>
      <div class="masthead-note">${escapeHtml(note)}</div>
      <div class="masthead-actions">
        ${tutorial ? renderTutorialButton() : ""}
        ${renderLanguageButton()}
      </div>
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
  fingerprint: `<g fill="none" stroke="#c8b27a" stroke-width="3.2" stroke-linecap="round"><path d="M24 74c0-26 11-44 26-44s26 18 26 44"/><path d="M32 78c-1-20 6-34 18-34s19 14 18 34"/><path d="M40 84c-2-14 2-24 10-24s12 10 10 24"/><path d="M48 90c-1-8 0-14 2-14s3 6 2 14"/><path d="M18 68c1-30 14-48 32-48s31 18 32 48"/></g>`,
  map: `<rect x="14" y="16" width="72" height="68" fill="#8a7d63"/><path d="M38 16v68M62 16v68M14 42h72M14 62h72" stroke="#5d5444" stroke-width="2"/><path d="M20 72l16-14 14 8 22-26" fill="none" stroke="#3a3328" stroke-width="2.5" stroke-dasharray="4 3"/><circle cx="62" cy="40" r="13" fill="none" stroke="#a3241b" stroke-width="4"/>`,
  mug: `<path d="M24 34h40v34a14 14 0 0 1-14 14H38a14 14 0 0 1-14-14z" fill="#d8c9a0"/><path d="M64 42h8a9 9 0 0 1 0 18h-8" fill="none" stroke="#d8c9a0" stroke-width="6"/><ellipse cx="44" cy="36" rx="17" ry="3.5" fill="#3a2a1c"/><path d="M36 24c-4 4 4 6 0 10M48 22c-4 4 4 6 0 10" stroke="#a89c7c" stroke-width="3" fill="none" stroke-linecap="round"/>`,
  prints: `<g fill="#17130f"><ellipse cx="36" cy="30" rx="8" ry="13" transform="rotate(-12 36 30)"/><ellipse cx="38" cy="58" rx="6" ry="8" transform="rotate(-12 38 58)"/><ellipse cx="64" cy="44" rx="8" ry="13" transform="rotate(10 64 44)"/><ellipse cx="62" cy="72" rx="6" ry="8" transform="rotate(10 62 72)"/></g>`,
};

// Tableros de evidencia. Los pines están en % del viewport y el hilo (svg, mismo sistema de
// coordenadas) sale de ellos. "home" es el de la portada; "archive" el del historial.
const EVIDENCE_BOARDS = {
  home: {
    threads: ["M8.5 24 Q30 34 91.5 20", "M10 58 Q40 70 90 52", "M8.5 24 L10 58", "M91.5 20 L90 52", "M90 52 L91.5 77", "M10 58 Q50 50 91.5 77"],
    photos: [["ev-l1", "silhouette"], ["ev-l2", "key"], ["ev-r1", "lens"], ["ev-r2", "window"], ["ev-r3", "prints"]],
  },
  archive: {
    // [trazo, clase]: los hilos de las fotos ev-h3 y ev-h4 se esconden con ellas en pantallas bajas.
    threads: [["M7 22 Q50 31 93 18", "th-h4"], "M11 44 Q50 52 89 44", ["M9 62 Q50 70 92 66", "th-h3"], "M7 22 L11 44", ["M11 44 L9 62", "th-h3"], ["M93 18 L89 44", "th-h4"], "M89 44 L92 66"],
    photos: [["ev-h1", "silhouette"], ["ev-h2", "fingerprint"], ["ev-h3", "mug"], ["ev-h4", "lens"], ["ev-h5", "map"], ["ev-h6", "key"]],
  },
};

function renderEvidenceBoard(kind) {
  const board = EVIDENCE_BOARDS[kind] || EVIDENCE_BOARDS.home;
  return `<div class="noir-board">
        <svg class="ev-thread" viewBox="0 0 100 100" preserveAspectRatio="none" focusable="false">
          ${board.threads.map((t) => (Array.isArray(t) ? `<path class="${t[1]}" d="${t[0]}" />` : `<path d="${t}" />`)).join("")}
        </svg>
        ${board.photos.map(([cls, scene]) => evidencePhoto(cls, EVIDENCE_SCENES[scene])).join("")}
      </div>`;
}

// `board`: false (sin tablero), true/"home" (portada) o "archive" (historial).
function renderNoirBackdrop({ board = true } = {}) {
  return `
    <div class="noir-backdrop" aria-hidden="true">
      <div class="noir-lamp"></div>
      <div class="noir-vignette"></div>
      ${board ? renderEvidenceBoard(board === "archive" ? "archive" : "home") : ""}
    </div>`;
}

// Atmósfera noir compartida por la portada y el historial: luz de lámpara, viñeta,
// cinta de escena del crimen y grano. `board` añade el tablero de evidencia ("home" en portada, "archive" en historial);
// `tapeClass` permite que la cinta pase a franja antes en pantallas con folder ancho.
function withNoirAtmosphere(content, { board = false, tapeClass = "" } = {}) {
  return `
    ${renderNoirBackdrop({ board })}
    ${content}
    ${renderCrimeTape(tapeClass)}
    <div class="noir-grain" aria-hidden="true"></div>`;
}

// Atmósfera de las pantallas con papel ancho (historial, caso pasado y resultado): tablero
// de evidencia propio y cinta que pasa a franja antes de los 1300px.
const ARCHIVE_ATMOSPHERE = { board: "archive", tapeClass: "crime-tape-wide" };

// Pestaña de folder "← Volver a la oficina" (historial y pantalla de resultado).
function renderBackToOfficeTab() {
  return `<button type="button" class="file-tab file-tab-button" data-action="home">${t("backToOffice")}</button>`;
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

// Silueta negra con "?" sobre gris oscuro: el culpable aún sin identificar.
function suspectSilhouetteSvg() {
  return `<svg viewBox="0 0 100 100" focusable="false">
        <rect width="100" height="100" fill="#3c3935"/>
        <circle cx="50" cy="40" r="19" fill="#0e0d0b"/><path d="M12 100c2-28 18-40 38-40s36 12 38 40z" fill="#0e0d0b"/>
        <text x="50" y="52" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="40" fill="#b8a47a">?</text></svg>`;
}

function renderSuspectPolaroid(extraClass = "") {
  return `
    <div class="suspect-polaroid ${extraClass}" aria-hidden="true">
      <svg class="sp-clip" viewBox="0 0 30 60" focusable="false"><path d="M9 52V14a8 8 0 0 1 16 0v36a5 5 0 0 1-10 0V20" fill="none" stroke="#9a9a94" stroke-width="3" stroke-linecap="round"/><path d="M9 52V14a8 8 0 0 1 16 0" fill="none" stroke="#d6d6cf" stroke-width="1" stroke-linecap="round"/></svg>
      <div class="sp-photo">${suspectSilhouetteSvg()}</div>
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
  app.innerHTML = withNoirAtmosphere(`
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
    </section>`, { board: true });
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
  historyFilter = "all";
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
  historyItems.forEach(({ state }) => recordOutcome(state));
  busy = false;
  renderHistory();
}

// ---- Historial: rango, filtros y tarjetas de expediente ----

const RANKS = [
  { key: "rankRookie", min: 0 },
  { key: "rankDetective", min: 3 },
  { key: "rankInspector", min: 8 },
  { key: "rankLegend", min: 15 },
];

function detectiveRank(solved) {
  let index = 0;
  RANKS.forEach((rank, i) => { if (solved >= rank.min) index = i; });
  const current = RANKS[index];
  const next = RANKS[index + 1] || null;
  return {
    current,
    next,
    remaining: next ? next.min - solved : 0,
    progress: next ? (solved - current.min) / (next.min - current.min) : 1,
  };
}

// Íconos de línea del escenario (24x24, sin emoji).
const SCENARIO_ICONS = {
  train: '<rect x="5" y="3" width="14" height="14" rx="3"/><path d="M5 11h14M9 7h6"/><circle cx="9" cy="14" r=".8"/><circle cx="15" cy="14" r=".8"/><path d="M8 17l-2 4M16 17l2 4M6 21h12"/>',
  book: '<path d="M12 6c-2-1.5-5-2-8-1.5v13c3-.5 6 0 8 1.5 2-1.5 5-2 8-1.5v-13C17 4 14 4.5 12 6z"/><path d="M12 6v13"/>',
  museum: '<path d="M3 9l9-5 9 5z"/><path d="M5.5 9v9M9.8 9v9M14.2 9v9M18.5 9v9M3 20h18M4 18h16"/>',
  rings: '<circle cx="8.5" cy="14.5" r="5"/><circle cx="15.5" cy="14.5" r="5"/><path d="M12 4.5l1.7 1.7L12 8 10.3 6.2z"/>',
  ship: '<path d="M3 14h18l-2.5 4.5h-13z"/><path d="M6 14V9.5h12V14M9 9.5V6h6v3.5M12 3v3"/><path d="M2 21c2 0 2-1 4-1s2 1 4 1 2-1 4-1 2 1 4 1 2-1 4-1"/>',
  key: '<circle cx="8" cy="8" r="4"/><path d="M11 11l9.5 9.5M16 16l2.5-2.5M19 19l2-2"/>',
  glass: '<path d="M7 3h10l-1 7a4 4 0 0 1-8 0z"/><path d="M8 6.5h8M12 14v6M8 21h8"/>',
  lens: '<circle cx="10" cy="10" r="6"/><path d="M15 15l6 6"/>',
};

const SCENARIO_RULES = [
  ["train", /\b(tren|trenes|train|express)\b/],
  ["book", /\b(biblioteca|library)\b/],
  ["museum", /\b(museo|museum)\b/],
  ["rings", /\b(boda|wedding)\b/],
  ["ship", /\b(crucero|cruise|barco|ship)\b/],
  ["key", /\bhotel\b/],
  ["glass", /\b(fiesta|party)\b/],
];

function scenarioIcon(setting) {
  const text = String(setting || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
  const key = (SCENARIO_RULES.find(([, pattern]) => pattern.test(text)) || [])[0] || "lens";
  return `<svg class="cc-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${SCENARIO_ICONS[key]}</svg>`;
}

function renderRankBadge(solved, total) {
  const rank = detectiveRank(solved);
  const progress = t(solved === 1 ? "rankProgressOne" : "rankProgress", { solved, total });
  const next = rank.next
    ? `<span class="rank-bar" aria-hidden="true"><span class="rank-bar-fill" style="width: ${Math.round(rank.progress * 100)}%"></span></span>
       <span class="rank-next">${escapeHtml(t(rank.remaining === 1 ? "rankNextOne" : "rankNext", { n: rank.remaining, rank: t(rank.next.key) }))}</span>`
    : "";
  return `
    <div class="rank-badge">
      <svg class="rank-star" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 2.5l2.7 6 6.5.6-4.9 4.3 1.5 6.4L12 16.4 6.2 19.8l1.5-6.4L2.8 9.1l6.5-.6z" fill="currentColor"/></svg>
      <div class="rank-text">
        <span class="rank-label">${t("rankLabel")}</span>
        <span class="rank-name">${escapeHtml(t(rank.current.key))}</span>
        <span class="rank-count">${escapeHtml(progress)}</span>
        ${next}
      </div>
    </div>`;
}

function renderCasePolaroid(solved, culprit) {
  if (solved && culprit) {
    const initial = escapeHtml([...culprit][0].toUpperCase());
    return `
      <span class="cc-polaroid">
        <span class="cc-photo"><svg viewBox="0 0 100 100" aria-hidden="true" focusable="false"><rect width="100" height="100" fill="#4b4338"/><text x="50" y="72" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="64" fill="#e6d7a8">${initial}</text></svg></span>
        <span class="cc-name">${escapeHtml(culprit)}</span>
      </span>`;
  }
  // Sin resolver o en curso: el nombre no está en el HTML, solo una barra de censura.
  return `
    <span class="cc-polaroid" aria-hidden="true">
      <span class="cc-photo">${suspectSilhouetteSvg()}</span>
      <span class="cc-censor"></span>
    </span>`;
}

function renderCaseCard({ entry, state, error }) {
  if (!state) {
    return `
      <button type="button" class="case-card case-card-off" disabled>
        <span class="cc-info">
          <span class="cc-head">
            ${scenarioIcon("")}
            <span class="cc-titles">
              <span class="cc-number">${t("caseFile")} #${escapeHtml(entry.case_number || "—")}</span>
              <span class="cc-setting">${escapeHtml(error || entry.setting || t("savedInBrowser"))}</span>
            </span>
          </span>
          <span class="cc-off-label">${t("unavailable")}</span>
        </span>
      </button>`;
  }
  const won = state.status === "won";
  const open = state.status === "in_progress";
  const kind = won ? "won" : open ? "open" : "lost";
  const stampText = t(won ? "stampClosed" : open ? "stampOpen" : "stampEscaped");
  const total = Math.max(1, Number(state.max_rounds) || 3);
  const played = Math.min(total, Math.max(0, Number(state.round) || 0));
  const boxes = Array.from({ length: total }, (_, i) => `<span class="cc-box${i < played ? " on" : ""}"></span>`).join("");
  const culprit = won ? String(state.solution?.culprit || "") : "";
  return `
    <button type="button" class="case-card case-card-${kind}" data-action="load-game" data-game-id="${escapeHtml(entry.id)}">
      ${renderCasePolaroid(won, culprit)}
      <span class="cc-info">
        <span class="cc-head">
          ${scenarioIcon(state.setting)}
          <span class="cc-titles">
            <span class="cc-number">${t("caseFile")} #${escapeHtml(state.case_number)}</span>
            <span class="cc-setting">${escapeHtml(state.setting)}</span>
          </span>
        </span>
        <span class="cc-rounds" role="img" aria-label="${escapeHtml(t("roundOf", { round: state.round, max: state.max_rounds }))}">${boxes}</span>
        <span class="sr-only">${escapeHtml(statusText(state.status))}${won ? "" : `. ${escapeHtml(t("culpritHidden"))}`}</span>
        <span class="cc-open" aria-hidden="true">${t("openCase")}</span>
      </span>
      <span class="cc-stamp-zone" aria-hidden="true"><span class="case-stamp card-stamp card-stamp-${kind}">${escapeHtml(stampText)}</span></span>
    </button>`;
}

function renderDrawerEmpty() {
  return `
    <div class="archive-empty">
      <svg class="drawer-art" viewBox="0 0 240 150" aria-hidden="true" focusable="false">
        <path d="M30 40l16-26h148l16 26z" fill="#2a241c" stroke="#4a3f2c" stroke-width="2"/>
        <path d="M54 40l8-14h116l8 14z" fill="#171410"/>
        <path d="M70 30h100M66 35h108" stroke="#3a3226" stroke-width="1.5" stroke-dasharray="5 7"/>
        <rect x="30" y="40" width="180" height="96" rx="4" fill="#cdb98a" stroke="#4a3f2c" stroke-width="2.5"/>
        <rect x="30" y="40" width="180" height="12" fill="#bba777"/>
        <rect x="84" y="66" width="72" height="26" rx="2" fill="#f1e6c6" stroke="#4a3f2c" stroke-width="2"/>
        <path d="M94 76h52M94 83h34" stroke="#b9a674" stroke-width="2.5" stroke-linecap="round"/>
        <rect x="100" y="106" width="40" height="9" rx="4.5" fill="#6b5c3d" stroke="#3a3226" stroke-width="2"/>
        <circle cx="42" cy="48" r="1.8" fill="#4a3f2c"/><circle cx="198" cy="48" r="1.8" fill="#4a3f2c"/>
      </svg>
      <p class="empty-state">${t("emptyArchive")}</p>
      <button type="button" class="button button-red" data-action="new-game" ${busy ? "disabled" : ""}>${t("newGame")}</button>
    </div>`;
}

function renderHistory() {
  screen = "history";
  const counts = { all: historyItems.length, won: 0, lost: 0, open: 0 };
  historyItems.forEach(({ state }) => {
    if (!state) return;
    if (state.status === "won") counts.won += 1;
    else if (state.status === "lost") counts.lost += 1;
    else counts.open += 1;
  });
  const loadedTotal = counts.won + counts.lost + counts.open;
  if (historyFilter === "open" && counts.open === 0) historyFilter = "all";

  const visible = historyItems.filter(({ state }) => {
    if (historyFilter === "all") return true;
    if (!state) return false;
    if (historyFilter === "won") return state.status === "won";
    if (historyFilter === "lost") return state.status === "lost";
    return state.status === "in_progress";
  });

  const tabs = [
    ["all", "filterAll"],
    ["won", "filterWon"],
    ["lost", "filterLost"],
    ...(counts.open > 0 ? [["open", "filterOpen"]] : []),
  ];
  const tabsHtml = tabs.map(([key, label]) => `
    <button type="button" class="archive-tab" data-action="filter" data-filter="${key}"
      aria-pressed="${historyFilter === key ? "true" : "false"}">${t(label)} (${counts[key]})</button>`).join("");

  const filterEmptyKey = { won: "emptyFilterWon", lost: "emptyFilterLost", open: "emptyFilterOpen" }[historyFilter];
  let body;
  if (busy && historyItems.length === 0) {
    body = `<div class="loading" role="status"><img class="loading-lupa" src="./lupa.png?v=2" alt="" aria-hidden="true" /><span>${t("loadingHistory")}</span></div>`;
  } else if (historyItems.length === 0) {
    body = renderDrawerEmpty();
  } else {
    body = `
      <div class="archive-tabs" role="group" aria-label="${escapeHtml(t("filtersLabel"))}">${tabsHtml}</div>
      <div class="archive-body">
        ${visible.length
          ? `<div class="case-list">${visible.map(renderCaseCard).join("")}</div>`
          : `<p class="empty-state empty-filter">${t(filterEmptyKey)}</p>`}
      </div>`;
  }

  // El rango usa el récord permanente; nunca muestra menos que lo que se ve en la lista.
  const record = readRecord();
  const solvedTotal = Math.max(Object.keys(record.solved).length, counts.won);
  const playedTotal = Math.max(new Set([...Object.keys(record.played), ...Object.keys(record.solved)]).size, loadedTotal);

  app.innerHTML = withNoirAtmosphere(`
    ${renderMasthead(t("personalArchive"))}
    <section class="paper-panel history-panel">
      ${renderBackToOfficeTab()}
      <div class="history-heading">
        <div>
          <p class="eyebrow">${t("savedGames")}</p>
          <h1>${t("previousCases")}</h1>
        </div>
        ${busy && historyItems.length === 0 ? "" : `${renderSuspectPolaroid("suspect-polaroid-inline")}${renderRankBadge(solvedTotal, playedTotal)}`}
      </div>
      ${errorMessage ? `<p class="error-notice" role="alert">${escapeHtml(errorMessage)}</p>` : ""}
      ${body}
      <p class="section-note">${t("historyStorageNote")}</p>
    </section>`, ARCHIVE_ATMOSPHERE);
}

function openGame(state, isNew = false) {
  recordOutcome(state);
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
  app.innerHTML = withNoirAtmosphere(`
    ${renderMasthead(t("finalCase", { case: escapeHtml(state.case_number || "—") }))}
    <section class="paper-panel final-panel">
      ${renderBackToOfficeTab()}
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
    </section>`, ARCHIVE_ATMOSPHERE);
}

// ---- Página "Cómo jugar" ----
// Todo el texto del tutorial vive aquí (ES/EN). Los **asteriscos** marcan los nombres de los
// botones del juego y se muestran en negrita; el resto se escapa como texto normal.
const TUTORIAL = {
  es: {
    eyebrow: "Manual del detective",
    title: "Cómo jugar",
    lead: "Un asesinato, cinco sospechosos y un culpable que miente muy bien. Así se juega, paso a paso.",
    sample: {
      context: "Una noche de gala reúne a cinco personas en el hotel. Alguien no volverá a salir.",
      what: "Un empresario apareció sin vida.", where: "Suite presidencial", when: "02:30",
      clue: "El reloj del pasillo se detuvo a las 02:10.",
      name: "Lucía", age: "34 años", job: "Periodista", personality: "Curiosa y directa",
      question1: "¿Dónde estabas a las 2:00?", answer1: "En el bar, hablando con Ariel hasta pasadas las dos.",
      question2: "¿Seguro? ¿Hasta qué hora?", answer2: "Ya te lo dije: en el bar con Ariel, hasta las dos y diez.",
    },
    steps: [
      {
        title: "El objetivo",
        intro: "Cada partida es un caso nuevo: alguien fue asesinado y hay **cinco sospechosos**. Uno de ellos es el culpable.",
        items: [
          "Tu trabajo es interrogarlos, descubrir quién miente y acusar a la persona correcta antes de que se acaben las rondas.",
          "El culpable casi nunca es el más obvio. Desconfía de quien parece demasiado amable o demasiado tranquilo.",
        ],
      },
      {
        title: "El expediente del caso",
        intro: "Arriba de la pantalla de juego tienes el expediente. Léelo con calma: es lo único que sabes al empezar.",
        items: [
          "**Contexto:** qué pasó y por qué están todos reunidos.",
          "**Qué pasó, Dónde y Cuándo:** los datos del crimen.",
          "**Pista inicial:** un primer detalle para orientarte. No señala a nadie con claridad, pero sirve para comparar con lo que diga cada sospechoso.",
          "También ves el número de caso y el escenario donde ocurrió todo.",
        ],
      },
      {
        title: "Rondas, preguntas y acusaciones",
        intro: "La partida tiene un ritmo fijo:",
        items: [
          "Dura **3 rondas**.",
          "En cada ronda puedes hacer **3 preguntas en total** (entre todos los sospechosos, no por persona).",
          "En cada ronda tienes **1 sola acusación**.",
          "Una ronda termina cuando acusas a alguien o cuando pulsas **Terminar ronda**.",
          "Al empezar una ronda nueva, la presión de todos se reinicia (ahora te explico qué es).",
        ],
      },
      {
        title: "Las fichas de los sospechosos",
        intro: "Cada sospechoso tiene su ficha:",
        items: [
          "**Nombre, edad, ocupación y personalidad:** cómo es y cómo suele hablar.",
          "**Presión:** cuánto lo estás apretando, de 0 a 5.",
          "**Mensajes:** abre el chat con esa persona. También sirve para volver a leer lo que ya te contó.",
          "**Acusar:** la señala como culpable.",
          "**SE MARCHÓ:** esa persona ya salió de la investigación; ya no puedes preguntarle ni acusarla.",
        ],
      },
      {
        title: "Interrogar",
        intro: "Elige a un sospechoso con **Mensajes**, escribe tu pregunta y pulsa **Preguntar**. Cada pregunta gasta una de las 3 de la ronda.",
        items: [
          "Pregunta con intención: dónde estaban, a qué hora, qué vieron, con quién estaban.",
          "Los personajes tienen memoria: recuerdan lo que ya te dijeron y mantienen su versión. Si alguien cambia un detalle, puede ser una pista.",
          "Todos conocen el escenario y la pista inicial, así que sus respuestas tienen que encajar con ellos.",
          "Nadie lo cuenta todo a la primera. Los inocentes también tienen secretos y pueden parecer sospechosos.",
        ],
      },
      {
        title: "Qué significa la presión",
        intro: "Cada sospechoso tiene un nivel de **presión de 0 a 5**. Mide qué tan nervioso e incómodo está con tu interrogatorio.",
        items: [
          "Sube de 1 en 1. Puede subir al azar con cualquier pregunta (y cada pregunta en la que no sube hace más probable que suba la siguiente), o porque tu pregunta se acerca a lo que delataría al culpable.",
          "Nunca baja dentro de una misma ronda.",
          "**0 a 1:** tranquilo. **2 a 3:** nervioso y a la defensiva; desde 3 pueden escaparse detalles. **4 a 5:** muy nervioso e irritable.",
          "En **5** ya no te dirá nada útil: solo repetirá que no tiene nada más que aportar. Puedes seguir preguntándole, pero cada pregunta cuenta.",
          "Al empezar cada ronda todos vuelven a 0. La excepción: si la ronda anterior terminó con una acusación equivocada, todos empiezan en **3**.",
        ],
        outro: "Presionar ayuda a que alguien se equivoque, pero si te pasas, se cierra.",
        meters: ["Tranquilo", "Tranquilo", "Nervioso", "Se le escapan detalles", "Irritable", "Ya no habla"],
      },
      {
        title: "Acusar",
        intro: "Acusar es la jugada decisiva.",
        items: [
          "Solo puedes acusar a **una persona por ronda**, y acusar termina la ronda.",
          "Si aciertas, **ganas el caso** al instante.",
          "Si fallas, esa persona sale de la investigación, la ronda termina y la siguiente empieza con la presión de todos en 3.",
          "Si fallas en la última ronda, pierdes.",
        ],
        right: "Acusación correcta", wrong: "Se marcha y la ronda termina",
      },
      {
        title: "Terminar ronda",
        intro: "El botón **Terminar ronda** (arriba a la derecha, durante la partida) pasa a la siguiente ronda sin acusar a nadie.",
        items: [
          "**Un sospechoso al azar** sale de la investigación. No lo eliges tú: puede ser un inocente… o el culpable.",
          "Si el que se va es el culpable, se escapa y **pierdes el caso**.",
          "Pierdes lo que te quedaba de la ronda (las preguntas y la acusación sin usar) y gastas una de las 3 rondas.",
          "Cuantos menos sospechosos quedan, más probable es que el siguiente en irse sea el culpable.",
          "Úsalo solo cuando ya no te queden preguntas útiles y no estés listo para acusar.",
        ],
        figLeft: "Se marcha uno al azar",
      },
      {
        title: "Cómo ganas o pierdes",
        intro: "Hay tres finales posibles:",
        items: [
          "**Ganas:** acusas al culpable.",
          "**Pierdes:** el culpable se marcha al terminar una ronda.",
          "**Pierdes:** se acaban las 3 rondas sin haberlo acusado.",
          "Al terminar ves quién era y su motivo, y el expediente queda guardado en **Casos anteriores**.",
        ],
      },
      {
        title: "Consejos",
        intro: "",
        items: [
          "Compara versiones: lo importante son las contradicciones, entre lo que dice cada uno y con la pista inicial.",
          "Reparte tus preguntas: 3 por ronda no alcanzan para interrogar a todos.",
          "Relee los chats con **Mensajes** antes de acusar.",
          "No acuses por intuición en la primera ronda: un error cuesta un sospechoso y deja a todos en presión 3.",
        ],
      },
    ],
    cta: "Empezar un caso",
  },
  en: {
    eyebrow: "Detective's handbook",
    title: "How to play",
    lead: "One murder, five suspects, and a culprit who lies very well. Here is how it works, step by step.",
    sample: {
      context: "A gala night gathers five people at the hotel. Someone won't be leaving.",
      what: "A businessman was found dead.", where: "Presidential suite", when: "02:30",
      clue: "The hallway clock stopped at 02:10.",
      name: "Lucía", age: "34 years old", job: "Journalist", personality: "Curious and direct",
      question1: "Where were you at 2:00?", answer1: "At the bar, talking with Ariel until a bit past two.",
      question2: "Are you sure? Until when?", answer2: "I already told you: at the bar with Ariel, until ten past two.",
    },
    steps: [
      {
        title: "The goal",
        intro: "Every game is a new case: someone was murdered and there are **five suspects**. One of them is the culprit.",
        items: [
          "Your job is to interrogate them, work out who is lying, and accuse the right person before the rounds run out.",
          "The culprit is almost never the most obvious one. Be wary of anyone who seems too friendly or too calm.",
        ],
      },
      {
        title: "The case file",
        intro: "The case file sits at the top of the game screen. Read it carefully: it is all you know at the start.",
        items: [
          "**Context:** what happened and why everyone is gathered.",
          "**What happened, Where and When:** the facts of the crime.",
          "**Opening clue:** a first detail to get you started. It doesn't clearly point at anyone, but it helps you compare against what each suspect says.",
          "You also see the case number and the setting where it all took place.",
        ],
      },
      {
        title: "Rounds, questions and accusations",
        intro: "The game follows a fixed rhythm:",
        items: [
          "It lasts **3 rounds**.",
          "Each round you can ask **3 questions in total** (shared among all suspects, not per person).",
          "Each round you get **1 accusation**.",
          "A round ends when you accuse someone or press **End round**.",
          "When a new round starts, everyone's pressure resets (I'll explain what that is in a moment).",
        ],
      },
      {
        title: "The suspect files",
        intro: "Every suspect has a file:",
        items: [
          "**Name, age, occupation and personality:** who they are and how they tend to talk.",
          "**Pressure:** how hard you are squeezing them, from 0 to 5.",
          "**Messages:** opens the chat with that person. It also lets you re-read what they already told you.",
          "**Accuse:** names them as the culprit.",
          "**LEFT:** they have left the investigation; you can't talk to them or accuse them.",
        ],
      },
      {
        title: "Interrogating",
        intro: "Pick a suspect with **Messages**, type your question and press **Ask**. Every question uses one of the 3 you have that round.",
        items: [
          "Ask with purpose: where they were, at what time, what they saw, who they were with.",
          "Characters have a memory: they remember what they already told you and keep their story. If someone changes a detail, it may be a clue.",
          "Everyone knows the setting and the opening clue, so their answers have to fit with them.",
          "Nobody tells everything at once. Innocent people have secrets too and may look suspicious.",
        ],
      },
      {
        title: "What pressure means",
        intro: "Each suspect has a **pressure level from 0 to 5**. It measures how nervous and uncomfortable they are with your questioning.",
        items: [
          "It goes up one step at a time. It can rise at random on any question (and every question where it doesn't rise makes the next rise more likely), or because your question gets close to what would expose the culprit.",
          "It never goes down within a round.",
          "**0 to 1:** calm. **2 to 3:** nervous and defensive; from 3 on, details may slip. **4 to 5:** very nervous and irritable.",
          "At **5** they won't tell you anything useful: they'll only repeat that they have nothing more to add. You can keep asking, but every question still counts.",
          "At the start of each round everyone goes back to 0. The exception: if the previous round ended with a wrong accusation, everyone starts at **3**.",
        ],
        outro: "Pressure helps someone slip up, but push too far and they shut down.",
        meters: ["Calm", "Calm", "Nervous", "Details slip", "Irritable", "Won't talk"],
      },
      {
        title: "Accusing",
        intro: "Accusing is the decisive move.",
        items: [
          "You can accuse **one person per round**, and accusing ends the round.",
          "If you are right, you **win the case** immediately.",
          "If you are wrong, that person leaves the investigation, the round ends, and the next one starts with everyone's pressure at 3.",
          "If you are wrong in the last round, you lose.",
        ],
        right: "Correct accusation", wrong: "They leave and the round ends",
      },
      {
        title: "End round",
        intro: "The **End round** button (top right, during a game) moves on to the next round without accusing anyone.",
        items: [
          "**A random suspect** leaves the investigation. You don't choose: it can be an innocent person… or the culprit.",
          "If the one who leaves is the culprit, they get away and **you lose the case**.",
          "You lose what was left of the round (unused questions and your accusation) and use up one of your 3 rounds.",
          "The fewer suspects remain, the more likely the next one to leave is the culprit.",
          "Use it only when you have no useful questions left and aren't ready to accuse.",
        ],
        figLeft: "One leaves at random",
      },
      {
        title: "How you win or lose",
        intro: "There are three possible endings:",
        items: [
          "**You win:** you accuse the culprit.",
          "**You lose:** the culprit leaves at the end of a round.",
          "**You lose:** the 3 rounds run out before you accuse them.",
          "At the end you see who it was and their motive, and the case file is saved under **Previous cases**.",
        ],
      },
      {
        title: "Tips",
        intro: "",
        items: [
          "Compare versions: what matters are the contradictions, between what each person says and with the opening clue.",
          "Spread your questions: 3 per round isn't enough to question everyone.",
          "Re-read the chats with **Messages** before accusing.",
          "Don't accuse on a hunch in round one: a mistake costs you a suspect and puts everyone at pressure 3.",
        ],
      },
    ],
    cta: "Start a case",
  },
};

// Texto con **negritas** seguro: se escapa todo y solo se convierte ese marcador.
function richText(value) {
  return escapeHtml(value).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>");
}

// Figuras decorativas (aria-hidden): el texto de al lado dice lo mismo.
const TUT_PERSON = (x, extra = "") =>
  `<g transform="translate(${x} 0)" ${extra}><circle cx="22" cy="20" r="11" fill="#2b261d"/><path d="M3 70c1-20 9-30 19-30s18 10 19 30z" fill="#2b261d"/></g>`;

function tutorialFigure(index, data) {
  const s = data.sample;
  if (index === 0) {
    return `<svg viewBox="0 0 260 96" focusable="false">
      ${[0, 1, 2, 3, 4].map((i) => TUT_PERSON(8 + i * 50, i === 2 ? 'opacity=".95"' : 'opacity=".55"')).join("")}
      <circle cx="108" cy="34" r="32" fill="none" stroke="#a3241b" stroke-width="3" stroke-dasharray="6 5"/>
      <text x="130" y="90" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="22" fill="#a3241b">1 / 5</text></svg>`;
  }
  if (index === 1) {
    return `<div class="crime-facts tut-facts">
      <div class="fact-box fact-box-wide"><span class="fact-label">${t("context")}</span><span class="fact-value">${escapeHtml(s.context)}</span></div>
      <div class="fact-box"><span class="fact-label">${t("whatHappened")}</span><span class="fact-value">${escapeHtml(s.what)}</span></div>
      <div class="fact-box"><span class="fact-label">${t("where")}</span><span class="fact-value">${escapeHtml(s.where)}</span></div>
      <div class="fact-box"><span class="fact-label">${t("when")}</span><span class="fact-value">${escapeHtml(s.when)}</span></div>
      <div class="fact-box fact-box-wide fact-box-clue"><span class="fact-label">${t("openingClue")}</span><span class="fact-value">${escapeHtml(s.clue)}</span></div></div>`;
  }
  if (index === 2) {
    return `<div class="tut-rounds">${[1, 2, 3].map((round) => `
      <div class="tut-round"><span class="tut-round-title">${t("round")} ${round}</span>
        <span class="tut-dots">${[0, 1, 2].map(() => "<i></i>").join("")}</span>
        <span class="tut-round-end">${t("accuse")} ×1</span></div>`).join("")}</div>`;
  }
  if (index === 3) {
    return `<article class="suspect-card tut-card">
      <div class="portrait">${escapeHtml(s.name.slice(0, 1))}</div>
      <h3 class="suspect-name">${escapeHtml(s.name)} <span class="suspect-age">${escapeHtml(s.age)}</span></h3>
      <p class="suspect-job">${escapeHtml(s.job)}</p>
      <p class="suspect-personality">${escapeHtml(s.personality)}</p>
      ${renderPressure(2)}
      <div class="card-actions">
        <span class="button button-small button-light">${t("messages")}</span>
        <span class="button button-small button-danger">${t("accuse")}</span>
      </div></article>`;
  }
  if (index === 4) {
    return `<div class="tut-chat">
      <div class="chat-line player"><span class="chat-speaker">${t("detective")}</span>${escapeHtml(s.question1)}</div>
      <div class="chat-line"><span class="chat-speaker">${escapeHtml(s.name)}</span>${escapeHtml(s.answer1)}</div>
      <div class="chat-line player"><span class="chat-speaker">${t("detective")}</span>${escapeHtml(s.question2)}</div>
      <div class="chat-line"><span class="chat-speaker">${escapeHtml(s.name)}</span>${escapeHtml(s.answer2)}</div></div>`;
  }
  if (index === 5) {
    const step = data.steps[5];
    return `<div class="tut-pressure">${step.meters.map((mood, value) => `
      <div class="tut-pressure-col"><span class="tut-pressure-num">${value}</span>
        <div class="pressure-meter">${Array.from({ length: 5 }, (_, i) => `<span class="${i < value ? `filled${value >= 4 ? " high" : ""}` : ""}"></span>`).join("")}</div>
        <span class="tut-pressure-mood">${escapeHtml(mood)}</span></div>`).join("")}</div>`;
  }
  if (index === 6) {
    const step = data.steps[6];
    return `<div class="tut-outcomes">
      <div class="tut-outcome"><span class="stamp stamp-green">${t("gameStatusWon")}</span><span>${escapeHtml(step.right)}</span></div>
      <div class="tut-outcome"><span class="stamp">${t("departed")}</span><span>${escapeHtml(step.wrong)}</span></div></div>`;
  }
  if (index === 7) {
    return `<svg viewBox="0 0 260 120" focusable="false">
      ${[0, 1, 2, 3].map((i) => TUT_PERSON(4 + i * 46, 'opacity=".6"')).join("")}
      <g opacity=".95" transform="translate(196 0)"><g stroke="#a3241b" stroke-width="2.5" stroke-dasharray="5 4" fill="none"><circle cx="22" cy="20" r="11"/><path d="M3 70c1-20 9-30 19-30s18 10 19 30z"/></g></g>
      <path d="M216 76v14" stroke="#a3241b" stroke-width="2.5"/><path d="M210 86l6 9 6-9" fill="none" stroke="#a3241b" stroke-width="2.5"/>
      <rect x="20" y="86" width="28" height="28" rx="4" fill="#fff8e0" stroke="#2b261d" stroke-width="2.5"/>
      <g fill="#2b261d"><circle cx="28" cy="94" r="2.4"/><circle cx="40" cy="94" r="2.4"/><circle cx="34" cy="100" r="2.4"/><circle cx="28" cy="107" r="2.4"/><circle cx="40" cy="107" r="2.4"/></g>
      <text x="150" y="106" text-anchor="middle" font-family="Georgia, serif" font-weight="700" font-size="13" fill="#a3241b">${escapeHtml(data.steps[7].figLeft)}</text></svg>`;
  }
  if (index === 8) {
    return `<div class="tut-outcomes"><div class="tut-outcome"><span class="stamp stamp-green">${t("gameStatusWon")}</span></div>
      <div class="tut-outcome"><span class="stamp">${t("gameStatusLost")}</span></div></div>`;
  }
  return `<svg class="tut-icon" viewBox="0 0 120 120" focusable="false"><g fill="none" stroke="#2b261d" stroke-width="7" stroke-linecap="round"><circle cx="50" cy="50" r="30"/><path d="M72 72l30 30"/></g><circle cx="50" cy="50" r="22" fill="#fff8e0" opacity=".6"/></svg>`;
}

function renderTutorial() {
  screen = "tutorial";
  const data = TUTORIAL[language] || TUTORIAL.es;
  app.innerHTML = withNoirAtmosphere(`
    ${renderMasthead(data.title, { tutorial: false })}
    <section class="paper-panel tutorial-panel">
      ${renderBackToOfficeTab()}
      <div class="tutorial-heading">
        <p class="eyebrow">${escapeHtml(data.eyebrow)}</p>
        <h1>${escapeHtml(data.title)}</h1>
        <p class="intro-copy">${escapeHtml(data.lead)}</p>
      </div>
      ${data.steps.map((step, index) => `
        <section class="tut-step">
          <div class="tut-figure" aria-hidden="true">${tutorialFigure(index, data)}</div>
          <div class="tut-copy">
            <h2><span class="tut-num" aria-hidden="true">${index + 1}</span>${escapeHtml(step.title)}</h2>
            ${step.intro ? `<p>${richText(step.intro)}</p>` : ""}
            <ul>${step.items.map((item) => `<li>${richText(item)}</li>`).join("")}</ul>
            ${step.outro ? `<p class="tut-outro">${richText(step.outro)}</p>` : ""}
          </div>
        </section>`).join("")}
      <div class="final-actions">
        <button class="button button-primary" data-action="new-game">${escapeHtml(data.cta)}</button>
        <button class="button button-light" data-action="home">${t("backToOffice")}</button>
      </div>
    </section>`, ARCHIVE_ATMOSPHERE);
  window.scrollTo(0, 0);
}

function render() {
  if (screen === "tutorial") renderTutorial();
  else if (screen === "game") renderGame();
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
    recordOutcome(gameState);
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
  } else if (action === "tutorial") {
    renderTutorial();
  } else if (action === "home") {
    busy = false;
    notice = "";
    errorMessage = "";
    renderHome();
  } else if (action === "filter") {
    historyFilter = button.dataset.filter;
    renderHistory();
    // renderHistory reemplaza el DOM: se devuelve el foco a la pestaña para el teclado.
    app.querySelector(`[data-filter="${historyFilter}"]`)?.focus();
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
