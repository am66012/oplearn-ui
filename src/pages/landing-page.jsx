import { Link } from "react-router-dom";
import {
  ArrowRight,
  Brain,
  CheckCircle,
  ChatsCircle,
  Code,
  CloudCheck,
  Lightning,
  MapTrifold,
  Path,
  Play,
  Target,
  Wrench,
} from "@phosphor-icons/react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Illustration } from "@/components/illustration";
import { Reveal, Stagger, StaggerItem } from "@/components/motion";
import { PATHS } from "@/content/paths";
import { cn } from "@/lib/utils";

const aiPath = PATHS.find((p) => p.id === "ai-ml");

const FEATURES = [
  { icon: Play, title: "Code runs in your browser", text: "Every example is editable and runs real Python — NumPy, pandas, scikit-learn included. Nothing to install, no environment to fight." },
  { icon: Lightning, title: "Interactive labs", text: "20 hands-on labs make abstract ideas visible: broadcasting, hash tables, groupby, copies vs references, Big-O growth and more." },
  { icon: Target, title: "Auto-graded practice", text: "Exercises from easy to interview-level, checked instantly by real tests — including speed tests that catch slow-but-correct code." },
  { icon: ChatsCircle, title: "Interview prep built in", text: "Predict-the-output quizzes, flashcards to answer out loud, and the one-liners that signal real experience to interviewers." },
  { icon: MapTrifold, title: "A structured roadmap", text: "Phases that build on each other — no more jumping between random tutorials wondering what to learn next." },
  { icon: CloudCheck, title: "Progress that follows you", text: "Sign in and your completed sections, exercises and quizzes sync across devices." },
];

const STEPS = [
  { title: "Pick a learning path", text: "Choose the career you're aiming for. Each path is a phase-by-phase roadmap from fundamentals to interview-ready." },
  { title: "Read, run, tweak", text: "Short lessons with live code and interactive labs. Change the code, break it, and see what happens." },
  { title: "Practice until it sticks", text: "Auto-graded exercises, step-through traces and quizzes tell you immediately what you understood — and what you didn't." },
  { title: "Walk into the interview prepared", text: "Flashcards, common pitfalls and portfolio projects mean you can explain the why, not just the syntax." },
];

const OUTCOMES = [
  "Write clean, interview-ready Python without reaching for JavaScript patterns",
  "Explain time complexity and pick the right data structure",
  "Clean, explore and visualize real datasets with pandas",
  "Build leak-free scikit-learn pipelines and evaluate them honestly",
  "Train models with PyTorch and understand what happens inside",
  "Answer ML system design and behavioral questions with structure",
];

const FAQ = [
  { q: "Do I need to install anything?", a: "No. Code runs in your browser using a WebAssembly build of Python. Libraries like NumPy, pandas and scikit-learn download automatically the first time a lesson uses them, then they're cached." },
  { q: "Can I try it before signing up?", a: "Yes. The first module of every live path is open to everyone. Create an account to unlock the rest of the path and save your progress." },
  { q: "What happens to my progress if I don't sign in?", a: "Guest progress lives only in the current browser tab and is lost when you close it. Sign in and it's saved to your account — anything you did as a guest is carried over." },
  { q: "Which learning paths are available?", a: "The AI/ML Engineer and Data Analyst paths are live and growing. MERN Stack Developer and DevOps Engineer paths are being prepared." },
  { q: "Who is this for?", a: "Developers and career-switchers preparing for technical roles — for example, an experienced web developer moving into ML engineering — who want structure, practice and interview readiness in one place." },
];

function SectionHeader({ eyebrow, title, highlight, subtitle, center }) {
  return (
    <Reveal className={cn("max-w-2xl space-y-3", center && "mx-auto text-center")}>
      <div className="text-xs font-semibold uppercase tracking-wider text-primary">{eyebrow}</div>
      <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
        {title} {highlight && <span className="text-primary">{highlight}</span>}
      </h2>
      {subtitle && <p className="text-muted-foreground">{subtitle}</p>}
    </Reveal>
  );
}

