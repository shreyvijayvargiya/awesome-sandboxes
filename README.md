# Awesome Sandboxes

A list of **187 sandboxes, agent VMs and compute providers for AI agents**, with isolation technology, price, free tier, GPU support and open-source status. 28 of them are open source.

- Browse and filter: [AI agent sandbox directory](https://ihatereading.in/ai-agent-sandboxes)
- Estimate your monthly bill: [sandbox cost calculator](https://ihatereading.in/ai-agent-sandboxes/cost-calculator)
- Machine-readable data: [`providers.json`](providers.json), built from one file per provider in [`api/data/providers/`](api/data/providers). Prices there carry the exact quote from the pricing page; this table is a summary and can lag behind.
- Free price API and MCP server: [`api/`](api/README.md)

Last updated: 29 December 2026. Prices change often and not every row was rechecked on that date, so confirm on the provider's own page before you buy.

## Contents

- [How to read the tables](#how-to-read-the-tables)
- [Open-source sandboxes](#open-source-sandboxes)
- [All providers](#all-providers)
- [Contributing](#contributing)

## How to read the tables

- **$/h** is the list price of a 2 vCPU / 4 GB sandbox at full use. **(active)** means only active CPU time is billed.
- **Isolation:** Firecracker, KVM, Cloud Hypervisor, libkrun and other microVMs or VMs give each sandbox its own kernel. gVisor adds a user-space kernel. Containers share the host kernel.
- **Open source:** ✅ means the runtime or platform is open source; *SDK* means only the client SDK is.
- **–** means not published, not confirmed, or needs a sign-in.

## Open-source sandboxes

| Provider | What it is | Isolation | $/h (2 vCPU, 4 GB) | Free start | GPU |
|---|---|---|---|---|---|
| [Beam](https://www.beam.cloud/pricing) | Serverless GPU inference, sandboxes and VMs on open-source Beta9 | gVisor; VM opt-in | $0.14 | $20 / month with plan | ✅ |
| [E2B](https://e2b.dev/pricing) | The AI agent cloud: an isolated machine per agent session | Firecracker | $0.166 | $100 one-time; $20k startups | ❌ |
| [Amika](https://www.amika.dev) | Shared devboxes ("rigs") for coding agents and people | VM per rig | – | – | ❌ |
| [Omnara](https://www.omnara.com) | Managed agent platform; machines via Blaxel/Freestyle | Depends on pool | – ($0 platform fee) | – | ❌ |
| [Rivet](https://rivet.dev) | agentOS light sandboxes plus long-lived Actors | V8 isolates + Wasm | – (Free, $10, $120 plans) | Free plan | ❌ |
| [OpenComputer](https://opencomputer.dev) | Persistent VMs that resize live and hibernate | KVM VM | – | – | ❌ |
| [Celesto Cloud](https://celesto.ai) | Real computers for agents on an open-source microVM core | Firecracker | – | – | ❌ |
| [AgentComputer](https://agentcomputer.ai) | Cloud computers for agents on bare-metal hosts | Firecracker | – (by usage) | – | ❌ |
| [OpenPond](https://openpond.ai) | Agent workspace with cloud sandboxes | – | – ($20 Pro incl. usage) | Free plan | ❌ |
| [Unikraft Cloud](https://unikraft.com) | Dockerfile workloads as microVMs with sub-10 ms cold starts | Custom Firecracker | – (Hobby free, $39, $199) | Hobby, no card | ❌ |
| [Codewire](https://codewire.sh/pricing) | Cloud and local Linux sandboxes for coding agents | KVM microVM; gVisor tier | $0.040 (shared VM; disk extra) | $3 credit with card | ❌ |
| [Platinum](https://www.platinum.dev/pricing) | Open-source agent cloud: sandboxes, volumes, browsers, CI | microVM | $0.108 (disk extra) | – | ❌ |
| [BoxLite Cloud](https://boxlite.ai/pricing) | Cloud for the open-source BoxLite microVM runtime | microVM | $0.158 | – | ❌ |
| [PillDrops](https://pilldrops.com/pricing) | Sandboxes and persistent workstations, self-hostable | microVM on KVM nodes | $0.166 | $5 credit, no card | ❌ |
| [SuperHQ (Nanite)](https://superhq.ai) | microVMs on bare metal that wake on request | microVM | $0.317 (active) | – | ❌ |
| [microsandbox](https://microsandbox.dev) | Local-first microVM runtime, plus a managed cloud | libkrun | Free self-host | Free cloud tier | ❌ |
| [smol machines](https://smolmachines.com) | microVMs that run the same on laptop, their cloud or your servers | libkrun | Free self-host | – | ❌ |
| [CreateOS Sandbox](https://createos.sh) | NodeOps' Firecracker sandbox server, open-sourced Dec 2026 | Firecracker | Free self-host | – | ❌ |
| [PandaStack](https://www.pandastack.ai) | Open-source Firecracker cloud: sandboxes, apps, Postgres | Firecracker | $0.173 hosted (active) | – | ❌ |
| [OpenSandbox (Alibaba)](https://github.com/opensandbox-group/OpenSandbox) | Sandbox runtime with several isolation backends | Pluggable | Free | – | ❌ |
| [NVIDIA OpenShell](https://github.com/ai-openshell/openshell) | Safe, private runtime for autonomous agents | – | Free | – | ✅ |
| [AIO Sandbox](https://github.com/agent-infra/sandbox) | All-in-one sandbox: browser, shell, files, VS Code, MCP | Container | Free | – | ❌ |
| [Cua](https://cua.ai) | Cloud and local desktops (macOS, Linux, Windows, Android) for computer-use agents | VM / container | – | – | ❌ |
| [Fence](https://github.com/fencesandbox/fence) | Container-free local sandbox that wraps any CLI agent | OS-level | Free | – | ❌ |
| [Judge0](https://github.com/judge0/judge0) | Sandboxed code execution engine, 60+ languages | Isolate + Docker | Free self-host | – | ❌ |
| [Windmill](https://www.windmill.dev) | Workflow platform with AI sandboxes | Container | Free self-host | Community edition | ❌ |
| [GKE Agent Sandbox](https://docs.cloud.google.com/kubernetes-engine) | Isolated agent Pods on your own GKE cluster; no extra fee | gVisor or microVM | GKE prices | – | ✅ |
| [Sealos DevBox](https://sealos.io) | Kubernetes dev environments that feel like a VM | Container | – | – | ❌ |

## All providers

| # | Provider | What it is | Isolation | $/h (2 vCPU, 4 GB) | $/mo always-on | Free start | GPU | Open source |
|---|---|---|---|---|---|---|---|---|
| 1 | [Upstash Box](https://upstash.com/docs/box) | Cloud computer for agents from Upstash, the serverless Redis people | Container | $0.10 per active CPU-h, RAM free | $8 (keep-alive box) | 5 CPU-h / month | ❌ | – |
| 2 | [Northflank Sandboxes](https://northflank.com/pricing) | Sandboxes inside a full Kubernetes developer platform, BYOC | Kata microVM; gVisor for GPU | $0.067 | $49 | $20 / month | ✅ | – |
| 3 | [Morph Cloud](https://cloud.morph.so) | Full VMs you can snapshot and branch with memory (Infinibranch) | VM | $0.10 (2 MCU) | $73 | 300 MCU | ❌ | – |
| 4 | [Freestyle](https://www.freestyle.sh/pricing) | Full Linux VMs for long, complex agent tasks | KVM VM | $0.132 | $96 | Free plan, 10 VMs | ❌ | – |
| 5 | [Docker Cloud Sandboxes](https://www.docker.com/products/docker-sandboxes/) | Docker's `sbx` coding-agent microVMs, local or in Docker's cloud | microVM + own Docker Engine | $0.14 | $102 | Local free; $250 promo | ❌ | – |
| 6 | [Beam](https://www.beam.cloud/pricing) | Serverless GPU inference, sandboxes and VMs on open-source Beta9 | gVisor; VM opt-in | $0.14 | $102 | $20 / month with plan | ✅ | ✅ |
| 7 | [Together Code Sandbox](https://www.together.ai) | Code sandboxes on Together AI's model cloud | VM | $0.149 | $109 | – | ❌ | – |
| 8 | [CodeSandbox SDK](https://codesandbox.io/sdk) | Dev VMs on CodeSandbox's infra (a Together AI company) | Firecracker | ~$0.15 | ~$110 | 40 VM-h / month | ❌ | – |
| 9 | [Fly.io Sprites](https://fly.io/sprites/) | Persistent Linux computers that sleep and wake on request | Firecracker | $0.164 (active) | $120 | $1 trial | ❌ | – |
| 10 | [E2B](https://e2b.dev/pricing) | The AI agent cloud: an isolated machine per agent session | Firecracker | $0.166 | $121 | $100 one-time; $20k startups | ❌ | ✅ |
| 11 | [Daytona](https://www.daytona.io/pricing) | Sandboxes for AI-generated code, Linux/Windows/macOS classes | Container; VM classes | $0.166 | $121 | $200; up to $50k startups | ✅ | – |
| 12 | [Blaxel](https://blaxel.ai/pricing) | Instant-resume microVMs; part of Baseten since Sept 2026 | Firecracker | $0.166 (active) | $121 | Up to $200 | ❌ | – |
| 13 | [Cloudflare Sandbox](https://developers.cloudflare.com/sandbox/) | Sandbox SDK driven from a Worker, on Cloudflare's network | Firecracker microVM | $0.18 (active) | $131 | Free allowance | ❌ | SDK |
| 14 | [Modal Sandboxes](https://modal.com/pricing) | Serverless AI cloud with sandboxes from Python, TS or Go | gVisor | $0.238 | $174 | $30 / month | ✅ | – |
| 15 | [Modal VM Sandboxes](https://modal.com/docs/guide/vm-sandboxes) | Modal sandboxes that run Docker in their own VM | Cloud Hypervisor | $0.238 | $174 | $30 / month | ❌ | – |
| 16 | [Vercel Sandbox](https://vercel.com/docs/vercel-sandbox/pricing) | Isolated Linux microVMs for agent-written code | Firecracker | $0.341 (active) | $249 | Hobby allowance | ❌ | SDK |
| 17 | [Railway Sandboxes](https://railway.com) | Sandboxes and Cloud Agents on Railway's app platform | VM | $0.417 (active) | $304 | – | ❌ | – |
| 18 | [Tensorlake](https://www.tensorlake.ai) | Agent infrastructure with fast-snapshot sandboxes | Firecracker; gVisor for GPU | – | – | Free tier | ✅ | – |
| 19 | [Koyeb](https://www.koyeb.com) | Serverless cloud for apps, inference and sandboxes; joining Mistral AI | Cloud Hypervisor | – | – | – | ✅ | – |
| 20 | [Deno Sandbox](https://deno.com) | Linux microVMs from the Deno team, up to 30-minute sessions | Firecracker | – | – | – | ❌ | – |
| 21 | [LangSmith Sandboxes](https://docs.langchain.com) | Isolated machines for agent code inside LangSmith | Firecracker | – | – | – | ❌ | – |
| 22 | [Agent 37](https://www.agent37.com) | One always-on sandbox per user behind one API | gVisor; VM opt-in | $0.006 | $4.76 | $5 credit; up to $10k startups | ❌ | – |
| 23 | [boat](https://boat.dev) | Full Ubuntu VMs with a 60fps desktop, Docker and `boat fork` | Full VM, own kernel | **$0.018** | $13 | 7-day trial, 25 h | ❌ | – |
| 24 | [Tangle Sandbox](https://www.tangle.tools) | Isolated Linux sandboxes from SDK, CLI or HTTPS | Container or Firecracker | from $0.04 | from $29 | – | ❌ | – |
| 25 | [Manus Cloud Computer](https://help.manus.im) | Always-on Ubuntu server inside the Manus agent app | VM | – | $30 (2 vCPU, 4 GB) | – | ❌ | – |
| 26 | [Mosaic Sandbox](https://sandbox.mosaicos.com) | Execution API for agents; $0 while hibernated, $0 egress | Firecracker | $0.05 | $37 | – | ❌ | – |
| 27 | [Prime Intellect Sandboxes](https://docs.primeintellect.ai) | Sandboxes in an open AI training and inference stack | microVM | $0.09 (launch rate) | $66 | – | ✅ | – |
| 28 | [exe.dev](https://exe.dev) | Linux VMs over SSH and HTTPS; buy a CPU/RAM pool | Cloud Hypervisor | $0.105 | $77 | – | ❌ | – |
| 29 | [Novita Agent Sandbox](https://novita.ai) | AI cloud with model APIs, GPUs and an agent sandbox | Firecracker | $0.117 | $85 | $100 promo credit | ✅ | – |
| 30 | [orkestr](https://orkestr.eu) | EU hosting with pay-as-you-go agent sandboxes | VM | €0.15 | €110 | – | ❌ | – |
| 31 | [Thunder Compute](https://www.thundercompute.com/pricing) | GPU cloud for agents; non-preemptible GPU sandboxes | – | $0.166 CPU; H100 $2.95 | $121 | – | ✅ | – |
| 32 | [Islo](https://islo.dev) | Agent sandbox and coding-agent factory from Incredibuild | microVM | $0.30 | $219 | – | ❌ | – |
| 33 | [Superserve](https://superserve.ai) | VMs for long-horizon agents that pause with memory and fork | Firecracker | – ($20/mo plan incl. usage) | – | Trial credit | ❌ | SDK |
| 34 | [Instabox](https://instabox.sh) | A Linux machine in the cloud for each AI agent | Firecracker | – (from $20/mo + usage) | – | Free plan, 1 machine | ❌ | – |
| 35 | [Runta](https://runta.com) | Governed execution layer of isolated "runtimes" for agents | VM | – (prepaid) | – | $50 credit | ❌ | – |
| 36 | [machine0](https://machine0.io) | Persistent cloud VMs for long-running agents, CLI/SDK/MCP | VM | – (per minute, prepaid) | – | $5 min top-up | ❌ | – |
| 37 | [Dedalus Labs](https://www.dedaluslabs.ai) | Dedalus Machines: persistent Linux VMs for agents | VM, own kernel | – | – | $20 credit + 50 h / month | ❌ | – |
| 38 | [Runtime](https://withruntime.com) | Agent cloud of Linux microVMs via API, CLI, MCP, SDK | Firecracker | – (active CPU + RAM) | – | 100 free hours (1 GB) | ❌ | – |
| 39 | [Shardflux](https://shardflux.dev) | Serverless VMs that park when idle and wake on call | Firecracker | – (plans $9–$299) | from $9 | 7-day trial | ❌ | – |
| 40 | [Sail](https://sailresearch.com) | Sailboxes: persistent VMs; sleeping time is free | Firecracker | – (used CPU/RAM only) | – | – | ❌ | – |
| 41 | [zipbox](https://zipbox.ai) | Cloud computer for your agent, with inbox and wallets | Firecracker | – (per second, prepaid) | – | – | ❌ | – |
| 42 | [Click](https://www.useclick.ai) | Managed Agents API: sandbox, browser and search per session | Managed | – | – | Start free | ❌ | – |
| 43 | [Replicas](https://replicas.dev) | Runs Claude Code, Codex, Cursor in cloud workspaces | VM (on E2B/Tensorlake) | – (from $50/mo) | – | – | ✅ | – |
| 44 | [Amika](https://www.amika.dev) | Shared devboxes ("rigs") for coding agents and people | VM per rig | – | – | – | ❌ | ✅ |
| 45 | [Prized](https://prized.dev) | Cloud dev box that syncs with your laptop | EC2 VM; Firecracker sandboxes | – (from $10/mo) | – | $30 free | ✅ | – |
| 46 | [Omnara](https://www.omnara.com) | Managed agent platform; machines via Blaxel/Freestyle | Depends on pool | – ($0 platform fee) | – | – | ❌ | ✅ |
| 47 | [Capy](https://capy.ai) | Hosted AI software engineer with parallel coding agents | Firecracker | – (from $20/mo) | – | – | ❌ | – |
| 48 | [Ellipsis](https://www.ellipsis.dev) | Cloud platform that builds and runs coding agents for you | VM per session | – | – | – | ❌ | – |
| 49 | [Rivet](https://rivet.dev) | agentOS light sandboxes plus long-lived Actors | V8 isolates + Wasm | – (Free, $10, $120 plans) | – | Free plan | ❌ | ✅ |
| 50 | [OpenComputer](https://opencomputer.dev) | Persistent VMs that resize live and hibernate | KVM VM | – | – | – | ❌ | ✅ |
| 51 | [InstaVM](https://instavm.io) | Instant microVM computers per agent or session | Firecracker | – | – | – | ❌ | – |
| 52 | [Isorun](https://isorun.ai) | Agentic runtime: a microVM per agent session | KVM microVM | – | – | – | ❌ | – |
| 53 | [tama](https://tama.computer) | Linux machines with optional GPUs, per running second | Linux VM | – | – | – | ✅ | – |
| 54 | [Collimate](https://collimate.ai) | Managed Firecracker cloud with live fork of running sandboxes | Firecracker | – | – | Demo plan free | ❌ | – |
| 55 | [Lizard](https://lizard.build) | Apps, databases, CI runners and agent sandboxes | Firecracker | – (from $19/mo) | – | – | ❌ | – |
| 56 | [boxd](https://boxd.sh) | Persistent cloud VMs over SSH and HTTPS (EU) | KVM microVM | – | – | – | ❌ | – |
| 57 | [shellbox](https://shellbox.dev) | Instant Linux boxes over SSH; your SSH key is your account | Firecracker / Cloud Hypervisor | – | – | – | ❌ | – |
| 58 | [Celesto Cloud](https://celesto.ai) | Real computers for agents on an open-source microVM core | Firecracker | – | – | – | ❌ | ✅ |
| 59 | [StateSet Sandbox](https://sandbox.stateset.app) | An isolated Kubernetes pod per agent run | gVisor; Kata opt-in | – | – | – | ❌ | – |
| 60 | [Arker](https://arker.ai) | Fast-starting durable VMs on its own hypervisor | VM | – (sign-in) | – | None | ❌ | – |
| 61 | [Solari](https://getsolari.com) | Stealth browsers, desktops and code sandboxes, one key | microVM | – (Free, $20, $200 plans) | – | Free plan | ❌ | – |
| 62 | [MIOSA](https://miosa.ai) | Sandboxes, cloud desktops and deployments in one platform | microVM | – | – | – | ❌ | – |
| 63 | [AgentComputer](https://agentcomputer.ai) | Cloud computers for agents on bare-metal hosts | Firecracker | – (by usage) | – | – | ❌ | ✅ |
| 64 | [Leap0](https://leap0.dev) | Sandbox cloud: a small Linux VM per code run | Firecracker | – | – | – | ❌ | – |
| 65 | [Kedge](https://kedge.dev) | Global app platform with sandboxes and agent workspaces | VM, own kernel | – | – | – | ❌ | – |
| 66 | [Tenki](https://tenki.cloud) | CI runners, AI code review and disposable agent VMs | VM, own kernel | – | – | – | ❌ | – |
| 67 | [Baponi](https://baponi.ai) | Code execution API: send code, get output | nsjail (no hypervisor) | – | – | – | ❌ | – |
| 68 | [Buddy Sandboxes](https://buddy.works) | Long-lived Linux machines from a CI/CD platform | VM-like | – (Free, $29, $299) | – | $1 / month credit | ❌ | – |
| 69 | [OmniRun](https://omnirun.io) | A Firecracker microVM per agent session (EU) | Firecracker | – (per team) | – | – | ❌ | – |
| 70 | [Sandbox0](https://sandbox0.ai) | Long-running sandboxes with a durable disk, wake on request | gVisor | – | – | – | ❌ | – |
| 71 | [Orgo](https://www.orgo.ai) | Cloud desktops for agents that keep running after you log off | VM + desktop | – (from $29/mo) | – | $5 credit | ❌ | – |
| 72 | [Sandbox as a Service](https://sandbox-as-a-service.com) | Small German service renting disposable Linux VMs | Dedicated VM | – (per second) | – | $5, no card | ❌ | – |
| 73 | [Archil](https://archil.com) | Sandboxes and durable disks that sync to your S3 bucket | Firecracker | – | – | – | ❌ | – |
| 74 | [OpenPond](https://openpond.ai) | Agent workspace with cloud sandboxes | – | – ($20 Pro incl. usage) | – | Free plan | ❌ | ✅ |
| 75 | [Unikraft Cloud](https://unikraft.com) | Dockerfile workloads as microVMs with sub-10 ms cold starts | Custom Firecracker | – (Hobby free, $39, $199) | – | Hobby, no card | ❌ | ✅ |
| 76 | [HopX](https://hopx.ai) | Managed Firecracker sandboxes from Bunnyshell | Firecracker | – | – | – | ❌ | – |
| 77 | [Depot](https://depot.dev) | Fast Docker builds plus an agent sandbox product | – | – | – | – | ❌ | – |
| 78 | [Coasty](https://coasty.ai) | Computer-use API and environments for AI labs | – | – | – | – | ❌ | – |
| 79 | [Archal](https://archal.ai) | Testing sandboxes that simulate the SaaS APIs an agent calls | – | – | – | – | ❌ | – |
| 80 | [OpenReward](https://docs.openreward.ai) | 430+ RL environments to train and evaluate agents | Container | – | – | – | ❌ | – |
| 81 | [Codewire](https://codewire.sh/pricing) | Cloud and local Linux sandboxes for coding agents | KVM microVM; gVisor tier | $0.040 (shared VM; disk extra) | $29 | $3 credit with card | ❌ | ✅ |
| 82 | [Chalk Compute](https://chalk.ai/pricing) | Sandboxes and containers in your own cloud account | gVisor | $0.082 (preemptible; $0.245 non-preemptible) | $60 | – | ✅ | – |
| 83 | [Quiet Robot](https://www.quietrobot.ai/pricing) | Cloud computers for agents and fast CI runners | – | $0.09 (shared CPU) | $66 | $1 once, no card | ❌ | – |
| 84 | [Oblien](https://oblien.com/pricing) | Linux VMs for agents from one prepaid resource pool | VM | $0.092 (active) | $67 | – | ❌ | – |
| 85 | [Amazon WorkSpaces for AI agents](https://aws.amazon.com/workspaces/applications/pricing/) | Managed Windows desktops that AI agents can operate | VM | $0.10 (Windows; + $6.42 per user / month) | $73 | – | ❌ | – |
| 86 | [Cloudish](https://www.cloudish.ai) | Hosting where agents deploy and run containers | Container | $0.101 | $74 | Small free credit | ❌ | – |
| 87 | [Platinum](https://www.platinum.dev/pricing) | Open-source agent cloud: sandboxes, volumes, browsers, CI | microVM | $0.108 (disk extra) | $79 | – | ❌ | ✅ |
| 88 | [Keln Sandboxes](https://keln.ai/sandboxes) | Linux machines for agents, with desktop sandboxes | microVM | $0.11 | $80 | – | ❌ | – |
| 89 | [Mandala Computer](https://mandala.computer/pricing) | Desktop computers for agents with a live view | VM, own kernel | $0.12 | $88 | – | ❌ | – |
| 90 | [Vers](https://vers.sh/pricing) | Branchable VMs you can fork in bulk, free while asleep | Cloud Hypervisor microVM | $0.12 | $88 | $105 credit ($100 needs a card) | ❌ | – |
| 91 | [TestMu Embody](https://www.testmuai.com/support/docs/embody-credits-plans/) | Desktops, browsers, emulators and real phones for agents | VM | $0.12 (Linux desktop) | $88 | 500 credits once | ❌ | – |
| 92 | [Anona Compute](https://blogs.anonalabs.com/ai-agent-sandbox-pricing) | A microVM for every AI agent | microVM | $0.12 | $88 | One-time free credit | ❌ | – |
| 93 | [Inngest Sandboxes](https://www.inngest.com/pricing) | Sandboxes inside the Inngest durable workflow platform | – | $0.122 | $89 | Free plan | ❌ | SDK |
| 94 | [Gravix Layer](https://gravixlayer.com/pricing) | Sandboxes, browsers and agent computers | microVM | $0.126 | $92 | $250 credit, no card | ❌ | – |
| 95 | [WBX Sandbox](https://sandbox.wbx.cz/pricing) | EU sandboxes and jobs for agents, with flat plans | microVM | $0.128 (excl. VAT) | $93 | Welcome credit, no card | ❌ | – |
| 96 | [EQVPS Sandboxes](https://eqvps.com/en/sandboxes) | Firecracker sandboxes sharing one balance with VPS | Firecracker | $0.132 | $96 | – | ❌ | – |
| 97 | [BlazeBox](https://blazebox.ai/pricing) | Hosted sandboxes on the open OpenSandbox API | microVM | $0.149 | $109 | – | ❌ | SDK |
| 98 | [Hyperbrowser Sandboxes](https://www.hyperbrowser.ai/sandboxes) | Sandboxes next to Hyperbrowser's cloud browsers | – | $0.15 | $110 | 5,000 credits | ❌ | – |
| 99 | [floo](https://getfloo.com/pricing) | App hosting plus Agent Computers on one credit balance | – | $0.15 | $110 | 7-day Pro trial (card) | ❌ | – |
| 100 | [BoxLite Cloud](https://boxlite.ai/pricing) | Cloud for the open-source BoxLite microVM runtime | microVM | $0.158 | $116 | – | ❌ | ✅ |
| 101 | [Cloud Run sandboxes](https://docs.cloud.google.com/run/docs/code-execution) | Code sandboxes inside a Cloud Run service (preview) | Container | $0.158 (instance-based rate) | $116 | Cloud Run free tier | ❌ | – |
| 102 | [Burrowbox](https://burrowbox.dev) | Small Linux desktops that keep browser logins | – | $0.16 (2 vCPU, 8 GB) | $117 | $1 credit with card | ❌ | – |
| 103 | [Capsulate](https://capsulate.dev/pricing) | Full Linux cloud computers, desktop or headless | VM, own kernel | $0.16 | $117 | $1 credit, no card | ❌ | – |
| 104 | [PillDrops](https://pilldrops.com/pricing) | Sandboxes and persistent workstations, self-hostable | microVM on KVM nodes | $0.166 | $121 | $5 credit, no card | ❌ | ✅ |
| 105 | [Promigence](https://www.promigence.ai/pricing) | Fast sandboxes for coding agents, CI and RL rollouts | – | $0.166 | $121 | $10 credit, no card | ❌ | – |
| 106 | [GBOX](https://docs.gbox.ai/pricing) | Android, browser, desktop and Linux boxes for agents | – | $0.166 (Linux box) | $121 | $100 credit | ❌ | – |
| 107 | [Google Cloud Workstations](https://cloud.google.com/workstations/pricing) | Managed developer workstations on Google Cloud | VM | $0.167 (2 vCPU, 8 GB; + $0.20/h cluster fee) | $122 | – | ✅ | – |
| 108 | [Unsandbox](https://unsandbox.com/pricing) | Code execution, shells and services over one API | Container | $0.18 | $131 | Free tier, no card | ❌ | – |
| 109 | [Epho](https://epho.io) | Short-lived sandboxes that run coding agents | – | $0.194 | $142 | $10 credit | ❌ | – |
| 110 | [box by Simular](https://box.simular.ai) | A desktop computer for your agent that sleeps when idle | – | $0.20 (smallest size 4 vCPU, 8 GB) | $146 | 3,000 credits | ❌ | – |
| 111 | [Watasu Sandboxes](https://docs.watasu.io/sandboxes/billing/) | Sandboxes on a European app platform | – | €0.202 | €147 | Free Basic plan | ❌ | – |
| 112 | [Avrea Sandboxes](https://avrea.com/pricing) | Dev sandboxes on the same hardware as CI runners | VM | $0.24 (2 vCPU, 8 GB) | $175 | $12 / month credit | ❌ | – |
| 113 | [Buildfunctions](https://www.buildfunctions.com/pricing) | Serverless functions and CPU / GPU sandboxes | VM, own kernel | $0.24 (billed by memory) | $175 | $5 / month | ✅ | – |
| 114 | [Microsoft Foundry hosted agents](https://azure.microsoft.com/en-us/pricing/details/foundry-agent-service/) | Container-hosted agents in Azure AI Foundry | Container per agent | $0.246 | $180 | Azure credits | ❌ | – |
| 115 | [Naive](https://usenaive.ai/docs/pricing) | Company-running agent platform with cloud computers | – | $0.248 (needs $20+/month plan) | $181 | – | ❌ | – |
| 116 | [Shelter41](https://shelter41.com/pricing) | Persistent cloud computers for coding agents | – | $0.25 | $182 | $3 credit once | ❌ | – |
| 117 | [Bitrise Remote Dev Environments](https://bitrise.io/platform/remote-dev-environments) | Linux and macOS VMs for agents and mobile developers | VM | $0.264 (up to 4 vCPU, 16 GB) | $193 | Free trial | ❌ | – |
| 118 | [Render Sandboxes](https://render.com/docs/sandboxes-limits) | Isolated environments on Render (public beta) | – | $0.316 (active) | $231 | – | ❌ | – |
| 119 | [SuperHQ (Nanite)](https://superhq.ai) | microVMs on bare metal that wake on request | microVM | $0.317 (active) | $231 | – | ❌ | ✅ |
| 120 | [Sendblue Sandboxes](https://docs.sendblue.com/sandboxes/) | Linux sandboxes your agent controls, set up by text | Container | $0.33 (2 vCPU, 8 GB; sleeping is free) | $241 | $100 one-time | ❌ | – |
| 121 | [CoreWeave Sandboxes](https://www.coreweave.com/forge-pricing/inference-agents) | Sandboxes on CoreWeave; GPU in private preview | – | $0.341 | $249 | – | ✅ | – |
| 122 | [BoxCompute](https://boxcompute.ai/pricing/) | Always-available VMs with a built-in agent | VM | $0.40 (XL size) | $292 | $5 credit, 14 days | ❌ | – |
| 123 | [Linear Code](https://linear.app/docs/ai-credits) | Sandbox runtime for Linear's cloud coding agent | – | $0.75 (2 vCPU, 16 GB; 5-min steps) | $548 | – | ❌ | – |
| 124 | [offstage](https://offstage.cloud) | Mac sandboxes and GitHub Actions runners | – | $1.10 (Mac Studio) | $803 | No card to start | ❌ | – |
| 125 | [Mastra Platform](https://mastra.ai/pricing) | Serverless agent projects and sandboxes from Mastra | – | $1.50 (beyond plan allowance) | $1,095 | Free plan | ❌ | SDK |
| 126 | [Apify AI Code Sandbox](https://apify.com/apify/ai-code-sandbox) | Code sandbox Actor on Apify | Container | $1.60 (2 cores, 8 GB) | $1,168 | $5 / month | ❌ | – |
| 127 | [BlockRun Modal Sandbox](https://raw.githubusercontent.com/blockrunai/blockrun-mcp/main/skills/modal/SKILL.md) | Modal sandboxes paid per call in USDC, no account | gVisor (Modal) | – ($0.011 per 5 min at 1 vCPU, 1 GB) | – | – | ✅ | – |
| 128 | [VoidRun](https://void-run.com/pricing) | Usage-metered sandboxes for code and agents | – | – (per compute unit; vCPU size not stated) | – | Free credits, no card | ❌ | – |
| 129 | [Genspark SB-Box](https://www.genspark.ai/sb-box/docs) | Sandbox VMs billed from Genspark credits | VM, own kernel | – (82 credits / h; paid plan) | – | – | ❌ | – |
| 130 | [GMI Cloud Agentbox](https://docs.gmicloud.ai/agentbox-marketplace/overview) | Agent sandboxes on GMI's GPU cloud | – | – (rate shown at launch) | – | – | ❌ | – |
| 131 | [Quave ONE](https://quave.one/pricing) | gVisor sandboxes inside an app platform | gVisor | – (3x zCloud rate + licence) | – | – | ❌ | – |
| 132 | [Sandbox Router](https://www.sandboxrouter.com/pricing) | One API that routes sandbox creates to 30 providers | Depends on provider | – (each provider's price) | – | $5 credit | ❌ | – |
| 133 | [AGNT Sandbox](https://agnt.gg/pricing) | Local-first agent app with a hosted instance | – | – ($29/month hosted instance) | – | Free local app | ❌ | – |
| 134 | [microsandbox](https://microsandbox.dev) | Local-first microVM runtime, plus a managed cloud | libkrun | Free self-host | – | Free cloud tier | ❌ | ✅ |
| 135 | [smol machines](https://smolmachines.com) | microVMs that run the same on laptop, their cloud or your servers | libkrun | Free self-host | – | – | ❌ | ✅ |
| 136 | [CreateOS Sandbox](https://createos.sh) | NodeOps' Firecracker sandbox server, open-sourced Dec 2026 | Firecracker | Free self-host | – | – | ❌ | ✅ |
| 137 | [PandaStack](https://www.pandastack.ai) | Open-source Firecracker cloud: sandboxes, apps, Postgres | Firecracker | $0.173 hosted (active) | $126 | – | ❌ | ✅ |
| 138 | [OpenSandbox (Alibaba)](https://github.com/opensandbox-group/OpenSandbox) | Sandbox runtime with several isolation backends | Pluggable | Free | – | – | ❌ | ✅ |
| 139 | [NVIDIA OpenShell](https://github.com/ai-openshell/openshell) | Safe, private runtime for autonomous agents | – | Free | – | – | ✅ | ✅ |
| 140 | [AIO Sandbox](https://github.com/agent-infra/sandbox) | All-in-one sandbox: browser, shell, files, VS Code, MCP | Container | Free | – | – | ❌ | ✅ |
| 141 | [Cua](https://cua.ai) | Cloud and local desktops (macOS, Linux, Windows, Android) for computer-use agents | VM / container | – | – | – | ❌ | ✅ |
| 142 | [Fence](https://github.com/fencesandbox/fence) | Container-free local sandbox that wraps any CLI agent | OS-level | Free | – | – | ❌ | ✅ |
| 143 | [Judge0](https://github.com/judge0/judge0) | Sandboxed code execution engine, 60+ languages | Isolate + Docker | Free self-host | – | – | ❌ | ✅ |
| 144 | [Windmill](https://www.windmill.dev) | Workflow platform with AI sandboxes | Container | Free self-host | – | Community edition | ❌ | ✅ |
| 145 | [WebContainers](https://webcontainers.io) | Node.js runtime inside the browser tab | Browser / Wasm | – | – | – | ❌ | – |
| 146 | [Claude Managed Agents](https://platform.claude.com) | Anthropic's ready-made agent harness with a cloud sandbox | Container per session | $0.08 per session-hour + tokens | $58 + tokens | – | ❌ | – |
| 147 | [DigitalOcean Harness Runtime](https://www.digitalocean.com/pricing/harness-runtime) | Managed microVM sandboxes with Chromium; runs Claude Code, Codex | Firecracker | $0.126 (active) | $92 | – | ❌ | – |
| 148 | [DigitalOcean MicroVMs](https://www.digitalocean.com/products/microvms) | Your container image in its own microVM; pauses when idle | microVM | – | – | – | ❌ | – |
| 149 | [Google Agent Runtime](https://docs.cloud.google.com) | Agent hosting in Gemini Enterprise Agent Platform | gVisor | $0.206 | $150 | GCP credits | ❌ | – |
| 150 | [AWS Bedrock AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/) | Runtime, Code Interpreter and Browser for AWS agents | microVM per session | $0.217 (active) | $158 | AWS free tier | ❌ | – |
| 151 | [AWS Lambda MicroVMs](https://docs.aws.amazon.com/lambda/) | Serverless microVM per tenant or session (June 2026) | Firecracker | – | – | AWS free tier | ❌ | – |
| 152 | [Google Agent Platform Sandbox](https://docs.cloud.google.com) | Shell and Computer Use sandboxes on Google Cloud | Container | – | – | GCP credits | ❌ | – |
| 153 | [GKE Agent Sandbox](https://docs.cloud.google.com/kubernetes-engine) | Isolated agent Pods on your own GKE cluster; no extra fee | gVisor or microVM | GKE prices | – | – | ✅ | ✅ |
| 154 | [Azure Container Apps Sandboxes](https://learn.microsoft.com/azure/container-apps/) | microVMs you create, suspend and resume via SDK | microVM | – | – | Azure credits | ❌ | – |
| 155 | [OpenAI Containers](https://developers.openai.com) | Code Interpreter, Hosted Shell and Agents API sandboxes | VM | per minute + tokens | – | – | ❌ | – |
| 156 | [GitHub Copilot cloud sandboxes](https://docs.github.com/copilot) | Copilot sessions in a GitHub-hosted Linux environment | – | Included in plan | – | Plan minutes | ❌ | – |
| 157 | [Alibaba Cloud Agent Sandbox](https://www.alibabacloud.com) | Function Compute-based sandbox service for agents | microVM | – | – | – | ❌ | – |
| 158 | [Alibaba Cloud AgentBay](https://www.alibabacloud.com) | Browsers, desktops, Android and code environments, one SDK | VM | – ($0, $149, $225 plans) | – | Basic $0 | ❌ | – |
| 159 | [Volcano Engine AgentKit](https://www.volcengine.com) | ByteDance cloud's agent platform with a sandbox tool | Container | – (CNY) | – | – | ❌ | – |
| 160 | [Tencent Cloud Agent Runtime](https://cloud.tencent.com) | Serverless sandbox service for agents (Cube sandbox) | Own kernel | – | – | – | ❌ | – |
| 161 | [Huawei Cloud AgentArts](https://www.huaweicloud.com) | Build, host and evaluate agents (China) | microVM | – | – | – | ❌ | – |
| 162 | [UCloud Agent Sandbox](https://astraflow.ucloud.cn) | Sandboxes restored from memory snapshots (China) | Own kernel | – | – | – | ❌ | – |
| 163 | [PPIO Agent Sandbox](https://ppio.com) | Chinese AI cloud's Firecracker agent sandbox | Firecracker | – | – | – | ✅ | – |
| 164 | [Sealos DevBox](https://sealos.io) | Kubernetes dev environments that feel like a VM | Container | – | $34 (2 vCPU, 2 GB) | – | ❌ | ✅ |
| 165 | [Amp Orbs](https://ampcode.com) | Machines where the Amp coding agent works (on E2B) | Firecracker | – | – | Hobby free | ❌ | – |
| 166 | [Namespace](https://namespace.so) | CI runners, build caches and Devboxes on own hardware | microVM | – | – | – | ❌ | – |
| 167 | [Ona (ex-Gitpod)](https://ona.com) | Dev environments and background agents; now part of OpenAI | VM per task | – | – | – | ❌ | – |
| 168 | [Zo Computer](https://www.zo.computer) | Personal Linux server with an AI assistant | – | – | – | – | ❌ | – |
| 169 | [boxes.dev](https://boxes.dev) | A devbox per coding agent, managed from desktop or phone | – | – (per seat) | – | Trial | ❌ | – |
| 170 | [GitHub Codespaces](https://github.com/features/codespaces) | Ready-to-code Linux machine per repo | Container on own VM | – | – | Free monthly hours | ❌ | – |
| 171 | [Diploi](https://diploi.com) | Always-on dev, staging and prod environments on Kubernetes | Container | – | – | – | ❌ | – |
| 172 | [Tencent Cloud Studio](https://cloud.tencent.com) | Browser IDE workspaces with Docker | Container | – | – | 20 free hours | ✅ | – |
| 173 | [StarSling](https://starsling.dev) | AI-native GitHub Actions runners | microVM / container | – | – | – | ❌ | – |
| 174 | [Lightning AI](https://lightning.ai) | Studios for coding, training and deploying models | Isolated | – | – | Free credits | ✅ | – |
| 175 | [Datalayer](https://datalayer.ai) | Agent apps for data analysis on Jupyter | Container | – | – | – | ✅ | – |
| 176 | [RunPod](https://www.runpod.io/pricing) | GPU pods and serverless endpoints | Container | H100 $4.39 | – | – | ✅ | – |
| 177 | [Verda](https://verda.com) | Full-stack European AI cloud | – | – | – | – | ✅ | – |
| 178 | [Nebius](https://nebius.com) | AI cloud with GPU clusters | – | – | – | – | ✅ | – |
| 179 | [Jarvislabs](https://jarvislabs.ai) | On-demand GPU instances | – | – | – | – | ✅ | – |
| 180 | [Cerebrium](https://www.cerebrium.ai) | Serverless GPU inference | – | – | – | – | ✅ | – |
| 181 | [Crusoe](https://crusoe.ai) | AI cloud with GPU clusters | – | – | – | – | ✅ | – |
| 182 | [Paperspace](https://www.paperspace.com) | GPU VMs and notebooks (DigitalOcean) | – | – | – | – | ✅ | – |
| 183 | [Replicate](https://replicate.com) | Run models through an API | – | – | – | – | ✅ | – |
| 184 | [SF Compute](https://sfcompute.com) | Market for short-term GPU cluster time | – | – | – | – | ✅ | – |
| 185 | [Hyperstack](https://www.hyperstack.cloud) | GPU cloud | – | – | – | – | ✅ | – |
| 186 | [Baseten](https://www.baseten.co) | Inference platform; owns Blaxel | – | – | – | – | ✅ | – |
| 187 | [OVHcloud GPU](https://www.ovhcloud.com) | European GPU instances | – | – | – | – | ✅ | – |

## Contributing

Missing a provider or spotted a wrong price? See [CONTRIBUTING.md](CONTRIBUTING.md).
