/**
 * Split CSV text into rows; supports "quoted fields" and "" for literal quote.
 */
function parseCsvRows(text) {
  const rows = [];
  let row = [];
  let field = "";
  let i = 0;
  let inQuotes = false;
  const s = text.replace(/^\uFEFF/, "");

  const pushField = () => {
    row.push(field);
    field = "";
  };
  const pushRow = () => {
    if (row.length > 1 || (row.length === 1 && row[0] !== "") || rows.length > 0) {
      rows.push(row);
    }
    row = [];
  };

  while (i < s.length) {
    const c = s[i];
    if (inQuotes) {
      if (c === '"') {
        if (s[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += c;
      i++;
      continue;
    }
    if (c === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (c === ",") {
      pushField();
      i++;
      continue;
    }
    if (c === "\r") {
      if (s[i + 1] === "\n") i++;
      pushField();
      pushRow();
      i++;
      continue;
    }
    if (c === "\n") {
      pushField();
      pushRow();
      i++;
      continue;
    }
    field += c;
    i++;
  }
  pushField();
  if (row.some((cell) => cell.trim() !== "")) {
    rows.push(row);
  }
  return rows;
}

const HEADER_KEYS = [
  "questiontext",
  "optiona",
  "optionb",
  "optionc",
  "optiond",
  "correctanswer",
];

function normalizeHeaderCell(h) {
  const t = (h || "").trim().toLowerCase();
  if (t === "question") return "questiontext";
  return t.replace(/\s+/g, "");
}

/**
 * @returns {{ ok: true, questions: object[] } | { ok: false, error: string }}
 */
export function parseExamQuestionsCsv(text) {
  const rows = parseCsvRows(text);
  if (rows.length === 0) {
    return { ok: false, error: "File is empty." };
  }

  const first = rows[0].map(normalizeHeaderCell);
  const looksLikeHeader = HEADER_KEYS.every((key) => first.includes(key));

  let colIndex = {
    questionText: 0,
    optionA: 1,
    optionB: 2,
    optionC: 3,
    optionD: 4,
    correctAnswer: 5,
  };

  if (looksLikeHeader) {
    colIndex = {
      questionText: first.indexOf("questiontext"),
      optionA: first.indexOf("optiona"),
      optionB: first.indexOf("optionb"),
      optionC: first.indexOf("optionc"),
      optionD: first.indexOf("optiond"),
      correctAnswer: first.indexOf("correctanswer"),
    };
    for (const v of Object.values(colIndex)) {
      if (v < 0) {
        return {
          ok: false,
          error:
            "Header row must include: questionText, optionA, optionB, optionC, optionD, correctAnswer",
        };
      }
    }
  }

  const dataStart = looksLikeHeader ? 1 : 0;
  const questions = [];

  for (let r = dataStart; r < rows.length; r++) {
    const cells = rows[r];
    const g = (key) => {
      const idx = colIndex[key];
      return (cells[idx] ?? "").trim();
    };
    const q = {
      questionText: g("questionText"),
      optionA: g("optionA"),
      optionB: g("optionB"),
      optionC: g("optionC"),
      optionD: g("optionD"),
      correctAnswer: g("correctAnswer"),
    };
    if (
      !q.questionText &&
      !q.optionA &&
      !q.optionB &&
      !q.optionC &&
      !q.optionD &&
      !q.correctAnswer
    ) {
      continue;
    }
    questions.push(q);
  }

  if (questions.length === 0) {
    return { ok: false, error: "No data rows found." };
  }

  return { ok: true, questions };
}

export function examQuestionsCsvTemplate() {
  return [
    "questionText,optionA,optionB,optionC,optionD,correctAnswer",
    '"Sample: 2 + 2?","2","3","4","5","4"',
  ].join("\r\n");
}
