### 🤖 Aseprite MCP – Rust server adds 144 tools and fast batch editing

Aseprite MCP is a Rust-based Model Context Protocol server that gives AI agents 144 drawing and animation tools for Aseprite. It can batch up to 128 edits in one launch, with 20 edits completing in about 19 ms versus roughly 350 ms as separate calls.

Key Points:

- **Tools**: 144 drawing, layer, frame, palette and export functions for AI agents.

- **Performance**: 20 edits take about 19 ms instead of about 350 ms as separate calls.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2132973994722591197)
- [Aseprite MCP](https://github.com/asugan/aseprite-mcp-rust) - Linked page
![Image](https://pbs.twimg.com/media/HZlQX1lbIAEC_Cw?format=jpg&name=large)

---

### 🤖 Misen lightweight 3D staging tool releases 8.8MB binary

Misen is a Rust CLI that renders synchronized clay, depth, normal, and pose videos from a single scene script. It ships as an 8.8MB standalone binary with built-in 53-bone mannequins, 12 combat and locomotion clips, a 24-second Eight Brocades routine, and a 222KB neural cloth solver.

Key Points:

- **Binary size**: 8.8MB, no Blender, Python, or external ML runtime required.

- **Built-in assets**: two CC0 53-bone mannequins, 12 combat and locomotion clips, a 24 s Eight Brocades routine, and a 222KB NeDO neural cloth solver.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2133087226296934611)
- [1. Studio backdrop, lighting, and optional wind field](https://github.com/feifeifeimoon/misen) - Linked page
![Image](https://pbs.twimg.com/media/HZofXYHa0AAJW_O?format=jpg&name=large)

---

### 🤖 image-to-live2d creates Live2D model with expressions

image-to-live2d creates a Live2D model with expressions and motion from an illustration. It splits artwork into parts, fills hidden areas and exports a Cubism runtime format, and provides a browser viewer with controls.

Key Points:

- Splits artwork into parts, fills hidden areas and exports a model in Cubism runtime format.

- Browser viewer has expression and motion buttons plus parameter sliders; the agent checks sample images, face test renders and the full-body model.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2133124997485129974)
- [github.com](https://github.com/mvrks-inc/image-to-live2d) - Linked in the post
![Image](https://pbs.twimg.com/media/HZolwksa0AE2gX6?format=jpg&name=large)

---

### 🤖 OpenVibeModel builds editable character meshes in Blender

OpenVibeModel builds editable character meshes in Blender using AI coding agents. It provides Claude Code and Codex 7 skills split by modeling workflow and each round needs front, oblique and side camera comparisons plus mesh checks on a copy of the Blender file.

Key Points:

- Claude Code and Codex 7 skills split by modeling workflow

- Agents build quad meshes from points, edges and faces using Blender’s modeling APIs

🔗 Resources:

- [Original post](https://x.com/dextune/status/2133057028595552382)
- [github.com](https://github.com/Somiona/OpenVibeModel) - Linked in the post
![Image](https://pbs.twimg.com/media/HZoN6emboAAr9YA?format=jpg&name=large)

---

### 🤖 pydelatin – generate terrain meshes with max_error control

pydelatin generates terrain meshes from elevation arrays and lets you set a maximum triangulation error. It works with arbitrary raster grids and can decode Mapbox Terrain RGB or Terrarium PNG arrays. Meshes can be saved in multiple formats through meshio.

Key Points:

- Generates one mesh at a chosen detail level with a limit you set on triangulation error.

- Supports Mapbox Terrain RGB or Terrarium PNG arrays and saves meshes via meshio.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2133004190196572599)
- [pydelatin](https://github.com/kylebarron/pydelatin) - Linked page
![Image](https://pbs.twimg.com/media/HZl13KIaQAADBKx?format=jpg&name=large)

---

### 🤖 viczx-sculpt – text-to-3D modelling engine announced, no GPU required

viczx-sculpt is an open-source 3D modelling engine written in Rust that creates models from text without a GPU or Blender. It builds smooth organic shapes, bakes textures from code or photos, and supports basic rigging. Models export to GLB, OBJ, STL, STEP and other formats and can be used by Claude Code, Cursor and Codex through an MCP server.

Key Points:

- Written in Rust, runs without a GPU or Blender install.

- Exports to GLB, OBJ, STL, STEP and other formats for game engines, slicers and CAD tools.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2133170274132750789)
- [viczx-sculpt: text-to-3D modelling engine for AI agents](https://github.com/viczx1/viczx-sculpt) - Linked page
![Image](https://pbs.twimg.com/media/HZpIvShakAAlqZy?format=jpg&name=large)

---

### 🤖 lizi-pbr-skill adds sentence-to-PBR workflow for Blender Cycles, 73MB core

lizi-pbr-skill turns a single sentence into layered PBR materials for Blender Cycles, providing wear level, studio rig, and defaults for metals, glass, textiles, leather, and wood. The offline core is about 73MB and bundles four HDRIs and twenty-five 2K micro-texture maps. Custom textures can be supplied or a procedural fallback is used.

Key Points:

- Offline core size ~73MB, includes 4 studio HDRIs and 25 2K micro-texture maps from Poly Haven.

- Maps a sentence to wear tier (0–3), studio rig selection, and material defaults across multiple material types.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2133109891229425996)
- [🌰 栗子老师的材质 Skill（lizi-pbr-skill v1.3.0）](https://github.com/Dalizi2026/lizi-pbr-skill) - Linked page
![Image](https://pbs.twimg.com/media/HZpGUEpbMAAL2y2?format=jpg&name=large)

---

### 🤖 Drawpile - releases for Windows, Linux, macOS, Android

Drawpile is a collaborative drawing program that lets multiple users draw, paint and animate on the same canvas. It runs on Windows, Linux, macOS and Android. Downloads are provided on its website, GitHub Releases, and via the Arch AUR.

Key Points:

- Collaborative drawing program for shared canvas drawing, painting and animation.

- Runs on Windows, Linux, macOS and Android; install from website, GitHub Releases, or Arch AUR.

🔗 Resources:

- [Original post](https://x.com/dextune/status/2133140092437074168)
- [Drawpile - A Collaborative Drawing Program](https://github.com/drawpile/Drawpile) - Linked page
![Image](https://pbs.twimg.com/media/HZpMd_7aIAAB_Gg?format=jpg&name=large)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/ai-in-real-estate-and-property-tech/aseprite-mcp-rust-server-adds-144-tools-and-fast-batch-editi-283)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
