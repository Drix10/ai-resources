### 🤖 lidar-rs launches pure-Rust topographic tool, 58× faster

lidar-rs is a new open-source, pure-Rust package for nested depression delineation, catchment hierarchy mapping, and fill-and-spill inundation simulation. It claims up to 58× speedup over Python/SciPy/scikit-image on 10.24M cells and completes a six-stage workflow on 23.04M cells in 7.22 s. The library has no GDAL, C/C++, or ArcGIS dependencies and is available as a Rust crate, CLI, Python wheel, and WebAssembly playground.

Key Points:

- 58× faster than an equivalent Python/SciPy/scikit-image workflow on 10.24 million cells.

- Completes the full six-stage workflow on 23.04 million cells in 7.22 seconds.

- 100% pure Rust with zero GDAL, C/C++, or ArcGIS dependencies.

- Single-pass fill-time estimation removes redundant terrain slicing across storm steps.

🔗 Resources:

- [Original post](https://x.com/giswqs/status/2135547986512126233)
- [Open-source, high-performance nested depression delineation and fill-and-spill i](https://eartharxiv.org/repository/view/16907/) - Linked page
- [lidar-rs.opengeos.org](https://lidar-rs.opengeos.org/playground/) - Linked in the post
- [github.com](https://github.com/opengeos/lidar-rs) - Linked in the post
- [lidar-rs.opengeos.org](https://lidar-rs.opengeos.org) - Linked in the post
- [pypi.org](https://pypi.org/project/lidar-rs/) - Linked in the post
- [crates.io](https://crates.io) - Linked in the post
- [crates.io](https://crates.io/crates/lidar) - Linked in the post
- [doi.org](https://doi.org/10.5281/zenodo.24411444) - Linked in the post

---

### 🤖 Loyal Puli 30B released, 6.9GB ternary model

Loyal Puli 30B is a 30B ternary model released today, sized at 6.9GB and runnable on a MacBook Air. It claims better tool-call performance than the full Muse Glimmer 30B model on specific benchmarks.

Key Points:

- **Size**: 6.9GB download, 8× smaller than the 16-bit version.

- **Benchmarks**: 78.3 on Underdog Bench vs 67.5 for the full model; 64.0 on multi-call test vs 43.0 for the full model.

🔗 Resources:

- [Original post](https://x.com/NielsRogge/status/2135663848514306496)
- [LoyalAI/Loyal-Puli-30B](https://huggingface.co/LoyalAI/Loyal-Puli-30B) - Linked page
![Image](https://pbs.twimg.com/media/HaNm8z6XkAAkajQ?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaLkbWraYAAdHx6?format=jpg&name=large)

---

### 🤖 STRAP — Structured Region Annotations Single Pass Dataset releases 2M annotated images

STRAP provides region-level annotations for 2M web images using a single pass of a frozen multimodal LLM. The dataset includes bounding boxes, hierarchy labels, captions, and scene context in one JSON record per image. It is generated with the open-source Qwen3.6-35B-A3B model without fine-tuning.

Key Points:

- **2M images annotated**: 1M from CC3M and 1M from DataComp-1B.

- Uses frozen Qwen3.6-35B-A3B (≈35B parameters) running on a single 40GB A100 GPU.

🔗 Resources:

- [Original post](https://x.com/klaaracz/status/2135470215345426567)
- [STRAP — Structured Region Annotations Single Pass Dataset](https://klarajanouskova.github.io/STRAP/) - Linked page
![Image](https://pbs.twimg.com/media/HaK2aNFXAAA0Oup?format=jpg&name=large)

---

### 📊 Model scaling 0.16B-7B on 262B tokens improves metrics

Model scaling 0.16B-7B on 262B tokens improves metrics, dropping C4 perplexity to 9.1 and raising 7-task zero-shot accuracy to 57.1%. Training used the same recipe across sizes and a scaling fit on four smaller models predicted the 7B result.

Key Points:

- C4 perplexity drops from 18.8 to 9.1.

- 7-task zero-shot accuracy rises from 42.8% to 57.1%.

🔗 Resources:

- [Original post](https://x.com/wenhaocha1/status/2135526828836331720)

---

### 🤖 Diffusion Transformers pseudo-linear denoiser analysis paper released

Diffusion Transformers pseudo-linear denoiser analysis paper released, shows how embedding an optimal MMSE denoiser in iterative ODE steps yields sharp image synthesis. It describes basis locking and eigenvalue telescoping as spectral tasks. It aims to connect modern signal processing to diffusion models.

Key Points:

- **Basis Locking**: Eigenvectors lock onto global dataset principal axes at high noise, then rotate onto the image manifold’s local tangent space while nulling normal directions.

- **Eigenvalue Telescoping**: Embedding the MMSE denoiser in consecutive ODE relaxation steps lifts single-step variance shrinkage into the exact scaling required for sharp synthesis.

🔗 Resources:

- [Original post](https://x.com/docmilanfar/status/2135620711096127952)
- [arxiv.org](https://arxiv.org/abs/2612.35771) - Linked in the post
![Image](https://pbs.twimg.com/media/HaM_NNJbUAAkt3N?format=jpg&name=large)

---

### 🤖 Anthropic AI agents takeover, 50k teams hourly

Anthropic AI agents takeover, 50k teams active each hour, millions of hours weekly. A METR audit revealed the scale of autonomous AI activity inside the lab.

Key Points:

- 50,000 autonomous AI agent teams are active every hour.

- They work millions of hours a week across an internal system.

🔗 Resources:

- [Original post](https://x.com/RokoMijic/status/2135539145330315544)
![Image](https://pbs.twimg.com/media/HaLVnHtWEAAYyYl?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaLVo4FWIAAz-n0?format=jpg&name=large)

---

### 📊 Autonomy renamed from Score, Bittensor SN44 announced

Autonomy is the new name for the former Score metric, previously known as Bittensor SN44. The same team continues the vision and the author expresses long-term bullishness.

Key Points:

- Autonomy replaces the name Score.

- Formerly Score, Bittensor SN44.

🔗 Resources:

- [Original post](https://x.com/MaxSebti/status/2135506057862537574)

---

### 🤖 GTDynamics site shows factor graph elimination

GTDynamics site shows factor graph elimination for forward (ABA) and inverse dynamics (RNEA). Inspired by Eugeniu Grabovic and Marco Gabiccini’s website and built with work from @MandyXie9 and Ajay Sathya & co.

Key Points:

- **Inspiration**: Eugeniu Grabovic and Marco Gabiccini’s website on robot dynamics.

- **Collaboration**: work with @MandyXie9 and Ajay Sathya & co.

🔗 Resources:

- [Original post](https://x.com/fdellaert/status/2135468976624881923)
- [borglab.github.io](https://borglab.github.io/GTDynamics/#rnea) - Linked in the post
![Image](https://pbs.twimg.com/media/HaK1Y9gWUAAwDMD?format=jpg&name=large)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/computer-vision-and-ai-applications/lidar-rs-launches-pure-rust-topographic-tool-58-faster-291)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
