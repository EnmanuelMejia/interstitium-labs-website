#!/usr/bin/env python3
import json, collections

SLUG = "bs-computer-science-systems-core"
TITLE = "Carnegie Mellon \u2014 BS in Computer Science (SCS)"
DISCLAIMER = ("Independent study companion. Original educational material aligned to the publicly published curriculum of "
  "Bachelor of Science in Computer Science at Carnegie Mellon University. Not affiliated with, endorsed by, or sponsored by "
  "Carnegie Mellon University. Confers no degree, credit, or credential. All scenarios and lessons are original practice content; "
  "no course or textbook content is reproduced.")

ANSWERS = [0,1,2,3,1, 2,3,0,1,2, 3,0,1,2,3, 0,1,2,3,0, 1,2,3,0,1, 2,3,0,1,2, 3,0,1,2,0]
_counter = [0]
def sc(title, situation, prompt, correct, distractors, why, hint, objectives, mins=3):
    n = _counter[0]; _counter[0] += 1
    ans = ANSWERS[n]
    choices = []
    di = iter(distractors)
    for i in range(4):
        choices.append(correct if i == ans else next(di))
    return {"id": f"{SLUG}-sc{n+1}", "title": title, "situation": situation, "prompt": prompt,
            "evidence": [], "choices": choices, "answer": ans, "why": why, "hint": hint,
            "objectives": objectives, "mins": mins}

domains = []

# ---------------- Domain 1: Programming foundations ----------------
domains.append({
 "id": "cmucs-programming",
 "name": "Programming Foundations \u2014 Imperative Computation (15-122) & Functional Programming (15-150)",
 "summary": "The entry spine of the major, taken in the first year. 15-122 Principles of Imperative Computation (12 units; 15-112 or equivalent programming first, 15-151/21-127 as co-requisite) teaches specification, contracts and invariants in C0 and then C; its counterpart 15-150 Principles of Functional Programming (12 units) teaches recursion, induction and cost reasoning in Standard ML. Together they gate almost everything after them: 15-122 unlocks 15-213 and 15-210, and 15-150 unlocks 15-210 and software-construction work.",
 "key_points": [
   "A correct imperative program is a proof obligation: state the precondition, the loop invariant and the postcondition before trusting the loop",
   "Contracts are checked reasoning tools in 15-122 \u2014 requires/ensures clauses and invariants turn debugging into locating which obligation failed",
   "In SML, pattern matching plus structural recursion is the default design move; prove functions correct by induction on the datatype",
   "Extensional equivalence lets you swap implementations that behave the same on all inputs \u2014 the licence for refactoring functional code",
   "Work is the total operation count and span is the longest dependency chain; 15-150 introduces both before 15-210 builds parallel algorithms on them"
 ],
 "scenarios": [
  sc("The loop that sorted almost everything",
     "A first-year student in 15-122 has a selection-sort loop that passes the sample tests but fails on arrays containing duplicate minimum values. Their invariant only says the prefix is sorted, saying nothing about the prefix holding the smallest elements of the whole array.",
     "What is the principled fix?",
     "Strengthen the loop invariant to state both that the prefix is sorted and that every element in the prefix is no larger than every element in the suffix \u2014 the invariant is too weak to prove the postcondition, so the reasoning, not just the code, must change",
     ["Add more sample tests with duplicates until the bug shows up reliably and then patch the index arithmetic by trial and error \u2014 testing can reveal a bug but cannot show the invariant proves the result",
      "Sort the array twice so any element missed the first time is caught the second time \u2014 this hides the defect and doubles the cost without fixing the logic",
      "Rewrite the loop in SML so the type checker guarantees sortedness \u2014 types rule out many errors but do not by themselves prove an ordering property"],
     "A sorting postcondition has two halves: order inside the result and the right elements in it. An invariant that tracks only internal order can be maintained by a loop that still loses elements, so the failure on duplicates is a specification failure first. Strengthening the invariant makes each iteration provably preserve exactly what the final postcondition needs.",
     "Ask what the invariant must say on the very last iteration, when the suffix is empty.",
     "15-122 \u2014 invariants, contracts and correctness of imperative programs", 3),
  sc("Proving the mirror function",
     "In 15-150 a student defines a function that reverses a list by structural recursion and is asked to show it is its own inverse. A direct attempt at induction on the list stalls in the step case because the recursive call appears under an append.",
     "What proof move unblocks it?",
     "Generalise the claim first \u2014 prove a lemma about how the helper (reverse-append) distributes over append for all lists, then derive the inverse property as a corollary \u2014 strengthening the induction hypothesis is the standard escape when the step case is stuck",
     ["Test the function on lists of length up to ten and present the runs as evidence \u2014 finite testing samples the claim but the theorem is about all lists",
      "Switch to an imperative array reversal where the loop is easier to trace \u2014 changing paradigms abandons the functional proof the course is teaching",
      "Assume the step case as an axiom since the base case is obvious \u2014 an unproved step is exactly where an incorrect recursive definition would hide"],
     "Induction fails in the step case when the statement is too weak to push the recursive call through the surrounding context, here append. Proving a more general lemma about the accumulating helper gives the step enough strength, and the original claim follows. This generalise-then-specialise pattern recurs throughout 15-150 and 15-251.",
     "When induction stalls, do not push harder on the same statement \u2014 make the statement stronger.",
     "15-150 \u2014 structural induction and equational reasoning about functional programs", 3),
  sc("Skipping the on-ramp",
     "A newly admitted SCS student with no prior programming wants to start directly in 15-122 to 'save a semester', skipping 15-112 Fundamentals of Programming. 15-122 assumes students arrive already able to write, test and debug small programs, and it moves at that pace from week one.",
     "What should the advisor recommend?",
     "Take 15-112 first and shift the rest of the sequence by one semester with an advisor-built plan \u2014 the published sample sequence is designed so students who start with 15-112 and/or 21-120 still finish in four years",
     ["Enrol in 15-122 and plan to learn basic programming from the first two weeks of lectures \u2014 the course's published prerequisite exists because those weeks assume the skill already",
      "Take 15-122 and 15-112 concurrently so the easier course supports the harder one \u2014 concurrent enrolment violates the prerequisite direction and doubles the programming load at the steepest point",
      "Skip programming preparation entirely and start with 15-151 mathematics instead \u2014 proof skill does not substitute for the coding fluency 15-122's assignments demand"],
     "Prerequisite chains in this curriculum encode assumed fluency, not mere exposure. The catalog's own sample sequence explicitly accommodates starting with 15-112 and/or 21-120 and still graduating in four years, so the on-ramp costs nothing in total time while removing the single biggest failure risk in the first semester.",
     "Check what the official sample sequence says about students without introductory programming credit.",
     "Curriculum sequencing \u2014 15-112 \u2192 15-122 prerequisite chain and the four-year sample plan", 2),
  sc("One function, two jobs",
     "A 15-150 homework solution uses a single higher-order function with a tangle of conditionals to both filter a list and accumulate a sum, and the student cannot explain its cost. The course staff suggest decomposing it.",
     "What decomposition follows the course's design discipline?",
     "Separate the traversal pattern from the per-element work \u2014 express filtering and summing as instances of reusable higher-order combinators (map, filter, fold) so each piece has a clear specification and a known cost \u2014 abstraction is how functional programs stay reason-able",
     ["Merge everything into one recursive function to avoid function-call overhead \u2014 premature micro-optimisation destroys the structure that makes correctness and cost analysable",
      "Replace the combinators with explicit loops translated line-by-line from C \u2014 transliterated imperative style forfeits the paradigm the course exists to teach",
      "Add comments explaining the tangle instead of restructuring it \u2014 documentation describes complexity; decomposition removes it"],
     "Higher-order combinators package a traversal once, with a proved specification and a standard cost, so client code only supplies the small varying piece. Splitting filter and fold apart makes each property \u2014 what is kept, what is accumulated \u2014 provable in isolation, which is precisely the decomposition skill 15-150 grades.",
     "Name the two different jobs the code is doing; each deserves its own combinator.",
     "15-150 \u2014 higher-order functions, abstraction and cost analysis", 3),
  sc("The function that never answered",
     "A student's SML function works on every test they tried but loops forever on the empty-tree case they never tested, because one recursive branch makes no progress toward a base case. They argue the function is 'mostly total'.",
     "How should a TA respond?",
     "Treat totality as part of the specification \u2014 a function that diverges on a legal input is incorrect on that input, so identify the non-progressing branch, restore structural decrease, and prove termination by induction on the datatype \u2014 partial correctness alone does not satisfy a total specification",
     ["Accept the solution because divergence is a runtime issue, not a correctness issue \u2014 in this course's semantics a diverging program produces no value and fails its contract",
      "Add a global step counter that raises an exception after a million steps \u2014 a watchdog masks the design error and changes the function's meaning on deep inputs",
      "Delete the empty-tree test from the test suite since real inputs are never empty \u2014 base cases are exactly where recursive definitions most often break"],
     "15-150's notion of correctness includes termination: a proof must show the function is total, defined on every value of its type, and decreases structurally on each recursive call. 'Mostly total' is not a category in the specification language \u2014 the empty case is a legal input and the program fails it.",
     "Ask: on which legal input does the function fail to produce a value?",
     "15-150 \u2014 totality, structural recursion and program correctness", 3),
 ]})

