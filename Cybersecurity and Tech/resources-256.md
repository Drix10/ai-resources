### 🚨 NemesIIS Exploitation Leads to Ransomware on Windows Server 2012 R2

NemesIIS (CVE-2026-142748) exploitation triggered ransomware deployment on Windows Server 2012 R2 hosts. Huntress observed the ransomware activity starting December 12 after the initial exploitation began on December 9. The ransomware encrypted files and added a .sorry extension.

Key Points:

- Ransomware deployed on Windows Server 2012 R2 after NemesIIS exploitation, observed on December 12.

- Attackers used scheduled tasks running MSBuild.exe as SYSTEM, followed by csc.exe, cvtres.exe, and schtasks.exe to execute the payload.

🔗 Resources:

- [Original post](https://x.com/HuntressLabs/status/2131793895281307841)
- [Exploitation of NemesIIS (CVE-2026-142748) Targets IIS Servers Running ASP.NET](https://www.huntress.com/blog/nemesiis-exploitation-iis-aspnet?hnt=ihgbmxbgrtpk) - Linked page

---

### 🚀 NemesIIS exploitation triggers ransomware on Server 2012

NemesIIS exploitation triggers ransomware on Server 2012, detected by SOC on multiple Windows Server 2012 R2 hosts. The blog provides a breakdown of post-exploitation activity.

Key Points:

- **SOC detection**: ransomware deployed shortly after NemesIIS exploitation

- **Affected systems**: multiple hosts running Windows Server 2012 R2

🔗 Resources:

- [Original post](https://x.com/_JohnHammond/status/2131794243962179646)

---

### 🚨 NemesIIS Exploitation to Sorry ransomware, three compromises in 22 hours

NemesIIS Exploitation (CVE-2026-142748) compromised an IIS honeypot three times in under 22 hours, ending with Sorry ransomware encryption. The third hit generated a .sorry file within 7 seconds of the first request.

Key Points:

- First compromise — Persistent backdoor

- Second compromise — SYSTEM-level reconnaissance

- Third compromise — Sorry ransomware encryption, .sorry file seen 7 seconds after first request

🔗 Resources:

- [Original post](https://x.com/r3nzsec/status/2131655180169195906)
![Image](https://pbs.twimg.com/media/HZUmTo2awAACKUz?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HZUmZGFboAAbgbx?format=jpg&name=large)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/cybersecurity-and-tech/nemesiis-exploitation-leads-to-ransomware-on-windows-server-256)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
