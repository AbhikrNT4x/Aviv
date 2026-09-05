---
title: "Mojo Arrives: Can Chris Lattner Make Python 35,000 Times Faster?"
description: "Welcome to The Code Report: Chris Lattner dropped Mojo, a brand new programming language combining Python's beloved syntax with C hardware control and 35,000x speed gains."
date: '2023-05-04'
category: "Programming"
author: "Native Internals"
tags: ["Fireship", "Mojo", "Python", "AI", "Compilers", "Rust"]
published: true
featured: false
---

Welcome back to The Code Report. Today in May 2023, the programming language world just copped a massive jolt. Chris Lattner, the legendary compiler engineer who created LLVM, created the Clang compiler, and invented the Swift programming language for Apple, just launched a brand-new programming language named Mojo.

And his opening benchmark claim was completely bonkers: up to 35,000 times faster than standard Python on Mandelbrot matrix calculations.

Yes, mate, 35,000 times faster.

For decades, developers accepted the "two-language problem": you prototype your machine learning model in clean, expressive Python, and then your team spends three months rewriting the inner loops in C++ or CUDA so it does not crawl along at two tokens per second in production.

Mojo promised to kill the two-language problem forever.

## How Does Mojo Achieve C-Level Speeds with Python Syntax?

Mojo is not a wrapper around Python; it is designed as a superset of Python built directly on top of Multi-Level Intermediate Representation (MLIR), a modern compiler infrastructure designed by Lattner at Google.

Standard Python (CPython) is notoriously slow because it is an interpreted, dynamically-typed language where everything is an object boxed on the heap, guarded by the Global Interpreter Lock (GIL).

Mojo introduces two distinct function declarations:

```mojo
# Standard dynamic Python function:
def slow_greeting(name):
    return "G'day " + name

# Strict, statically-typed, compiled function:
fn fast_matrix_add(a: Tensor[DType.float32], b: Tensor[DType.float32]) -> Tensor[DType.float32]:
    # Hardware-level SIMD vectorisation and memory safety without GC!
    let size = a.num_elements()
    var result = Tensor[DType.float32](size)
    
    # Parallelize across CPU vector registers and GPU tensor cores:
    vectorize[simd_width](calculate_slice)
    return result
```

When you use `fn`, Mojo behaves like Rust or C++:

1. **Static Typing and Structs**: Values are unboxed, stack-allocated, and laid out contiguously in memory.
2. **Borrow Checking and Ownership**: Mojo introduces compile-time lifetime analysis (`borrowed`, `inout`, `owned`) inspired by Rust, guaranteeing memory safety without the overhead of a garbage collector.
3. **First-Class Hardware Vectorization**: You can write explicit Single Instruction Multiple Data (SIMD) code and parallelize loops across physical hardware vector registers in single lines of code.

```text
The Speed Progression (Mandelbrot Benchmark):
- Python 3.11 (CPython):    1,027 seconds (Baseline: 1x)
- PyPy (JIT Compiled):         46 seconds (22x faster)
- Mojo (Scalar C mode):         0.20 seconds (5,100x faster)
- Mojo (SIMD + Multi-core):     0.03 seconds (35,000x faster!)
```

## Can Mojo Actually Dethrone Python?

Achieving mind-boggling benchmarks in micro-benchmarks is one thing; replacing Python's gargantuan ecosystem of libraries (NumPy, PyTorch, Pandas, Scikit-learn) is another beast entirely.

Mojo addressed this with native interoperability: you can import any existing Python library directly into your Mojo script using a shared CPython runtime instance:

```mojo
from python import Python

let np = Python.import_module("numpy")
let arr = np.array([1, 2, 3, 4])
print(arr)
```

Mojo showed the world that you do not have to accept sluggish performance just because you love readable syntax. It set off an AI compiler revolution that is redefining how developers write machine learning kernels.
