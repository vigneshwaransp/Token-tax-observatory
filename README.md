# Token Tax Observatory

A lightweight, dependency-free prototype for exploring how tokenization can affect multilingual AI costs, comparing question strategies, and illustrating a quality-constrained router.

> **Important:** This repository currently contains a UI prototype, not benchmark results. Its character-based token estimates, illustrative accuracy values, and route costs are not actual tokenizer counts or model evaluations. The dashboard labels them accordingly.

## Run locally

Requires Python 3 for the static web server and Node.js for the test suite. No package installation is needed.

```sh
npm test
npm start
```

Open [http://localhost:4173](http://localhost:4173). The dashboard includes an interactive estimate calculator (English, Hindi, Telugu, Bengali), a visual comparison of three estimator assumptions, a strategy comparison, and a rule-based routing demo. `blog.html` describes the intended research methodology and remaining work.

## What is and is not measured

- The estimator is a simple character/word heuristic implemented in `core.js`; it does not invoke a model tokenizer.
- The three route modes use fixed illustrative quality and relative-cost assumptions; the router is not trained and does not answer questions.
- Twenty tokenizer configurations are a future benchmark target, not completed runs.
- Input cost uses the user-entered INR-per-million-token rate and excludes output tokens, translation service costs, and other provider charges.

## Research path

1. Prepare human-reviewed, meaning-matched sentences in English, Hindi, Telugu, and Bengali.
2. Record reproducible counts from approximately 20 named tokenizer configurations, including versions, and publish raw data.
3. Compare direct, English-translated, and bilingual questions using a reviewed answer-quality reference set; account for full input/output and translation cost.
4. Train and evaluate a small router on held-out examples, reporting cost savings and quality changes together.
5. Replace the illustrative data only after the benchmark and evaluation artifacts are available.