# ---------------- Domain 2: Mathematics ----------------
domains.append({
 "id": "cmucs-mathematics",
 "name": "Mathematical Foundations \u2014 15-151, Calculus, Linear Algebra (21-241) & Probability",
 "summary": "Six mathematics courses (58 units in the catalog summary) run alongside the CS core: 15-151 Mathematical Foundations for Computer Science (or 21-127 Concepts of Mathematics) in the first semester, the calculus sequence (21-120/21-122 and a three-dimensional/vector calculus course such as 21-259 or 21-266), a matrix/linear-algebra course (21-241 or 21-242), and one probability course chosen from options including 15-259 Probability and Computing, 21-325 and 36-218/36-226. This layer supplies the proof, counting, linear-algebra and random-variable machinery that 15-251, 15-451 and the AI elective presuppose.",
 "key_points": [
   "Proof is a programming skill in this major: induction, invariants, contradiction and counting arguments are the verification tools for code",
   "Linear algebra is the language of transformations: a matrix is a linear map, and composition, rank, null space and eigenvalues predict what it does",
   "Probability in CS is computational: linearity of expectation and conditioning solve randomised-algorithm questions without enumerating sample spaces",
   "Calculus feeds the upper curriculum \u2014 gradients, approximation and multivariable change underlie optimisation in machine learning and graphics",
   "Prerequisite discipline: 15-151/21-127 is co-requisite with 15-122 and prerequisite for 15-150 \u2014 delaying it delays the whole core"
 ],
 "scenarios": [
  sc("Choosing the induction variable",
     "A sophomore must prove that every full binary tree with n internal nodes has exactly n+1 leaves. Induction on the number of nodes stalls because removing a leaf changes both counts at once in a confusing way.",
     "What is the cleanest proof structure?",
     "Use structural induction on the tree itself \u2014 a leaf is the base case, and an internal node combines two smaller trees whose leaf counts add, with the root contributing no leaf \u2014 the datatype's own recursion is the induction principle",
     ["Count leaves for trees of size 1 through 8, observe the pattern, and present the table as the proof \u2014 observed patterns suggest theorems; they do not establish them for all sizes",
      "Prove it by induction on the height alone and ignore subtree sizes \u2014 height induction can work but forces awkward case work the structural form avoids",
      "Appeal to a known formula for Catalan numbers \u2014 importing a heavier result hides the elementary counting relationship the exercise targets"],
     "Trees are defined recursively, so structural induction matches the definition: each case is exactly one constructor, and the inductive hypotheses are about the immediate subtrees the count actually combines. Choosing the induction principle that mirrors the data is the core proof-design skill taught in 15-151 and reused in 15-150 and 15-251.",
     "Mirror the definition: one proof case per way a tree can be built.",
     "15-151 / 21-127 \u2014 structural induction and proof design", 3),
  sc("The graphics matrix that collapsed a dimension",
     "In a domains-elective graphics project a student composes three transformation matrices and the rendered scene flattens onto a plane. The product matrix has rank 2 even though two of the three factors are rotations.",
     "What does the linear algebra say, and where is the fault?",
     "One factor must be a non-invertible scaling (a zero scale on one axis) \u2014 rank of a product cannot exceed the smallest factor rank, and rotations are invertible, so the flattening was introduced by the singular factor and no later rotation can undo it",
     ["The rotations were applied in the wrong order and swapping them restores the volume \u2014 reordering changes orientation, but a product containing a rank-2 factor stays rank 2 in any order",
      "Floating-point round-off accumulated until a dimension vanished \u2014 round-off perturbs values slightly; it does not collapse a whole dimension exactly",
      "The scene graph needs more vertices to fill the dimension back in \u2014 vertex count is unrelated to the rank of the transformation"],
     "Rank is monotone under multiplication: rank(AB) \u2264 min(rank A, rank B), and invertible factors (rotations, non-zero scalings) preserve rank. A rank-2 product therefore certifies a singular factor, and information destroyed by a projection cannot be recovered downstream \u2014 the same reasoning 21-241 teaches for solving and inverting systems.",
     "Ask which single factor, applied alone, already flattens its input.",
     "21-241 \u2014 matrices as linear transformations, rank and invertibility", 3),
  sc("The alarming test result",
     "A student builds a screening classifier for a rare campus health condition affecting 1 in 1,000 people. The test is 99% sensitive and 99% specific, yet when it flags a student, the student insists there is a 99% chance they have the condition.",
     "What is the correct probability analysis?",
     "Apply Bayes' rule with the base rate \u2014 among flagged students, true cases are about 0.99\u00d70.001 of the population while false alarms are about 0.01\u00d70.999, so a flagged student has roughly a 9% chance of having the condition \u2014 the base rate dominates when the condition is rare",
     ["The student is right: 99% accuracy in both directions means a positive result is 99% trustworthy \u2014 this confuses the test's conditional accuracy with the posterior, ignoring how rare the condition is",
      "The probability is 50% because the result is either right or wrong \u2014 equally likely outcomes is not a principle; the two outcomes here have very different weights",
      "Re-run the same test once and treat two positives as certainty \u2014 a second test helps, but the posterior must still be computed, and correlated errors limit the gain"],
     "Bayes' rule weighs the likelihood by the prior. With prevalence 0.001 the false-positive pool from the healthy 99.9% of the population is roughly ten times the true-positive pool, giving a posterior near 9%. This base-rate discipline is exactly what the probability requirement (15-259 / 21-325 / 36-218 options) exists to build \u2014 and what the AI elective's probabilistic reasoning assumes.",
     "Compare the sizes of the two groups that produce a positive flag: true cases versus false alarms.",
     "Probability requirement \u2014 conditional probability, Bayes' rule and base rates", 3),
  sc("Counting the committee schedules",
     "An advisee must count how many ways a 5-person project team can be formed from 12 volunteers so that at least one of two specific senior students is included, and keeps double-counting teams that include both seniors.",
     "What counting strategy resolves it cleanly?",
     "Count the complement or use inclusion\u2013exclusion deliberately \u2014 total teams minus teams with neither senior (choose all 5 from the other 10) gives the answer in one subtraction, with no double count \u2014 choosing the complement is the standard move when 'at least one' appears",
     ["Add the teams containing senior A to the teams containing senior B and report the sum \u2014 that sum counts the both-senior teams twice, which is the error already present",
      "List the teams by hand in a spreadsheet and deduplicate \u2014 feasible for tiny cases but it teaches nothing and collapses at the sizes combinatorics is used for",
      "Divide the double-counted sum by two to fix it \u2014 only the overlap was doubled, so halving the whole sum undercounts everything else"],
     "'At least one' conditions are the classic signal for complement counting or inclusion\u2013exclusion: the complement ('neither') is a single clean binomial coefficient. Recognising which formulation makes the count a single term rather than an overlapping sum is a core 15-151 counting skill.",
     "Count the opposite event \u2014 teams with neither senior \u2014 and subtract from everything.",
     "15-151 / 21-127 \u2014 combinatorics, inclusion\u2013exclusion and complement counting", 2),
  sc("Gradient descent that ran uphill",
     "A junior starting the AI elective prototypes gradient descent on a two-variable loss from the vector-calculus course. The iterates diverge even with a tiny step size, and inspection shows they updated each variable using the other variable's partial derivative.",
     "What concept diagnoses the bug?",
     "The gradient is the vector of partial derivatives in matching coordinate order, and descent steps along its negative \u2014 swapping components follows a different vector field entirely, one that need not decrease the loss at all \u2014 multivariable calculus, not tuning, is at fault",
     ["The step size is still too large; shrink it further until it converges \u2014 a wrong direction diverges or wanders at almost any step size; the direction itself is incorrect",
      "The loss function must be non-convex, so divergence is expected and acceptable \u2014 non-convexity complicates the endpoint but a correct gradient step still locally decreases a smooth loss",
      "Normalise the data again, since feature scaling fixes all optimisation problems \u2014 scaling changes conditioning, not a component swap in the gradient"],
     "Gradient descent is applied vector calculus: \u2207f collects the partials coordinate by coordinate, and the negative gradient is the direction of steepest local decrease. A permuted gradient is simply a different, unjustified direction. This is why the curriculum's calculus strand (through 21-259/21-266 vector calculus) is a genuine prerequisite for understanding, not just using, machine learning.",
     "Write the gradient symbolically for a simple f(x,y) and compare component by component.",
     "Calculus sequence \u2014 gradients, partial derivatives and optimisation", 3),
 ]})

# ---------------- Domain 3: Theoretical CS ----------------
domains.append({
 "id": "cmucs-theory",
 "name": "Theoretical Computer Science \u2014 Great Ideas in Theoretical CS (15-251)",
 "summary": "15-251 Great Ideas in Theoretical Computer Science (12 units, sophomore fall in the sample sequence, after 15-122 and 15-151) is the major's theory core: finite automata and regular languages, computability and undecidability by reduction, complexity classes and NP-completeness, probability and randomised computation, and number-theoretic and graph-theoretic ideas that recur across the field. Its reasoning style \u2014 definitions first, then construction or reduction \u2014 is the prerequisite mindset for 15-451 Algorithm Design and Analysis.",
 "key_points": [
   "Regular languages are exactly what finite memory can recognise: DFAs, NFAs and regular expressions describe the same class, and the pumping argument shows its limits",
   "Undecidability is proved by reduction: transform a known undecidable problem into the target so a solver for the target would solve the known one",
   "NP-completeness is also reduction, in the other practical direction: reduce a known NP-complete problem to yours to show yours is at least as hard",
   "Randomness is a computational resource with analysable guarantees \u2014 repeat a one-sided-error test and the error probability shrinks exponentially",
   "15-251 sits before 15-451 in the chain: its automata, graphs and counting are assumed, not retaught, by the algorithms core"
 ],
 "scenarios": [
  sc("Finite memory meets an infinite obligation",
     "A student proposes a single DFA that recognises strings of the form a^n b^n for all n, arguing they will 'just add more states' for larger n. The design review must settle whether any finite automaton can do this job.",
     "What is the decisive argument?",
     "No DFA can do it \u2014 a finite automaton has fixed memory, so for n larger than the state count two different prefixes become indistinguishable to it, and the pumping/limit argument shows some a^n b^m with n\u2260m is accepted \u2014 the language is not regular and needs a stack or counter",
     ["The DFA works if given enough states, for example a million \u2014 any fixed bound fails for n beyond it, and the language quantifies over all n",
      "Convert the DFA to a regular expression to gain the missing power \u2014 regular expressions recognise exactly the same class as DFAs, so conversion adds nothing",
      "Use an NFA instead, since nondeterminism is strictly stronger \u2014 for finite automata nondeterminism adds convenience, not power; NFA and DFA languages coincide"],
     "Regularity is a statement about bounded memory. With finitely many states, the automaton must merge two prefixes a^i and a^j, after which it cannot distinguish how many b's should follow \u2014 so it errs on one of them. This distinguishability argument is the heart of 15-251's automata unit and the template for its later limitative results.",
     "How many different pasts must the machine tell apart, and how many states does it have?",
     "15-251 \u2014 finite automata, regularity and its limits", 3),
  sc("The perfect program checker",
     "For a software-engineering project a student proposes building a tool that reads any C0 program and infallibly reports whether it ever divides by zero. A TA who has finished 15-251 objects that the project is promising the impossible.",
     "Why is the TA right?",
     "Deciding a nontrivial semantic property of all programs is undecidable \u2014 a perfect checker would let you settle halting-style questions by encoding 'halt' as 'divide by zero', so only approximate checkers (sound warnings, or complete-but-noisy ones) can exist",
     ["The tool is feasible with a large enough test suite generated automatically \u2014 testing samples behaviours; the promise was a verdict for every program, including adversarial ones",
      "The tool fails only because C0 is Turing complete in the classroom subset \u2014 restricting syntax helps in practice, but the claim was about arbitrary programs in a general language",
      "Division by zero is a runtime fault, so a static checker just needs better dataflow analysis \u2014 dataflow analysis is exactly such an approximation; it must sometimes warn on safe programs or miss unsafe ones"],
     "Reduction is the proof: given any program, mechanically rewrite it so it divides by zero exactly when the original halts; a perfect divide-by-zero oracle would then decide halting, which is impossible. Real tools therefore choose which side to err on. Recognising an undecidable specification before building it is a signature 15-251 outcome.",
     "If the checker existed, what famous impossible problem could you solve with it as a subroutine?",
     "15-251 \u2014 computability, halting and reduction", 3),
  sc("The timetable that resisted every algorithm",
     "A capstone team modelling exam timetabling as graph colouring has spent weeks hunting for a polynomial-time exact algorithm. Their advisor asks them to stop and reconsider the problem's status before the next milestone.",
     "What should the team establish, and then do?",
     "Show the problem is NP-complete by reducing a known NP-complete problem (such as 3-SAT or graph colouring itself) to their formulation \u2014 then pivot the project to exact solvers for modest sizes, approximation, or heuristics with honest guarantees \u2014 hardness evidence redirects engineering effort",
     ["Keep searching: NP-complete problems usually yield to a clever greedy rule \u2014 decades of failed attempts plus completeness results are evidence no such rule exists unless P = NP",
      "Reformulate the timetable in Prolog and let the solver run longer \u2014 changing language does not change worst-case complexity; exponential search stays exponential",
      "Declare the problem undecidable and abandon computational approaches \u2014 NP-complete problems are decidable; they are (believed) intractable, a different and weaker statement"],
     "NP-completeness, proved by reduction from a known complete problem, is the professional signal to change strategy: invest in SAT/ILP solvers, approximation bounds or restricted cases rather than an exact polynomial algorithm. The team keeps a rigorous project \u2014 only its success criterion changes from 'fast and exact' to 'principled under hardness'.",
     "What would a reduction from a known hard problem tell you that another month of algorithm hunting would not?",
     "15-251 \u2014 complexity, NP-completeness and reduction", 3),
  sc("One-in-a-million, repeated",
     "A randomised primality-style test used in a 15-251 problem set errs on at most one quarter of random choices when the input is composite. A student needs the error below one in a billion and proposes finding a better single test.",
     "What does the theory of randomised computation prescribe?",
     "Repeat the independent test about fifteen times and accept only if every run accepts \u2014 one-sided error multiplies: (1/4)^15 is far below 10^-9, so amplification by repetition, not a new test, is the standard construction",
     ["Run the test twice and take a majority vote of two \u2014 two runs cannot even form a majority, and the error bound barely improves",
      "Replace randomness with exhaustive search over all witnesses \u2014 exhaustive checking destroys the efficiency that made the randomised test attractive",
      "Accept a 25% error because the course calls the test 'probably correct' \u2014 the error parameter is tunable by repetition; settling for the base rate wastes the method's main strength"],
     "For one-sided error, independent repetitions multiply the failure probability: k runs err with probability at most (1/4)^k, which drops below one in a billion at k = 15. Amplification is why randomised algorithms are practical \u2014 certainty is bought with repetitions, each cheap, rather than with a fundamentally better test.",
     "If each independent run multiplies the error by 1/4, how many runs shrink it past 10^-9?",
     "15-251 \u2014 randomised computation, probability amplification", 2),
  sc("Closure as a design tool",
     "Building a scanner for a small language in a systems project, a student hand-codes recognisers for identifiers, numbers and comments separately and asks whether combining them into one automaton can possibly stay finite-state.",
     "What do the closure properties of regular languages guarantee?",
     "Regular languages are closed under union, concatenation, star, intersection and complement \u2014 so separately built finite recognisers can be mechanically combined (via NFA constructions and subset construction) into one DFA for the whole token set \u2014 modular construction is licensed by the theorems",
     ["Combining recognisers requires a pushdown automaton because the combined language is larger \u2014 size is not the criterion; the closure theorems keep the combination inside the regular class",
      "Only union is safe; intersection of two regular languages can be non-regular \u2014 intersection is also closed (product construction / De Morgan with complement), a standard 15-251 result",
      "The combined machine must be a Turing machine to simulate three recognisers in parallel \u2014 running finitely many finite automata in parallel is itself a finite product construction"],
     "Closure properties turn language design into algebra: build small recognisers for each token class and combine them with constructions whose correctness the course proves. This is why scanner generators work, and why knowing the exact closure list (and its pushdown analogue, where intersection fails) matters beyond the exam.",
     "Which operations did the course prove keep you inside the regular languages?",
     "15-251 \u2014 closure properties and automata constructions", 3),
 ]})

