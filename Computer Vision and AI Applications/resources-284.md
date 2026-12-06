### 🤖 Qwen loop adapter reduces CoT length on Qwen3.5/3.6

Qwen loop adapter reduces chain-of-thought token length from 676 to 253 on Qwen3.6 after SFT. Experiments show no improvement in general reasoning ability and the adapter only works on Qwen3.5/3.6, not on Qwen4, Qwen3, or gpt-oss-20b.

Key Points:

- Reasoning length drops from 2822 tokens to 676 tokens with SFT alone, and further to 253 tokens with the loop adapter on Qwen3.6.

- Only 1% of the gates in Qwen3.6 + adapter are open; removing the gating eliminates most of the length reduction.

🔗 Resources:

- [Original post](https://x.com/bojie_li/status/2129476276151111756)

---

### 🤖 MiniMax H3 Turbo-DDCM video compression 5KB per 8-s clip

MiniMax H3 with Turbo-DDCM compresses an 8-second 1080p video to about 5KB, a 563-930× reduction. The method uses 20 diffusion steps with 256 noise picks per step, producing a 5,116-byte code.

Key Points:

- Compression achieves ~5KB for an 8-second 1080p clip, 563-930× smaller than the original.

- Turbo-DDCM runs 20 steps, 256 picks per step, resulting in a 5,116-byte index stream.

🔗 Resources:

- [Original post](https://x.com/ItsmeAjayKV/status/2129558966468591707)
- [Vision Generators Are Super Compressors](https://wenhaochai.com/blogs/ddcm-video.html) - Linked page

---

### 📊 TPU Neon cells cache miss reduction by half, hit rate ~roofline

TPU Neon cells cache miss reduction by half since Nov 29, with cache hit rate ~roofline; remaining cells to receive fixes in 2-3 days.

Key Points:

- Global cache misses cut roughly in half since Nov 29.

- Cache hit rate on TPU Neon cells ~roofline.

🔗 Resources:

- [Original post](https://x.com/giffmana/status/2129563234055184588)
![Image](https://pbs.twimg.com/media/HY26PZJWAAA6ilT?format=jpg&name=small)
![Image](https://pbs.twimg.com/media/HY26ShlWAAAGjk5?format=jpg&name=small)

---

### 📊 StepFun AI ranks #4 on FrontierCS 2 benchmark

StepFun AI ranks #4 open-source models in FrontierCS 2, on par with Kimi K3.1 Pro and GLM 5.3. It is a great improvement over Step 5 Preview. The pretraining loss curve is strong and Step 5 Pro is anticipated.

Key Points:

- **Rank**: 4 open-source models in FrontierCS 2

- **Comparison**: on par with Kimi K3.1 Pro and GLM 5.3

🔗 Resources:

- [Original post](https://x.com/liulicheng10/status/2129551177381716377)
![Image](https://pbs.twimg.com/media/HY2o-8BWYAAd1cG?format=jpg&name=small)

---

### 🤖 AnyShot – 100% accuracy over 50 multi-spot shots

AnyShot demonstrates 100% accuracy across 50 consecutive multi-spot basketball shots. It performs high-dynamic moves such as fadeaways and pump-fakes and runs on Unitree G1 and AgiBot A3 robots.

Key Points:

- 100% accuracy over 50 consecutive multi-spot shots

- Works on Unitree G1 & AgiBot A3 robots

🔗 Resources:

- [Original post](https://x.com/NliGjvJbycSeD6t/status/2129552814892601345)
- [AnyShot](https://artixzhang.github.io/anyshot/) - Linked page
![Image](https://pbs.twimg.com/amplify_video_thumb/2129552526261600256/img/k18PRo79-cvAFy6H.jpg)

---

### 🤖 Divide and Accelerate framework reduces FLOPs for MiniMax-H3

Divide and Accelerate (DnA) is a training-free, role-aware acceleration framework that allocates compute differently to source video tokens and target output tokens, cutting MiniMax-H3 FLOPs to about one-sixth.

Key Points:

- Training-free, role-aware acceleration framework allocating compute differently to source tokens from the input video and target tokens being generated.

- MiniMax-H3 accelerated by DnA at ~⅙ FLOPs.

🔗 Resources:

- [Original post](https://x.com/tienhaophung/status/2128900939600003299)
![Image](https://pbs.twimg.com/amplify_video_thumb/2128900921799184386/img/r86S0tSJWk6fBkW_.jpg)

---

### 📊 Step 5 ranks #4 open-source model in FrontierCS 2

Step 5 ranks #4 open-source model in FrontierCS 2, matching Kimi K3.1 Pro and GLM 5.3. It is a great improvement over Step 5 Preview.

Key Points:

- **Rank**: 4 open-source models in FrontierCS 2

- **Comparison**: on par with Kimi K3.1 Pro and GLM 5.3

🔗 Resources:

- [Original post](https://x.com/wenhaocha1/status/2129544841444860287)
- [frontier-cs.org](https://frontier-cs.org) - Linked in the post
![Image](https://pbs.twimg.com/media/HY2o-8BWYAAd1cG?format=jpg&name=small)

---

### 📊 3DV2027 paper decisions announced, accepted papers listed

3DV2027 paper decisions are out, announcing accepted papers for the conference. Congratulations are given to authors and reviewers. The event will be held in Thessaloniki.

Key Points:

- **Announcement**: paper decisions for #3DV2027 are out.

- **Event location**: Thessaloniki.

🔗 Resources:

- [Original post](https://x.com/3DVconf/status/2128958677340078523)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/computer-vision-and-ai-applications/qwen-loop-adapter-reduces-cot-length-on-qwen3-5-3-6-284)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
