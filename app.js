(function () {
  "use strict";

  const core = window.TokenTaxCore;
  const $ = (selector) => document.querySelector(selector);
  const money = new Intl.NumberFormat("en-IN", {
    style: "currency", currency: "INR", minimumFractionDigits: 5, maximumFractionDigits: 5
  });

  function renderChart() {
    const estimator = $("#estimator-select").value;
    const language = $("#language-select").value;
    const items = Object.entries(core.LANGUAGES).map(([code, details]) => ({
      code,
      ...details,
      count: core.estimateTokens(details.sample, code, estimator)
    }));
    const max = Math.max(...items.map((item) => item.count), 1);
    $("#bar-chart").innerHTML = items.map((item) => {
      const width = Math.max(4, item.count / max * 100);
      return `<div class="bar-row ${item.code === "en" ? "baseline" : ""} ${item.code === language ? "selected" : ""}">
        <span class="bar-language">${item.label}<small>${item.name}</small></span>
        <div class="bar-track"><span class="bar-fill" style="width:${width}%"></span></div>
        <strong class="bar-value">${item.count}<small> est.</small></strong>
      </div>`;
    }).join("");
    const baseline = items.find((item) => item.code === "en").count || 1;
    const selected = items.find((item) => item.code === language);
    $("#tax-multiple").textContent = (selected.count / baseline).toFixed(1);
    $("#tax-language").textContent = selected.name;
    $("#tax-text").textContent = selected.sample;
  }

  function updateCalculator() {
    const text = $("#user-text").value;
    const language = $("#language-select").value;
    const tokens = core.estimateTokens(text, language);
    const rate = Number($("#rate-input").value);
    $("#char-count").textContent = Array.from(text).length;
    $("#estimated-tokens").textContent = tokens.toLocaleString("en-IN");
    $("#estimated-cost").textContent = Number.isFinite(rate) && rate >= 0
      ? money.format(core.estimateCost(tokens, rate))
      : "Enter a valid rate";
    renderChart();
  }

  function renderExperiment() {
    const floor = Number($("#accuracy-target").value);
    const route = core.chooseRoute(floor);
    const result = $("#experiment-result");
    if (!route) {
      result.innerHTML = `<span class="result-warning">No demo approach meets ${floor}% quality.</span>`;
      return;
    }
    result.innerHTML = `<span class="result-check">✓</span><span><strong>${route.label}</strong><small>Illustrative accuracy ${route.accuracy}% · relative cost ${route.cost.toFixed(2)}×</small></span>`;
  }

  function runRouter() {
    const floor = Number($("#quality-floor").value);
    const route = core.chooseRoute(floor);
    const result = $("#route-result");
    if (!route) {
      result.innerHTML = `<div class="route-empty">No demo route clears ${floor}%. Try a lower quality floor.</div>`;
      return;
    }
    const question = $("#router-question").value.trim();
    const lang = core.LANGUAGES[$("#router-language").value];
    const directTokens = core.estimateTokens(question, $("#router-language").value);
    const expectedTokens = Math.ceil(directTokens * route.cost);
    result.innerHTML = `<div class="route-result-top"><span>DEMO RECOMMENDATION</span><span class="recommend-tag">LOWEST COST THAT CLEARS ${floor}%</span></div>
      <strong class="route-choice">${route.label}</strong>
      <div class="route-facts"><span>LANGUAGE <b>${lang.name}</b></span><span>EST. INPUT <b>~${expectedTokens} tokens</b></span><span>DEMO QUALITY <b>${route.accuracy}%</b></span></div>
      <p class="route-explanation">${question ? "Based on the selected demo assumptions for " + lang.name + "." : "Add a question to see a token estimate."} This is a rule-based illustration, not a model response.</p>`;
  }

  $("#estimator-select").addEventListener("change", renderChart);
  $("#language-select").addEventListener("change", updateCalculator);
  $("#user-text").addEventListener("input", updateCalculator);
  $("#rate-input").addEventListener("input", updateCalculator);
  $("#accuracy-target").addEventListener("change", renderExperiment);
  $("#quality-floor").addEventListener("input", () => {
    $("#quality-value").textContent = `${$("#quality-floor").value}%`;
  });
  $("#route-button").addEventListener("click", runRouter);
  $("#router-question").addEventListener("input", () => {
    if ($("#route-result").innerHTML) runRouter();
  });
  $("#router-language").addEventListener("change", () => {
    if ($("#route-result").innerHTML) runRouter();
  });
  $(".notice-dismiss").addEventListener("click", () => $(".notice").remove());

  updateCalculator();
  renderExperiment();
  runRouter();
})();
