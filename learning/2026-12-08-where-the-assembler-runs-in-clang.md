# Where does the assembler run in clang, and does it run at all?

| | |
|---|---|
| Date | 2026-12-08 |
| Topic | The clang/LLVM pipeline: the MC layer, the integrated assembler, `-S` vs `-c` |
| Measured with | `clang -###`, clang 23.1.5, x86-64 Linux |
| Reference | LLVM, *The LLVM Target-Independent Code Generator* — https://llvm.org/docs/CodeGenerator.html |

## Short answer

An assembler turns text mnemonics into the bytes the CPU reads: `mov rax, rbx`
in, `48 89 d8` out. With clang there is usually **no assembler program at all**.
LLVM has an integrated assembler — the MC layer — built into the compiler.
`clang -c foo.cpp` calls `/usr/bin/as` zero times.

## How it works

1. The frontend parses C++ into an AST.
2. The AST becomes LLVM IR, which the optimiser rewrites.
3. Instruction selection turns IR into `MachineInstr`, then into `MCInst`.
4. `MCInst` is the fork. Two writers hang off that one point:
   - `MCAsmStreamer` prints assembly text — this is `-S`
   - `MCObjectStreamer` emits object bytes — this is `-c`
5. `-S` and `-c` are therefore **not** two steps of one pipeline. They are two
   renderings of the same `MCInst` stream.
6. Consequence: `-masm=intel` changes only what is *printed*. It cannot change
   what the compiler *does*.
7. A hand-written `.s` file does go through an assembler — `clang -cc1as`, the
   integrated one, run as a clang subprocess rather than binutils. It reads GAS
   syntax, so the GNU `as` manual still applies, and `.intel_syntax noprefix` is
   the directive it needs.
8. `-fno-integrated-as` is the only way to reach the real `/usr/bin/as`.

## Diagram

```
foo.cpp
  |  frontend      --> AST --> LLVM IR        (-emit-llvm -S shows this)
  |  optimiser (-O2)
  |  instruction selection --> MachineInstr
  |
  +------------------ MCInst ------------------+
  |                                            |
  +-- -S --> MCAsmStreamer    --> foo.s   text |  what you read
  +-- -c --> MCObjectStreamer --> foo.o   bytes|  what links
  |                                            |
  +--- same MCInst, two writers ---------------+

foo.s  --> clang -cc1as (integrated assembler) --> foo.o
foo.s  --> /usr/bin/as   ONLY with -fno-integrated-as
```

## An everyday comparison

The old way was writing a letter, printing it, and posting the printout to a
typesetter who re-keyed it. Clang holds the letter in its head and either prints
a readable copy for you, **or** sets the type directly. Never both in sequence.
The printed copy is for the human; the type is for the press.

## Which command does what

| Command | Who assembles |
|---|---|
| `clang -c foo.cpp` | nobody — MC emits the `.o` directly |
| `clang -c foo.s` | `clang -cc1as`, the integrated assembler |
| `clang -c -fno-integrated-as foo.cpp` | `/usr/bin/as`, real binutils |

## Evidence

| Fact | Command that produced it | Result |
|---|---|---|
| `-c` on C invokes no separate assembler | `clang -c t.c -o t.o -### 2>&1 \| grep -cE '"/usr/bin/as"\|"-cc1as"'` | `0` |
| `-fno-integrated-as` reaches binutils | `clang -c -fno-integrated-as t.c -### 2>&1 \| grep -oE '"/usr/bin/as"'` | `"/usr/bin/as"` |
| Assembling a `.s` uses the integrated assembler | `clang -c t.s -o t2.o -### 2>&1 \| grep -oE '\-cc1as\|"/usr/bin/as"'` | `-cc1as` |
| `-cc1as` is a clang subprocess | `clang -c t.s -### 2>&1 \| tr ' ' '\n' \| grep -E '^"?-cc1as\|clang"?$'` | `clang`, `"-cc1as"` |
| Version measured on | `clang --version` | `clang version 23.1.5` |

Why `-###` and not `-v`: `-###` prints the exact subprocess command lines and
**runs nothing**, so it answers "who would be invoked" with no side effects.
`-v` runs the build as well. On grep, `-c` counts matching lines and `-E` takes
an extended regex, so the answer is a number rather than a wall of text.

## A command that would have misled

`which as` prints `/usr/bin/as`, and `as --version` prints `GNU assembler 2.47`.
Both look like confirmation that clang uses GNU `as`. Neither says anything
about what clang actually invokes. Only `-###` answers that, and it says the
opposite.