export function LandingPage() {
  return (
    <div data-testid="landing-page">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-12 pt-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pb-20 lg:pt-20">
          <Stagger immediate stagger={0.1} className="space-y-6">
            <StaggerItem>
            <Badge variant="default" className="gap-1.5 px-2.5 py-1">
              <Lightning className="h-3.5 w-3.5" weight="fill" /> Zero setup — everything runs in your browser
            </Badge>
            </StaggerItem>
            <StaggerItem as="h1" className="text-4xl font-light tracking-tighter sm:text-5xl lg:text-6xl">
              Learn the skills,{" "}
              <span className="relative inline-block">
                <span className="chip-pop relative z-10 rounded-md bg-primary px-2 font-semibold text-primary-foreground">practice</span>
              </span>{" "}
              the code, ace the interview
            </StaggerItem>
            <StaggerItem as="p" className="max-w-xl text-lg text-muted-foreground">
              Structured learning paths for tech careers, with live code, interactive labs and auto-graded exercises — so you build real skill, not just watch videos.
            </StaggerItem>
            <StaggerItem className="flex flex-wrap items-center gap-3">
              <Button asChild size="lg" data-testid="hero-get-started">
                <Link to="/paths">
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <a href="#how-it-works">See how it works</a>
              </Button>
            </StaggerItem>
            <StaggerItem as="p" className="text-xs text-muted-foreground">The first module is open — no account needed to start.</StaggerItem>
          </Stagger>
          <Reveal className="relative" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} whileInView={undefined} transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1], delay: 0.25 }}>
            <div className="absolute inset-8 -z-10 rounded-full bg-primary/10 blur-3xl" />
            <Illustration name="road" float label="A learner walking up a road of books" className="mx-auto max-w-xl" />
          </Reveal>
        </div>
      </section>

      {/* Facts strip — real numbers only */}
      <section className="border-y border-border bg-primary/5">
        <Stagger className="mx-auto grid max-w-6xl gap-4 px-4 py-6 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
          {[
            [Code, `${aiPath.lessons} interactive lessons`, "in the AI/ML path, and growing"],
            [Path, `${aiPath.phases} phases`, "from Python to ML system design"],
            [Lightning, "20 interactive labs", "concepts you can see and play with"],
            [Wrench, "0 installs", "Python runs in your browser"],
          ].map(([Icon, title, sub]) => (
            <StaggerItem key={title} className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                <Icon className="h-5 w-5" weight="duotone" />
              </div>
              <div>
                <div className="font-semibold">{title}</div>
                <div className="text-xs text-muted-foreground">{sub}</div>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-20 sm:px-6">
          <SectionHeader
            eyebrow="What you get"
            title="Everything you need to"
            highlight="actually learn it"
            subtitle="No more juggling tutorials, local setups and scattered notes. One place to learn, practice and prepare."
          />
          <Stagger className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => (
              <StaggerItem key={f.title}>
              <Card className="hover-lift h-full">
                <CardContent className="space-y-3 p-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <f.icon className="h-5 w-5" weight="duotone" />
                  </div>
                  <div className="font-semibold">{f.title}</div>
                  <p className="text-sm leading-relaxed text-muted-foreground">{f.text}</p>
                </CardContent>
              </Card>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-card">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <Reveal className="order-last lg:order-first" initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }}>
            <Illustration name="team" label="People organizing learning tasks on a board" className="mx-auto max-w-lg" />
          </Reveal>
          <div className="space-y-8">
            <SectionHeader eyebrow="How it works" title="From first lesson to" highlight="offer letter" />
            <Stagger as="ol" stagger={0.12} className="space-y-5">
              {STEPS.map((s, i) => (
                <StaggerItem as="li" key={s.title} className="flex gap-4">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary font-heading text-sm font-bold text-primary-foreground">{i + 1}</span>
                  <div>
                    <div className="font-semibold">{s.title}</div>
                    <p className="text-sm text-muted-foreground">{s.text}</p>
                  </div>
                </StaggerItem>
              ))}
            </Stagger>
          </div>
        </div>
      </section>

      {/* Paths preview */}
      <section id="paths" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl space-y-10 px-4 py-20 sm:px-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader eyebrow="Learning paths" title="Choose where you" highlight="want to go" subtitle="Each path is a complete roadmap toward a role." />
            <Button asChild variant="outline">
              <Link to="/paths">
                View all paths <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <Stagger className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {PATHS.map((p) => (
              <StaggerItem key={p.id}>
              <Card className={cn("hover-lift flex h-full flex-col", p.status !== "available" && "opacity-80")}>
                <CardContent className="flex flex-1 flex-col gap-3 p-5">
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <p.icon className="h-5 w-5" weight="duotone" />
                    </div>
                    {p.status === "available" ? <Badge variant="success">Available</Badge> : <Badge variant="muted">Coming soon</Badge>}
                  </div>
                  <div className="font-semibold">{p.title}</div>
                  <p className="flex-1 text-sm text-muted-foreground">{p.tagline}</p>
                </CardContent>
              </Card>
              </StaggerItem>
            ))}
          </Stagger>
        </div>
      </section>

      {/* Interview outcomes */}
      <section className="border-y border-border bg-primary/5">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-20 sm:px-6 lg:grid-cols-2">
          <div className="space-y-6">
            <SectionHeader
              eyebrow="Built for interviews"
              title="Know it well enough to"
              highlight="explain it"
              subtitle="Interviewers don't just check whether code runs — they check whether you understand why. Every lesson ends with the questions you'll actually be asked."
            />
            <Button asChild>
              <Link to="/paths">
                Start the AI/ML path <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
          <Reveal>
          <Card>
            <CardContent className="space-y-4 p-6">
              <div className="flex items-center gap-2 font-semibold">
                <Brain className="h-5 w-5 text-primary" weight="duotone" /> By the end of the AI/ML path you can…
              </div>
              <Stagger as="ul" stagger={0.07} className="space-y-3">
                {OUTCOMES.map((o) => (
                  <StaggerItem as="li" key={o} className="flex gap-2.5 text-sm">
                    <CheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" weight="fill" />
                    {o}
                  </StaggerItem>
                ))}
              </Stagger>
            </CardContent>
          </Card>
          </Reveal>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20">
        <div className="mx-auto max-w-3xl space-y-8 px-4 py-20 sm:px-6">
          <SectionHeader eyebrow="FAQ" title="Questions you" highlight="might have" center />
          <Reveal delay={0.1}>
          <Card>
            <CardContent className="p-2 sm:px-6">
              <Accordion type="single" collapsible>
                {FAQ.map((f, i) => (
                  <AccordionItem key={f.q} value={`q${i}`}>
                    <AccordionTrigger className="text-base">{f.q}</AccordionTrigger>
                    <AccordionContent className="leading-relaxed text-muted-foreground">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </CardContent>
          </Card>
          </Reveal>
        </div>
      </section>

      {/* Final CTA */}
      <section className="px-4 pb-20 sm:px-6">
        <Reveal className="mx-auto max-w-6xl">
        <Card className="overflow-hidden border-primary/20 bg-primary/5">
          <CardContent className="grid items-center gap-8 p-8 sm:p-12 lg:grid-cols-2">
            <div className="space-y-4">
              <h2 className="text-3xl font-semibold tracking-tight">Ready to stop collecting tutorials and start building skill?</h2>
              <p className="text-muted-foreground">Pick a path and finish your first lesson in the next ten minutes.</p>
              <Button asChild size="lg">
                <Link to="/paths">
                  Get started <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
            </div>
            <Illustration name="graduation" label="Graduates celebrating" className="mx-auto max-w-md" />
          </CardContent>
        </Card>
        </Reveal>
      </section>
    </div>
  );
}
