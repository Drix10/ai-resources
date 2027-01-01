### 🤖 Qwen4-35B-A3B runs 2,030 GPU kernels per token

Qwen4-35B-A3B runs 2,030 GPU kernels per token and reads 3,042 MiB of weights to write one token. With 16 prompts the weight read drops to 574 MiB per token.

Key Points:

- **Kernels per token**: 2,030 GPU kernels per token

- **Small jobs**: 812 of Qwen4's are small jobs like norms, adds and scaling, about 1.3 µs each, together they take 9%

- **Weight read**: reads 3,042 MiB of weights to write one token; with 16 prompts at once it drops to 574 MiB per token

- **Profiling command**: nsys profile --trace=cuda --cuda-graph-trace=node -o trace llama-bench -m model.gguf -ngl 99 -fa 1 -p 0 -n 128 -r 1

🔗 Resources:

- [Original post](https://x.com/AnubhutiAI/status/2138827047564980517)
![Image](https://pbs.twimg.com/media/Ha52_a7aUAAxAd6?format=jpg&name=large)

---

### 🤖 Seeed AI Robotics 2026 Year in Review reports 305 accessories

Seeed AI Robotics 2026 Year in Review reports 305 robotics accessories, over 4,500 community members and 54 global events. It thanks the community and invites continued building in 2027.

Key Points:

- 305 robotics accessories.

- 4,500+ community members.

- 54 global events.

🔗 Resources:

- [Original post](https://x.com/seeedstudio/status/2138892983806406719)
![Image](https://pbs.twimg.com/media/Ha3CXI_acAAe_lV?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/Ha3CXqqagAA15A7?format=jpg&name=large)

---

### 🚀 Solar token usage hits 1.28 trillion tokens in a day on OpenRouter

Solar reached 1.28 trillion tokens in a single day on OpenRouter, marking a milestone for Upstage in 2026. The company thanks builders for the achievement and looks forward to 2027.

Key Points:

- **Token volume**: 1.28 trillion tokens processed in one day on OpenRouter.

- **Milestone**: Upstage cites the token count as its biggest year-end gift in 2026.

🔗 Resources:

- [Original post](https://x.com/upstageai/status/2138839305418318223)
![Image](https://pbs.twimg.com/media/Ha6ul89bMAAryvr?format=jpg&name=large)

---

### 🚀 Fedica Social Media Browser Extension launch announced

Fedica's Social Media Browser Extension lets users schedule posts, reposts and web content directly from the browser. It works in Chrome, Firefox and Microsoft Edge and posts at best times or a defined schedule. The extension is free for most platforms.

Key Points:

- Free browser extension for Chrome, Firefox, Microsoft Edge.

- Schedules retweets, replies, new posts, and blog/article shares.

🔗 Resources:

- [Original post](https://x.com/FedicaHQ/status/2138975548671987768)
- [Social Media Browser Extension](https://fedica.com/social-media/browser-extension) - Linked page
![Image](https://pbs.twimg.com/media/Ha8q7PzW4AAkwP8?format=jpg&name=large)

---

### 🤖 LG Onspire at CES 2027, AI Native Mobility platform

LG Onspire is introduced at CES 2027 as an AI Native Mobility platform for automakers. The stack combines sensing, compute, displays, and automotive AI software with partners Nvidia, Qualcomm, and Google.

Key Points:

- **Launch**: LG Onspire introduced at CES 2027

- **Stack**: integrates sensing, compute, displays, automotive AI software with Nvidia, Qualcomm, Google

🔗 Resources:

- [Original post](https://x.com/mlqai/status/2138976811778265336)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ai-companies-and-ventures/qwen4-35b-a3b-runs-2-030-gpu-kernels-per-token-325)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
