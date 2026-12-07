(function (root) {
  "use strict";

  const LANGUAGES = {
    en: { name: "English", label: "EN", sample: "Hello, how are you?", script: "latin" },
    hi: { name: "Hindi", label: "HI", sample: "नमस्ते, आप कैसे हैं?", script: "indic" },
    te: { name: "Telugu", label: "TE", sample: "నమస్కారం, మీరు ఎలా ఉన్నారు?", script: "indic" },
    bn: { name: "Bengali", label: "BN", sample: "নমস্কার, আপনি কেমন আছেন?", script: "indic" }
  };

  const ESTIMATORS = {
    balanced: { latin: 1.15, indic: 0.9 },
    compact: { latin: 1, indic: 0.72 },
    conservative: { latin: 1.3, indic: 1.1 }
  };

  const ROUTE_MODES = [
    { id: "direct", label: "Ask directly", accuracy: 96, cost: 1 },
    { id: "translated", label: "Translate, then ask", accuracy: 93, cost: 1.45 },
    { id: "hybrid", label: "Ask bilingually", accuracy: 98, cost: 1.9 }
  ];

  function estimateTokens(text, language, estimator = "balanced") {
    if (typeof text !== "string") throw new TypeError("Text must be a string");
    const languageInfo = LANGUAGES[language];
    const factors = ESTIMATORS[estimator];
    if (!languageInfo || !factors) throw new RangeError("Unknown language or estimator");
    const trimmed = text.trim();
    if (!trimmed) return 0;
    const factor = factors[languageInfo.script];
    if (languageInfo.script === "latin") {
      const words = trimmed.split(/\s+/u).length;
      const punctuation = (trimmed.match(/[.,!?;:]/gu) || []).length;
      return Math.max(1, Math.ceil(words * factor + punctuation * 0.25));
    }
    const characters = Array.from(trimmed).filter((character) => !/\s/u.test(character)).length;
    return Math.max(1, Math.ceil(characters * factor / 2));
  }

  function estimateCost(tokens, ratePerMillion) {
    const tokensNumber = Number(tokens);
    const rateNumber = Number(ratePerMillion);
    if (!Number.isFinite(tokensNumber) || tokensNumber < 0 ||
      !Number.isFinite(rateNumber) || rateNumber < 0) {
      throw new RangeError("Tokens and rate must be finite non-negative numbers");
    }
    return tokensNumber * rateNumber / 1_000_000;
  }

  function chooseRoute(qualityFloor) {
    const floor = Number(qualityFloor);
    if (!Number.isFinite(floor) || floor < 0 || floor > 100) {
      throw new RangeError("Quality floor must be between 0 and 100");
    }
    return ROUTE_MODES
      .filter((mode) => mode.accuracy >= floor)
      .sort((left, right) => left.cost - right.cost)[0] || null;
  }

  const api = { LANGUAGES, ESTIMATORS, ROUTE_MODES, estimateTokens, estimateCost, chooseRoute };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TokenTaxCore = api;
})(typeof globalThis !== "undefined" ? globalThis : this);
