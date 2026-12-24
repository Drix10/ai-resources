### 📊 lepoly 10x uploads week after signup, 30x vs Sketchfab

lepoly gets 10x more uploads the week after signup and 30x more uploads than Sketchfab on a free plan (10 a day vs 10 a month). A Sketchfab-to-lepoly migration tool is now available.

Key Points:

- **Migration tool**: Sketchfab-to-lepoly migration tool released.

- **Upload limits**: Sketchfab free plan allows 10 uploads a month, lepoly free plan allows 10 uploads a day.

🔗 Resources:

- [Original post](https://x.com/albn/status/2135387999978610719)
- [github.com](https://github.com/chrispmonkey/modelmover) - Linked in the post

---

### 🤖 GMAtari benchmark released with standardized interface

GMAtari is an Atari benchmark that provides a standardized agent-environment interface and measures reward-per-minute during learning. It aggregates performance across 32 games using a geometric mean and reports that confidence intervals are reliable with as few as four runs per game.

Key Points:

- Independent of the agent, rather than intertwined with an agent’s training loop.

- Figure of merit is reward-per-(simulated)-minute (RPM) across a range of training time.

- Overall algorithmic evaluation uses the geometric mean of RPM across 32 games.

- Statistically reliable confidence intervals can often be obtained with as few as four independent runs per game.

🔗 Resources:

- [Original post](https://x.com/ID_AA_Carmack/status/2135405209598005745)
- [GMAtari: An Atari Benchmark With Standardized Interface and Evaluation](https://arxiv.org/abs/2612.29626) - Linked page
- [github.com](https://github.com/Keen-Technologies/atari_benchmark) - Linked in the post

---

### 🤖 WebSfM runs photogrammetry in browser, processes 1,940 photos

WebSfM runs a full photogrammetric pipeline in a web browser, handling 1,940 photographs in a single tab. It uses Rust kernels compiled to WebAssembly, parallel web workers, and WebGPU. Benchmarks show camera errors up to 0.8 mm larger than Metashape and smaller than COLMAP, with repeatability within 0.02 mm. It completes a drone block faster than Metashape and OpenDroneMap, producing a smaller mesh and coarser orthophoto.

Key Points:

- Runs entire pipeline from photos to georeferenced dense point clouds, DEMs, orthophotos and textured meshes in-browser.

- Processes 1,940 photographs in one browser tab.

🔗 Resources:

- [Original post](https://x.com/ssh4net/status/2135236751946027224)
- [WebSfM: photogrammetry in a browser tab](https://arxiv.org/abs/2612.31255) - Linked page
- [websfm.app](https://websfm.app/v/1.0.0/) - Linked in the post
- [github.com](https://github.com/fdahle/websfm) - Linked in the post
![Image](https://pbs.twimg.com/media/HaHigfmacAE7laM?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaHigflbMAAAsRC?format=jpg&name=large)

---

### 🚀 GTA VI Comes to VR in Unofficial Mod – early test on Quest 3

GTA VI unofficial PC VR mod shows a stereo first-person view and basic motion control on a Quest 3 via Virtual Desktop. Test used an RTX 4090, Core i9-13900K, 64GB RAM and 2× frame generation.

Key Points:

- Tested on Quest 3 using Virtual Desktop.

- **Hardware**: RTX 4090, Core i9-13900K, 64GB RAM, 2× frame generation.

🔗 Resources:

- [Original post](https://x.com/SkarredGhost/status/2135268015113732222)
- ['GTA VI' Comes to VR in Unofficial Mod (and why you might want to wait)](https://roadtovr.com/gta-vi-pc-vr-mod-quest-3/) - Linked page

---

### 🤖 Claude Opus new rules block model-building work

Claude Opus only blocks work on building new AI models, such as training data, tokenizers and model architecture. Writing, marketing, sales, normal coding and financial models remain allowed, and blocked requests are redirected to an older model.

Key Points:

- Blocks work on training data, tokenizers and model architecture.

- Unblocked tasks include writing, marketing, sales, normal coding and financial models; blocked requests are handed to an older model.

🔗 Resources:

- [Original post](https://x.com/alex_prompter/status/2134638701867360506)

---

### 🚀 Fast Normal Integration for Photometric Stereo – coarse-to-fine mesh

Fast Normal Integration for Photometric Stereo introduces a coarse-to-fine adaptive meshing framework that builds a low-resolution Delaunay triangulation and refines it with quadric error metrics. The approach reduces intermediate vertex count and speeds mesh creation while keeping runtime benefits and geometric fidelity.

Key Points:

- Starts with a very low-resolution Conforming Delaunay Triangulation of the foreground contour.

- Refines the mesh bottom-up using quadric error metrics, processing significantly fewer vertices during intermediate stages.

🔗 Resources:

- [Original post](https://x.com/ssh4net/status/2135229455367057475)
- [Fast Normal Integration for Photometric Stereo Using Coarse-to-Fine Meshing](https://arxiv.org/abs/2612.30313) - Linked page
![Image](https://pbs.twimg.com/media/HaHb3qia4AArxo6?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaHb3qbb0AAO1Cw?format=jpg&name=large)

---

### 🤖 Arkio 3.1 launches in-browser on iPad and phone

Arkio 3.1 lets you sketch changes on a 3D model with Apple Pencil or finger and develop them with your agent, running in the browser on iPad or phone. You can sketch a change on your 3D model with Apple Pencil or your finger.

Key Points:

- Sketch a change right on your 3D model with Apple Pencil or your finger

- Arkio 3.1 runs in the browser on iPad or phone

🔗 Resources:

- [Original post](https://x.com/ArkioHQ/status/2135391431350985069)
- [app.arkio.is](https://app.arkio.is) - Linked in the post
![Image](https://pbs.twimg.com/media/HaJvMNwW4AE4An-?format=jpg&name=large)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ar-vr-companies-and-development/lepoly-10x-uploads-week-after-signup-30x-vs-sketchfab-292)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
