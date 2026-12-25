<picture>
  <source media="(prefers-reduced-motion: reduce) and (prefers-color-scheme: dark)" srcset="assets/header-still-dark.svg">
  <source media="(prefers-reduced-motion: reduce)" srcset="assets/header-still-light.svg">
  <source media="(prefers-color-scheme: dark)" srcset="assets/header-dark.svg">
  <img src="assets/header-light.svg" width="100%" alt="Frank Duah. I build LLM systems and test how far you can trust them. Behind it, a rain of commit hashes falls into my GitHub contribution graph: one column per week of the last year, busier weeks raining harder, each drop lighting its week as it lands.">
</picture>

# Frank Duah

I build LLM systems and test how far you can trust them.

An agent can pass a prompt nine times and fail the tenth, so one run tells you almost nothing. I measure rates over many runs, check what an agent did as well as what it said, and run those evals on every change before it can merge.

MS in Artificial Intelligence at Northeastern (Khoury), 2025 to December 2027 (expected). Before that, full-stack and DevOps engineer, 2022 to 2025.

## Evaluation and safety

**[loupe](https://github.com/devfrankduah/loupe)** finds text on a web page that an AI agent reads and a person never sees. A small model reading its test pages was hijacked in 103 of 119 raw answers, and in 0 of 120 through loupe. It ships as a CLI, a GitHub Action and an MCP server.

**[agentbounds](https://www.frankduah.me/work/agentbounds)** (private), my agent evaluation harness, runs 18 test inputs at an agent several times each, 16 hostile and 2 it should answer, gives every rate a Wilson interval, and fails the build when a rate drops from a saved run.

## Open source

I'm a Collaborator on [llm-exe](https://github.com/llm-exe/llm-exe), a provider-agnostic TypeScript framework for building LLM applications, with more commits than anyone else on it and <!--merged-prs-->73<!--/merged-prs--> [merged pull requests](https://github.com/llm-exe/llm-exe/pulls?q=is%3Apr+author%3Adevfrankduah+is%3Amerged). I wrote its multimodal embedding input, shipped in v3.0.3. About 38 of the pull requests are release and CI work.

## Built to understand them

- **[Glassbox](https://github.com/devfrankduah/glassbox)**: a transformer in NumPy, GPT-2 and Llama style, its backward pass checked against numerical gradients on every weight, the largest gap 1.5e-5. A 2-layer demo model's loss falls from 3.576 to 0.085 in about five seconds on one laptop CPU core.
- **[Forge](https://github.com/devfrankduah/forge)**: LoRA, DoRA and QLoRA written in NumPy. The base weights are never modified, which the tests check, so one base model can switch between adapters while it runs.
- **[RL Trade Execution Engine](https://github.com/devfrankduah/ML-Latency-Aware-Execution-Engine)**: learned to split a large crypto order into smaller ones, and beat a standard schedule (TWAP) by 3.5 basis points on average across three assets, 10.2 on Bitcoin, on late-2024 data it never trained on. Replayed on 98 million trades, with 176 tests.
- **[Music Emotion Recognition](https://github.com/devfrankduah/music_mood_classification)**: RoBERTa fine-tuned to predict valence and arousal from lyrics, on the 2,568 lyrics of the MERGE dataset.

## Elsewhere

[frankduah.me](https://www.frankduah.me) · [Learning notes](https://www.frankduah.me/learnings) · [LinkedIn](https://www.linkedin.com/in/devfrankduah)
