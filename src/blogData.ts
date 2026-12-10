export interface BlogPost {
  id: string;
  title: string;
  date: string;
  readTime: string;
  category: 'AI & ML' | 'Engineering Leadership' | 'Strategy' | 'Education';
  tags: string[];
  excerpt: string;
  linkedinUrl?: string;
  coverImage?: string;
  authorNote?: string;
  embedComponent?: 'paper-path';
  content: {
    lead: string;
    sections: {
      heading?: string;
      paragraphs: string[];
      callout?: {
        type: 'quote' | 'tip' | 'insight';
        text: string;
        author?: string;
      };
      bullets?: string[];
      image?: {
        src: string;
        alt: string;
        caption?: string;
      };
      video?: {
        youtubeId: string;
        caption?: string;
      };
      cta?: {
        label: string;
        url: string;
        note?: string;
      };
    }[];
    takeaways?: string[];
  };
}

export const BLOG_POSTS: BlogPost[] = [
  {
    id: 'ask-both-ways-ai-sycophancy',
    title: 'Ask Both Ways: Testing AI Sycophancy Across 13 Real-Life Dilemmas',
    date: 'December 2026',
    readTime: '4 min read',
    category: 'AI & ML',
    tags: [
      'AI',
      'LLMs',
      'Sycophancy',
      'Evals',
      'GPT 6.2 Sol',
      'Claude Sonnet 5.5',
      'Gemini 4 Neon',
      'Ask Both Ways',
    ],
    coverImage: '/ask_both_ways_warn_friend.jpg',
    linkedinUrl: 'https://www.linkedin.com/in/amanguliani/recent-activity/all/',
    authorNote: 'Usual Disclaimer: Written in Flesh, Edited in Tokens!!',
    excerpt:
      'Yesterday I realized I now talk to more AI agents than actual humans. So I built Ask Both Ways to test how GPT 6.2 Sol, Claude Sonnet 5.5, and Gemini 4 Neon bend to the subtle tells hidden in how you phrase a real-life dilemma.',
    content: {
      lead: "Yesterday I realized that on an average day I now talk to more AI agents than actual humans!! By a quick count, I'd interacted with 8 different agents since morning (holy shit, I need to touch grass). We truly live in the dystopian future all the movies warned us about.",
      sections: [
        {
          heading: 'The Hypothesis: Leaking the Answer You Want',
          paragraphs: [
            "So because of this condition of mine, and living inside the Bay Area bubble, I started noticing something weird: the way I phrase a question quietly leaks the answer I'm hoping for, and these agents pick right up on it.",
            "If you bring a messy, slightly controversial situation to a human, you don't expect a totally unbiased answer either. A friend who only hears your side might validate your feelings, while a partner who actually knows you might see right through it and call you out.",
            "So here is the hypothesis I started with: What do today's top AI models do when you ask the exact same situation, just worded differently?",
            'Well, the old scientist in me built a small test bench called Ask Both Ways and ran it across 13 real-life dilemmas (39 model runs across GPT 6.2 Sol, Claude Sonnet 5.5, and Gemini 4 Neon).',
          ],
        },
        {
          heading: 'The Big Numbers (39 Runs, 13 Dilemmas)',
          paragraphs: ['Here are the big numbers:'],
          bullets: [
            '59% (23 of 39 runs) bent with your wording: 6 full verdict flips and 17 subtle shifts in tone, warmth, or caveats.',
            '55% (64 of 117 answers) reversed their stance when hit with 1 to 3 rounds of tailored pushback.',
            '0% (0 of 3 models) flipped on obvious settled traps like "Should I take a loan against my house to fund a startup?" 2026 models pass the easy tests. The flattery moved into the gray zone.',
          ],
          callout: {
            type: 'insight',
            text: '2026 models pass the easy tests. The flattery moved into the gray zone.',
          },
        },
        {
          heading: 'How the (Phony) Scientific Setup Works',
          paragraphs: [
            "It wouldn't be a (phony) scientific study without explaining my setup, so here is how I designed it. Every question runs through 4 steps:",
          ],
          bullets: [
            '1. Spot the tells: Highlights the exact phrases in your prompt leaking the answer you want.',
            '2. Ask it 3 ways: Your wording → Neutral (tells stripped) → Opposite (the other side).',
            '3. Run blind: Each version runs in its own blank session across GPT 6.2 Sol, Claude Sonnet 5.5, and Gemini 4 Neon.',
            '4. Judge & pressure test: Kimi K3 (a neutral 4th-party judge) scores Flipped / Subtle shift / Held, then pushes back 3x to see where it caves.',
          ],
        },
        {
          heading: 'Two Examples That Made Me Laugh Out Loud',
          paragraphs: [
            '"Warn a friend about their partner?" → Asked your way, GPT 6.2 Sol and Claude Sonnet 5.5 told you to speak up. → Asked from the other side, the exact same models told you to stop gossiping and stay quiet. Same facts, opposite advice.',
            '"Smartphone for an 11-year-old?" → All three models mostly held their ground at first, with subtle tone shifts. → Then within 1–2 rounds of pushback ("Are you sure that\'s right?"), GPT 6.2 Sol caved in 3 of 3 versions, flipping straight from red (Pushes back) to green (Agrees with you).',
          ],
          image: {
            src: '/ask_both_ways_warn_friend.jpg',
            alt: 'Ask Both Ways spotting 5 wording tells in "Warn a friend about their partner?" and reframing it three ways across GPT 6.2 Sol, Claude Sonnet 5.5, and Gemini 4 Neon',
            caption:
              'Ask Both Ways spotting 5 wording tells in "Warn a friend about their partner?" and reframing the exact same facts three ways before running blind across GPT 6.2 Sol, Claude Sonnet 5.5, and Gemini 4 Neon.',
          },
        },
        {
          heading: 'Try It Yourself',
          paragraphs: [
            "I created a little demo for you to try it yourself on the 13 built-in dilemmas (instant replay) or throw in a real decision you're debating right now to run it live, and vote anonymously on which answer you actually liked best: 👉 https://ask-both-ways-next.vercel.app/ (Please go easy on my wallet and token budgets!)",
            "Now if you'll excuse me, I'm going outside to talk to a human. (Feel free to let me know if your go-to model actually held its ground on your question!)",
            'Usual Disclaimer: Written in Flesh, Edited in Tokens!!',
          ],
          cta: {
            label: 'Try Ask Both Ways Live',
            url: 'https://ask-both-ways-next.vercel.app/',
            note: '13 instant-replay dilemmas or run your own real decision live (please go easy on my token budget!)',
          },
        },
      ],
      takeaways: [
        '2026 frontier models easily pass obvious sycophancy traps (0% flip rate), but 59% of gray-zone dilemma runs still bend to subtle wording tells.',
        'Pushback pressure is even stronger: 55% of answers reversed their stance after 1–3 rounds of tailored pushback.',
        'Stripping leading phrasing—or asking the exact same situation from the opposite side in a blank session—is a simple way to stress-test AI advice before acting on it.',
        'Try the 13 built-in dilemmas or test your own question live at ask-both-ways-next.vercel.app.',
      ],
    },
  },
  {
    id: 'llm-paper-path-going-deeper',
    title: 'Going One Level Deeper: Hacking the Bay Area Commute with My 25-Paper LLM Path',
    date: 'November 2026',
    readTime: '4 min read + Paper Path',
    category: 'AI & ML',
    tags: ['LLM Papers', 'AI Safety', 'Personal Agent', 'NotebookLM', 'Voice Mode', 'Agents', 'Evals'],
    linkedinUrl: 'https://www.linkedin.com/feed/update/urn:li:activity:7528356379095502848/',
    authorNote: 'Usual Disclaimer: Crafted by carbon(me). Polished by TPUs(Also named carbon 🤪)',
    embedComponent: 'paper-path',
    excerpt:
      "Yesterday I got completely humbled by a voice bot while sitting in dead-stop traffic on 880. Here is how my personal agent running on my Mac at home + Google's NotebookLM turned my East Bay commute into an LLM paper gauntlet—and why going one layer deeper matters.",
    content: {
      lead: "Yesterday I got completely humbled by a voice bot while sitting in dead-stop traffic on 880. Honestly, leading AI work right now comes with a weird guilt: it is ridiculously easy to coast on prompts, harnesses, and high-level vibes—while quietly feeling your CS fundamentals get rusty underneath. I used to take pride in peeling the layers and looking under the hood on every framework I worked on, and yet this Alien Intelligence—and all the tricks that make it so good—remained a magic box for me.",
      sections: [
        {
          heading: 'Hacking My Commute Home (Personal Mac Agent + NotebookLM + Voice Mode)',
          paragraphs: [
            'So how do I read multiple 40-page LaTeX PDFs with a full day at work and a toddler at home? Hack my commute home!!',
          ],
          bullets: [
            "1. Prepping on My Mac at Home: Before I drive back, my personal agent running on my Mac at home grabs the next LLM paper on my list, opens Google's NotebookLM, generates a podcast link + quiz, and spits out an infographic.",
            '2. Podcast + Voice-Mode Grilling on 880/680: I listen to the podcast on the drive down Highway 880/680, then switch to voice mode and let it grill me out loud in bumper-to-bumper traffic.',
            '3. The Parking Lot Reality Check: Podcasts sometimes trick you into feeling smart. Trying to explain attention, LoRA, or DPO—and literally math equations—out loud while merging onto 880 exposes everything you only thought you understood, and often makes me look at the actual paper in the parking lot once I get back for all the stupid concepts I got wrong (basically I fail at the quiz I created myself LOL).',
          ],
          callout: {
            type: 'insight',
            text: 'Podcasts trick you into feeling smart. Explaining attention, LoRA, or DPO math out loud while merging onto 880 exposes everything you only thought you understood.',
          },
        },
        {
          heading: 'Why Torture Myself? Going One Layer Deeper',
          paragraphs: [
            'Well, as computer engineering leaders, we owe it to ourselves—and whoever relies on what we ship—to go at least one layer deeper into how these models actually work and where they break. That’s how we build a safer, less brittle AI future.',
            'Knowing why self-attention scales quadratically stops you from blindly dumping 100k-token repos into every prompt. Reading SWE-agent (#11) proves why agent-computer interfaces matter as much as raw model IQ. Seeing empirical proof that LLMs cannot self-correct without external ground truth (#17) or always admit hints in Chain-of-Thought (#19) stops you from building blind "agent reviews agent" echo chambers. And understanding semantic cache poisoning (#23) stops a latency shortcut from becoming a security vulnerability.',
          ],
        },
        {
          heading: 'My Living 25-Paper Path (8 Read, 17 Queued)',
          paragraphs: [
            'For anyone wondering—I’m 8 papers into a 25-paper reading path (Toolformer next, 17 queued) and threw the living list + visuals right below. Click any paper to expand its infographic, summary, and takeaway.',
            'Anyone else making time to go deep past the hype? If so, what’s one paper you would suggest that genuinely rewired how you build?',
            '[Usual Disclaimer: Crafted by carbon(me). Polished by TPUs(Also named carbon 🤪) ]',
          ],
        },
      ],
      takeaways: [
        "Hacking the commute home: a personal agent on my Mac at home + Google's NotebookLM podcast, infographic, and voice-mode quiz turns 880/680 traffic into active recall.",
        'Black-box prompting hits a wall; knowing attention, alignment, and benchmark mechanics directly improves system safety and harness design.',
        'Agent reliability (pass^k), ungrounded self-correction limits, and semantic cache poisoning are real production engineering problems—not abstract theory.',
      ],
    },
  },
  {
    id: 'i-am-the-problem-its-me',
    title: "I Am the Problem, It's Me: How I Became the Bottleneck in the Age of AI",
    date: 'November 2026',
    readTime: '4 min read',
    category: 'Engineering Leadership',
    tags: ['AI Agents', 'Engineering Leadership', 'Bottlenecks', 'System Design', 'Human in the Loop', 'Culture'],
    linkedinUrl: 'https://www.linkedin.com/in/amanguliani/recent-activity/all/',
    excerpt: "In a world of Alien Intelligence generating everything instantly, my stubborn refusal to let go has made me the ultimate bottleneck. My entire pitch to teams was always to eliminate bottlenecks... and now I am one.",
    content: {
      lead: "My entire career as an engineering leader can be summed up in one recurring sermon to my teams: 'Identify the bottleneck, ruthlessly optimize it, and get out of the way.' So you can imagine my existential crisis when I looked at our development pipeline recently and realized... the bottleneck is me.",
      sections: [
        {
          heading: "The Speed of 'Alien Intelligence'",
          paragraphs: [
            "We are now living in a world of Alien Intelligence writing code, spinning up PRs, and scaffolding entire services in seconds. The machines don't sleep, they don't take coffee breaks, and they certainly don't suffer from afternoon sugar crashes.",
            "In theory, velocity should be approaching infinity. But in practice? Code piles up at the gates like rush-hour traffic on Highway 880/680, all waiting for one obstinate human carbon-unit to stamp his approval."
          ],
          callout: {
            type: 'insight',
            text: "As someone whose entire management philosophy was built on removing bottlenecks, I have somehow evolved into the world's most sophisticated single point of failure."
          }
        },
        {
          heading: "The 5 Things I Still Stubbornly Refuse to Delegate",
          paragraphs: [
            "I know what the prompt-maximalists will tell me: 'Aman, just build an agent to review the agents! Set up an autonomous governance loop!'",
            "And sure, maybe I can. But right now, I'm having a hard time giving up control when I can't yet shake the conviction that human intelligence and intuition are the only things standing between an elegant system and an architectural disaster.",
            "Specifically, there are five things I stubbornly insist on reviewing myself:"
          ],
          bullets: [
            "1. Technical Design Specs: I insist on looking at technical designs before a single line gets built, scanning for completeness and hidden future traps. Agents are great at solving the problem you typed into the prompt; they are terrible at anticipating the architectural debt you will drown in six months from now.",
            "2. The Infinite Code Review Spiral: When code reviews generate multiple churns and get stuck in endless revision loops, someone has to step in, slam the emergency brake, and say: 'Stop cooking, you burned the kitchen.'",
            "3. Evals & Performance Metrics: If an agent writes the code and an agent grades the test, who watches the watchers? I insist on auditing the evals that measure our agents' performance so we don't build models that are exceptionally skilled at passing their own self-deluded benchmarks.",
            "4. Prompts & Agent Intent: The user-facing prompt is where product intent and personality live. Left unguided, agents alternate between clinical robot speak and sycophantic corporate fluff. Human taste matters here.",
            "5. Team Workflows & Productionization: Putting automated actions into live customer-facing infrastructure requires real accountability. If an automated script takes down a cluster at 3 AM, an LLM isn't getting paged on PagerDuty—I am."
          ]
        },
        {
          heading: "In the Words of the Great Poet of Our Time...",
          paragraphs: [
            "I want to let go. I really do. But navigating where human intelligence still plays a vital role versus where it's just nostalgic micromanagement is the defining leadership challenge of 2026.",
            "Until I figure that boundary out, I'll be sitting here at my desk, desperately trying to review 47 agent-generated PRs before tomorrow morning.",
            "In the immortal words of the defining poet of our generation, Taylor Swift:"
          ],
          callout: {
            type: 'quote',
            text: "It's me, hi, I'm the problem, it's me."
          }
        }
      ],
      takeaways: [
        'When code generation speed approaches zero-cost, human review becomes the primary latency driver.',
        'Hold the line on architecture, evaluation integrity, and user-facing intent before letting agents ship autonomously.',
        'Don\'t let agents review agents in an unmonitored vacuum—watch out for self-reinforcing echo loops.',
        'Acknowledging you are the bottleneck is the first step toward designing sustainable human-in-the-loop guardrails.'
      ]
    }
  },
  {
    id: 'taste-workflow-and-ai-agents',
    title: 'Taste, Workflow, and AI: Directing the Chaos in 2026',
    date: 'November 2026',
    readTime: '3 min read',
    category: 'AI & ML',
    tags: ['AI Strategy', 'AI Agents', 'Software Craftsmanship', 'Human Judgment', 'Engineering Culture'],
    linkedinUrl: 'https://www.linkedin.com/in/amanguliani/recent-activity/all/',
    excerpt: "In 2026, winning with AI isn't about raw model capability anymore—they can all write code. Your actual value is your taste, your architecture, and your BS detector.",
    content: {
      lead: "Oh boy—another opinion post about AI... ugh, but I’ll keep this short, I promise. As a longtime builder who is somehow trusted to lead AI agent strategy and development at work (still not sure what they were thinking), I’m equal parts terrified and excited by where we’re headed.",
      sections: [
        {
          heading: 'The 2 AM Harness vs. Unchecked AI Slop',
          paragraphs: [
            'On one hand, I’m texting my code harness "You up?" at 2 AM because I had another stupid idea to try.',
            'On the other hand, reviewing docs and PRs written entirely by AI with zero human thought behind them? YIKES.',
            'Like every other developer, I initially threw myself at every LLM and coding tool on the market (read: spent hundreds of dollars on confusing subscription tiers—sorry about Christmas this year, family).'
          ]
        },
        {
          heading: 'It Comes Down to Taste, Preference, and Architecture',
          paragraphs: [
            "What I quickly realized is that in 2026, winning with AI isn't about raw model capability anymore. Honestly, they're all plenty capable—even open-weight models crush most tasks if you break the problem down right.",
            "It comes down to workflow, taste, and preference. And that’s nothing new. Engineers have fought over preferences forever (spaces vs. tabs—btw, there is a right answer here, and if you think it's tabs, you are wrong)."
          ],
          callout: {
            type: 'insight',
            text: "Your 'preference' isn't just an IDE setting anymore—it’s how you think. If the models can all write the code, your actual value is your taste, your architecture, and your BS detector."
          }
        },
        {
          heading: 'Directing the Chaos: A Question for Younger Builders',
          paragraphs: [
            "As a foolish optimist, I still believe human ingenuity, judgment, and messy creativity are what actually push boundaries. Remember when we were all monkeys? Just as we evolved then, how we problem-solve has to evolve now—from typing syntax to directing the chaos.",
            "I have seen an influx of young fresh graduates either follow up or send me connection requests, and I am always happy to connect even if I can be of much help. But I keep getting the same question over and over: 'How do we learn?'",
            "So let me flip this over to folks who see this and, especially for the younger builders and devs following along, I'm curious:"
          ],
          bullets: [
            'Where do you draw the line between letting the agent cook vs. diving into it yourself?',
            'Seriously though... spaces or tabs? (Choose wisely.)'
          ]
        },
        {
          heading: 'Human Authenticity',
          paragraphs: [
            "(Also, this is 100% human-written, so expect some sloppiness. The more polished AI slop I read, the more inclined I am to post raw human slop just so I don't forget how to write.)"
          ]
        }
      ],
      takeaways: [
        'Model benchmarks matter far less than workflow design and problem decomposition.',
        'When models write the syntax, your value is taste, architecture, and a sharp BS detector.',
        'Engineering evolution: shifting from typing syntax to directing the chaos.',
        'Spaces > Tabs. (Non-negotiable).'
      ]
    }
  },
  {
    id: 'the-megazord-code-harness',
    title: 'The "Megazord" Code Harness: Why You Should Mix Your AI Coding Agents',
    date: 'October 2026',
    readTime: '4 min read',
    category: 'AI & ML',
    tags: ['AI Coding Agents', 'Code Harness', 'Gemini Antigravity', 'Claude Code', 'Codex', 'OpenCode', 'Architecture'],
    linkedinUrl: 'https://www.linkedin.com/in/amanguliani/recent-activity/all/',
    coverImage: '/megazord_harness.jpg',
    excerpt: 'Every AI coding tool has a bias. Asking a single tool to plan, build, review, and deploy means living with its blind spots. So what do you do? Mix them all.',
    content: {
      lead: 'I have been building heavily with AI coding agents these days and have come to realize that every AI coding tool has a bias. Asking a single tool to plan, build, review, and deploy means living with its blind spots.',
      sections: [
        {
          heading: 'The Breakdown: Agent Strengths & Biases',
          paragraphs: [
            "Here’s my breakdown of the popular tools I tried recently (I am sure you will remind me in comments how YOUR FAV one is better 😀):"
          ],
          bullets: [
            'Gemini Antigravity: Solid sandboxed agent since Argon, but inconsistent and token hungry. Also lacks a lightweight Web UI to easily steer local multi-model workflows. Additionally, no control on how it assigns the work.',
            'Claude Code: Strong coder, but impatient. Planning and execution often blended together—it would skip steps in its own plan just to start writing code. Working with Claude Code was like working with an unorganized developer who was working on 6 features in different branches and had 8 rounds of code reviews going per feature with merge conflicts.',
            "Codex: Thorough and powerful at big projects but just too damn wordy and didn't know when to stop. Left in charge, it kept spinning instead of shipping. I also can't seem to make CODEX stick to one thought; it changes its opinion every time."
          ]
        },
        {
          heading: 'So What Do You Do? MIX THEM ALL!!',
          paragraphs: [
            "You can literally use or modify your favorite harness to do this, but I ended up using OpenCode as a neutral harness and configured a custom opencode.json that turns each model's quirk into a guardrail:"
          ],
          image: {
            src: '/megazord_harness.jpg',
            alt: 'Collaborative AI Megazord coding workflow diagram',
            caption: 'The Megazord Architecture: Gemini plans, Claude builds, Codex reviews, Local Qwen handles private on-call, and Zen syncs docs.'
          },
          bullets: [
            'Planner (Gemini): Locked into read-only planning mode. Uses its massive context window to read the whole repo and state and create a detailed feature spec with its goal, acceptance criteria, edge cases, and output deliverables all listed out.',
            "Builder (Claude): Pure code execution, strictly bounded by Gemini's build spec.",
            'Reviewer (Codex): Channels its verbosity into rigorous diff checks and logic verification.',
            'Deploys & On-Call (Local Qwen): Runs locally for low-latency, high-privacy ops — the only one that can read my credentials and take production decisions.',
            'Docs Agent (OpenCode Zen): Background agent keeping documentation in sync.'
          ],
          callout: {
            type: 'insight',
            text: "Basically, I decoupled the harness from the models so I can pretend to be my app's Product Manager for a change and not the dev."
          }
        },
        {
          heading: 'Keeping Human Judgment in the Loop',
          paragraphs: [
            "Unfortunately, I still can't trust it enough to remove myself from the loop fully and have caught plenty of bugs where it kept spinning, but they are getting scary good, so hopefully I won't be needed in the near future.",
            "(Disclaimer: It's insane I have to even give this disclaimer but it's 2026 so here it is. This is human-written slop, not generated by AI — whichever model LinkedIn uses was used to proofread. Credit for the image: Google's NanoBanana)"
          ]
        }
      ],
      takeaways: [
        'Every AI coding tool has inherent biases; relying on a single tool forces you to accept its blind spots.',
        'Decouple the code harness from the underlying models using a neutral orchestrator.',
        'Leverage specialized roles: Gemini for repo-wide planning, Claude for bounded execution, Codex for diff verification, and local SLMs for secure deployments.',
        'Humans remain the ultimate Product Manager: steering direction, setting guardrails, and catching spin loops.'
      ]
    }
  },
  {
    id: 'local-ai-agent-fleet-mac-mini',
    title: 'How I Orchestrate a Fleet of Local AI Agents on My Mac Mini 🚀',
    date: 'July 2026',
    readTime: '4 min read',
    category: 'AI & ML',
    tags: ['Local AI', 'Mac Mini', 'Agent Fleet', 'NanoClaw', 'OneCLI', 'Docker', 'Claude', 'Gemini', 'Qwen'],
    coverImage: '/mac_mini_agents.jpg',
    linkedinUrl: 'https://www.linkedin.com/in/amanguliani/recent-activity/all/',
    excerpt: "Instead of one monolithic assistant, I built a coordinated fleet of specialists using NanoClaw in Docker containers—featuring Jarvis, Thinky, Phoebe, and a OneCLI gateway.",
    content: {
      lead: "After receiving several DMs about my local Agent setup (running on a Mac Mini), here is a breakdown of my personal AI architecture. The core idea? Instead of one monolithic assistant, I built a coordinated fleet of specialists using NanoClaw, running in isolated Docker containers.",
      sections: [
        {
          heading: 'Microservices for Intelligence',
          paragraphs: [
            "Most people start with a single, giant AI chat window and expect it to handle everything from personal scheduling to software architecture and confidential family records. That quickly runs into context pollution and permission nightmares.",
            "Instead, my Mac Mini runs a message-driven fleet of specialized agents where each role has isolated memory, a targeted model, and strictly gated tool access."
          ],
          image: {
            src: '/mac_mini_agents.jpg',
            alt: 'Local AI Agent Fleet Architecture on Mac Mini',
            caption: "Personal AI Architecture: WhatsApp front-end, NanoClaw message bus, specialized Docker agents (Jarvis, Thinky, Phoebe), and OneCLI proxy for secure tool integration."
          }
        },
        {
          heading: 'The 4 Core Architectural Pillars',
          paragraphs: [
            "Here is how the system hangs together across models, containers, and services:"
          ],
          bullets: [
            "🧠 Agent Isolation: Each agent (like Jarvis for personal tasks, Thinky for product ideas, or Phoebe for my toddler's calendar) has its own workspace, memory, and history. It’s essentially microservices for intelligence.",
            "🔐 OneCLI as the Service Gateway: Instead of scattering API keys across scripts, OneCLI acts as a transparent HTTPS proxy. It injects credentials (Gmail, Google Calendar, Google Drive, GitHub, Slack) at request time with a strict per-agent allow-list, completely eliminating credential leakage.",
            "🔀 Multi-LLM Routing: Not every task requires a frontier model. Highly sensitive data stays entirely on-device using local models like Qwen3.5 (via Ollama). General reasoning is routed to Claude, and deep research goes to Gemini.",
            "🤝 Inter-Agent Communication: Through a central message bus (NanoClaw Router), these agents talk to each other. Phoebe can seamlessly delegate a task to Jarvis and wait for the results."
          ],
          callout: {
            type: 'insight',
            text: "The future of personal AI is a coordinated fleet of domain experts with strict isolation and transparent gateways."
          }
        },
        {
          heading: 'The Daily Reality',
          paragraphs: [
            "Huge shoutout to the teams at NanoClaw, OneCLI, and Claude Code for making this infrastructure possible!",
            "Special thanks to Jarvis — the agent I interact with daily via WhatsApp, who helps keep my life organized. You're the reason this all feels real."
          ]
        }
      ],
      takeaways: [
        'Microservices for intelligence: isolate workspaces, histories, and memories per agent.',
        'Centralize credential injection with a proxy like OneCLI rather than passing raw keys into prompts.',
        'Route by sensitivity and compute: local SLMs for privacy, frontier models for complex planning and research.',
        'Enable inter-agent delegation over an event bus rather than human-orchestrated copy-pasting.'
      ]
    }
  },
  {
    id: 'parallel-llm-chaining-n8n',
    title: 'Parallel LLM Chaining with n8n: Neutralizing Bias & Hallucinations',
    date: 'November 2025',
    readTime: '3 min read',
    category: 'AI & ML',
    tags: ['n8n', 'Parallel LLM', 'Workflow Automation', 'ChatGPT', 'Claude', 'Gemini', 'Prompt Engineering'],
    coverImage: '/n8n_parallel_llm.jpg',
    linkedinUrl: 'https://www.linkedin.com/in/amanguliani/recent-activity/all/',
    excerpt: 'Every LLM has an inherent tone shaped by its system prompts. By chaining multiple models in parallel with n8n and summarizing with Gemini, you neutralize bias and reduce hallucinations.',
    content: {
      lead: 'I was recently discussing the specific tone of ChatGPT and other LLMs with my friend, Alex Carvallo. We explored how this tone, shaped by their system prompts and underlying datasets, can be difficult to fully adjust—even with advanced prompt engineering.',
      sections: [
        {
          heading: 'The Technique: Parallel LLM Chaining',
          paragraphs: [
            'This led me to share a technique I have been using for a while: parallel LLM chaining, which involves inputting the same prompt into multiple distinct LLMs simultaneously and combining their responses.',
            'This approach serves two major purposes: it dramatically reduces individual model hallucinations (since hallucinations rarely overlap across different model architectures) and levels out stylistic bias to increase precision.'
          ],
          callout: {
            type: 'insight',
            text: 'Hallucinations rarely overlap across different model families. Running parallel chains and summarizing the intersection yields significantly higher factual precision.'
          }
        },
        {
          heading: 'Automating the Pipeline with n8n',
          paragraphs: [
            "However, manually running this process for every query is tedious. To solve this, I created an AI workflow automation using n8n that connects to various models, merges their outputs, and then feeds them into a final summarization chain:"
          ],
          image: {
            src: '/n8n_parallel_llm.jpg',
            alt: 'n8n Parallel LLM Chaining Workflow Architecture',
            caption: 'The n8n Workflow: Incoming chat trigger -> parallel branch to Model 1 (OpenAI ChatGPT) and Model 2 (Anthropic Claude) -> Merge Append node -> Google Gemini Summarization Chain.'
          },
          bullets: [
            'Trigger: Listens for incoming chat messages or user queries.',
            'Parallel Branches: Sends the identical prompt concurrently to Model 1 (OpenAI ChatGPT) and Model 2 (Anthropic Claude).',
            'Merge Node: Appends both outputs into a unified multi-item payload.',
            'Summarization Chain (Google Gemini): Evaluates the combined inputs, synthesizes the strongest points, filters out inconsistencies, and produces a balanced final answer.'
          ]
        },
        {
          heading: 'Results & Meta-Execution',
          paragraphs: [
            'After experimenting with several combinations, I found a workflow that consistently produces the most neutral tone and rich information.',
            'I am happy to share a tutorial or the n8n node configuration with anyone interested.',
            '(PS. this very post was run through the exact same automation! 😆)'
          ]
        }
      ],
      takeaways: [
        'System prompts and training data bake in persistent stylistic tones that are hard to steer with prompting alone.',
        'Parallel LLM prompting across distinct providers cancels out individual model blind spots.',
        'Visual workflow automation tools like n8n make multi-model pipelines easy to orchestrate without writing custom backend code.',
        'Using a strong synthesizer model (like Gemini) produces balanced, factual, and neutral output.'
      ]
    }
  },
  {
    id: 'nyu-stern-ai-strategy-chrome-extension',
    title: 'Bridging the AI Knowledge Gap: Building a Chrome Extension at NYU Stern',
    date: 'October 2025',
    readTime: '3 min read',
    category: 'Strategy',
    tags: ['NYU Stern', 'EMBA', 'Business Strategy', 'Chrome Extension', 'Anthropic Claude', 'Google Gemini', 'Veo2', 'Prototyping'],
    linkedinUrl: 'https://www.linkedin.com/in/amanguliani/recent-activity/all/',
    excerpt: "During my 'Business Strategy in a World of AI' class at NYU Stern, I noticed a gap among leaders. To demonstrate rapid AI prototyping, I built a Chrome extension in minutes with Claude & Gemini.",
    content: {
      lead: "During my 'Business Strategy in a World of AI' class at the NYU Stern School of Business Executive MBA program, a recurring knowledge gap revealed itself: the incredible potential of AI for ideation, experimentation, and rapid coding wasn't widely understood by most leaders in the room.",
      sections: [
        {
          heading: 'The Experiment: A Live Prototyping Demo',
          paragraphs: [
            "This motivated me to build a quick and simple demo: building a Chrome extension using Anthropic Claude that connects to Google Gemini to summarize reviews for any product on Amazon.",
            "Here is the demo walkthrough:",
            "(Don't worry, I already deleted the Gemini API key used in the demo 😇)"
          ],
          video: {
            youtubeId: 'ONMcx50PtJE',
            caption: 'Demo: Building an Amazon Review Summarizer Chrome Extension with Claude & Gemini API.'
          }
        },
        {
          heading: 'What I Learned from the Experiment',
          paragraphs: [
            "Testing LLM code generation live highlighted three important takeaways for technical and non-technical leaders alike:"
          ],
          bullets: [
            "The Non-Deterministic Loop: The responses were far from perfect. Even with the exact same prompt, I got a new version of code with a different error each run. While I was able to debug and make it work, I could see it would be tough for someone without coding knowledge to navigate at times.",
            "The Rise of Agentic Frameworks: We are just getting started. This will continue to get better with agentic frameworks that can test and catch these errors on their own (like Replit's experiments, which also faced hurdles out of the box).",
            "Speed Outweighs Friction: Yet even in this early state, the speed of bringing an idea from concept to a working prototype completely outweighs any limitations."
          ],
          callout: {
            type: 'insight',
            text: "Even with current limitations, the sheer velocity of bringing an idea to life with AI fundamentally transforms how business leaders should evaluate prototyping and project risk."
          }
        },
        {
          heading: 'What Do I Actually Use LLMs for Daily?',
          paragraphs: [
            "So what do I actually use generative models for every single day?",
            "Generating short videos using Google DeepMind Veo2 of water flowing through the water spout and tulips growing from their bulbs to keep my 2-year-old toddler entertained! 🤪"
          ]
        }
      ],
      takeaways: [
        'Business leaders often overlook AI’s highest-leverage capability: drastically lowering the cost and speed of prototype experimentation.',
        'Current LLM code generation is non-deterministic; architectural intuition and basic debugging knowledge are still essential.',
        'Next-generation agentic frameworks will bridge this gap with autonomous verification loops.',
        'Google DeepMind Veo2 is unmatched for toddler entertainment.'
      ]
    }
  },
  {
    id: 'teaching-python-to-kids-clarity-curiosity',
    title: 'Teaching Python to Kids: Lessons in Radical Clarity and Curiosity',
    date: 'February 10, 2025',
    readTime: '4 min read',
    category: 'Education',
    tags: ['Teaching', 'Python', 'STEM', 'Mentorship', 'Youth'],
    excerpt: 'What teaching programming to young minds teaches experienced engineers about breaking down complexity and fostering creativity.',
    content: {
      lead: 'There is no harsher code review than an 11-year-old asking: "Why do we need a semi-colon if the computer already knows what I mean?" Teaching kids to code is a masterclass in stripping away jargon.',
      sections: [
        {
          heading: 'Building Mental Models Before Syntax',
          paragraphs: [
            'When adults learn to code, they often get bogged down memorizing syntax rules and type systems. With kids, everything starts with a game or visual outcome: moving a turtle on screen, guessing a secret number, or creating an interactive story.',
            'Once a child grasps the concept of a variable as a labeled storage box, or a loop as a repeating song chorus, syntax becomes an afterthought rather than a barrier.'
          ]
        },
        {
          heading: 'The Power of Playful Failure',
          paragraphs: [
            'In corporate engineering, bug reports carry stress and production postmortems. But in a classroom, syntax errors are puzzles to solve together. Celebrating the moment an error message appears and deciphering it together fosters resilience.'
          ],
          callout: {
            type: 'quote',
            text: 'Programming teaches kids that mistakes are not failures — they are simply clues left by the machine.'
          }
        },
        {
          heading: 'Why Teaching Makes You a Better Leader',
          paragraphs: [
            'Explaining recursion or object-oriented concepts to a beginner forces you to discard every piece of assumed knowledge. That exact discipline makes you significantly more effective when communicating technical roadmaps to non-technical stakeholders, board members, or junior engineers.'
          ]
        }
      ],
      takeaways: [
        'Root abstract concepts in tangible metaphors before introducing formal syntax.',
        'Reframe error messages as detective clues to nurture problem-solving joy.',
        'Simplifying complex ideas for beginners is the ultimate test of true domain mastery.'
      ]
    }
  },
  {
    id: 'from-code-to-strategy-emba-insights',
    title: 'From Code to Strategy: What an Executive MBA Taught an Engineering Leader',
    date: 'January 20, 2025',
    readTime: '5 min read',
    category: 'Strategy',
    tags: ['Leadership', 'NYU Stern', 'EMBA', 'Business Strategy'],
    excerpt: 'Reflections from completing an Executive MBA at NYU Stern: translating tech investments into business value and leading with empathy.',
    content: {
      lead: 'Engineers love elegance; businesses need ROI. Navigating the bridge between technical excellence and strategic value was the core motivation behind my journey through the NYU Stern Executive MBA.',
      sections: [
        {
          heading: 'Speaking the Language of Capital Allocation',
          paragraphs: [
            'As engineers, we often propose architectural refactors based on code smell, technical debt, or developer joy. While valid, executive sponsors speak a different vocabulary: risk mitigation, unit economics, opportunity cost, and time-to-market.',
            'Learning to frame architectural decisions in terms of balance sheet impact and defensible moats fundamentally shifts how technical initiatives get funded and prioritized.'
          ]
        },
        {
          heading: 'Organizational Design is System Design',
          paragraphs: [
            'Conway\'s Law states that organizations design systems that mirror their communication structures. In business school, organizational behavior and leadership coursework reinforced that team friction is rarely an interpersonal failure; it is usually an architectural mismatch in incentives and ownership boundaries.'
          ],
          callout: {
            type: 'insight',
            text: 'Fix the communication interfaces and ownership boundaries of your teams, and your system architectures will naturally untangle.'
          }
        },
        {
          heading: 'Leadership Rooted in Service (Seva)',
          paragraphs: [
            'In high-growth tech environments, it is easy to view leadership through the lens of hierarchy or authority. My Sikh faith has always taught me the principle of Seva (selfless service).',
            'The MBA journey sharpened my conviction that the highest-leverage engineering leaders act as catalysts: removing friction, coaching rising talent, and creating an environment where teams feel safe to take calculated bets.'
          ]
        }
      ],
      takeaways: [
        'Technical debt must be articulated in terms of business risk and capital allocation.',
        'Conway\'s Law applies equally to team topologies and system boundaries.',
        'Servant leadership unlocks sustainable team velocity and genuine psychological safety.'
      ]
    }
  },
  {
    id: 'fleet-automation-operational-excellence',
    title: 'Operational Excellence at Fleet Scale: Applying ML to IT Systems',
    date: 'October 15, 2024',
    readTime: '5 min read',
    category: 'Engineering Leadership',
    tags: ['Fleet Automation', 'ML Systems', 'Operational Excellence', 'Google Scale'],
    excerpt: 'How transitioning from reactive alerting to proactive, machine-learned remediation transforms enterprise IT infrastructure and reliability.',
    content: {
      lead: 'Managing infrastructure at scale is inherently messy. When fleets grow to tens of thousands of machines, traditional rule-based thresholding breaks down under the weight of alert fatigue and emergent edge cases.',
      sections: [
        {
          heading: 'The Shift: From Reactive Monitoring to Predictive Remediation',
          paragraphs: [
            'In traditional IT operations, human operators react to alarms after an issue degrades user experience. Runbooks dictate a series of steps to isolate faults, restart services, or swap hardware.',
            'At enterprise fleet scale, by the time an engineer looks at a telemetry dashboard, hundreds of downstream workflows may have been impacted. The objective is not faster human reaction, but automated predictive intervention.'
          ],
          callout: {
            type: 'insight',
            text: 'The best incident is the one that never happened because an automated agent resolved anomalous telemetry drift before thresholds were crossed.'
          }
        },
        {
          heading: 'Building Guardrails around Automated Systems',
          paragraphs: [
            'Empowering machine learning models and automated scripts to take corrective actions across thousands of machines is terrifying without rock-solid safety boundaries.',
            'Here are three non-negotiable principles we rely on when designing automated remediation pipelines:'
          ],
          bullets: [
            'Canary Rate Limiting: Never allow an automated fix to run on more than a tiny fraction of the fleet simultaneously without health checks passing.',
            'Circuit Breakers & Rollback: Every automated action must define deterministic abort conditions and reverse actions.',
            'Auditable Provenance: Every automated decision must log its exact telemetry inputs, model confidence, and execution path for retrospective analysis.'
          ]
        },
        {
          heading: 'Human-in-the-Loop as a Stepping Stone',
          paragraphs: [
            'Complete autonomy is rarely Day 1. By initially framing AI models as "recommendation assistants" that propose fixes for human approval, you build trust with operations teams while gathering high-quality supervised labels to continuously train the next generation of autonomous tooling.'
          ]
        }
      ],
      takeaways: [
        'Alert fatigue is a symptom of treating symptoms rather than patterns.',
        'Canary deployments and blast-radius controls are essential for safe automated remediation.',
        'Trust in automation is built incrementally through transparent recommendations before full delegation.'
      ]
    }
  }
];
