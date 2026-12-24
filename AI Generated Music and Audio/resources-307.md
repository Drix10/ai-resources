### 🤖 Skydive-Neo open-source native full-duplex voice CUA released

Skydive-Neo is an open-source native full-duplex voice computer-use agent that aligns a causal audio adapter and slot-selective CrossLink ports (0.43% VLM ports, zero added latency) onto a frozen 27B vision-language model. Zero-CE self-distillation reduces cross-modal KL by 58.3% and reaches 47.50% on synthesized-voice OSWorld-Verified, preserving 91.67% spoken GUI accuracy (0.0 px drift). Speech-overlapped Multi-Token Prediction lifts decoding from 44.5 to 208.5 TPS (470 ms response at TP=2) and to 662.6 TPS (313 ms voice TTFT at TP=8).

Key Points:

- Audio adapter and CrossLink ports cover 0.43% of VLM ports with zero added latency.

- Zero-CE self-distillation cuts cross-modal KL by 58.3% and achieves 47.50% on synthesized-voice OSWorld-Verified.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2135735401885384890)
- [Skydive-Neo: An Open-Source Native Full-Duplex Voice Computer-Use Agent](https://arxiv.org/abs/2612.36607) - Linked page

---

### 📊 JEV-VAD efficient semantic endpointing with early-layer audio LLM

JEV-VAD introduces semantic endpointing using early layers of audio language models, cutting turn-completion latency to 300 ms with 16.94% cut for Chinese and 17.36% across 14 languages. The pruned model keeps seven decoder blocks, reducing parameters by 42% and speeding inference by 2.31-fold while OPD restores performance loss.

Key Points:

- **Cut@300 ms**: 16.94% for Chinese, 17.36% across 14 languages on EOT-bench.

- Retaining seven decoder blocks reduces parameters by 42% and accelerates inference by 2.31-fold.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2135735259438485866)
- [JEV-VAD: Efficient Semantic Endpointing via Early-Layer Representations of Audio](https://arxiv.org/abs/2611.15362) - Linked page

---

### 📊 AnyEnhance2 improves MOS to 4.12 with new guidance methods

AnyEnhance2 is a 500M flow-matching model that raises mean opinion score of degraded audio from 2.55 to 4.12 across six test sets. It introduces Headroom-Anchored RL and Condition-Swap Guidance to control generative freedom.

Key Points:

- **Model size**: 500M parameters, flow-matching architecture.

- **MOS improvement**: from 2.55 to 4.12 on six test sets.

- **New mechanisms**: Headroom-Anchored RL and Condition-Swap Guidance.

- CSG also works with a discrete-token speech enhancement model.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2135735551613685819)
- [AnyEnhance2: Controlling Generative Freedom for Faithful and Universal Audio Res](https://arxiv.org/abs/2612.37562) - Linked page

---

### 📊 GroovaScore benchmark released with 10,532 annotated tracks

GroovaScore benchmark released with 10,532 annotated tracks covering human-created and AI-generated vocal and instrumental music. It provides a six-dimensional evaluation framework including lyrics, melody, arrangement, singing, mixing and overall quality. Annotations follow a three-stage protocol with independent scoring, peer-review revision and expert adjudication. Experiments show high correlation with expert ratings.

Key Points:

- **Tracks**: 10,532 total (5,335 human-created, 5,197 AI-generated)

- **Dimensions**: six evaluation dimensions covering five fine-grained aspects plus overall quality

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2135735270633025827)
- [GroovaScore: A Benchmark for Music Aesthetic Evaluation of Human-Created and AI-](https://arxiv.org/abs/2612.11348) - Linked page

---

### 🤖 Latent Diffusion 30ms latency vs LLM 6-hour pre-generation

Latent Diffusion runs with 30 ms latency on local devices. A proprietary frontier mega LLM spends 6 hours pre-generating procedural code before use.

Key Points:

- **Diffusion**: 30 ms latency, runs on laptop/phone.

- **LLM**: spends 6 hours pre-generating procedural code.

🔗 Resources:

- [Original post](https://x.com/dadabots/status/2135785068798808478)

---

### 🤖 Soundverse vs Udio: 5 key differences in download and licensing

Soundverse vs Udio compares full-song generation from prompts and highlights five concrete differences. Udio’s terms say you may not download its output and limit use to personal, non-commercial purposes. Soundverse provides MP3 downloads on the Free plan and WAV and stem files on paid plans, with commercial licenses on higher tiers.

Key Points:

- Udio’s terms say you may not download its output.

- Soundverse gives MP3 on Free, WAV and stems on paid plans.

🔗 Resources:

- [Original post](https://x.com/soundverse_ai/status/2135961924789739711)
- [Soundverse vs Udio: Make, Edit, Download and Release Compared](https://www.soundverse.ai/blog/article/soundverse-vs-udio) - Linked page
- [soundverse.ai](https://www.soundverse.ai/song-for-loved-ones?utm_source=x&utm_medium=social&utm_campaign=xmas_landing&utm_content=B3D241_lovedones) - Linked in the post

---

### 🤖 Gabry Ponte on Suno remix – 40,000 remixes

Gabry Ponte discussed using Suno AI, noting fans created close to 40,000 remixes of his song “We Don't Care”. He says the sampler was the most impactful tool in his career and calls AI the latest chapter that expands musical vocabulary.

Key Points:

- 40,000 fan remixes of “We Don't Care” on Suno.

- Sampler identified as the most impactful technology to his music.

🔗 Resources:

- [Original post](https://x.com/suno/status/2135781022898024509)
- [Gabry Ponte on technology, the power of the remix, and collaborating with Suno](https://suno.com/blog/gabry-ponte-on-technology-and-the-power-of-the-remix) - Linked page

---

### 🤖 MusicMorpher: Music Morphing via Style Tokens launches music morphing method

MusicMorpher: Music Morphing via Style Tokens introduces a music morphing method that generates instruction-conditioned morph paths between a source and target. It compares against SDEdit, RF-Inversion, FreeMorph, FlowMorph and MorphFader and reports higher-quality, smoother morphs without supervised instruct-edit training.

Key Points:

- Learns a per-song style token and applies it via modulation rather than attention

- Interpolates style tokens continuously after tempo- and beat-aligning songs to avoid rhythmic discontinuities

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2135735312714518948)
- [MusicMorpher: Music Morphing via Style Tokens](https://arxiv.org/abs/2612.35949) - Linked page

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ai-generated-music-and-audio/skydive-neo-open-source-native-full-duplex-voice-cua-release-307)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
