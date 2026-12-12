### 📊 SRDF benchmark for stereo deepfake detection released

SRDF benchmark for stereo reconstruction deepfake detection released with 88,993 captured stereo segments and 622,951 reconstructions. TCSE combined with AASIST achieves 3.323% unseen-generator EER, outperforming direct Stereo-Mel modeling.

Key Points:

- **Dataset size**: 88,993 stereo segments and 622,951 reconstructions from seven M2S systems.

- **TCSE + AASIST unseen-generator EER**: 3.323%.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2131738596256473530)
- [SRDF: A Benchmark for Stereo Reconstruction Deepfake Detection](https://arxiv.org/abs/2612.17016) - Linked page

---

### 📊 MOSmaxxing: On the Pitfalls of Optimizing Predicted Speech Quality Scores

MOSmaxxing: On the Pitfalls of Optimizing Predicted Speech Quality Scores investigates whether optimizing neural MOS predictors improves perceived quality. Attacks with ≥40 dB local SNR raise predicted scores but not human-rated quality, and fine-tuning with one or five predictors increases predicted MOS without consistent perceptual gains.

Key Points:

- Test-time adversarial perturbations constrained to a minimum local SNR of 40 dB increase predicted MOS values for individual or all nine predictors.

- Fine-tuning a speaker extraction model with an auxiliary loss from one or five MOS predictors raises predicted MOS for optimized and held-out predictors, but human listening tests show no statistically significant perceptual improvement.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2131738514996052141)
- [MOSmaxxing: On the Pitfalls of Optimizing Predicted Speech Quality Scores](https://arxiv.org/abs/2612.16096) - Linked page

---

### 📊 SoundingBoxes – dense audio-visual grounding model announced

SoundingBoxes is a new model that jointly captions, timestamps, transcribes, and localizes every sound event in video. It nearly doubles the accuracy of Gemini 3.1 Pro and sets state-of-the-art results on sound source localization and speaker attribution while staying competitive on timestamping and captioning.

Key Points:

- Dense audio-visual grounding task unifies captioning, timestamping, transcription, and localization.

- Benchmark shows SoundingBoxes almost doubles Gemini 3.1 Pro accuracy.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2131738678406021155)
- [SoundingBoxes: What, When, and Where Sounds Occur in Videos](https://arxiv.org/abs/2612.17343) - Linked page

---

### 🤖 LongCat-AudioDiT2 unified post-training for AR/NAR TTS

LongCat-AudioDiT2 introduces a fully unsupervised unified post-training framework for both autoregressive and non-autoregressive diffusion TTS, adding a diffusion-tailored RL algorithm and Distribution Matching Distillation. Distillation yields a 7× to 20× inference speedup while maintaining speech quality.

Key Points:

- RL algorithm improves model robustness and speech quality with simple reward functions.

- Low-Rank Adaptation enables parameter-efficient post-training, matching full-parameter fine-tuning performance at a fraction of the parameter cost.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2131738502509547829)
- [LongCat-AudioDiT2: Unified Post-Training for Autoregressive and Non-Autoregressi](https://arxiv.org/abs/2612.16022) - Linked page

---

### 🤖 AudioMixdown recipe creates unified video-to-audio model

AudioMixdown trains domain experts with diffusion RL and distills them into a single video-to-audio model. The distilled model retains most expert gains and outperforms the prior PrismAudio RL model on most metrics.

Key Points:

- **Training**: one expert per audio domain from the same pretrained weights, each using diffusion RL with a mix of general and domain-specific rewards.

- **Distillation**: routed on-policy distillation where the student matches the expert’s velocity for each sample’s domain at every sampler timestep.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2131738528375853085)
- [AudioMixdown: Specialize with Multi-Reward RL, Then Distill into One Video-to-Au](https://arxiv.org/abs/2612.16135) - Linked page

---

### 🤖 ATLAS: Agentic ASR Tuning for Research Labor Scaling announced

ATLAS is an open-source agent workflow built on ESPnet3 that automates iterative ASR experiments. It was evaluated on seven low-resource languages and the 100-hour LibriSpeech subset, comparing against Optuna, zero-shot multilingual baselines and expert human tuning. The paper reports that autonomous agents can reduce manual trial-and-error and approach strong non-agent performance while requiring substantially less human effort.

Key Points:

- ATLAS executes experiments from a natural-language objective and an initial recipe, accumulating empirical knowledge to guide subsequent decisions.

- Evaluation includes low-resource ASR tasks on seven languages and a controlled 100-hour LibriSpeech setting.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2131738663503675403)
- [ATLAS: Agentic ASR Tuning for Research Labor Scaling](https://arxiv.org/abs/2612.17287) - Linked page

---

### 📊 Disentangled Deepfake Source Verification

Disentangled Deepfake Source Verification: Unified Formulation and Hyperbolic Embedding Framework introduces a modular hyperbolic embedding framework with two novel objective functions. It reports experiments on SpoofCeleb and MLAAD datasets using eight protocols for source-speaker and source-language disentanglement. Code and evaluation protocols are publicly released.

Key Points:

- Riemannian additive-margin softmax (RAM) maps source embeddings and class prototypes into hyperbolic space with an additive geodesic distance margin.

- Curriculum-disentangled RAM (CurDis-RAM) adds sample-level cosine orthogonality, batch-level cross-correlation regularization, and a progressive curriculum strategy.

🔗 Resources:

- [Original post](https://x.com/ArxivSound/status/2131738627097149840)
- [Disentangled Deepfake Source Verification: Unified Formulation and Hyperbolic Em](https://arxiv.org/abs/2612.17114) - Linked page

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ai-generated-music-and-audio/srdf-benchmark-for-stereo-deepfake-detection-released-300)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
