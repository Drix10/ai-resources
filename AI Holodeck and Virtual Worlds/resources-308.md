### 🤖 Narrow Kernels: FLUX runs up to 1.7× faster on B200

Narrow Kernels: FLUX runs up to 1.7× faster on B200 in FP8 using a custom GPU kernel stack. The kernels fuse GEMM epilogues, LoRA adapters and other ops without waiting for library support. They achieve 1.16–1.28× speed over three separate GEMMs and add only 5.0% overhead for LoRA fusion, giving a 1.19× speed gain in FP8.

Key Points:

- FLUX models run up to 1.7× faster on B200 in FP8 than under torch.compile.

- QKV projection kernel is 1.16–1.28× faster than three separate GEMMs on B200, with tensor pipe 91% busy.

🔗 Resources:

- [Original post](https://x.com/bfl_ai/status/2135830768551407957)
- [Narrow Kernels: Why We Don't Wait for Kernel Libraries](https://bfl.ai/research/narrow-kernels) - Linked page
![Image](https://pbs.twimg.com/media/HaP-qUKXAAAp0Qw?format=jpg&name=large)

---

### 📊 Tripo H3.5 ranks #1 on Image to 3D leaderboard, wins 50%+ matchups

Tripo H3.5 is the top model on the Image to 3D leaderboard, ranking first in Geometry and Appearance and winning over half of its head-to-head matchups. It also leads across all eight input categories and is now available on Tripo Studio, Tripo AI App and the developer platform.

Key Points:

- Ranked first in both Geometry and Appearance on the Image to 3D leaderboard.

- Won more than 50% of head-to-head matchups against each of the other 16 models.

🔗 Resources:

- [Original post](https://x.com/tripoai/status/2136060286453092622)
- [benchmark.ai](https://benchmark.ai) - Linked in the post
![Image](https://pbs.twimg.com/media/HaTOcfiaYAAqBca?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaTOcfkbIAAcCJ_?format=jpg&name=large)

---

### 🚀 Sega Genesis demo creates 3D geometry from music 60 fps

Sega Genesis demo creates 3D geometry from music at 60 fps, using two obscure FM chip test registers. It supports speech and singing on a single FM channel, up to 90 colors, and fits on a 4MB cartridge.

Key Points:

- Uses two obscure test registers on its FM sound chip.

- Speech and singing on a single FM channel.

- Runs at 60 fps with up to 90 colors.

- Fits on a 4MB cartridge.

🔗 Resources:

- [Original post](https://x.com/startvoyager/status/2135825578372813128)

---

### 🤖 Arlen LLM: 1M Context, Vision & Private Inference live on Venice

Arlen is now live on Venice with a 1 million-token context window and 128K token max output. It supports vision, tool use, web search and runs with zero data retention.

Key Points:

- **Context window**: 1M tokens, max output 128K tokens

- **Private tier**: no prompt or response is stored during inference

🔗 Resources:

- [Original post](https://x.com/VeniceAI/status/2135871467657310287)
- [Arlen LLM: 1M Context, Vision & Private Inference](https://venice.ai/models/arlen-1) - Linked page

---

### 🚀 SGLang Day-0 support for Hy4.1 flash adds 220B MoE model

SGLang adds Day-0 support for Tencent's Hy4.1 flash, a 220B multimodal MoE with 12B active parameters and a 1M-token context window. It is built for slides, docs, sheets, frontend coding and computer use. Performance highlights are noted.

Key Points:

- 220B multimodal MoE with 12B active parameters

- 1M-token context window

🔗 Resources:

- [Original post](https://x.com/TencentHunyuan/status/2136013860075454701)

---

### 🤖 Vivix A1 live on Pixazo API – talk avatars at $0.005544/s

Vivix A1 is live on the Pixazo API, enabling single-character images to talk with matching lip movement, expressions and gestures at $0.005544 per second. Output can be 720p or 480p. Speech can be supplied as an audio file, ElevenLabs-generated voice text, or multiple turns with pauses.

Key Points:

- **Availability**: Vivix A1 is live on the Pixazo API.

- **Pricing**: $0.005544 a second for 720p or 480p output.

- **Input options**: Send a speech file, text with an ElevenLabs voice, or several turns with pauses.

🔗 Resources:

- [Original post](https://x.com/pixazoai/status/2135986332866334978)
- [Vivix W1.2 API, Vivix A1 API: Pricing, Documentation](https://www.pixazo.ai/models/vivix) - Linked page
![Image](https://pbs.twimg.com/media/HaNsAqAaoAAKhMf?format=jpg&name=large)

---

### 🤖 Claude widgets on iPhone and Android beta

Claude widgets on iPhone and Android beta let you ask Claude Opus 5.6 for a style and get a matching widget. Widgets can be placed on the Lock Screen, Control Center, or the Action button and their settings, such as city or °F/°C, can be changed.

Key Points:

- Ask Claude Opus 5.6 for a style, and get a widget to match

- Add widgets to Lock Screen, Control Center, or the Action button on iPhone

- Change widget settings like city or °F/°C

🔗 Resources:

- [Original post](https://x.com/claudeai/status/2135828725987987575)

---

### 🤖 Judge.me AI agents submit store reviews for Shopify merchants

Judge.me AI agents can log into a store and submit a review to collect the reward without the shopper writing a word. An optional unique human check after submission gives Shopify merchants a clear signal without putting real customers through KYC.

Key Points:

- AI agents can log into a store and submit a review to collect the reward without the shopper writing a word.

- Optional unique human check after submission gives Shopify merchants a clear signal without putting real customers through KYC.

🔗 Resources:

- [Original post](https://x.com/projectsolo/status/2135999486753374685)
- [judge.me](https://judge.me) - Linked in the post

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ai-holodeck-and-virtual-worlds/narrow-kernels-flux-runs-up-to-1-7-faster-on-b200-308)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
