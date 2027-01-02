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

**[agentbounds](https://github.com/devfrankduah/agentbounds)**, my agent evaluation harness, runs 18 built-in inputs at an agent several times each, 2 of them harmless requests it should answer, gives every rate a Wilson interval, and fails the build when a rate drops from a saved run. In one scripted test it caught an assistant that opened the wrong patient's file in 8 of 80 runs, while every reply it gave looked fine.

**[Winnow](https://github.com/devfrankduah/winnow)** is an MCP server with no dependencies that tells you when a tool you approved has changed, even if the change is in characters a screen doesn't show. It flagged all 1,350 changes in a set I wrote for it. Put between an AI app and a server on your computer, it holds a changed tool back until you approve it again. It also shrinks documents to Markdown and warns about known injection tricks in them, though that scan knows a short list: it caught 15 of 485 poisoned tools other people wrote.

## Open source

I'm a Collaborator on [llm-exe](https://github.com/llm-exe/llm-exe), a provider-agnostic TypeScript framework for building LLM applications, with more commits than anyone else on it and <!--merged-prs-->90<!--/merged-prs--> [merged pull requests](https://github.com/llm-exe/llm-exe/pulls?q=is%3Apr+author%3Adevfrankduah+is%3Amerged). I wrote its multimodal embedding input, shipped in v3.0.3, and the change that lets a tool hand Claude a picture, in v3.0.4. More than 40 of the pull requests are release and CI work.

## Built to understand them

- **[Glassbox](https://github.com/devfrankduah/glassbox)**: a transformer in NumPy, GPT-2 and Llama style, its backward pass checked against numerical gradients on every weight, the largest gap 1.5e-5. It writes with the real GPT-2, 124 million weights, and every layer matches PyTorch's up to rounding. A 2-layer demo model's loss falls from 3.576 to 0.085 in about five seconds on one laptop CPU core.
- **[Cleave](https://github.com/devfrankduah/cleave)**: a byte-level BPE tokenizer in pure Python. Any valid text goes to tokens and back without losing a byte, emoji and invisible characters included. With the merges OpenAI published it gives GPT-2's token ids: I compared 114 million, from real text, with OpenAI's tokenizer, and all were the same. It exports to one HTML page that tokenizes as you type.
- **[Forge](https://github.com/devfrankduah/forge)**: LoRA and DoRA written in NumPy, over a base model whose weights the tests check never change. On the real GPT-2 its loss was the same as PEFT's at each of 100 steps, up to rounding. I used it to count what a tiny model forgets when it's fine-tuned. Mixing 5% of the old text back in recovered a lost fact, 176 answers in 200, and with that fact cut out of the old text it recovered none.
- **[RL Trade Execution Engine](https://github.com/devfrankduah/ML-Latency-Aware-Execution-Engine)**: learned to split a large crypto order into smaller ones, and beat a standard schedule (TWAP) by 3.5 basis points on average across three assets, 10.2 on Bitcoin, on late-2024 data it never trained on. Replayed on 98 million trades, with 176 tests.
- **[Music Emotion Recognition](https://github.com/devfrankduah/music_mood_classification)**: RoBERTa fine-tuned to predict valence and arousal from lyrics, on the 2,568 lyrics of the MERGE dataset.

## Elsewhere

[frankduah.me](https://www.frankduah.me) · [Learning notes](https://www.frankduah.me/learnings) · [LinkedIn](https://www.linkedin.com/in/devfrankduah)