# ---------------- Domain 4: Algorithms ----------------
domains.append({
 "id": "cmucs-algorithms",
 "name": "Data Structures & Algorithm Design \u2014 15-210 and 15-451",
 "summary": "The algorithms spine: 15-210 Parallel and Sequential Data Structures and Algorithms (12 units, after 15-122 and 15-150) builds the abstract data types \u2014 sequences, sets, tables, priority queues, graphs \u2014 with work/span cost analysis in a functional setting, and 15-451 Algorithm Design and Analysis (12 units, junior fall, after 15-210 and 15-251) adds the design techniques: divide and conquer, dynamic programming, greedy methods, hashing, network flow, linear programming and coping with NP-hardness. The recommended texts named on the 15-451 course pages anchor the topic scope.",
 "key_points": [
   "Specify the ADT first, cost second: sequences, sets, tables and priority queues each admit several implementations whose work/span trade-offs 15-210 makes explicit",
   "Work is total operations; span is the critical path \u2014 a parallel algorithm is only as good as both numbers together",
   "Dynamic programming is justified by optimal substructure plus overlapping subproblems; greedy is justified by an exchange argument \u2014 confusing the two is the classic 15-451 error",
   "Amortised analysis (potential method) explains structures like union-find and splay-style trees whose worst case per operation is misleading",
   "When a problem is NP-hard, 15-451's toolkit is approximation, randomisation and special cases \u2014 with the guarantee stated, never implied"
 ],
 "scenarios": [
  sc("Parallel speed that wasn't",
     "A 15-210 student parallelises a scan over a sequence and reports work O(n) but is puzzled that the running time on many processors barely improves. Their divide-and-conquer combines results with a sequential pass up the recursion tree.",
     "What does work/span analysis reveal?",
     "The span is O(n) because the sequential combine forms a dependency chain as long as the input \u2014 with span that large, no number of processors helps; restructuring the combine as a balanced reduction tree brings the span to O(log n)",
     ["The work must secretly be O(n log n), which caps the speedup \u2014 extra work hurts efficiency, but even perfect work cannot beat a linear critical path",
      "The machine's processors are too slow; more cores will fix it \u2014 parallelism is bounded by work/span regardless of hardware",
      "Switch the whole computation to a purely sequential algorithm with a smaller constant \u2014 that gives up the parallel structure instead of repairing its span"],
     "Brent-style reasoning bounds running time below by both work/processors and span. A linear span means a chain of n dependent steps exists, so the schedule length is linear no matter the processor count. Balancing the combine tree is the canonical 15-210 fix: same work, logarithmic span.",
     "Find the longest chain of steps that must happen one after another.",
     "15-210 \u2014 work/span analysis and parallel algorithm design", 3),
  sc("Greedy meets its counterexample",
     "For coin change with denominations {1, 3, 4}, a student proposes the greedy 'largest coin first' rule for a 15-451 homework and conjectures it is always optimal. The target amount on the test is 6.",
     "What settles the conjecture, and what method actually solves the problem?",
     "The conjecture is false: greedy gives 4+1+1 (three coins) while 3+3 uses two \u2014 a single counterexample kills a greedy claim; dynamic programming over amounts, justified by optimal substructure, computes the true optimum",
     ["Greedy is optimal here because each coin divides the next larger one \u2014 3 does not divide 4, so the canonical-coin argument never applied",
      "The counterexample must be miscalculated since greedy is optimal for all coin systems used in courses \u2014 US-style canonical systems are the exception, not the rule",
      "Use breadth-first search over amounts instead of DP because DP is only for strings \u2014 DP applies to any problem with optimal substructure and overlapping subproblems, coin change included"],
     "Greedy correctness needs an exchange argument, and one concrete counterexample refutes it \u2014 here amount 6. Coin change has optimal substructure (an optimal solution contains an optimal solution for the remainder) with heavily overlapping subproblems, which is exactly the DP signature 15-451 teaches you to recognise.",
     "Try the smallest amount where greedy's first choice can be wrong.",
     "15-451 \u2014 greedy versus dynamic programming, exchange arguments and counterexamples", 3),
  sc("Choosing the table",
     "A 15-210 design question: a set ADT must support insert, delete and membership for keys arriving in adversarial order, with a guaranteed logarithmic cost per operation and ordered iteration for reports.",
     "Which implementation choice meets the specification?",
     "A balanced binary search tree (treap/AVL-style) keyed on the elements \u2014 it guarantees O(log n) work per operation in the worst case and yields sorted order by in-order traversal, which a hash table cannot promise",
     ["A hash table with a good hash function, since its expected cost is constant \u2014 expected cost is not the worst-case guarantee requested, and hashing destroys key order needed for the reports",
      "A sorted array, since binary search is logarithmic \u2014 search is fast, but insertion and deletion cost linear shifting on every update",
      "An unsorted linked list for O(1) insertion \u2014 membership then costs linear scan, violating the per-operation guarantee"],
     "ADT selection in 15-210 is constraint matching: worst-case logarithmic updates rule out arrays and lists; ordered iteration rules out hashing, whose strength is expected constant time without order. Balanced search trees are the structure that satisfies both constraints simultaneously, with treaps giving the bound in expectation over internal randomness.",
     "List the specification's hard constraints first; eliminate structures that violate any one of them.",
     "15-210 \u2014 abstract data types and implementation trade-offs", 3),
  sc("Assigning the reviewers",
     "A department must assign 40 paper submissions to reviewers so each paper gets two reviewers, no reviewer exceeds their stated capacity, and no one reviews a paper they co-authored. A student proposes a greedy sign-up sheet.",
     "What model solves it exactly?",
     "Model it as a bipartite flow network \u2014 source to reviewer nodes with capacity edges, reviewer-to-paper edges only where there is no conflict, paper nodes demanding two units to the sink \u2014 a max-flow computation then decides feasibility and produces the assignment",
     ["Greedy sign-up is optimal because every reviewer is interchangeable \u2014 conflicts and capacities make reviewers non-interchangeable; early greedy choices can strand later papers",
      "Solve it as a shortest-path problem on the conflict graph \u2014 path length is not the objective; the question is simultaneous capacity-respecting assignment",
      "Treat it as NP-hard and use random assignment with retries \u2014 bipartite matching/flow is polynomial; declaring hardness here gives up an exact method that exists"],
     "Assignment with capacities and eligibility is the textbook shape of max flow: capacities live on edges, eligibility is edge existence, and integrality of flow gives a genuine assignment, not fractions. Recognising when a combinatorial problem is a flow in disguise is a central 15-451 pattern \u2014 and the integrality theorem is what licenses reading the flow back as an assignment.",
     "Where do the capacities live, and what would one unit of flow mean?",
     "15-451 \u2014 network flow modelling and integrality", 3),
  sc("The union-find that looked slow",
     "Profiling a student's Kruskal implementation shows a single union operation occasionally walking a long chain, and a reviewer demands a different data structure because 'operations must be O(log n) worst case'. The implementation uses union by size with path compression.",
     "What is the correct defence?",
     "The amortised cost is the right measure \u2014 with union by size and path compression, m operations cost O(m \u03b1(n)) amortised; the occasional long walk pays down future walks, which a potential-function argument makes precise \u2014 worst-case-per-operation is the wrong contract for this structure",
     ["The reviewer is right; replace union-find with a balanced BST keyed by component \u2014 that structure solves a different problem and loses union-find's near-constant amortised behaviour",
      "Remove path compression so every operation has uniform cost \u2014 compression is exactly what creates the favourable amortisation; removing it makes things worse",
      "Charge the long walk to the input size and call the operation O(1) \u2014 amortised claims need the potential argument, not relabelling"],
     "Amortised analysis exists precisely for structures where expensive operations make future operations cheaper. Path compression flattens trees it touches, so a costly find prepays for many cheap ones; the potential method turns that intuition into the inverse-Ackermann bound. 15-451 expects you to choose the analysis that matches the structure's actual contract.",
     "After one expensive find, what do subsequent finds on the same nodes cost?",
     "15-451 \u2014 amortised analysis and union-find", 3),
 ]})

# ---------------- Domain 5: Systems core ----------------
domains.append({
 "id": "cmucs-systems",
 "name": "Computer Systems \u2014 Introduction to Computer Systems (15-213)",
 "summary": "15-213 Introduction to Computer Systems (12 units, freshman spring in the sample sequence, after 15-122) is the major's systems core and the prerequisite for the upper systems electives (operating systems, compilers, networks, databases). Its primary textbook, named on the course's own textbook page, anchors a topic scope that runs from bits and machine code through the memory hierarchy, linking, processes, virtual memory, I/O and network programming to concurrency.",
 "key_points": [
   "Integers are not mathematical integers and floats are not reals: fixed-width two's-complement and IEEE floating point have exact, examinable rules",
   "The memory hierarchy rules performance: cache-friendly access patterns routinely matter more than operation counts",
   "A process is an abstraction with mechanics \u2014 fork, exec, signals and wait are how programs create, control and reap computation",
   "Virtual memory gives each process a private address space; the page table, TLB and cache together translate and accelerate every access",
   "Concurrency is shared state under interleaving: race conditions and deadlock are specification errors, fixed by discipline (locks, ordering), not by luck"
 ],
 "scenarios": [
  sc("The transpose that crawled",
     "A student's matrix transpose over a large array is ten times slower than a classmate's, though both do identical arithmetic. Profiling shows the slow version writes down columns of the destination, striding through memory by a full row length on every write.",
     "What principle explains the gap, and what is the standard fix?",
     "Spatial locality: strided writes miss the cache on nearly every access, while the fast version (with blocking/tiling where needed) reuses cache lines \u2014 in 15-213, memory access pattern, not instruction count, is the first performance suspect",
     ["The slow version must be using a worse big-O algorithm \u2014 both compute the same transpose element by element; the asymptotic work is identical",
      "The compiler failed to optimise the slow loop and a compiler flag will close a 10\u00d7 gap \u2014 optimisations help at the margins, but cache-miss behaviour is structural",
      "The destination array is fragmented on disk \u2014 the working set here is in memory; paging is not the mechanism behind a steady 10\u00d7 slowdown"],
     "Caches move data in lines, not words. Row-wise access touches each loaded line many times; column-strided access uses one word per line and pays a miss per element. Blocking restores reuse inside a tile that fits in cache. This memory-hierarchy reasoning is the performance core of 15-213 and its primary text.",
     "Count cache-line uses per miss in each traversal order.",
     "15-213 \u2014 memory hierarchy, caches and locality", 3),
  sc("When x squared was negative",
     "A C program from a 15-213 lab checks whether x*x >= 0 for an int x and branches as if it were mathematically guaranteed. For x = 50000 the check fails, astonishing the student.",
     "What happened?",
     "Signed integer overflow: 50000\u00b2 exceeds the 32-bit signed range and wraps to a negative two's-complement value \u2014 machine integers are modular arithmetic, not mathematical integers, and signed overflow must be prevented or checked with wider types",
     ["The CPU's multiplier is unreliable at large magnitudes \u2014 hardware arithmetic is exact within its defined modular semantics; the surprise is in the programmer's model",
      "The compiler has a bug in its optimiser \u2014 optimisers exploit the same rules; the source-level assumption was false first",
      "The value was converted to float and lost precision \u2014 no float is involved; the wrap is integer modular behaviour"],
     "Two's-complement arithmetic is arithmetic modulo 2^32 (with signed interpretation), so products wrap. 15-213's first great reality \u2014 ints are not integers, floats are not reals \u2014 is taught precisely so systems programmers reason about representation limits before they become security or correctness bugs.",
     "Compute 50000 squared and compare it with the largest 32-bit signed integer.",
     "15-213 \u2014 data representation, two's complement and overflow", 2),
  sc("Zombies in the shell lab",
     "A student's simple shell runs commands but gradually accumulates defunct child processes, and its prompt sometimes returns before background jobs finish. The student proposes ignoring SIGCHLD entirely.",
     "What does the process model require instead?",
     "Reap children with wait/waitpid \u2014 terminated children persist as zombies until the parent collects their status; the shell must install a SIGCHLD handler (or wait appropriately) and track job state, because ignoring the signal leaves process-table entries and broken job control",
     ["Kill the zombies with kill -9 from the shell \u2014 a zombie is already dead; there is nothing left to kill, only a status left to reap",
      "Restart the shell whenever zombies appear \u2014 restarts hide the leak and lose the user's session; the lifecycle bug remains",
      "Make every command run with exec so no children exist \u2014 exec replaces the shell itself, so the shell could run exactly one command ever"],
     "Fork creates a child; when it exits, the kernel keeps its exit status until the parent waits. A shell is a process manager: signal handling, reaping and foreground/background bookkeeping are its actual specification. This fork/exec/wait discipline is the process unit of 15-213 in its most applied form.",
     "Who is responsible for collecting a dead child's exit status?",
     "15-213 \u2014 exceptional control flow, processes and signals", 3),
  sc("Two threads, one balance",
     "Two threads in a course project each deposit into a shared account variable with a load\u2013add\u2013store sequence. Under load, deposits silently vanish, though each thread's code is 'obviously correct' when read alone.",
     "What is the defect and the disciplined fix?",
     "A data race: the read-modify-write sequence is not atomic, so interleavings lose updates \u2014 protect the critical section with a mutex (or make the update atomic) so each deposit completes indivisibly; correctness under concurrency is a property of all interleavings, not of single-thread traces",
     ["The threads need to run on separate cores so they stop interfering \u2014 separate cores still share memory and interleave; hardware placement does not create atomicity",
      "Insert a short sleep so the threads rarely collide \u2014 timing tweaks change the probability of the bug, never its possibility; rare races are still races",
      "Declare the variable volatile so the compiler keeps it fresh \u2014 volatility concerns compiler caching of values, not the atomicity of a three-step update"],
     "Concurrency correctness means every legal interleaving preserves the invariant. Load\u2013add\u2013store has interleavings that lose a deposit, so the code is wrong even if it usually works. Mutex discipline \u2014 one lock per shared invariant, held for the whole critical section \u2014 is the 15-213 concurrency unit's central habit.",
     "Draw two threads' steps interleaved so that both read the same starting balance.",
     "15-213 \u2014 concurrency, races and synchronisation", 3),
  sc("The library that wouldn't link",
     "A multi-file C project fails at link time with an undefined reference to a helper that plainly exists in another .c file, and in a second file a static helper with the same name causes no conflict at all.",
     "What linking concepts explain both facts?",
     "Symbols have scope and strength: a non-static function defined in one object file resolves references from others at static link time, so the undefined reference means that object was not actually linked (or the symbol is static/renamed) \u2014 while static symbols are file-local and never collide across files",
     ["The linker searches files alphabetically, so renaming the file fixes it \u2014 link order can matter for archives, but it does not make an omitted object file's symbol appear",
      "The helper needs to be declared volatile to be visible across files \u2014 visibility across translation units is governed by linkage, not storage qualifiers of that kind",
      "Both files should #include the helper's .c file so the code is present everywhere \u2014 textual inclusion duplicates definitions and creates the very multiple-definition errors linking rules exist to prevent"],
     "Linking is symbol resolution across object files: global symbols are the contract between translation units, static symbols are private, and headers declare while exactly one file defines. Diagnosing an undefined reference means asking which object was supposed to provide the symbol and whether it reached the link \u2014 core 15-213 linking material.",
     "Ask of the missing symbol: which object file was supposed to define it, and was that file in the link?",
     "15-213 \u2014 linking, symbols and object files", 3),
 ]})

