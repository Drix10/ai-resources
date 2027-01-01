### 📊 InstantOBJ – faster parsing, GPU mesh builder, exporter

InstantOBJ is a single-header C++17/20 library that parses .obj/.mtl files up to 2.1× faster than RapidOBJ (7.6GB/s on x86-64, 11.4GB/s on Apple M4) and 42× faster than Blender 5.3.1. It adds a two-pass direct-to-result engine, a zero-atomic GPU mesh builder with up to 27M triangles per second, and a parallel exporter reaching 1.12GB/s on NVMe.

Key Points:

- **Parsing speed**: 2.1× faster than RapidOBJ, 7.6GB/s x86-64, 11.4GB/s Apple M4, 42× faster than Blender 5.3.1.

- **GPU mesh builder**: zero-atomic vertex deduplication at 27M triangles per second, with meshlet generation and culling cones.

- **Exporter performance**: parallel .obj/.mtl export at 1.12GB/s on NVMe with lossless float formats.

- **Memory usage**: two-pass engine writes directly to result arrays using 1.0× heap RAM, with low-RAM mmap/chunked streaming.

🔗 Resources:

- [Original post](https://x.com/ssh4net/status/2138551684532183220)
- [InstantOBJ](https://github.com/ssh4net/instantobj) - Linked page

---

### 🤖 TraNeRF – 10× faster rendering with half the parameters

TraNeRF introduces a transmittance-based rendering method that speeds up NeRF rendering by 10× while using roughly half the parameters. It locates contributing ray intervals with a binary-search-like strategy and computes transmittance from two representation evaluations. The method also serves as a proposal representation, reducing rendering time versus occupancy-grid and standard proposal sampling.

Key Points:

- 10× faster rendering than NeRF with roughly half as many parameters.

- Binary search-like sampling recursively subdivides rays, evaluating transmittance at endpoints and skipping intervals with negligible variation.

🔗 Resources:

- [Original post](https://x.com/ssh4net/status/2138155630292807959)
- [TraNeRF: Fast Transmittance-Based Rendering of Neural Radiance Fields](https://arxiv.org/abs/2612.42674) - Linked page
![Image](https://pbs.twimg.com/media/HaxBNH8aUAIe5G7?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaxBNH8aUAEa7td?format=jpg&name=large)

---

### 🤖 zero-synth: a synthesizer in a Raspberry Pi Zero adds 36 engines

zero-synth turns a Raspberry Pi Zero into a single-knob instrument with 36 synth engines and 2132 presets. It outputs stereo 44.1 kHz 16-bit audio and MIDI over USB, and can run 1 to 16 voices per engine.

Key Points:

- 36 engines and 2132 factory presets are available.

- Complex Oscillator uses 52% of the Pi Zero core at 1 GHz.

🔗 Resources:

- [Original post](https://x.com/andreintg/status/2137963344703230304)
- [zero-synth: a synthesizer in a Raspberry Pi Zero](https://o3chords.com/zero-synth/) - Linked page
![Image](https://pbs.twimg.com/media/HauRRiBXQAALPSm?format=png&name=large)
![Image](https://pbs.twimg.com/media/HauRs_aWUAE4N90?format=png&name=large)

---

### 🤖 FitXR Adds New Hands-First Studios and Generative Workouts

FitXR adds four hand-tracking studios and generative workouts built from 400+ blocks in a Jan 1 2027 update. The update also expands mobile health data integration and introduces stereoscopic video coaches.

Key Points:

- **New studios**: Strength, Core, Cardio, Mobility, supporting hand tracking and external equipment.

- Generative workouts assemble from 400+ pre-recorded blocks and allow customization of duration, intensity, equipment, and music.

🔗 Resources:

- [Original post](https://x.com/UploadVR/status/2138908426298077515)
- [FitXR Adds New Hands-First Studios, Generative Workouts, More In Major Update](https://www.uploadvr.com/fitxr-adds-new-hands-first-studios-generative-workouts-more-in-major-update/) - Linked page

---

### 🚀 VR Showcase - Jan 6 reveals two new VR mods

VR Showcase announces a live event on January 6 featuring two new VR mods and updates to other projects. The creator wishes a Merry Christmas and signs off for next year.

Key Points:

- **Date**: January 6th event

- **Content**: Two new VR mods will be revealed and major updates to other projects announced

🔗 Resources:

- [Original post](https://x.com/CircuitLord/status/2137150218055659858)
![Image](https://pbs.twimg.com/media/Hais4teXYAA6Ixt?format=jpg&name=large)

---

### 🤖 Origami XR launch on Vision OS and Android XR

Origami XR will launch on Vision OS and Android XR, expanding beyond Meta's platform. It teaches folding real paper in mixed reality and lets users keep everything they make.

Key Points:

- **Launch platforms**: Vision OS and Android XR

- **Feature**: teaches folding real paper in mixed reality and lets you keep everything you make

🔗 Resources:

- [Original post](https://x.com/javierdavalos/status/2138320935770046540)

---

### 🤖 Neo robot 2026 shipping deadline, autonomous chores claim

Neo robot 2026 shipping deadline, autonomous chores claim. 1X says Neo is now fully autonomous and can “attempt” household chores.

Key Points:

- **Shipping deadline**: 2026

- **Fully autonomous**: can “attempt” household chores

🔗 Resources:

- [Original post](https://x.com/fewerwrong/status/2137992742764736808)

---

### 🤖 EXD - Extra Dimensional launches on PlayStation VR2

EXD - Extra Dimensional is now available on PlayStation VR2, bringing a dark fantasy melee combat experience to the headset. The game uses PS VR2 headset haptics, adaptive controller triggers, and eye-tracked dynamic foveated rendering.

Key Points:

- **Launch**: EXD - Extra Dimensional released for PlayStation VR2.

- **Features**: Supports headset haptics, adaptive controller triggers, and eye-tracked dynamic foveated rendering.

🔗 Resources:

- [Original post](https://x.com/UploadVR/status/2138026466302390451)
- [EXD - Extra Dimensional Is Out Now On PlayStation VR2](https://www.uploadvr.com/exd-extra-dimensional-is-out-now-on-playstation-vr2/) - Linked page

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ar-vr-companies-and-development/instantobj-faster-parsing-gpu-mesh-builder-exporter-295)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
