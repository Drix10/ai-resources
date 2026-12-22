### 🤖 Cerebras Kimi K3.1 Pro 2,000 tok/s wafer pipeline

Cerebras Kimi K3.1 Pro runs at up to 2,000 tokens per second by spreading its 2.8-trillion-parameter model across multiple wafers. The system keeps whole layers on a single wafer and passes only activations between wafers, with each handoff taking about 2 µs.

Key Points:

- 2.8T-parameter model served at up to 2,000 tok/s.

- Each WSE-3T chip provides 44GB on-chip memory; at 4-bit precision a wafer holds ~1.4TB raw weights (~15GB per layer).

- Only activations are sent between wafers; each wafer-to-wafer hop costs ~2 µs.

🔗 Resources:

- [Original post](https://x.com/andrewdfeldman/status/2135377568744222976)
- [cerebras.ai](https://www.cerebras.ai/blog/how-we-deploy-trillion-parameter-frontier-models-on-cerebras) - Linked in the post
![Image](https://pbs.twimg.com/media/HaHGB7ma0AAUZbh?format=jpg&name=large)

---

### 🤖 Skill2Env pipeline releases RL environments, 9.0-point gain

Skill2Env is a pipeline that converts public Agent Skills into RL environments. It filters 3.4k crawled Skills and builds 8k executable terminal environments across 13 domains. Training Qwen-3.8 27B for 150 RL steps adds 9.0 points on Terminal-Bench 2.1 and 7.1 points on S2EBench. The SkillHub index, corpus, and S2EBench are released.

Key Points:

- 3.4k web-crawled Skills filtered, yielding 8k terminal environments in 13 domains

- 150 RL steps give Qwen-3.8 27B a 9.0-point gain on Terminal-Bench 2.1 and 7.1-point gain on S2EBench

🔗 Resources:

- [Original post](https://x.com/omarsar0/status/2135383615899128261)
- [Skill2Env: Reinforcing Agents with Collective Skills](https://arxiv.org/abs/2612.31936) - Linked page
- [academy.dair.ai](https://academy.dair.ai/papers/skill2env-reinforcing-agents-with-collective-skills-2612.31936) - Linked in the post
![Image](https://pbs.twimg.com/media/HaJoFMqa4AAVcqC?format=jpg&name=large)

---

### 🤖 Martel extends Atlas to generate explicit 3D scenes from a single image

Martel extends Atlas to generate explicit 3D scenes from a single image, covering from a 10-meter block to an entire city. Every view is rendered from the same underlying scene.

Key Points:

- **Model**: Martel extends Atlas to generate explicit 3D scenes.

- **Scale**: Generates scenes from a single 10-meter block to an entire city.

🔗 Resources:

- [Original post](https://x.com/drfeifei/status/2135089845878067596)

---

### 🤖 Claude Opus model expands safeguards, blocks LLM pretraining research

Claude will expand safeguards on the next Opus model, blocking research on LLM pretraining. Blocked work will fall back to an earlier Claude model automatically in apps. API developers can see the blocks.

Key Points:

- Expand safeguards on the use of Claude for AI research

- Block research on LLM pretraining for the next Opus model, with fallback to an earlier Claude model in apps

🔗 Resources:

- [Original post](https://x.com/aidangomez/status/2135183533601706327)

---

### 🤖 Sakana AI app adds Neural Slime Volleyball game

Sakana AI app now includes the “Neural Slime Volleyball” game. The mobile app is free on the App Store and Google Play in several countries.

Key Points:

- **New feature**: “Neural Slime Volleyball” game inside the app.

- **Availability**: free download on App Store and Google Play for Japan, US, Canada, Australia, New Zealand, Taiwan, South Korea, Singapore.

🔗 Resources:

- [Original post](https://x.com/hardmaru/status/2135371233621622878)
- [Sakana AI](https://sakana.ai/sakana-ai-app/) - Linked page
![Image](https://pbs.twimg.com/media/HaJc0cdaAAIkOPO?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaHgrlUasAAzlQz?format=jpg&name=large)

---

### 🚀 Claude Code 2x usage offer until Jan 3

Claude Code offers up to 2× usage until Jan 3. Build with Opus 5.6 and Sonnet 5.6 over the break.

Key Points:

- 2× usage in Claude Code available until Jan 3

- Opus 5.6 and Sonnet 5.6 mentioned for building projects

🔗 Resources:

- [Original post](https://x.com/ivanfioravanti/status/2135367877041475651)
![Image](https://pbs.twimg.com/media/HaIHTFeXsAAQQQs?format=jpg&name=large)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ai-leaders-and-thinkers/cerebras-kimi-k3-1-pro-2-000-tok-s-wafer-pipeline-323)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