# ---------------- Domain 6: Constrained electives: languages & systems ----------------
domains.append({
 "id": "cmucs-languages-systems-electives",
 "name": "Constrained Electives \u2014 Logic & Languages and Software Systems",
 "summary": "Beyond the core, the degree requires one Logic/Languages elective and one Software Systems elective (each at least 9 units) from published constrained lists. These are the degree's depth gates: compilers (15-411), operating systems (15-410), networking and distributed systems (15-440/15-441), database systems (15-445, whose Fall 2026 syllabus states it satisfies the Software Systems elective and requires 15-213), and the logic/type-theory courses that grow out of 15-150 and 15-251. Choices here must respect their 15-213 and 15-150 prerequisite roots.",
 "key_points": [
   "A compiler is a sequence of meaning-preserving translations: lexing, parsing, semantic analysis, intermediate representations, optimisation, code generation",
   "Type soundness is the Logic/Languages promise: well-typed programs do not get stuck \u2014 progress and preservation are its two halves",
   "Operating systems virtualise and multiplex: processes, virtual memory, concurrency control and file systems are one design problem, gated on 15-213",
   "Database systems are applied systems design: storage, indexing, query processing, transactions and recovery \u2014 15-445's syllabus lists exactly these layers and names its textbook",
   "Constrained electives are not free choice: each must come from its published list and its prerequisites (15-213 for systems; 15-150/15-251 for languages) must be scheduled first"
 ],
 "scenarios": [
  sc("The optimisation that changed the answer",
     "In a compilers course project, a student's optimisation pass deletes a computation whose result feeds only a branch that 'never executes in tests', and a hidden test then produces a different program output.",
     "What correctness criterion did the pass violate?",
     "Semantic preservation: every compiler transformation must preserve observable program behaviour for all inputs, not just tested ones \u2014 reachability in a test suite is not unreachability in the program, so the pass needed a proof-grade (static-analysis) justification",
     ["The pass was too aggressive because it ran at -O2 rather than -O1 \u2014 optimisation levels are packaging; an incorrect transformation is incorrect at any level",
      "The hidden test is unfair because it uses untested inputs \u2014 a compiler's contract quantifies over all legal inputs; tests merely sample it",
      "Register allocation must have spilled the value \u2014 the described failure happens at transformation time, before allocation enters the picture"],
     "Compiler phases trade in representations of the same meaning. The correctness standard is a theorem-shaped claim \u2014 for every input, same observable behaviour \u2014 which is why the Logic/Languages elective leans on the semantics and proof techniques from 15-150 and 15-251 rather than on test coverage.",
     "State the compiler's correctness contract with a 'for all inputs' in it.",
     "Logic/Languages elective (15-411) \u2014 compiler correctness and program semantics", 3),
  sc("Scheduling the systems depth",
     "A sophomore wants to take the database systems course and the operating systems course in the coming fall, but has not yet taken 15-213. Both target courses build directly on machine-level code, memory and process concepts.",
     "What is the advisor's correct call?",
     "Defer both and take 15-213 first \u2014 the database syllabus itself publishes 15-213 as its prerequisite, and systems electives assume its vocabulary from week one; use the term for 15-213 plus a math or humanities requirement instead",
     ["Take both and read the systems textbook over the summer to catch up \u2014 self-study does not replicate a prerequisite the catalog publishes and the courses pace against",
      "Take databases but not operating systems, since databases are 'just SQL' \u2014 the CMU database course is an internals course (storage, transactions, recovery) taught in C++, not a SQL-usage course",
      "Petition to waive prerequisites for both to stay on an accelerated plan \u2014 waivers exist for exceptional preparation, not for impatience with the published chain"],
     "The constrained-elective lists sit atop the core: 15-445's own Fall 2026 syllabus names 15-213 as prerequisite, and its projects assume systems programming fluency. Respecting the chain is not bureaucracy \u2014 it is the difference between learning database internals and drowning in their prerequisites mid-semester.",
     "Read the target course's own syllabus for its stated prerequisite line.",
     "Curriculum sequencing \u2014 15-213 as prerequisite for Software Systems electives", 2),
  sc("The transfer that appeared twice",
     "In a databases project, two concurrent transfers between the same accounts both read the old balance, both add their amount, and both write back \u2014 one transfer vanishes, yet each transaction individually 'committed successfully'.",
     "Which transaction concept was violated, and what mechanism addresses it?",
     "Isolation: concurrent transactions must be equivalent to some serial execution \u2014 the lost update is the classic isolation anomaly, addressed by concurrency control (two-phase locking or timestamp/MVCC schemes) and by choosing an isolation level with the anomaly trade-offs understood",
     ["Durability: the write must not have reached disk \u2014 both transactions report success and the value seen afterwards is one of their writes, so persistence is not the missing property",
      "Atomicity: one transaction should have rolled back entirely \u2014 neither transaction failed midway; the error is in their interleaving, not in partial completion",
      "Consistency of the schema: a constraint should have rejected the second write \u2014 no declared constraint is violated by either balance individually; the lost update is legal value by legal value"],
     "ACID's I is the property this scenario tests: without isolation, interleaved read-modify-write cycles lose updates exactly as in the 15-213 race, now at transaction granularity. The database course's concurrency-control unit (locking, timestamps, multiversion schemes) is the principled answer, with isolation levels as the explicit cost/guarantee dial.",
     "Name which letter of ACID talks about concurrent transactions not interfering.",
     "Software Systems elective (15-445) \u2014 transactions, isolation and concurrency control", 3),
  sc("Languages or systems first?",
     "A junior fascinated by how programming languages are designed must pick one constrained elective this year and the other next year. They have strong 15-150 and 15-251 grades and are considering the principles-of-programming-languages direction versus an operating systems course that needs a heavy C workload in a semester already carrying two lab courses.",
     "What advising logic best fits the curriculum's structure?",
     "Sequence by prerequisite strength and load, not by label \u2014 take the Logic/Languages elective now while its 15-150/15-251 foundations are fresh and the semester's other load is proof-friendly, and schedule the systems elective in a term that can carry its implementation weight \u2014 both requirements must be met, so the decision is ordering under constraints",
     ["Take the systems course now because it 'looks better for internships' regardless of load \u2014 a failed or shallow pass serves neither the requirement nor the transcript",
      "Skip the Logic/Languages elective by counting a second AI course toward it \u2014 constrained categories are published lists; an AI course does not migrate between categories",
      "Take both in the heavy semester to finish requirements early \u2014 stacking two project-heavy constrained electives against two lab courses is the overload pattern advisors exist to prevent"],
     "Constrained electives are a covering problem with prerequisites and workload: the categories are fixed by the published lists, so advising works on order. Matching a course to the semester whose other demands complement it \u2014 and to the recency of its prerequisite courses \u2014 is how the curriculum's flexibility is meant to be used.",
     "Both electives are required \u2014 so ask which semester can carry which kind of work.",
     "Curriculum advising \u2014 constrained elective categories and sequencing", 3),
  sc("Consensus on a flaky network",
     "A distributed systems project team assumes their three replicas will always agree instantly on the latest value, and designs a protocol with no timeouts and no notion of partial failure. Their instructor asks what assumption the real Internet violates.",
     "What must the design reckon with?",
     "Partial failure and asynchrony: messages delay and nodes fail independently, so agreement protocols must make progress under timeouts and quorums and must state their consistency guarantee explicitly \u2014 'always agree instantly' is not an available property in an asynchronous network",
     ["Bandwidth: three replicas simply need a faster network to agree instantly \u2014 delay is not only about speed; failures and unbounded latency are the fundamental obstacles",
      "The replicas need identical hardware so their clocks tick together \u2014 clock drift persists across identical hardware, and agreement problems are deeper than synchronisation of clocks",
      "Encryption of the channels, which guarantees the replicas see the same messages \u2014 confidentiality does not provide ordering, delivery or agreement"],
     "Distributed systems, the senior branch of the Software Systems category, begins from the failure model: asynchronous communication, independent partial failure, and therefore explicit consistency/availability trade-offs. Protocols are designed and judged inside that model \u2014 the exact habit 15-440-style courses exist to install.",
     "List what can go wrong between two messages in a real network that cannot go wrong inside one process.",
     "Software Systems elective \u2014 distributed systems, failure models and consistency", 3),
 ]})

