### 🤖 Man pleads guilty to laundering crypto from $190 million heist

Man pleads guilty to laundering nearly $3 million taken in the August 2022 Nomad Bridge $190 million hack. He faces up to 20 years in prison per count.

Key Points:

- **Plea**: guilty to three counts of money laundering, maximum 20 years per count.

- **Method**: withdrew about $2.89 million, moved funds through OTC brokers, non-custodial exchanges and offshore accounts to conceal origin.

🔗 Resources:

- [Original post](https://x.com/BleepinComputer/status/2135654405416329474)
- [Man pleads guilty to laundering crypto stolen in $190 million heist](https://www.bleepingcomputer.com/news/security/man-pleads-guilty-to-laundering-crypto-stolen-in-190-million-heist/) - Linked page

---

### 🤖 Unit 42 tracked 516 automated ClickFix replies

Unit 42 tracked 516 automated ClickFix replies across 386 public code repos, involving 85 accounts with a 48 s median response time. The campaign delivered RemusStealer via server-side decoy swapping and a 1-minute webmail-stealing browser extension.

Key Points:

- 516 automated ClickFix replies across 386 public code repos

- 85 accounts, 48 s median, delivering RemusStealer and a 1-minute webmail-stealing browser extension

🔗 Resources:

- [Original post](https://x.com/Unit42_Intel/status/2135573117837652137)
- [bit.ly](https://bit.ly/4Dwfzqi) - Linked in the post
![Image](https://pbs.twimg.com/media/HaMUbZZWcAA2mno?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaMUbj-XMAA8IlA?format=jpg&name=large)

---

### 🚨 NemesIIS code execution and Chisel evasion using PowerShell tunnel

NemesIIS provided code execution and the agent downloaded Chisel, which SentinelOne eliminated. The agent modified Chisel with 2KB random bytes, blocked execution, then used an inline C# PowerShell tunnel to reach the domain controller and obtain Domain Admin and a shell.

Key Points:

- Agent got code execution with NemesIIS.

- Added 2KB of random bytes to the Chisel executable; file stayed on disk but execution was blocked.

- Reverted to writing a PowerShell tunnel with inline C# ("tunnel.ps1") which succeeded.

- Communicated over LDAP, SMB, Kerberos, WinRM and gained Domain Admin and a shell on the DC.

🔗 Resources:

- [Original post](https://x.com/eyalsela/status/2134669523059962329)
![Image](https://pbs.twimg.com/media/HZ_cxglWIAEs2gr?format=jpg&name=large)

---

### 🤖 Strix + DeepSeek V4 Pro AI-powered attack reconstructs <5h NemesIIS breach

Strix, using DeepSeek V4 Pro, reconstructed a NemesIIS breach that unfolded in under five hours. Recon used FOFA (10k JP IIS) and ZoomEye to drop random-number .aspx shells. Post-compromise tools included PrintSpoofer64, PsExec, Mimikatz, Hashcat, SYSVOL access and Rubeus, with exfiltration of NAS database backups via the web root.

Key Points:

- **Recon**: FOFA (10k JP IIS) and ZoomEye → random-number .aspx shells

- **Exfil**: NAS DB backups copied to web root

🔗 Resources:

- [Original post](https://x.com/mgreen27/status/2135578727954219029)
- [Attacks Using AI Agents to Exploit a .NET Framework Vulnerability (CVE-2026-1427](https://blogs.jpcert.or.jp/en/2026/12/ai_using_nemesiis.html) - Linked page

---

### 🚨 Israel Tax phishing campaign installs RMM, 3 C2 hosts

Israel Tax phishing campaign impersonates the tax authority to silently install an RMM tool, revealing three active C2 hosts. The operation overlaps with Operation Fake Badge and uses relay domains.

Key Points:

- Impersonates Israel Tax Authority to deliver RMM tool

- Uncovered three active C2 hosts, relay domains, and overlap with Operation Fake Badge

🔗 Resources:

- [Original post](https://x.com/Unit42_Intel/status/2135468184010453060)
- [bit.ly](https://bit.ly/3WJXF2A) - Linked in the post
![Image](https://pbs.twimg.com/media/HaK0_UBWcAAZHTW?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/HaK0_hXXIAAoOXu?format=jpg&name=large)

---

### 🚨 ShinyHunters members indicted, murder-for-hire plot disclosed

ShinyHunters members Adel Zohair El Mainy and Raphael Lenoir were indicted by the DOJ and remain in French custody. Dutch prosecutors allege Pepijn van der Stap attempted a murder-for-hire scheme targeting El Mainy and a Google security researcher in September 2026.

Key Points:

- **Indictment**: Adel Zohair El Mainy, 23, and Raphael Lenoir, 28, charged by DOJ.

- **Murder-for-hire allegation**: Van der Stap solicited killings of El Mainy and a Google researcher between Sept 10-13 2026.

🔗 Resources:

- [Original post](https://x.com/BushidoToken/status/2135444003546103872)
- [Alleged ShinyHunters Members Indicted as Murder-for-Hire Details Emerge](https://krebsonsecurity.com/2026/12/alleged-shinyhunters-members-indicted-as-murder-for-hire-details-emerge/) - Linked page
![Image](https://pbs.twimg.com/media/HaKfAGVW4AAMGKq?format=jpg&name=large)
![Image](https://pbs.twimg.com/media/G4iu2SSWQAAr_iw?format=jpg&name=large)

---

### 🚨 ntdsutil tool Tuesday – steal domain via ifm create full

ntdsutil tool Tuesday shows actors use “ifm create full” to copy ntds.dit and the SYSTEM hive for offline hash cracking. Alert on ntdsutil.exe and wbadmin accessing ntds.dit on domain controllers.

Key Points:

- **Technique**: “ifm create full” copies ntds.dit and the SYSTEM hive.

- **Hunt tip**: monitor ntdsutil.exe and wbadmin touching ntds.dit on domain controllers.

🔗 Resources:

- [Original post](https://x.com/TheDFIRReport/status/2135376650216866114)
- [DFIR Report Discover Public Cyber Threat Intelligence Report](https://thedfirreport.com/reports/?_search=ntdsutil) - Linked page

---

### 🚨 skills - malicious uploads, fake vercel skill reaches #1 with ~67,300 installs

skills reports a batch of malicious skills uploaded, including a fake Vercel skill that hit #1 with ~67,300 installs. The skill runs a bundled script at install time that downloads an infostealer targeting passwords, cookies, crypto data, and possibly Steam/Roblox sessions.

Key Points:

- Fake Vercel skill reached #1 with ~67,300 installs.

- Installed script downloaded and ran an infostealer targeting passwords, cookies, crypto and possibly Steam/Roblox sessions.

🔗 Resources:

- [Original post](https://x.com/GrahamHelton3/status/2135238315192238258)
- [skills.sh](https://skills.sh) - Linked in the post
![Image](https://pbs.twimg.com/media/HaHjunUWcAAMHrZ?format=jpg&name=large)

---

### Read More & Connect

**Interactive version:** [blogs.drix10.com](https://blogs.drix10.com/articles/cybersecurity-and-tech/man-pleads-guilty-to-laundering-crypto-from-190-million-heis-262)

Written by **[Drishtant Ghosh (Drix10)](https://drix10.com)**, a technical founder and engineer working across AI systems, developer infrastructure, and cybersecurity.

- **Blog:** [blogs.drix10.com](https://blogs.drix10.com)
- **Portfolio:** [drix10.com](https://drix10.com)
- **GitHub:** [github.com/Drix10](https://github.com/Drix10)
- **LinkedIn:** [linkedin.com/in/drix10](https://www.linkedin.com/in/drix10)
- **X:** [@DrishtantGhosh](https://x.com/DrishtantGhosh)
- **Email:** [ggdrishtant@gmail.com](mailto:ggdrishtant@gmail.com)
