### 🤖 ComfyUI-Polysprite adds native pixel sprite workflow

ComfyUI-Polysprite introduces a workflow that decodes an Anima latent directly to a 256 × 256 pixel sprite. A second decoder merges color and alpha to produce either hard transparent edges or soft edges for larger illustrations. Palette controls can limit colors during sampling instead of only recoloring the final image.

Key Points:

- Native sprite workflow decodes Anima latent straight to a 256 × 256 image.

- Polysprite Alpha cleans a 256 px sprite in 1.41 s on RTX 3090, adding 129–134 MiB extra weights.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2136673358511276158)
- [ComfyUI-Polysprite](https://github.com/pikkelo/ComfyUI-Polysprite) - Linked page
![Image](https://pbs.twimg.com/media/HaZDAtuakAAg3jn?format=jpg&name=large)

---

### 🤖 oxivrm Rust VRM animation runtime 0.3 release

oxivrm is a Rust runtime that loads VRM avatars and VRMA clips, version 0.3 works with pose, expressions and spring physics. It can use its own renderer or a custom one, blends animations, tracks gaze targets and simulates hair and clothes. Benchmarks show 54% less graphics memory and 59% less RAM than another VRM engine.

Key Points:

- Version 0.3 works, but names and functions can still change.

- Graphics memory reduced from 612MB to 279MB (54% less) in benchmark.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2138983596513980479)
- [deanco-oy/oxivrm](https://github.com/deanco-oy/oxivrm) - Linked page

---

### 🤖 VfxSmith Skill adds modular pixel VFX and scene exports

VfxSmith Skill provides coding-agent tools for pixel game effects and scenes. It separates visual parts for toggling, can turn an effect path into a matching fighter animation and export a PNG sprite sheet with frame timing and rig data, and exports moving props as transparent GIFs.

Key Points:

- Effects skill separates visual parts for browser preview toggling and reuse.

- Scene skill keeps static backgrounds as PNGs and exports moving props such as waterwheels as separate transparent GIFs.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2136658005055639985)
- [vfxsmith-skill](https://github.com/seraseraqqq/vfxsmith-skill) - Linked page

---

### 🤖 SnapHead head reconstruction adds side photo support

SnapHead builds a textured 3D head from a portrait and optional side photos. The tool exports a GLB containing mesh and base-color, normal and roughness maps.

Key Points:

- 28 sliders let you edit individual facial features.

- One GLB holds the mesh with base-color, normal and roughness maps for face, scalp and neck.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2137081042469040622)
- [SnapHead3D/SnapHead](https://github.com/SnapHead3D/SnapHead) - Linked page
![Image](https://pbs.twimg.com/media/HahUFN-a4AAd69k?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HahUFOBb0AAsC_a?format=jpg&name=large)

---

### 🤖 Cozywater stylized water for three.js with shore waves

Cozywater adds stylized water to three.js with shore-running waves that slow, bunch, and break into foam, plus four presets that blend smoothly. It supports WebGL2 and WebGPU, includes procedural lake- and riverbeds, and offers low-medium-high quality tiers switchable at runtime.

Key Points:

- **Shore**: wave crests travel toward the bank, slow, crowd, and break into whitewater; foam rings form around rocks and floating objects.

- **Surface**: four presets – pond, lake, river, sea – blend smoothly; lakebed and riverbed are generated procedurally without texture downloads.

- **Light**: planar reflections with soft, stylized ripples that follow the scene’s sun, sky, fog, tone mapping and time of day.

- **Practical**: quality tiers are switchable at runtime; shoreline distance fields are built in a worker, so loading doesn’t stall.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2136567668123549968)
- [LeanEntropy/cozywater](https://github.com/LeanEntropy/cozywater) - Linked page
![Image](https://pbs.twimg.com/media/HaXxvIxbYAE6skq?format=jpg&name=large)

---

### 🚀 H3MD Character Sheet Designer adds eight layout options for reference sheets

H3MD Character Sheet Designer is a ComfyUI node that creates character reference sheets from a single base image. It supports eight predefined layouts and can generate turnaround views, poses, and close-ups while keeping clothing and background consistent. The tool includes a pose library, wardrobe assets, and optional 4K upscaling.

Key Points:

- **Eight layouts**: Single portrait, Hero + 4, Head 2×2, Full body 2×2, Turnaround, Expressions 2×3, Closeups 2×2, Closeups 2×2 (Adult, behind an 18+ switch).

- Runs on Qwen Image 2.1; requires comfyui_controlnet_aux node pack and llama-cpp-python multimodal build.

- Supports 720p, 1080p, 1440p resolutions and 2 / 8 / 25 step speeds.

- Includes built-in pose library and outfits; integrates with ComfyUI-PoseAtlas if installed.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2138696700038697307)
- [H3MD Character Sheet Designer (ComfyUI-H3MD-Character-Sheet-Designer)](https://github.com/1113800942/ComfyUI-H3MD-Character-Sheet-Designer) - Linked page
![Image](https://pbs.twimg.com/media/Ha4XHhjacAAVxRk?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/Ha4WfTFa8AA4rqM?format=jpg&name=large)

---

### 🤖 Anime-Face-SDF-Baker Blender add-on adds 16-bit shadow map baking

Anime-Face-SDF-Baker is a Blender add-on that bakes anime face shadow maps. It lets you move eye-corner, nose and lower-lip shadows in the viewport and preview them at 512 pixels. It can bake 16-bit maps in a 2-channel layout and also output a single-channel grayscale map.

Key Points:

- Move eye-corner, nose and lower-lip shadows in the viewport then check them with a 512-pixel preview.

- Bake 16-bit maps in a 2-channel layout that works with its Blender node group.

- Grayscale mode produces a single-channel map for use with external toon shaders.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2137156549089104006)
- [github.com](https://github.com/Timeless0720/Anime-Face-SDF-Baker) - Linked in the post
![Image](https://pbs.twimg.com/media/Hahc6A0a0AAauoI?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/Hahc6A5aMAAaeiT?format=jpg&name=large)

---

### 🤖 Image2Mecha workflow creates rigged Blender robots from artwork

Image2Mecha is a coding-agent workflow for modeling articulated fictional robots from artwork using Blender. It compares rendered parts against reference views and separates camera and dimension fitting from script-authored geometry. The output Blender file supports joint-based animation and can be reviewed through turntable renderings.

Key Points:

- Compares rendered parts against reference views

- Separates camera and dimension fitting from script-authored geometry

- Resulting Blender file supports joint-based animation

🔗 Resources:

- [Original post](https://x.com/dextune/status/2137745168644075894)
- [github.com](https://github.com/koiusa/Image2Mecha) - Linked in the post

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ai-in-real-estate-and-property-tech/comfyui-polysprite-adds-native-pixel-sprite-workflow-290)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