# ---------------- Domain 7: AI, domains, breadth & completion ----------------
domains.append({
 "id": "cmucs-ai-domains-completion",
 "name": "AI Elective, Domains Elective, SCS Electives, Minor/Concentration & Degree Completion",
 "summary": "The degree completes itself through breadth with structure: one Artificial Intelligence elective (options named in the catalog include 07-280 AI and ML I, 10-301 Introduction to Machine Learning, 11-411 Natural Language Processing and 15-281 AI: Representation and Problem Solving), one Domains elective from a larger area of CS, two additional SCS electives, a technical communication course (options include 76-270, 15-300 and 17-200 Ethics and Policy in Computing), 4 science/engineering courses, 7 humanities/arts courses, and a required minor in a second field or an SCS concentration (5\u20136 courses) inside the 360-unit total. The SCS Honors Research Thesis (07-599, senior year, 36 units) is the research capstone route.",
 "key_points": [
   "10-301's recommended texts define the AI elective's scope: concept learning, decision trees, linear and probabilistic models, neural networks, instance-based and reinforcement learning, and learning theory",
   "Evaluation is the AI discipline's conscience: held-out data, cross-validation and leakage control separate a learned model from a memorised dataset",
   "A Domains elective applies the core to one larger area (graphics, HCI, robotics, computational biology and others) \u2014 depth outside the logic/systems/AI triangle",
   "The minor-or-concentration requirement is structural, not decorative: 5\u20136 courses of coherent depth in a second field or an SCS concentration such as Algorithms and Complexity, Systems, Graphics or Programming Languages",
   "Completion is an audit against the published summary: 12 CS courses (125 units), 6 mathematics (58), technical communication, 4 science/engineering, 7 humanities/arts, minor/concentration \u2014 360 units minimum"
 ],
 "scenarios": [
  sc("The flawless training score",
     "An AI-elective project reports 99.8% accuracy, but the features were normalised using statistics computed over the entire dataset before the train/test split, and duplicate records appear on both sides of the split.",
     "What is wrong with the evaluation?",
     "Information leaked from test to train \u2014 preprocessing must be fit inside the training fold only, and duplicates must not straddle the split, or the held-out estimate measures memorisation and leakage, not generalisation \u2014 the honest fix is a clean pipeline and re-evaluation",
     ["Nothing is wrong: normalisation is unsupervised, so it cannot leak label information \u2014 leakage is about information flow from the evaluation set, which includes its feature distribution and near-duplicates, not only labels",
      "The model is simply very good; report the score with a note \u2014 an implausibly perfect score is itself evidence the evaluation protocol, not the model, deserves scrutiny first",
      "Increase the test-set size until the score drops to a believable number \u2014 a larger leaked test set estimates the same contaminated quantity more precisely"],
     "Machine learning's central epistemology is generalisation to unseen data, and the train/test protocol is its enforcement mechanism. Any statistic computed using test data \u2014 normalisation constants, duplicate twins \u2014 contaminates the estimate. 10-301's experimental-design material exists so graduates audit the protocol before believing the number.",
     "Trace every number used in training and ask whether any of them saw the test set.",
     "AI elective (10-301) \u2014 evaluation methodology and data leakage", 3),
  sc("The model that memorised the homework",
     "A student grows their decision tree until every training example is classified correctly, then finds test accuracy far below a classmate's much smaller tree. They propose growing the tree further with more features.",
     "What concept explains the result, and what is the remedy?",
     "Overfitting: the full tree fit noise as well as pattern \u2014 the remedies are the course's standard ones: prune or limit depth, require minimum samples per leaf, and select complexity by cross-validation \u2014 inductive bias toward simpler hypotheses that generalise (the Occam's-razor argument of learning theory)",
     ["The test set must be mislabelled, since training accuracy is perfect \u2014 perfect training accuracy with poor test accuracy is the signature of overfitting, not of label corruption",
      "More features will add the information the tree is missing \u2014 adding features grows capacity further in the same wrong direction; the deficit is generalisation, not information",
      "Average the deep tree with ten identical deep trees \u2014 averaging identical overfit models reproduces the same memorised function"],
     "Learning theory quantifies the tension: capacity that can fit any labelling can fit noise, so empirical error alone stops being evidence. Complexity control \u2014 pruning, regularisation, validation-based selection \u2014 is how the AI elective's model families (trees, linear models, networks alike) are kept honest.",
     "Plot training and test error as tree size grows; where do they diverge?",
     "AI elective (10-301) \u2014 overfitting, inductive bias and model selection", 3),
  sc("Choosing the domains elective",
     "A senior with the core complete and a robotics interest must pick a Domains elective. Options under consideration include a computer vision course and a computational biology course; their transcript already holds two ML-flavoured courses, and their minor is in robotics-adjacent mechanical engineering.",
     "What makes a Domains choice well-reasoned in this curriculum?",
     "Pick the course that opens a genuinely new area and compounds with the student's program \u2014 vision pairs new domain content with their robotics minor and existing ML base, whereas a second near-duplicate of a covered area wastes the category's purpose: one introductory study of another major subarea of CS",
     ["Choose whichever Domains course has the lightest workload, since the category is a formality \u2014 the catalog defines the category by intellectual purpose, a first study of an uncovered subarea",
      "Retake an advanced version of a systems course and count it as Domains \u2014 Domains is defined against the other constrained categories; systems depth belongs to the systems elective or SCS electives",
      "Choose computational biology solely because it is furthest from their interests \u2014 breadth is about extending capability coherently, not maximising distance from one's program"],
     "The catalog's own definition of the Domains elective is an introductory study of another major subarea not already represented by the logic/languages, systems and AI categories. A choice is good when it is new to the student and composes with the rest of their degree \u2014 exactly the vision-plus-robotics combination here.",
     "Ask two questions: is this area new to the student, and does it connect to the rest of their degree?",
     "Curriculum structure \u2014 the Domains elective and degree coherence", 2),
  sc("Planning the honors thesis year",
     "A junior with a 3.6+ core record wants the SCS Honors Research Thesis. They plan to start thinking about a topic in the spring of senior year and to keep a full five-course load in both senior semesters 'for breadth'.",
     "What does the published thesis structure require them to change?",
     "Start in the fall of senior year with an advisor and a formulated problem \u2014 the thesis (07-599) spans the entire senior year for 36 units (18 per semester) and replaces, not supplements, a normal course load \u2014 literature survey, problem formulation, experimentation, writing and presentation all have scheduled room",
     ["The plan is fine because thesis units are extra credit on top of a full load \u2014 36 units across the year is a substantial fraction of two semesters; pretending otherwise is how theses stall",
      "Compress the thesis into the final spring once coursework is done \u2014 the published program is a two-semester arc beginning in senior fall",
      "Choose the topic after the fall semester grades post, to maximise choice \u2014 advisor matching and problem formulation are fall work in the published structure, not preliminaries to postpone"],
     "The honors thesis is the degree's research capstone with a published shape: it begins senior fall, runs both semesters, and carries 36 units split evenly. Planning against that shape \u2014 advisor, topic and a lightened surrounding load \u2014 is what makes the breadth of tasks (survey, formulation, experiment, write-up, talk) actually achievable.",
     "How many units is the thesis, over which semesters, and what does that displace?",
     "Degree completion \u2014 SCS Honors Undergraduate Research Thesis (07-599)", 3),
  sc("The audit surprise",
     "A senior's graduation audit shows 362 total units but flags the degree incomplete: their six 'mathematics' courses include only one calculus course because an extra probability course and an extra combinatorics course were counted in its place, and their technical communication requirement was never taken.",
     "What is the correct reading of the audit?",
     "Unit totals do not substitute for category structure \u2014 the degree requires specific categories (the full mathematics set including its calculus sequence, one technical communication course, and each constrained elective), so the student must complete the missing category courses even though the 360-unit floor is already met",
     ["The audit is wrong because 362 exceeds the 360-unit minimum \u2014 the minimum is necessary, not sufficient; category requirements are independent constraints",
      "Petition to convert the extra probability course into the communication requirement \u2014 categories certify different competencies and are not interchangeable currency",
      "Drop the minor to free the audit, since the minor is optional \u2014 the minor-or-concentration requirement is itself mandatory in this degree"],
     "This degree is a constraint system, not a unit bucket: the summary of requirements lists each category with its own course count, and graduation requires all of them simultaneously. The audit surprise is the canonical advising failure the sample sequence and regular advisor meetings exist to prevent.",
     "Check the category table, not just the unit total \u2014 which rows are actually satisfied?",
     "Degree completion \u2014 category requirements versus the 360-unit total", 2),
 ]})

