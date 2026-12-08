export const TOPICS = [
  {
    slug: "cpp",
    name: "C++",
    tagline: "Pointers, memory, and the machine underneath.",
  },
  {
    slug: "assembly",
    name: "Assembly",
    tagline: "x86-64 instructions, the ABI, and what the compiler really emits.",
  },
  {
    slug: "computer-architecture",
    name: "Computer architecture",
    tagline: "Caches, pipelines, and why the same code runs at two speeds.",
  },
  {
    slug: "operating-systems",
    name: "Operating systems",
    tagline: "Syscalls, processes, memory, and the kernel boundary.",
  },
  {
    slug: "networking",
    name: "Networking",
    tagline: "Sockets, TCP, and the protocols above them.",
  },
  {
    slug: "algorithms",
    name: "Algorithms",
    tagline: "Techniques, complexity, and why a method is correct.",
  },
  {
    slug: "data-structures",
    name: "Data structures",
    tagline: "What each structure costs, and when it is the wrong one.",
  },
  {
    slug: "mathematics",
    name: "Mathematics",
    tagline: "Number theory, combinatorics, and probability for problems.",
  },
  {
    slug: "databases",
    name: "Databases",
    tagline: "Indexes, query plans, transactions, and isolation.",
  },
  {
    slug: "distributed-systems",
    name: "Distributed systems",
    tagline: "Replication, consensus, and the failures that define them.",
  },
  {
    slug: "security",
    name: "Security",
    tagline: "Memory safety, exploitation, and the mitigations that answer it.",
  },
  {
    slug: "tooling",
    name: "Tooling",
    tagline: "Git, build systems, debuggers, and profilers.",
  },
] as const;

export type TopicSlug = (typeof TOPICS)[number]["slug"];

export const TOPIC_SLUGS = TOPICS.map((t) => t.slug);

export function getTopic(slug: string) {
  return TOPICS.find((t) => t.slug === slug);
}

export const DIFFICULTIES = ["easy", "medium", "hard"] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];

/** Sort weight. Lower comes first, so easy questions head the list. */
export const DIFFICULTY_ORDER: Record<Difficulty, number> = {
  easy: 0,
  medium: 1,
  hard: 2,
};
