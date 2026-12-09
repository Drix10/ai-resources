### 🤖 Qwen3.8-27B hits 86.52% on Terminal-Bench 2.1

Qwen3.8-27B reached 86.52% on Terminal-Bench 2.1 after applying Terminal-RSI, up from 51.70% (34.82-point gain). Terminal-RSI alternates Recursive Self-Rewrite with Recursive Policy-Refine. Tencent also released Hy-MT3, a multilingual translation model family for game localization.

Key Points:

- Qwen3.8-27B improved from 51.70% to 86.52% on Terminal-Bench 2.1 (34.82-point increase).

- Hy-MT3 multilingual translation model family open-sourced for game localization.

🔗 Resources:

- [Original post](https://x.com/crazyMLguy/status/2130185748863463428)
- [Terminal-RSI: Recursive Self-Improving Terminal Agents via Recursive Self-Rewrit](https://arxiv.org/abs/2610.22192) - Linked page
- [github.com](https://github.com/jyyang26/Terminal-RSI) - Linked in the post
- [huggingface.co](https://huggingface.co/Teriminal-RSI/Terminal-RSI-27B) - Linked in the post
- [arxiv.org](https://arxiv.org/abs/2611.27673) - Linked in the post
- [github.com](https://github.com/Tencent-Hunyuan/Hy-MT3) - Linked in the post
![Image](https://pbs.twimg.com/media/HY_wl1-a0AAkla4?format=png&name=900x900)

---

### 🤖 VMProtect unpacker now supports 3.12, rewritten in Rust

VMProtect unpacker now supports VMProtect 3.12, has been rewritten in Rust and uses the new x86rc-emu emulator. x86rc-emu provides a 4-6× speed increase over Unicorn for unpacking and deobfuscation workflows.

Key Points:

- **Support**: VMProtect 3.12

- **Performance**: 4-6× speed increase over Unicorn

🔗 Resources:

- [Original post](https://x.com/x86rc/status/2130466758163386795)
- [github.com](https://github.com/x86rc/vmp-lazy-unpack) - Linked in the post

---

### 🚀 GLM 5.3 Flash runs on ONE DGX Spark with 512k context

GLM 5.3 Flash runs on ONE DGX Spark with 512k context, 4 concurrent streams and over 800k shared KV cache. A new 4 bpw version is dropping soon.

Key Points:

- **Run**: ONE DGX Spark

- **Context**: 512k context, 4 concurrent streams

- **Cache**: more than 800k KV cache (shared)

🔗 Resources:

- [Original post](https://x.com/MiaAI_lab/status/2130453737483469088)
![Image](https://pbs.twimg.com/media/HZDkIdgX0AA9njZ?format=jpg&name=small)

---

### 🤖 Maester – open-source Microsoft 365 security testing, 939 built-in checks

Maester is an open-source tool that tests Microsoft 365, Entra, Azure and Active Directory security in a single run, offering 939 built-in checks across multiple frameworks. It runs from PowerShell, produces a ranked report, and can be automated in CI pipelines. The post cites Maester.dev as a way to uncover misconfigurations that led to the ARTEX breach.

Key Points:

- 939 built-in checks across CIS, CISA SCuBA, EIDSCA and ORCA, plus Microsoft Zero Trust Assessment.

- Runs on Windows, macOS and Linux; nothing leaves the tenant.

🔗 Resources:

- [Original post](https://x.com/merill/status/2130408844627267940)
- [Maester: open-source security testing for Microsoft 365](https://maester.dev/) - Linked page
![Image](https://pbs.twimg.com/amplify_video_thumb/2130301604725510144/img/BOFxjATvYi-Gt38l.jpg)

---

### 🤖 NemesIIS PoCs seen, full technical write-up published

NemesIIS PoCs have been publicly released and observed in wild exploitation. A complete technical write-up of the finding has been published.

Key Points:

- PoCs of NemesIIS publicly released and in the wild exploitation.

- Full technical write-up published to assist defenders.

🔗 Resources:

- [Original post](https://x.com/hash_kitten/status/2130558363931205719)
- [slcyber.io](https://www.slcyber.io/research/nemesiis-writeup) - Linked in the post

---

### 🚨 Windows SSH server bug lets network code run

Windows SSH server built into Windows has a bug that lets anyone on the network run code on the machine without login or click. Microsoft gave the issue a 9.8/10 score and labeled it “Important” instead of “Critical”.

Key Points:

- Unauthenticated attacker can send a specially crafted request to run code on the machine, with no login and no click.

- Microsoft scored the vulnerability 9.8 out of 10 and classified it as “Important” rather than “Critical”.

🔗 Resources:

- [Original post](https://x.com/cyb3rops/status/2130558236117852669)
![Image](https://pbs.twimg.com/media/HZEE53GXoAAV79b?format=jpg&name=360x360)
![Image](https://pbs.twimg.com/media/HZEE53gWMAAc0uN?format=jpg&name=360x360)

---

### 🤖 NemesIIS technical write-up published with full details

NemesIIS has publicly released proof-of-concepts and seen wild exploitation. A full technical write-up has been published to help defenders understand the finding.

Key Points:

- PoCs of NemesIIS publicly released and observed in the wild.

- Full technical write-up published to assist defenders.

🔗 Resources:

- [Original post](https://x.com/testanull/status/2130562417625375067)

---

### 🤖 ScyllaKilla library disables ScyllaHide hooks on Windows x64

ScyllaKilla is a Windows x64 userland library that kills ScyllaHide hooks, keeping anti-debug checks working. It removes hooks by querying the kernel directly through syscalls and detects the hook layer itself.

Key Points:

- ScyllaKilla kills ScyllaHide hooks by querying the kernel directly through syscalls.

- ScyllaKilla detects the hook layer itself.

🔗 Resources:

- [Original post](https://x.com/ipurple/status/2130592206394175905)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/cybersecurity-and-tech/qwen3-8-27b-hits-86-52-on-terminal-bench-2-1-254)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