lessons = [
 {"domain_id": "cmucs-programming",
  "title": "Specifications First: Contracts, Invariants and Induction Across C0, C and SML",
  "concepts": [
   "Imperative computation, as 15-122 frames it, is programming against a specification. Before a loop is trusted it gets three statements: a precondition describing what may be assumed, a postcondition describing what must hold at the end, and a loop invariant that is true on entry, preserved by every iteration, and strong enough that invariant plus loop exit implies the postcondition. Most beginner bugs are specification bugs in disguise: an invariant that tracks sortedness but not which elements are present can be faithfully maintained by a loop that still returns the wrong array. The discipline transfers directly to the C half of the course, where contracts become assertions, representation invariants guard data structures, and ownership of memory must be reasoned about explicitly because the language will not check it for you.",
   "The functional counterpart in 15-150 replaces the invariant with the induction principle of the datatype. A function defined by structural recursion on lists or trees is proved correct by structural induction: one proof obligation per constructor, with the inductive hypotheses supplied for exactly the recursive subparts. When a proof stalls in the step case, the professional move is to generalise the statement \u2014 prove a stronger lemma about an accumulating helper, then specialise. Equational reasoning supports this style: expressions can be replaced by extensionally equal expressions, so refactoring and proving are the same activity viewed from two sides.",
   "Types are the third leg. In SML the type system rules out whole classes of errors before any proof begins, and polymorphic types state reuse contracts: a sorting function typed over an element type plus a comparison works for every instantiation. Exceptions mark the boundary of a function's domain honestly; a total function's specification promises a value for every legal input, and proving totality (structural decrease on every recursive call) is part of correctness, not an extra. The C0 language used early in 15-122 is deliberately a safe subset of C so students meet these ideas (contracts, invariants, arrays with bounds) before meeting C's sharper edges.",
   "Cost reasoning begins here too, in both courses. For imperative code the habit is counting operations as a function of input size and being explicit about worst case. For functional code 15-150 introduces the two quantities that 15-210 will build an entire course on: work, the total number of operations, and span, the length of the longest chain of dependencies. A recursive function already has both numbers hidden in its call tree, and reading them off (tree size for work, tree height for span) is the student's first parallel-cost analysis.",
   "Data structures in this foundation layer are taught as implementations of specifications. Arrays give constant-time indexed access but fixed size; linked lists give cheap splicing but linear search; trees trade a logarithmic factor for order. The 15-122/15-150 pair teaches students to argue the choice from the operations the client actually performs and the invariant each structure maintains, a pattern (abstract type, invariant, costed operations) that repeats at every level of the curriculum above it.",
   "Finally, both courses teach decomposition as a correctness tool. Higher-order combinators such as map, filter and fold package a traversal once, with one specification and one cost, so each use is a small, separately checkable piece. In imperative code the same role is played by helper functions with tight contracts. The through-line of the domain is that programs are mathematical objects: state what they must do, prove the pieces do it, and let the structure of the proof be the structure of the code."
  ],
  "example": {"lang": "text", "code": "Invariant design for in-place selection sort (C0-style sketch)\n\n// @requires \\length(a) >= 0;\n// @ensures is_sorted(a) && is_permutation(a, \\old(a));\nfor (int i = 0; i < n; i++) {\n  // INVARIANT (must hold at loop head):\n  //   a[0..i) is sorted\n  //   every element of a[0..i) <= every element of a[i..n)\n  //   a is a permutation of the original array\n  int m = index_of_min(a, i, n);   // contract: i <= m < n, a[m] minimal in a[i..n)\n  swap(a, i, m);                    // invariant restored with i+1\n}\n// Exit: i == n, so a[0..n) sorted and a permutation of input -> postcondition.\n// Note: sortedness alone would NOT prove the postcondition;\n// the prefix/suffix comparison clause is what forces the right elements in."},
  "pitfalls": [
    "Writing an invariant that is true but too weak to imply the postcondition \u2014 the classic almost-sorted bug",
    "Trying to prove a functional program correct by testing many cases instead of inducting on the datatype",
    "Treating totality as optional: a function that diverges on a legal input fails its specification on that input"
  ],
  "try_it": "Take a loop you have written recently and write its precondition, postcondition and invariant on paper. Check the invariant is preserved by one arbitrary iteration and that invariant-plus-exit implies the postcondition; if it does not, strengthen the invariant until it does (30 minutes)."},

 {"domain_id": "cmucs-mathematics",
  "title": "The Mathematician's Toolkit: Proof, Counting, Linear Maps and Random Variables",
  "concepts": [
   "Proof techniques are the first content of 15-151 (or 21-127), because everything else in the major leans on them. Direct proof follows definitions; contradiction and contrapositive handle negative statements; induction handles recursively defined ones, with structural induction for data and strong induction when a problem decomposes into uneven pieces. The craft skill is choosing the technique from the shape of the statement: a claim about all trees wants the tree's own induction principle, and a claim that something cannot exist usually wants an invariant or a counting contradiction. Logic itself \u2014 quantifiers, implication, negation done carefully \u2014 is treated as machinery, not philosophy, because misreading a quantifier is a bug with the same consequences as a misread type.",
   "Counting is the second tool. The product and sum rules, permutations and combinations, inclusion\u2013exclusion and the pigeonhole principle solve most enumerative questions, and the strategic content is formulation: complement counting turns 'at least one' conditions into a single subtraction, and bijections turn an unfamiliar count into a familiar one. Generating functions and recurrences extend the toolkit to sequences, connecting discrete mathematics to the recurrence-solving that algorithm analysis needs. These are the techniques that later count states of automata, bound the number of leaves in a decision tree (and hence prove sorting lower bounds), and size the key spaces of cryptographic schemes.",
   "Linear algebra, in the 21-241 form the major requires, is the study of linear transformations through their matrices. The working concepts are span, linear independence, basis and dimension; rank and null space, which together account for a map's entire behaviour via rank\u2013nullity; determinants as signed volume and invertibility tests; and eigenvalues and eigenvectors, the directions a transformation merely stretches. Systems of equations are the applied face of the same theory: existence and uniqueness of solutions are rank questions. In the curriculum this material returns constantly \u2014 graphics transformations, least-squares fitting, Markov chains, spectral graph methods and the geometry of machine learning all speak it natively.",
   "Calculus in the required sequence (through three-dimensional and vector calculus, e.g. 21-259/21-266) supplies the continuous counterpart: limits and approximation, derivatives as linear approximations, integration as accumulation, and for several variables, partial derivatives, gradients and multiple integrals. The concepts computer scientists actually reuse are specific: the gradient as steepest-ascent direction (hence gradient descent by negation), Taylor approximation as the justification for local linear models, and integrals as continuous sums that become expectations of continuous random variables.",
   "Probability, taken through one of the published options (such as 15-259 Probability and Computing, 21-325, or the 36-218/36-226 statistics-department versions), is built on sample spaces and events, conditional probability and Bayes' rule, independence, random variables with their expectation and variance, and the workhorse distributions and inequalities (Markov, Chebyshev, law of large numbers, central limit behaviour). The computational stance matters: linearity of expectation decomposes ugly expectations into trivial ones, conditioning structures recursion over random processes, and Bayes' rule with honest base rates is the difference between a screening test that informs and one that misleads.",
   "The strands meet in the upper courses by design. 15-251 assumes induction, counting and graph basics on day one; 15-451 assumes recurrences, probability (for randomised algorithms and hashing) and comfort with asymptotic notation; the AI elective assumes probability, linear algebra and multivariable calculus simultaneously. The mathematics requirement is therefore best read as a set of forward contracts: each course is the prerequisite vocabulary of a named later course, which is why the sample sequence front-loads 15-151 and the calculus pair into the first year."
  ],
  "example": {"lang": "text", "code": "Bayes with base rates \u2014 a screening test worked end to end\n\nPrevalence P(D)            = 0.001   (1 in 1000)\nSensitivity P(+ | D)       = 0.99\nFalse-positive P(+ | no D) = 0.01\n\nTrue positives   = 0.99 x 0.001 = 0.00099\nFalse positives  = 0.01 x 0.999 = 0.00999\nAll positives    = 0.00099 + 0.00999 = 0.01098\n\nP(D | +) = 0.00099 / 0.01098 = 0.090  (about 9%)\n\nReading: a 99%-accurate test still leaves a flagged person\nat roughly 9% risk, because the healthy population is 999x\nlarger. Base rates are not a detail \u2014 they are the answer."},
  "pitfalls": [
    "Quoting sensitivity as the probability of disease given a positive test \u2014 the base-rate fallacy Bayes' rule exists to prevent",
    "Counting 'at least one' configurations by adding overlapping cases without inclusion\u2013exclusion or complement counting",
    "Treating a matrix as a table of numbers instead of a transformation, which hides rank, null space and invertibility reasoning"
  ],
  "try_it": "Pick any randomised process you know (a shuffled deck, a hash function into 100 buckets). Model it formally: sample space, one random variable of interest, its expectation via linearity, and its variance. Then verify your expectation by a small simulation and explain any mismatch (25 minutes)."},

 {"domain_id": "cmucs-theory",
  "title": "What Machines Cannot Do: Automata, Computability and Complexity in 15-251",
  "concepts": [
   "15-251 opens with finite automata because they make 'computation with bounded memory' precise. Deterministic and nondeterministic automata and regular expressions turn out to define the same class \u2014 the regular languages \u2014 and the course proves the conversions (subset construction, state elimination) rather than asserting them. The companion skill is proving non-regularity: if a language requires distinguishing infinitely many different pasts (like matching a^n with b^n), no finite control can recognise it, and pumping-style arguments formalise that intuition. Closure properties (union, intersection, complement, concatenation, star) make the class an algebra for building recognisers modularly, the theory underneath every scanner generator.",
   "Context-free languages and pushdown automata add a stack: enough for matched parentheses, expression syntax and the parsing half of compilers. The contrast with the regular level is instructive \u2014 here intersection and complement closure fail, and those failures are themselves results a computer scientist should know before designing a language or a protocol format. Grammars as generative devices (the design view of the same class) connect directly to how programming languages are specified.",
   "Computability asks the absolute question. Turing machines (or an equivalent model) define effective computability; the halting problem is undecidable, and the proof technique \u2014 diagonalisation, then reduction \u2014 becomes the universal tool: to show a new problem undecidable, encode a known undecidable problem into it. The practical corollary reshapes how students specify software: any nontrivial semantic property of arbitrary programs is undecidable, so static analysers, verifiers and 'perfect checkers' are necessarily approximate, and a good engineer states which side they err on.",
   "Complexity theory refines decidability into feasibility. P collects problems with polynomial-time algorithms; NP collects problems whose yes-instances have efficiently checkable certificates; reductions between problems compare their hardness, and NP-completeness identifies the hardest problems in NP \u2014 satisfiability first, then the hundreds of problems (timetabling, colouring, packing, routing) reduced from it. The working skill is bidirectional: recognise when your problem is a known tractable pattern (flows, matching, interval structure) and when it is complete, in which case the professional responses are approximation with guarantees, parameterised restrictions, or solver technology, all openly labelled.",
   "Randomness appears in this course as a computational resource with theorems behind it. Randomised algorithms trade certainty for efficiency; their analyses use the probability from the mathematics strand \u2014 expectation, tail bounds, and amplification by independent repetition for one-sided error. Randomised primality testing and fingerprinting (comparing huge objects via small random hashes) are the emblematic examples, and they preview the randomised data structures and algorithms of 15-451.",
   "Threaded through the course are the graph-theoretic and number-theoretic ideas the field keeps reusing: reachability and connectivity, trees and spanning structure, modular arithmetic, gcd and inverses, and the elementary facts that make public-key cryptography possible. 15-251's title says 'great ideas' deliberately: the course is a curated tour of the results a computer scientist will meet for the rest of their career, each with its proof pattern \u2014 construction, diagonalisation, reduction, counting \u2014 ready to reuse."
  ],
  "example": {"lang": "text", "code": "A reduction, drawn as a picture (undecidability of a 'perfect checker')\n\nClaim: no program CHECK(P) decides, for every program P,\n       whether P ever divides by zero.\n\nProof sketch by reduction from HALTING:\n  Given any program M and input w, build M' that:\n     1. simulates M on w\n     2. if the simulation halts, executes  1 / 0\n  Then:  M halts on w  <=>  M' divides by zero.\n  So CHECK(M') would decide whether M halts on w.\n  Halting is undecidable  =>  CHECK cannot exist.  QED\n\nMoral for builders: any real checker must sometimes\nwarn on safe programs or stay silent on unsafe ones."},
  "pitfalls": [
   "Believing nondeterminism makes finite automata stronger \u2014 for DFA/NFA it does not; the power jump comes with a stack or a tape",
   "Confusing undecidable with NP-complete: the first means no algorithm at all, the second means no known efficient algorithm",
   "Trying to prove hardness by reducing your problem to a known hard one \u2014 the direction is backwards; reduce the known hard problem to yours"
  ],
  "try_it": "Choose a decision problem from a project you know. Write its certificate (what a checker would need) in two lines to argue membership in NP, then try to find a known NP-complete problem that resembles it and sketch the reduction direction correctly (25 minutes)."},

 {"domain_id": "cmucs-algorithms",
  "title": "Designing Algorithms That Provably Work: 15-210's ADTs and 15-451's Techniques",
  "concepts": [
   "15-210 organises data structures as abstract data types with explicit cost contracts. Sequences, sets, tables, priority queues and graphs are each specified by their operations and the work (and where relevant, span) each operation must achieve, and then implemented several ways \u2014 arrays, linked structures, balanced trees, hashing \u2014 so the trade-offs are theorems, not folklore. The functional setting is deliberate: persistent structures, where an update returns a new version without destroying the old, make cost reasoning cleaner and parallelism safer, and treaps show how internal randomness buys balance guarantees without bookkeeping.",
   "Parallelism in 15-210 is analysed, never vibes-based. Every algorithm gets two numbers: work W, the total operations, and span S, the longest dependency chain. Time on P processors is at least max(W/P, S) and (by greedy scheduling) close to W/P + S, so the design goal is algorithms whose span is tiny compared with their work \u2014 divide-and-conquer with balanced combine steps, parallel scans and map-reduce patterns over sequences. An algorithm with linear span is a sequential algorithm wearing a costume, however parallel its loops look.",
   "15-451 then teaches design as a repertoire with justifications. Divide and conquer is justified by recurrences (master-theorem patterns, substitution with induction). Greedy algorithms are justified by exchange arguments \u2014 and one counterexample refutes them, which is why the course drills the counterexample reflex on coin systems and scheduling variants. Dynamic programming is justified by optimal substructure plus overlapping subproblems, with the state definition as the creative act: choose the state so the recurrence is small, then memoise or tabulate. Knowing which justification a problem admits is the course's core diagnostic skill.",
   "The data-structure half of 15-451 deepens the toolkit: hashing with universal families and expected-cost analysis, balanced search trees and their amortised cousins, union-find whose near-constant behaviour only an amortised (potential-method) analysis can explain, and heaps and their Fibonacci refinement where decrease-key matters. Graph algorithms form the other half: traversals, shortest paths (with the negative-edge boundary between Dijkstra and Bellman\u2013Ford), minimum spanning trees with their cut property, and maximum flow with the min-cut duality that turns flow computations into certificates.",
   "Flows deserve their own emphasis because they are the course's great modelling lesson. Assignment, scheduling with capacities, bipartite matching, project selection and image segmentation all become source/sink networks, and the integrality theorem guarantees the computed flow reads back as a genuine discrete solution. Linear programming generalises the pattern: model by variables and constraints, and duality provides both algorithms and optimality certificates. Recognising 'this is a flow' or 'this is an LP' in a word problem is worth more than any single algorithm in the course.",
   "For problems that resist all of this, 15-451 teaches principled surrender. NP-hardness (inherited from 15-251) triggers a different toolkit: approximation algorithms with proved ratios, randomised algorithms with expected guarantees, and tractable special cases. The texts the course pages recommend span exactly this scope \u2014 a comprehensive algorithms reference, a compact design-oriented treatment, and a design-and-analysis text organised by technique \u2014 and the course's own notes cover the advanced topics no single book does. The graduate habit formed here is that every claimed algorithm arrives with its guarantee stated: exact or approximate, worst case or expected, and the proof pattern that backs it."
  ],
  "example": {"lang": "text", "code": "Work/span audit of a parallel reduction (sum of n numbers)\n\nSequential fold:     W = O(n)     S = O(n)      <- dependency chain\nBalanced tree fold:  W = O(n)     S = O(log n)  <- pairs combined level by level\n\nOn P processors (greedy scheduling):  T ~ W/P + S\n  n = 1,000,000, P = 64:\n    sequential-shaped:  T >= 1,000,000          (span dominates)\n    tree-shaped:        T ~ 15,625 + 20         (near-linear speedup)\n\nLesson: same work, wildly different span. In 15-210 you\nreport both numbers for every algorithm \u2014 always."},
  "pitfalls": [
   "Claiming a greedy rule is optimal because it 'feels natural' \u2014 without an exchange argument or a search for a counterexample",
   "Reporting only work for a parallel algorithm and hiding a linear span in the combine step",
   "Modelling an assignment problem greedily when a flow formulation would solve it exactly in polynomial time"
  ],
  "try_it": "Take a sequential loop from your own code. Redraw it as a dependency graph, compute its work and span, then restructure one combine step into a balanced tree and recompute the span. State the maximum useful processor count the analysis implies (30 minutes)."},

 {"domain_id": "cmucs-systems",
  "title": "The Programmer's View of the Machine: 15-213 from Bits to Concurrency",
  "concepts": [
   "15-213's primary textbook frames the whole course as a programmer's perspective: what the machine actually does with your program, level by level. It begins with representation. Integers are fixed-width two's-complement values with modular arithmetic, casts that reinterpret or extend bits by precise rules, and overflow that is silent for unsigned and undefined for signed in C. Floating point is IEEE 754: sign, exponent and mantissa fields, normalised and denormalised values, special values, and rounding that makes addition non-associative. The course's slogan form \u2014 ints are not integers, floats are not reals \u2014 is a checklist applied to every numeric bug thereafter.",
   "Machine-level code is next: registers, the stack discipline, calling conventions, and how control structures, procedures and data layouts (arrays, structs, alignment and padding) are realised in assembly. Reading generated code demystifies both performance and security: buffer overflows stop being magic once the stack frame is a diagram you can draw, and return-oriented thinking becomes available as a defensive concept. Optimising compilers enter here too \u2014 what they may assume, why aliasing blocks optimisations, and how code motion and strength reduction change the program you thought you wrote.",
   "The memory hierarchy is the course's performance heart. SRAM caches organised by sets, lines and tags; locality in its temporal and spatial forms; cache misses classified as cold, capacity and conflict; and the memory mountain as the empirical summary. The design consequences are concrete and repeatedly graded: traverse arrays in storage order, block computations so the working set fits the cache level in use, and treat a pointer-chasing layout as a performance decision, not an aesthetic one. Virtual memory then reframes the same hardware: page tables translate virtual to physical addresses, the TLB caches translations, and the whole apparatus gives each process a private, protected address space that the OS manages with demand paging.",
   "Processes and exceptional control flow occupy the course's middle. Hardware and software exceptions, the process abstraction, fork's copy semantics, exec's image replacement, wait's reaping contract, and signals as asynchronous notifications with all their races and rules. The course's shell-style laboratory work makes these ideas operational: job control is nothing more (and nothing less) than disciplined use of process groups, signal handlers and reaping, and most beginner errors are lifecycle errors \u2014 orphaned children, unreaped zombies, handlers that call non-async-signal-safe functions.",
   "System-level I/O and network programming ground the abstractions in Unix: files and descriptors, robust reading and writing against short counts, the client\u2013server model, sockets, and the way a web server is just careful composition of accept, read, parse and respond. Dynamic linking and loading, and interposition techniques, show how much of a program's behaviour is decided after compilation. These units explain everyday mysteries \u2014 why a symbol is undefined, why output interleaves, why a server wedges \u2014 in terms of mechanisms, not superstition.",
   "Concurrency closes the course, deliberately built on everything before it. Threads share an address space; interleavings multiply behaviours; race conditions and deadlock are the canonical failures; and the remedies are semaphores, mutexes, condition variables and disciplined lock ordering, plus a clear-eyed account of what thread safety means for library code. The K&R C reference named alongside the course text supports the language-level fluency all of this assumes. A student who finishes 15-213 can explain, end to end, what happens between typing a command and its output appearing \u2014 which is exactly the foundation the operating systems, compilers, networks and databases electives are built on."
  ],
  "example": {"lang": "text", "code": "Cache-friendly versus cache-hostile traversal (row-major array)\n\nArray a[N][N] stored row by row. Sum all elements:\n\nGOOD:  for i: for j: sum += a[i][j];\n       -> consecutive accesses, each 64-byte line used 8 times (doubles)\n       -> roughly N^2 / 8 misses\n\nBAD:   for j: for i: sum += a[i][j];\n       -> stride N between accesses, one element per line fetched\n       -> roughly N^2 misses  (about 8x more, often worse in time)\n\nSame operation count, same big-O. The memory hierarchy,\nnot the arithmetic, decides the running time \u2014 15-213's\ncentral performance lesson."},
  "pitfalls": [
   "Assuming integer or floating-point arithmetic obeys school algebra \u2014 overflow wraps and float addition is not associative",
   "Optimising instruction counts while the access pattern misses cache on every element",
   "Writing signal handlers that call ordinary library functions, or forgetting to reap children in a shell"
  ],
  "try_it": "Time the two traversal orders above on arrays of growing size (or reason with a cache simulator). Plot time per element, find the size where the bad order falls off a cliff, and explain the cliff in terms of cache capacity and line size (30 minutes)."},

 {"domain_id": "cmucs-languages-systems-electives",
  "title": "Depth on Purpose: Compilers, Operating Systems, Networks and Databases Behind the Constrained Lists",
  "concepts": [
   "The Logic/Languages elective family studies programs as mathematical objects. A compilers course (15-411) walks the full pipeline: lexical analysis (regular languages at work), parsing (context-free grammars at work), semantic analysis with type checking, intermediate representations, optimisation passes whose every step must preserve observable semantics, instruction selection, register allocation and runtime support including garbage collection. Alongside it, the logic and type-theory courses develop the declarative side: propositional and first-order logic, proof systems, lambda calculus, and type soundness stated as progress and preservation \u2014 a well-typed program cannot get stuck. The Harper text on programming-language foundations and the Standard ML tradition from the core courses supply the shared vocabulary.",
   "The Software Systems family studies programs as running artefacts. An operating systems course (15-410) designs the kernel's core abstractions under adversarial conditions: processes and threads, scheduling, synchronisation primitives built from atomic hardware operations, virtual memory management, file systems and protection. Every mechanism is a policy/mechanism split decision with failure cases (deadlock, thrashing, fragmentation) that must be reasoned about in advance. Its gateway is explicitly 15-213: machine code, memory and process concepts are assumed fluency, not review material.",
   "Database systems (15-445) is, by its own Fall 2026 syllabus, an internals course: data models and relational algebra, SQL, storage architectures from heaps to log-structured trees, buffer management, indexes (B+ trees, hash, filters), query processing and optimisation, transaction processing with ACID guarantees, concurrency control (locking, timestamps, multiversion), and recovery by logging and checkpointing, extending to parallel and distributed architectures. The syllabus names its textbook (the standard database-system-concepts text) and its prerequisite (15-213) and states plainly that it satisfies the Software Systems elective \u2014 a model of how constrained lists and syllabi interlock. Its concurrent-transaction anomalies are the 15-213 race condition grown up, and its recovery unit is the durability half that races never consider.",
   "Networking and distributed systems courses (15-440/15-441) extend the systems view across machines that fail independently. The layered Internet architecture, reliable transport over unreliable links, routing and naming give the base; distributed systems proper then confronts partial failure, asynchrony, replication, consistency models and consensus. The intellectual shift from 15-213 is sharp: shared memory disappears, 'now' becomes ambiguous, and guarantees must be restated as explicit contracts (what consistency, under what failures, at what latency cost) rather than assumed properties of the hardware.",
   "Choosing among these electives is an exercise in using the published structure. Each list entry has its own sub-prerequisites (functional fluency for compilers, C systems fluency for OS and databases, probability for performance-heavy topics), its own workload shape (implementation-heavy versus proof-heavy), and its own downstream value (compilers feed programming-languages depth; OS and databases feed the SCS Systems concentration). The categories guarantee breadth \u2014 one from each side of the theory/systems house \u2014 while the choice inside a category is where a student declares a direction.",
   "What unifies the family is a standard of argument inherited from the core. A compiler pass is correct by a semantics argument; an OS scheduler is defended by invariants over its queues; a database isolation claim is a theorem about schedules; a distributed protocol is proved inside a stated failure model. The constrained electives are where the major's two cultures \u2014 prove it, and build it \u2014 merge into single courses that demand both at once."
  ],
  "example": {"lang": "text", "code": "One transaction anomaly, three lenses (lost update)\n\nAccounts A = 100. T1 adds 50, T2 adds 30, concurrently:\n  T1 read(A)=100        T2 read(A)=100\n  T1 write(A)=150       T2 write(A)=130\nFinal A = 130 or 150 \u2014 never the correct 180.\n\n15-213 lens:  a data race \u2014 read-modify-write is not atomic.\n15-445 lens:  an isolation failure \u2014 the schedule is not\n              equivalent to any serial order of T1, T2.\nFixes: locks / MVCC in the DBMS; a mutex in the program.\nSame shape, two levels of the systems stack."},
  "pitfalls": [
   "Treating 15-445 as a SQL-usage course \u2014 at CMU it is a C++ internals course gated on 15-213",
   "Claiming a compiler optimisation is safe because the test suite passes \u2014 the contract is all inputs, proved against the semantics",
   "Designing distributed protocols as if failures were total and simultaneous \u2014 the model is partial failure and asynchrony"
  ],
  "try_it": "Pick one constrained elective you might take. From its official syllabus, list its stated prerequisite, its textbook if named, its project shape, and which core course each of its first three topics grows out of. Then place it in a semester plan that respects every chain (25 minutes)."},

 {"domain_id": "cmucs-ai-domains-completion",
  "title": "Learning from Data and Finishing the Degree: AI, Domains, Minor and the Audit",
  "concepts": [
   "The Artificial Intelligence elective is anchored, for most students, by 10-301 Introduction to Machine Learning, whose syllabus page names its recommended texts and therefore its scope. The Mitchell tradition contributes the conceptual frame: learning as search through a hypothesis space, guided by inductive bias, with concept learning, decision trees (information gain, pruning), and version spaces as the classical core. Evaluation discipline \u2014 held-out sets, cross-validation \u2014 and the bias/variance account of generalisation are introduced here as permanent professional habits, not unit trivia.",
   "The probabilistic tradition (the Murphy text the syllabus names) recasts the same problems statistically: Bayesian and frequentist estimation, linear and logistic regression as probabilistic models, kernels and support vector machines, mixture models and EM, graphical models in outline, and information-theoretic measures of uncertainty. The Daum\u00e9 course text the syllabus also names covers the practitioner's sequence \u2014 perceptron and its variants, decision trees and forests, nearest neighbours, boosting, clustering, and structured/online/ reinforcement learning in outline. Between the three texts' topic lists, a student can see the whole standard map: supervised learning dominates, unsupervised and reinforcement learning frame it, and learning theory (PAC bounds, VC dimension, Occam arguments) explains when learning is possible at all.",
   "Neural networks and deep learning sit inside this map as one model family among several, trained by gradient methods whose mathematics is the calculus and linear algebra of the required math strand. The mathematics-for-machine-learning text the 10-301 page names for background repair exists precisely because the elective's prerequisites (probability, linear algebra, discrete mathematics, programming) are real and checked. The other AI-list options \u2014 15-281's symbolic AI (search, constraint satisfaction, planning, knowledge representation), 11-411 natural language processing, 07-280 AI and ML I \u2014 let a student weight the elective symbolic or statistical, and the choice should be made against the catalogue descriptions, not course-number folklore.",
   "The Domains elective then deliberately exits the core's triangle. Its catalogue definition \u2014 an introductory study of another major subarea, with areas like computational biology, graphics, HCI, robotics-adjacent computing and others on the published list \u2014 makes the student's existing core do new work: algorithms and probability inside a genomics pipeline, linear algebra inside a graphics renderer, systems discipline inside a robotics stack. A well-chosen Domains course also seeds the required minor or an SCS concentration, turning an isolated breadth course into the first step of a coherent second depth.",
   "Degree completion is its own skill, and the degree's summary table is the specification: 12 computer science courses (125 units) including the constrained electives and two SCS electives; 6 mathematics courses (58 units); 1 technical communication course chosen from the published options (writing for the professions, research and innovation in CS, or ethics and policy in computing); 4 science/engineering courses (36 units, at least one with a laboratory, at least two from one department); 7 humanities/arts courses (63 units) across the SCS general-education categories; the minor (typically 5\u20136 courses) or an SCS concentration; plus the first-year requirements \u2014 all inside at least 360 units. The honors route replaces part of the senior year with the two-semester, 36-unit 07-599 thesis.",
   "Read as a whole, the completion structure is the degree's argument about what a computer scientist is: a deep core with proved prerequisites, guaranteed contact with both the logical and the systems cultures, one serious encounter with learning from data, one venture into a neighbouring domain, a second field studied to minor depth, communication and ethics treated as requirements rather than garnish, and enough science and humanities to work alongside the people computing affects. Students who audit themselves against the category table every semester \u2014 not just against the unit total \u2014 are the ones for whom graduation holds no surprises."
  ],
  "example": {"lang": "text", "code": "Degree audit snapshot (catalogue summary, units)\n\nComputer Science (core + constrained + SCS electives)  12 courses   125\nMathematics                                             6 courses    58\nTechnical Communication                                 1 course      9\nScience / Engineering                                   4 courses    36\nHumanities / Arts                                       7 courses    63\nMinor or SCS Concentration + free electives             varies       63\nComputing @ Carnegie Mellon + First Year Seminar        2 courses     6\n------------------------------------------------------  TOTAL >=    360\n\nAudit rule: every ROW must be satisfied. Passing the\n360-unit total while a row is empty does not graduate."},
  "pitfalls": [
   "Believing a high training-set score \u2014 leakage and overfitting make training numbers evidence about the protocol, not the model",
   "Counting units instead of categories at audit time: the degree's rows are independent constraints",
   "Choosing the Domains elective as a repeat of a covered area, wasting the one structured venture outside the core triangle"
  ],
  "try_it": "Build your own audit table from the catalogue summary: one row per category, courses you have or plan, units per row. Mark any row that is empty or double-counted, then fix the plan so every row is satisfied within 360+ units (30 minutes)."}
]

labs = [
 {"id": f"{SLUG}-lab1", "domain_id": "cmucs-programming",
  "title": "Two Paradigms, One Specification: A Verified List Library in C0/C and SML",
  "objective": "Implement the same list specification twice \u2014 imperatively with contracts and invariants, functionally with inductive proofs \u2014 and demonstrate both meet it.",
  "steps": [
    "Write the specification first: operations (length, append, reverse, sort), their preconditions, postconditions and cost targets, in one page",
    "Implement the imperative version in a C0-style subset with an explicit invariant for every loop; annotate each loop head with its invariant",
    "Implement the functional version in SML by structural recursion; state the theorem each function satisfies (e.g. reverse is an involution via a reverse-append lemma)",
    "Build a test harness that runs both implementations against the same randomised cases plus adversarial ones (empty, singleton, duplicates, already sorted)",
    "Where a test fails, localise the fault to a specification clause: which invariant broke, or which induction case was mishandled",
    "Write a one-page comparison: where the invariant did the work in one version, where induction did it in the other, and the work/span of each operation"
  ],
  "checks": [
    "Every loop carries a stated invariant that is preserved and implies its postcondition",
    "The SML correctness argument is by structural induction with the generalised helper lemma stated explicitly",
    "Both implementations pass the shared harness including the empty and duplicate cases"]},
 {"id": f"{SLUG}-lab2", "domain_id": "cmucs-algorithms",
  "title": "Work/Span Engineering: Parallel Sequence Operations with Measured Speedup",
  "objective": "Implement map, reduce and scan over sequences in a work/span style, predict their costs, and verify the predictions against measured scaling.",
  "steps": [
    "Define the sequence ADT operations you will build and the cost contract for each (work and span) before writing code",
    "Implement reduce (combine) first sequentially, then as a balanced tree; compute W and S for both on paper",
    "Implement scan (prefix sums) using the two-pass tree method (up-sweep/down-sweep) and derive its W and S",
    "Benchmark both reduce versions at several sizes and processor counts; record where speedup saturates",
    "Explain saturation from your own analysis: identify the span term and any sequential bottleneck the data reveals",
    "Apply the operations to one real task (e.g. parallel word count with per-document partial tables merged as a reduce) and report end-to-end W/S reasoning"
  ],
  "checks": [
    "Paper W/S derivations for both reduce versions and for scan are present and match the implementations' structure",
    "Measured speedup curves are consistent with the W/P + S bound, with deviations explained",
    "The bottleneck at saturation is named in span terms, not blamed on the machine"]},
 {"id": f"{SLUG}-lab3", "domain_id": "cmucs-systems",
  "title": "Inside the Machine: Cache Behaviour, a Tiny Shell, and a Race You Must Fix",
  "objective": "Connect three 15-213 layers in one project: measure a cache effect, build process control, and fix a concurrency defect with a proof-shaped argument.",
  "steps": [
    "Part A: implement matrix multiply (or transpose) naively and in blocked form; predict miss behaviour for each from line size and cache capacity, then measure and reconcile",
    "Part B: implement a miniature shell supporting foreground execution, background jobs, and job listing, using fork/exec/wait and a SIGCHLD handler that reaps children",
    "Stress the shell: run many short background jobs and verify no zombie processes accumulate and job state stays consistent",
    "Part C: take the provided-style shared-counter program with a lost-update race, demonstrate the failure under load, and draw the losing interleaving explicitly",
    "Fix the race with a mutex protecting the whole read-modify-write; re-run the stress test and argue correctness over all interleavings, not just observed ones",
    "Write the lab report as three mechanism explanations (hierarchy, lifecycle, interleaving), each tied to one measurement or diagram"
  ],
  "checks": [
    "Blocked version's speedup is measured and explained by cache-line reuse, with the naive version's miss pattern stated",
    "Shell leaves zero zombies after the background stress run and lists jobs correctly",
    "The race's losing interleaving is drawn step by step and the fix is argued for all interleavings"]},
 {"id": f"{SLUG}-lab4", "domain_id": "cmucs-ai-domains-completion",
  "title": "An Honest Learning Pipeline: Classifiers from Scratch with a Leakage Audit",
  "objective": "Build a small ML pipeline the 10-301 way \u2014 models implemented from scratch, complexity selected by validation, and an evaluation protocol audited for leakage.",
  "steps": [
    "Choose a modest tabular dataset; write down the prediction task, the performance metric, and what a trivial baseline (majority class / mean) achieves",
    "Split data first. Fit every preprocessing statistic (normalisation, imputation) inside the training fold only, and deduplicate across the split boundary",
    "Implement two model families from scratch: a decision tree (with depth as a complexity dial) and logistic regression trained by gradient descent",
    "Select complexity by cross-validation on the training data only; plot training versus validation performance across the complexity dial",
    "Evaluate the chosen models once on the untouched test set; compare against the trivial baseline",
    "Write the leakage audit: every statistic, feature and duplicate decision listed with where it was fit, plus one paragraph on the inductive bias of each model family and when it should win"
  ],
  "checks": [
    "No preprocessing statistic was fit on test data; the audit lists each one and its fitting scope",
    "Complexity was chosen by cross-validation, and the overfitting region is visible in the plotted curves",
    "Final test numbers are reported next to the trivial baseline, with the generalisation gap discussed"]}
]

behavioral = [
 {"prompt": "Tell me about a time a prerequisite chain forced you to resequence your plan in this program. What did you do?",
  "framework": "STAR", "points": ["Names the specific chain (e.g. 15-213 gating the systems electives) rather than a vague scheduling problem", "Shows they read the target course's own syllabus/prerequisites instead of relying on folklore", "Describes a rebuilt plan that used the freed semester productively (math, humanities, minor progress)", "Ends with the outcome: electives taken in the right order without overload"], "pitfalls": ["Blaming the department for published prerequisites", "Claiming they bypassed the chain without evidence of equivalent preparation"]},
 {"prompt": "Describe a time your code passed every test but was still wrong. How did you find the real problem?",
  "framework": "STAR", "points": ["Identifies the missing specification piece (a weak invariant, an untested base case, a totality gap)", "Shows a reasoning method beyond more testing: invariant check, induction case, counterexample search", "Explains the fix at the level of the specification, not just the patch", "States the habit they kept (contracts first, adversarial cases by construction)"], "pitfalls": ["Framing it as a typo rather than a reasoning failure", "Saying they added more tests without changing how they reason"]},
 {"prompt": "Tell me about choosing between two electives that both interested you. How did you decide?",
  "framework": "STAR", "points": ["Uses the curriculum's actual structure: constrained categories, prerequisites, workload shape", "Considers fit with their minor/concentration and longer direction", "Mentions consulting the official catalog/syllabi and an advisor", "Reflects on whether the sequencing (not just the choice) was right"], "pitfalls": ["Choosing purely by rumoured easiness", "Treating constrained categories as interchangeable"]},
 {"prompt": "Describe a group project where a teammate's contribution violated the collaboration policy. What did you do?",
  "framework": "STAR", "points": ["Distinguishes discussing concepts (allowed) from sharing solutions (not allowed) accurately", "Acts early: talks to the teammate, and to course staff if unresolved", "Protects their own work's integrity without escalating beyond the facts", "Notes the course policy's actual standard: you must be able to explain and own all submitted code"], "pitfalls": ["Covering for the teammate and submitting joint work as individual", "Publicly accusing without going through course staff"]},
 {"prompt": "Tell me about a time you had to learn a mathematical tool before you could start the 'real' assignment.",
  "framework": "STAR", "points": ["Names the tool and the forward contract it served (e.g. linear algebra for ML, induction for a proof homework)", "Shows a deliberate learning method: definitions first, small worked cases, then the assignment", "Connects the tool back to the course outcome it unlocked", "Describes how they now front-load prerequisite review in later courses"], "pitfalls": ["Skipping the mathematics and copying a formula's shape", "Treating the prerequisite as an obstacle rather than part of the course"]},
 {"prompt": "Describe your plan for the required minor or SCS concentration. Why that depth, in that field?",
  "framework": "STAR", "points": ["Names a real published minor/concentration and its course count", "Explains coherence: how the field composes with the CS core (not just personal taste)", "Shows the plan fits the audit table alongside the other categories", "Mentions a checkpoint: when they will verify progress with an advisor"], "pitfalls": ["Treating the minor as leftover electives with no coherence", "Forgetting the requirement exists until senior year"]},
 {"prompt": "Tell me about a research or honors-thesis idea you explored. How did you move from interest to a formulated problem?",
  "framework": "STAR", "points": ["Describes surveying prior work before claiming novelty", "Shows problem formulation as a distinct step with an advisor's input", "Matches the published thesis shape: senior-year, two-semester, 36-unit commitment planned in advance", "Includes a fallback: what they learned even if the specific question closed"], "pitfalls": ["Presenting a topic area as if it were a research problem", "Planning to begin in the final semester"]},
 {"prompt": "Describe a time you received a disappointing grade in a core course. What changed afterwards?",
  "framework": "STAR", "points": ["Owns the specific cause (started homework late, skipped recitation, shaky prerequisite)", "Names concrete changes used in CMU courses: office hours with 'what I tried', study group with policy-respecting rules, earlier starts", "Shows the measurable result in the next course in the chain", "Frames struggle in the core as common and addressable, without excuses"], "pitfalls": ["Blaming the course's difficulty as if that ended the analysis", "Promising to 'work harder' with no changed method"]}
]

data = {
 "slug": SLUG,
 "title": TITLE,
 "tagline": "A self-contained study companion for Carnegie Mellon\u2019s SCS BS in Computer Science: the six-course core (15-122, 15-150, 15-210, 15-213, 15-251, 15-451), the mathematics and probability strand, the Logic/Languages, Software Systems, AI and Domains constrained electives, and the minor/concentration and 360-unit structure that completes the degree \u2014 taught in original exposition, in the program\u2019s own prerequisite order.",
 "vendor": {"name": "Carnegie Mellon University", "certs": [], "docs": [
   "http://coursecatalog.web.cmu.edu/schools-colleges/schoolofcomputerscience/undergraduatecomputerscience/undergraduatecomputerscience.pdf",
   "https://csd.cs.cmu.edu/sites/default/files/2024-04/CS_Sample_Curriculum_Schedule.pdf",
   "http://www.cs.cmu.edu/~213/textbook.html",
   "http://www.cs.cmu.edu/~15451-f24/FAQ.html",
   "https://15445.courses.cs.cmu.edu/fall2026/syllabus.html",
   "https://www.cs.cmu.edu/~mgormley/courses/10601-f23/syllabus.html"]},
 "disclaimer": DISCLAIMER,
 "accent": "#c41230",
 "domains": domains,
 "lessons": lessons,
 "labs": labs,
 "simulations": [],
 "consoleSims": [],
 "terminalMissions": [],
 "sections": [{"id": f"{SLUG}-sec", "title": "BS in Computer Science (SCS) \u2014 core path", "kind": "path", "lectures": [],
              "lab_ids": [l["id"] for l in labs], "drill_domain_ids": [d["id"] for d in domains]}],
 "behavioral": behavioral,
 "resources": {
   "cheatsheet": [
     "Degree floor and structure: 360 units minimum, as a category table \u2014 12 CS courses (125 units), 6 mathematics (58), 1 technical communication (9), 4 science/engineering (36), 7 humanities/arts (63), minor/concentration plus electives",
     "CS core, in chain order: 15-122 Imperative \u2192 15-150 Functional \u2192 15-210 Data Structures & Algorithms and 15-213 Systems \u2192 15-251 Great Ideas \u2192 15-451 Algorithm Design & Analysis",
     "Prerequisite anchors: 15-112 (or equivalent) before 15-122; 15-151/21-127 co-requisite with 15-122 and prerequisite for 15-150; 15-122 unlocks 15-210 and 15-213",
     "Constrained electives, one each: Logic/Languages, Software Systems, Artificial Intelligence, Domains \u2014 plus two additional SCS electives; categories come from published lists and do not substitute for each other",
     "Book-to-course map: Bryant & O\u2019Hallaron (CS:APP) \u2192 15-213; CLRS / DPV / Kleinberg\u2013Tardos (recommended) \u2192 15-451; Harper\u2019s Standard ML \u2192 15-150/15-210; Mitchell / Murphy / Daum\u00e9 \u2192 10-301; Database System Concepts \u2192 15-445",
     "15-445 states its own joints: prerequisite 15-213, and it satisfies the Software Systems elective \u2014 read target syllabi for chains, not folklore",
     "Work and span: report both for every parallel algorithm; time on P processors is bounded below by max(W/P, S)",
     "Greedy needs an exchange argument; one counterexample refutes it. DP needs optimal substructure plus overlapping subproblems",
     "Probability is a degree requirement with options (15-259, 21-325, 36-218/36-226 family) \u2014 and the AI elective checks probability, linear algebra and discrete math as real prerequisites",
     "The minor-or-concentration requirement is 5\u20136 courses of coherent second depth; SCS publishes concentrations including Algorithms and Complexity, Computer Systems, Graphics and Principles of Programming Languages",
     "Honors route: the SCS Undergraduate Research Thesis (07-599) spans senior year, 36 units at 18 per semester \u2014 plan the fall start and a lightened load",
     "Audit rule: every category row must be satisfied; passing 360 units with an empty row does not graduate"
   ],
   "required_texts": [
     "Computer Systems: A Programmer\u2019s Perspective \u2014 Randal E. Bryant and David R. O\u2019Hallaron",
     "The C Programming Language \u2014 Brian W. Kernighan and Dennis M. Ritchie",
     "Programming in Standard ML \u2014 Robert Harper",
     "Introduction to Algorithms \u2014 Thomas H. Cormen, Charles E. Leiserson, Ronald L. Rivest, and Clifford Stein",
     "Algorithms \u2014 Sanjoy Dasgupta, Christos Papadimitriou, and Umesh Vazirani",
     "Algorithm Design \u2014 Jon Kleinberg and Eva Tardos",
     "Machine Learning \u2014 Tom Mitchell",
     "Machine Learning: A Probabilistic Perspective \u2014 Kevin P. Murphy",
     "A Course in Machine Learning \u2014 Hal Daum\u00e9 III",
     "Mathematics for Machine Learning \u2014 Marc Peter Deisenroth, A. Aldo Faisal, and Cheng Soon Ong",
     "Database System Concepts \u2014 Abraham Silberschatz, Henry F. Korth, and S. Sudarshan"
   ]},
 "chat": {"persona": "You are a rigorous, encouraging coach for Carnegie Mellon\u2019s SCS BS in Computer Science. Probe with follow-ups about invariants and induction, work/span, prerequisite chains (15-122 \u2192 15-210/15-213 \u2192 15-451; 15-213 before the systems electives), constrained-elective categories, and honest ML evaluation. Demand the guarantee behind every claim \u2014 proof, bound, or protocol. Stay on the published SCS curriculum; all practice is original."},
 "simulation": {"items": 12, "minutes": 180, "evidence_cost_mins": 2},
 "media": [],
 "foundations": [
   {"track": "Introductory programming layer (15-112 Fundamentals of Programming, or equivalent preparation)", "why_needed": "15-122 assumes students already write, test and debug small programs fluently; the catalog\u2019s sample sequence explicitly starts unprepared students here and still finishes in four years."},
   {"track": "Mathematical foundations layer (15-151 Mathematical Foundations for CS, or 21-127 Concepts of Mathematics)", "why_needed": "Co-requisite with 15-122 and prerequisite for 15-150; its proof, induction and counting methods are assumed by 15-251, 15-451 and the AI elective."},
   {"track": "Calculus entry layer (21-120 / 21-122 Differential, Integral and Approximation sequence)", "why_needed": "Feeds the three-dimensional/vector calculus course and the multivariable reasoning that optimisation, graphics and machine learning in the upper curriculum are written in."}
 ],
 "math": ["proofs, induction and combinatorics", "linear algebra and probability", "asymptotics, recurrences and work/span analysis"]
}

# sanity checks
total = sum(len(d["scenarios"]) for d in domains)
assert total == 35, total
bal = collections.Counter(s["answer"] for d in domains for s in d["scenarios"])
print("scenarios", total, "balance", [bal.get(i,0) for i in range(4)])
ids = [s["id"] for d in domains for s in d["scenarios"]]
assert ids == [f"{SLUG}-sc{n}" for n in range(1,36)], ids[:5]
for l in lessons + labs:
    assert l["domain_id"] in [d["id"] for d in domains], l
with open("content.json", "w") as f:
    json.dump(data, f, indent=1, ensure_ascii=False)
print("written content.json; domains", len(domains), "lessons", len(lessons), "labs", len(labs), "behavioral", len(behavioral))
