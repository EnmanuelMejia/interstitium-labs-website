/* il-algo-viz.js — animated inline AI algorithm visualizations (vanilla SVG, dark mode).
   Mounts on <figure class="aav" data-algo="slug"></figure>. One shared rAF ticker,
   IntersectionObserver pauses offscreen figures, honors prefers-reduced-motion. */
(function(){
'use strict';
var NS='http://www.w3.org/2000/svg';
var C={grid:'rgba(148,163,184,.10)',axis:'rgba(148,163,184,.32)',text:'#cbd5e1',dim:'#7d8aa0',
 cyan:'#22d3ee',violet:'#a78bfa',gold:'#fbbf24',emerald:'#34d399',rose:'#fb7185',
 orange:'#fb923c',blue:'#60a5fa',pink:'#f472b6'};
function E(t,a,p){var n=document.createElementNS(NS,t);for(var k in a)n.setAttribute(k,a[k]);if(p)p.appendChild(n);return n;}
function mulberry(s){var a=s>>>0;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function hash(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function label(g,x,y,s,fill,size,anchor){var n=E('text',{x:x,y:y,'font-size':size||10,fill:fill||C.dim,'text-anchor':anchor||'start','font-family':'ui-monospace,SFMono-Regular,Menlo,monospace'},g);n.textContent=s;return n;}
function grid(g,W,H,st){st=st||30;for(var x=st;x<W;x+=st)E('line',{x1:x,y1:0,x2:x,y2:H,stroke:C.grid,'stroke-width':1},g);for(var y=st;y<H;y+=st)E('line',{x1:0,y1:y,x2:W,y2:y,stroke:C.grid,'stroke-width':1},g);}
function ease(k){return k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;}
function gauss(r,mu,sig){var u=0,v=0;while(!u)u=r();while(!v)v=r();return mu+sig*Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v);}

var META={
'linear-regression':['Linear Regression','Ordinary least squares fits the line that minimizes total squared error.'],
'logistic-regression':['Logistic Regression','The sigmoid squashes a linear score into a probability for binary outcomes.'],
'decision-tree':['Decision Tree','Greedy splits partition feature space into pure leaf regions.'],
'random-forest':['Random Forest','Bagged trees vote; the majority class wins. Variance drops, bias stays low.'],
'svm':['Support Vector Machine','The max-margin hyperplane — only the support vectors define the boundary.'],
'knn':['k-Nearest Neighbors','A new point takes the majority label of its k closest neighbors.'],
'naive-bayes':['Naive Bayes','Bayes rule with a feature-independence assumption; the higher posterior wins.'],
'gradient-boosting':['Gradient Boosting','Each weak learner fits the residual errors of the ensemble so far.'],
'adaboost':['AdaBoost','Misclassified points gain weight each round so the next stump focuses on them.'],
'xgboost':['XGBoost','Second-order gradient boosting with regularization and pruning for speed and accuracy.'],
'k-means':['k-Means Clustering','Alternate: assign points to the nearest centroid, then move centroids to the mean.'],
'hierarchical-clustering':['Hierarchical Clustering','Agglomerative merging builds a dendrogram from singletons to one cluster.'],
'dbscan':['DBSCAN','Core points chain together through dense neighborhoods; sparse points stay noise.'],
'pca':['Principal Component Analysis','Rotate to the axes of maximum variance, then project onto the top components.'],
'tsne':['t-SNE','Neighborhood probabilities in high dimensions are matched in a 2-D embedding.'],
'actor-critic':['Actor-Critic','The actor picks actions; the critic judges them and the advantage steers the actor.'],
'gaussian-mixture':['Gaussian Mixture Model','Soft clustering: each point belongs to every Gaussian with some responsibility.'],
'policy-gradient':['Policy Gradient','Roll out trajectories, then nudge the policy toward higher-reward behavior.'],
'sarsa':['SARSA','On-policy TD: update Q(s,a) from the action actually taken next.'],
'q-learning':['Q-Learning','Off-policy TD: bootstrap toward the best next action regardless of behavior.'],
'transformer':['Transformer','Self-attention lets every token weigh every other token in parallel.'],
'lstm':['Long Short-Term Memory','Gates guard a persistent cell state, curing the vanishing gradient.'],
'rnn':['Recurrent Neural Network','The hidden state carries memory forward one timestep at a time.'],
'cnn':['Convolutional Neural Network','Learned filters slide over the image, building spatial feature maps.'],
'ann':['Artificial Neural Network','Weighted sums through nonlinearities; signals flow forward, errors flow back.'],
'genetic-algorithms':['Genetic Algorithms','Select the fittest, crossover and mutate — evolution as optimization.'],
'markov-decision-process':['Markov Decision Process','States, actions, transition probabilities and rewards define sequential decisions.'],
'isolation-forest':['Isolation Forest','Anomalies isolate in few random splits; normal points need many.'],
'autoencoders':['Autoencoders','Compress through a bottleneck, then reconstruct — the bottleneck learns the essence.'],
'merge-sort':['Merge Sort','Split the array in half, sort each half, then merge the sorted halves in order — Θ(n log n).'],
'bfs-traversal':['Breadth-First Search','Explore a graph level by level from the start node — a queue holds the frontier, so nearer nodes are always visited first.'],
'dijkstra-shortest-path':['Dijkstra Shortest Path','Settle the closest unsettled node, relax its edges, and repeat — every settled distance is final.'],
'quicksort':['Quicksort','Pick a pivot, partition the smaller elements to its left and the larger to its right, then recurse on each side — a random pivot makes it expected O(n log n).'],
'binary-search':['Binary Search','Probe the middle of the sorted range, discard the half that cannot hold the target, and repeat — each comparison halves the search space, so n elements take only log n probes.'],
'hash-table':['Hash Table','Hash the key to its bucket and store it there; look it up by hashing again — average O(1) insert and lookup, with collisions chained in the bucket instead of rescanning everything.'],
'sliding-window':['Sliding Window','Keep a window over a contiguous run: expand the right edge, and while the constraint is violated shrink the left — each element enters and leaves once, so the whole scan is O(n).'],
'two-pointers':['Two Pointers','Start one pointer at each end of sorted data: if the pair sum is too big move the right pointer in, too small move the left — the pointers only converge, so the scan is O(n) time and O(1) space.'],
'binary-heap':['Binary Heap','A complete binary tree kept in an array with the heap property — the minimum always at the root: push appends at the next leaf and bubbles up in O(log n), peek reads the root in O(1) — the engine inside every priority queue.'],
'dynamic-programming':['Dynamic Programming','Write the recurrence first, then fill the table bottom-up: each cell reuses the overlapping subproblems already solved — dp[i] = dp[i-1] + dp[i-2] turns exponential recomputation into one O(n) pass.'],
'topological-sort':['Topological Sort','Order a DAG so every dependency comes before its dependents: repeatedly emit a node with no incoming edges — Kahn’s algorithm. A cycle leaves nodes unemitted: no valid order exists.'],
'kruskal-mst':['Kruskal Minimum Spanning Tree','Connect every vertex at minimum total cost: sort the edges cheapest-first and take each one unless it closes a cycle — Kruskal’s algorithm. n vertices need exactly n−1 edges.'],
'dfs-traversal':['Depth-First Search','Dive down one branch as far as it goes, then backtrack — a stack (or the call stack) holds the path, and three colors track every node: unvisited, in-stack, done.'],
'euclid-gcd':['Euclidean Algorithm (GCD)','Replace the pair (a, b) with (b, a mod b) and repeat: the remainder shrinks every step, and when it hits 0 the last nonzero remainder is the greatest common divisor.'],
'bayes-update':['Bayes Update (Base Rates)','Start from the base rate, weigh it by how the evidence behaves on each kind of case, and renormalize: a flag on a rare event is mostly false alarms — the posterior, not the detector accuracy, is the number that matters.'],
'modular-exponentiation':['Modular Exponentiation (Square-and-Multiply)','Never compute the giant power: square the base and reduce mod n at every step, then multiply only the powers whose exponent bit is set — every intermediate stays below n squared.'],
'modular-inverse':['Modular Inverse (Extended Euclid)','Run Euclid forward to a remainder of 1, then back-substitute: the coefficient of a in 1 = x*m + y*a, read mod m, is the inverse — the computation that turns RSA public exponent e into private exponent d.'],
'diffie-hellman-exchange':['Diffie-Hellman Exchange','Agree on a secret over a public channel: each side raises the public generator to its own private exponent mod p and sends only the result — combining the other side\'s public value with your private exponent lands both sides on the same secret, and the private values never cross the wire.'],
'euclid-gcd-1071-462':['Euclidean Algorithm — gcd(1071, 462)','The same Euclid recursion on a three-step trace with larger numbers: replace (a, b) with (b, a mod b) — 1071 and 462 collapse to 21 in three divisions, and the lab asserts euclid(1071,462)==21.'],
'subnet-carve-192-168-10-26':['Subnet Carving — 192.168.10.0/24 into four /26s','Borrow 2 bits from a /24 to make 4 equal subnets: the prefix becomes /26, the block size is 64, and the subnets step .0, .64, .128, .192 — each with 62 usable hosts between its network and broadcast addresses.'],
'ring-mul-toy-z5':['Toy Ring Multiplication — (2x + 3)(x^3 + 1) in Z_5[x]/(x^4 + 1)','Multiply normally, then fold the overflow back with x^4 = -1: the product expands to 2x^4 + 3x^3 + 2x + 3, the 2x^4 term becomes -2, and the constants combine mod 5 — the result is 3x^3 + 2x + 1, the negacyclic reduction at the heart of the ML-KEM ring.'],
'euclid-gcd-48-18':['Euclidean Algorithm — gcd(48, 18)','The Euclid recursion on the number-theory module\'s own worked trace: replace (a, b) with (b, a mod b) — 48 and 18 collapse to 6 in three divisions, each remainder smaller than the last.'],
'rsa-toy-55':['RSA Toy — n = 55, encrypt then decrypt','Toy RSA end to end on the module\'s own numbers: primes 5 and 11 make n = 55 and φ = 40, e = 3 pairs with d = 27 because 3×27 = 81 = 2×40 + 1, and the message 7 encrypts to 13 and decrypts straight back to 7.'],
'compound-growth-7pct-5yr':['Compound Growth — $100,000 at 7% for 5 years','Compounding on the module\'s own numbers: each year multiplies the GROWN balance by 1.07, so $100,000 becomes $140,255 in five years — not the $135,000 simple multiplication would give — and at 7% the Rule of 72 puts doubling at about 10.3 years.'],
'vlsm-pack-192-168-10':['VLSM Packing — one /24, four different needs','Variable-length packing on the module\'s own worked example: 192.168.10.0/24 must serve 60, 25, 10 and 2 hosts, so the blocks are written largest-first — a /26, then a /27, a /28 and a /30 — each boundary a multiple of its block size and nothing wasted.']
};

/* ---- step pills: 3 numbered steps per algorithm, highlighted in sync with the animation cycle ---- */
var STEPS={
'linear-regression':['Scatter the data points','Fit a candidate line','Minimize the squared error'],
'logistic-regression':['Plot the two classes','Draw the sigmoid curve','Threshold at p = 0.5 to classify'],
'decision-tree':['Ask the root question: x1 <= 4.2?','Split again on x2 and x3','Reach a pure leaf: class A or B'],
'random-forest':['Grow three bagged trees','Each tree casts its vote','The majority class wins'],
'svm':['Plot the two classes','Swing the max-margin hyperplane','Support vectors pin the margin'],
'knn':['Plot the labeled points','The query point looks outward','Vote of the k = 1, 3, 5 neighbors'],
'naive-bayes':['Fit the P(x|A) and P(x|B) curves','Slide the evidence marker','The higher posterior wins'],
'gradient-boosting':['Fit a first weak learner','Each round fits the residuals','Residual error shrinks every round'],
'adaboost':['Train a stump classifier','Grow the misclassified points','The next round focuses on the hard ones'],
'xgboost':['Train trees in parallel','Prune the weak splits','Train loss converges'],
'k-means':['Drop three random centroids','Assign points to the nearest','Move centroids to the mean - repeat'],
'hierarchical-clustering':['Start with eight singletons','Merge the closest pairs','One cluster: dendrogram complete'],
'dbscan':['Scan each neighborhood radius','Chain core points into clusters','Sparse points stay noise'],
'pca':['Find the max-variance axes','Rotate onto PC1 and PC2','Project the points onto PC1'],
'tsne':['Start from a high-dim scatter','Match neighborhoods in 2-D','Clusters separate, then relax'],
'actor-critic':['Actor takes action a in state s','Critic scores the reward r','Advantage steers the actor'],
'gaussian-mixture':['Place two Gaussian components','Compute soft responsibilities','Components breathe and settle'],
'policy-gradient':['Roll out a trajectory','Tally the episode reward','Reinforce the high-reward paths'],
'sarsa':['Act in the grid world','Observe reward and next action','Update Q(s,a) from the next action - on-policy'],
'q-learning':['Explore the grid','Check the best next Q value','Bootstrap toward the max - off-policy'],
'transformer':['Embed the tokens','Each head attends token-to-token','The heads combine their views'],
'lstm':['Forget gate drops stale memory','Input gate writes to the cell','Output gate reads out the hidden state'],
'rnn':['Feed in the next token','Update the hidden state','Carry the memory forward in time'],
'cnn':['Slide the kernel over pixels','Convolve into activations','The feature map fills in'],
'ann':['Compute the weighted sums','Push through nonlinearities','Signals reach the output layer'],
'genetic-algorithms':['Rank the population by fitness','Select and cross over the fittest','Mutate into a new generation'],
'markov-decision-process':['Observe the current state','Transition with probability p','Collect reward r - repeat'],
'isolation-forest':['Cut features at random','The anomaly isolates in 2 splits','Short path means outlier'],
'autoencoders':['Encode the input','Squeeze through the bottleneck','Decode and reconstruct the output'],
'merge-sort':['Split the array into two halves','Sort each half on its own','Merge the sorted halves back in order'],
'bfs-traversal':['Start at the root and queue it','Visit the whole frontier level','Queue the next level and repeat'],
'dijkstra-shortest-path':['Settle the start node at distance 0','Relax edges and update tentative distances','Settle the nearest node — its distance is final'],
'quicksort':['Pick a pivot (at random, to defeat bad input)','Partition: smaller left, larger right','Recurse on each side until every side is sorted'],
'binary-search':['Probe the middle element of the sorted range','Discard the half that cannot hold the target','Repeat on the surviving half until the target is found'],
'hash-table':['Hash the key to its bucket','Insert into the bucket — chain any collision','Look up by hashing again: one bucket, O(1) average'],
'sliding-window':['Expand the right edge into the window','Shrink the left edge while the constraint is violated','Each element enters and leaves once — O(n) total'],
'two-pointers':['Point L at the smallest, R at the largest','Sum too big: move R in — too small: move L in','The pointers converge — pair found, O(n) time, O(1) space'],
'binary-heap':['Push the new value at the next leaf','Bubble up: swap with the parent while it is smaller','Heap property restored — the minimum sits at the root, peek O(1)'],
'dynamic-programming':['Seed the base cases: dp[0] = 1, dp[1] = 1','Fill bottom-up: each cell sums the two before it','Table complete — every subproblem solved exactly once, O(n)'],
'topological-sort':['Count incoming edges — A has none, it goes first','Emit A; B and C lose their last blocker','Emit B, C, then D — every edge points forward'],
'kruskal-mst':['Sort the edges cheapest-first: 1, 2, 3, 4, 5','Take 1, 2, 3 — skip 4: it would close the cycle 0−1−2−0','Take 5 — all vertices connected, total cost 11'],
'dfs-traversal':['Dive down one branch first — A, B, D','Backtrack as nodes finish — the stack unwinds','Finish every branch — order A B D E C F G'],
'euclid-gcd':['Divide the larger by the smaller — keep only the remainder','180 = 3×48 + 36, then 48 = 1×36 + 12','Remainder 0 — the last nonzero remainder, 12, is the GCD'],
'bayes-update':['Prior: attacks are 1% of traffic — the base rate','Flags: 0.99% of traffic is real, 4.95% is false alarms','Posterior: 0.0099 / 0.0594 = 16.7% of flags are real'],
'modular-exponentiation':['Square the base, reducing mod 23 at every step','5² = 25 ≡ 2 (mod 23), then 5⁴ ≡ 2² = 4','Multiply the set-bit powers: 5⁶ = 5⁴ × 5² ≡ 8 (mod 23)'],
'modular-inverse':['Euclid forward: 3120 = 183×17 + 9, down to remainder 1','Back-substitute: 1 = 2×3120 − 367×17','Read the coefficient mod 3120: d = −367 ≡ 2753'],
'diffie-hellman-exchange':['Public p = 23, g = 5 — Alice sends A = 5⁶ mod 23 = 8','Bob sends B = 5¹⁵ mod 23 = 19 — the private values never cross','Both combine: 19⁶ ≡ 2 and 8¹⁵ ≡ 2 (mod 23) — the same secret'],
'euclid-gcd-1071-462':['1071 = 2×462 + 147 — keep only the remainder','462 = 3×147 + 21, then 147 = 7×21 + 0','Remainder 0 — the last nonzero remainder, 21, is the GCD'],
'subnet-carve-192-168-10-26':['Need 4 subnets — borrow 2 bits: /24 becomes /26','Block size 64 — subnets step .0, .64, .128, .192','Each /26: usable .x+1 to broadcast-1 — 62 hosts'],
'ring-mul-toy-z5':['Multiply normally: (2x + 3)(x^3 + 1) = 2x^4 + 3x^3 + 2x + 3','Reduce: x^4 = -1 in this ring, so 2x^4 becomes -2','Combine mod 5: -2 + 3 = 1 — result 3x^3 + 2x + 1'],
'euclid-gcd-48-18':['48 = 2×18 + 12 — keep only the remainder','18 = 1×12 + 6, then 12 = 2×6 + 0','Remainder 0 — the last nonzero remainder, 6, is the GCD'],
'rsa-toy-55':['Keys: p = 5, q = 11 — n = 55, φ = 40; e = 3, d = 27','Encrypt: c = 7³ mod 55 = 343 mod 55 = 13','Decrypt: 13²⁷ mod 55 = 7 — the message returns'],
'compound-growth-7pct-5yr':['One step: a 12% raise — $85,000 × 1.12 = $95,200','Compound: $100,000 × 1.07⁵ — the balance grows on the grown balance','Result: $140,255 after 5 years; Rule of 72 — doubling in ≈ 10.3 years'],
'vlsm-pack-192-168-10':['Needs, largest first: 60, 25, 10, 2 hosts inside 192.168.10.0/24','Big blocks first: /26 for 60 hosts (.0–.63), /27 for 25 (.64–.95)','Small blocks pack the gaps: /28 (.96–.111), /30 (.112–.115) — nothing wasted']
};
/* fraction of each animation cycle where step 2 and step 3 become active */
var STEP_CUT={
'linear-regression':[.15,.55],'logistic-regression':[.15,.5],'decision-tree':[.12,.48],
'random-forest':[.45,.7],'svm':[.33,.67],'knn':[.33,.67],
'naive-bayes':[.25,.75],'gradient-boosting':[.25,.75],'adaboost':[.33,.67],
'xgboost':[.33,.67],'k-means':[.25,.5],'hierarchical-clustering':[.15,.8],
'dbscan':[.4,.75],'pca':[.35,.6],'tsne':[.44,.62],
'actor-critic':[.3,.6],'gaussian-mixture':[.33,.67],'policy-gradient':[.33,.6],
'sarsa':[.4,.7],'q-learning':[.35,.65],'transformer':[.2,.85],
'lstm':[.3,.6],'rnn':[.25,.5],'cnn':[.3,.7],
'ann':[.33,.67],'genetic-algorithms':[.3,.65],'markov-decision-process':[.3,.65],
'isolation-forest':[.35,.6],'autoencoders':[.4,.6],'merge-sort':[.3,.65],'bfs-traversal':[.3,.65],'dijkstra-shortest-path':[.3,.65],'quicksort':[.3,.65],'binary-search':[.3,.65],'hash-table':[.3,.65],'sliding-window':[.3,.65],'two-pointers':[.3,.65],'binary-heap':[.3,.65],'dynamic-programming':[.3,.65],'topological-sort':[.3,.65],'kruskal-mst':[.3,.65],'dfs-traversal':[.3,.65],'euclid-gcd':[.3,.65],'bayes-update':[.3,.65],'modular-exponentiation':[.3,.65],'modular-inverse':[.3,.65],'diffie-hellman-exchange':[.3,.65],'euclid-gcd-1071-462':[.3,.65],'subnet-carve-192-168-10-26':[.3,.65],'ring-mul-toy-z5':[.3,.65],'euclid-gcd-48-18':[.3,.65],'rsa-toy-55':[.3,.65],'compound-growth-7pct-5yr':[.3,.65],'vlsm-pack-192-168-10':[.3,.65]
};
/* animation cycle length (seconds) each viz loops over; continuous viz use a pseudo-cycle */
var STEP_CYCLE={
'linear-regression':6,'logistic-regression':6,'decision-tree':5,
'random-forest':6,'svm':8,'knn':7,
'naive-bayes':6,'gradient-boosting':8,'adaboost':7.5,
'xgboost':6,'k-means':4.8,'hierarchical-clustering':8,
'dbscan':6,'pca':7,'tsne':8,
'actor-critic':6,'gaussian-mixture':6,'policy-gradient':7,
'sarsa':6,'q-learning':8,'transformer':6,
'lstm':5,'rnn':4,'cnn':7,
'ann':6,'genetic-algorithms':8,'markov-decision-process':7.5,
'isolation-forest':7,'autoencoders':4,'merge-sort':7,'bfs-traversal':7,'dijkstra-shortest-path':7,'quicksort':7,'binary-search':7,'hash-table':7,'sliding-window':7,'two-pointers':7,'binary-heap':7,'dynamic-programming':7,'topological-sort':7,'kruskal-mst':7,'dfs-traversal':7,'euclid-gcd':7,'bayes-update':7,'modular-exponentiation':7,'modular-inverse':7,'diffie-hellman-exchange':7,'euclid-gcd-1071-462':7,'subnet-carve-192-168-10-26':7,'ring-mul-toy-z5':7,'euclid-gcd-48-18':7,'rsa-toy-55':7,'compound-growth-7pct-5yr':7,'vlsm-pack-192-168-10':7
};

var VIZ={};

/* ---------- 1. Linear Regression ---------- */
VIZ['linear-regression']=function(g,W,H,R){
 grid(g,W,H);
 var pts=[],i;
 for(i=0;i<26;i++){var x=30+R()*300;var y=170-((x-30)/300)*110+(R()-.5)*44;pts.push([x,y]);E('circle',{cx:x,cy:y,r:3,fill:C.cyan,opacity:.75},g);}
 E('line',{x1:20,y1:190,x2:340,y2:190,stroke:C.axis,'stroke-width':1},g);
 E('line',{x1:20,y1:10,x2:20,y2:190,stroke:C.axis,'stroke-width':1},g);
 var line=E('line',{x1:20,y1:170,x2:340,y2:170,stroke:C.gold,'stroke-width':2.5},g);
 var mse=label(g,250,24,'',C.gold,10,'start');
 return function(t){
  var cyc=(t%6)/6, k=cyc<.55?ease(cyc/.55):1;
  var y1=170+(170-170)*k, y2=170+(60-170)*k;
  line.setAttribute('y1',y1);line.setAttribute('y2',y2);
  mse.textContent='MSE '+(0.42+(1-k)*2.1).toFixed(2);
 };
};
/* ---------- 2. Logistic Regression ---------- */
VIZ['logistic-regression']=function(g,W,H,R){
 grid(g,W,H);
 var d='M20,0 ';var path='';
 for(var x=20;x<=340;x+=6){var y=180-150/(1+Math.exp(-(x-180)/26));path+=(x===20?'M':'L')+x.toFixed(1)+','+y.toFixed(1)+' ';}
 var p=E('path',{d:path,fill:'none',stroke:C.violet,'stroke-width':2.5},g);
 var L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;
 var i,x,y;
 for(i=0;i<14;i++){x=40+R()*110;y=150+R()*30;E('circle',{cx:x,cy:y,r:3.4,fill:C.cyan,opacity:.8},g);}
 for(i=0;i<14;i++){x=210+R()*110;y=30+R()*36;E('circle',{cx:x,cy:y,r:3.4,fill:C.rose,opacity:.8},g);}
 E('line',{x1:20,y1:105,x2:340,y2:105,stroke:C.dim,'stroke-width':1,'stroke-dasharray':'6 5'},g);
 label(g,330,100,'p=0.5',C.dim,9,'end');
 label(g,24,200,'sigmoid σ(z)',C.violet,10);
 return function(t){var cyc=(t%6)/6,k=cyc<.5?ease(cyc/.5):1;p.style.strokeDashoffset=L*(1-k);};
};
/* ---------- 3. Decision Tree ---------- */
VIZ['decision-tree']=function(g,W,H,R){
 grid(g,W,H);
 var nodes=[[180,34,'x₁ ≤ 4.2?'],[100,92,'x₂ ≤ 1.7?'],[260,92,'x₃ ≤ 0.9?'],[58,158,'✓ A'],[142,158,'✗ B'],[218,158,'✓ A'],[302,158,'✗ B']];
 var edges=[[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]];
 var edgeEls=edges.map(function(e){var a=nodes[e[0]],b=nodes[e[1]];
  var l=E('line',{x1:a[0],y1:a[1]+12,x2:b[0],y2:b[1]-12,stroke:C.blue,'stroke-width':1.6},g);
  var L=Math.hypot(b[0]-a[0],b[1]-a[1]-24);l.style.strokeDasharray=L;l.style.strokeDashoffset=L;return l;});
 var nodeEls=nodes.map(function(n,i){var grp=E('g',{},g);
  E('circle',{cx:n[0],cy:n[1],r:i<3?15:13,fill:i<3?'#101a30':'#0d1626',stroke:i<3?C.blue:C.emerald,'stroke-width':2},grp);
  label(grp,n[0],n[1]+(i<3?4:5),n[2],i<3?C.text:(n[2][0]==='✓'?C.emerald:C.rose),i<3?8.5:10,'middle');
  grp.style.opacity=0;return grp;});
 return function(t){var cyc=t%5;
  edgeEls.forEach(function(l,i){var L=parseFloat(l.style.strokeDasharray);var k=Math.max(0,Math.min(1,(cyc-0.3-i*0.45)/0.6));l.style.strokeDashoffset=L*(1-ease(k));});
  nodeEls.forEach(function(n,i){var k=Math.max(0,Math.min(1,(cyc-i*0.5)/0.4));n.style.opacity=k;});
 };
};
/* ---------- 4. Random Forest ---------- */
VIZ['random-forest']=function(g,W,H,R){
 grid(g,W,H);
 var trees=[[70],[180],[290]],votes=['A','A','B'],cols=[C.cyan,C.cyan,C.rose];
 var els=trees.map(function(tx,i){var grp=E('g',{},g);
  E('circle',{cx:tx[0],cy:50,r:13,fill:'#101a30',stroke:C.blue,'stroke-width':2},grp);
  E('line',{x1:tx[0]-6,y1:62,x2:tx[0]-22,y2:96,stroke:C.blue,'stroke-width':1.5},grp);
  E('line',{x1:tx[0]+6,y1:62,x2:tx[0]+22,y2:96,stroke:C.blue,'stroke-width':1.5},grp);
  E('circle',{cx:tx[0]-26,cy:104,r:11,fill:'#0d1626',stroke:cols[i],'stroke-width':2},grp);
  E('circle',{cx:tx[0]+26,cy:104,r:11,fill:'#0d1626',stroke:cols[i],'stroke-width':2},grp);
  var v=label(grp,tx[0],150,'vote: '+votes[i],cols[i],11,'middle');v.style.opacity=0;
  grp.style.opacity=0;return{grp:grp,vote:v};});
 var tally=label(g,180,178,'tally  A:0  B:0',C.text,12,'middle');
 var win=label(g,180,202,'',C.gold,13,'middle');win.setAttribute('font-weight','bold');
 return function(t){var cyc=t%6;
  els.forEach(function(e,i){var k=Math.max(0,Math.min(1,(cyc-i*1.1)/0.7));e.grp.style.opacity=k;
   e.vote.style.opacity=Math.max(0,Math.min(1,(cyc-i*1.1-0.6)/0.4));});
  var shown=Math.min(3,Math.floor(Math.max(0,cyc-0.6)/1.1)+ (cyc>0.6?1:0));
  var a=0,b=0;for(var i=0;i<shown;i++){if(votes[i]==='A')a++;else b++;}
  tally.textContent='tally  A:'+a+'  B:'+b;
  win.textContent=cyc>4.2?'majority → class A wins':'';
 };
};
/* ---------- 5. SVM ---------- */
VIZ['svm']=function(g,W,H,R){
 grid(g,W,H);
 var i,x,y;
 for(i=0;i<14;i++){x=40+R()*90;y=120+R()*55;E('circle',{cx:x,cy:y,r:3.6,fill:C.cyan,opacity:.8},g);}
 for(i=0;i<14;i++){x=220+R()*90;y=25+R()*55;E('circle',{cx:x,cy:y,r:3.6,fill:C.rose,opacity:.8},g);}
 var sv=[[128,138],[228,66]];
 var rings=sv.map(function(p){return E('circle',{cx:p[0],cy:p[1],r:7,fill:'none',stroke:C.gold,'stroke-width':1.6},g);});
 var hyp=E('line',{stroke:C.gold,'stroke-width':2.5},g);
 var m1=E('line',{stroke:C.dim,'stroke-width':1,'stroke-dasharray':'6 5'},g);
 var m2=E('line',{stroke:C.dim,'stroke-width':1,'stroke-dasharray':'6 5'},g);
 label(g,24,200,'max-margin boundary',C.gold,10);
 return function(t){
  var wob=Math.sin(t*1.4)*0.05, ang=-0.62+wob;
  var cx=180,cy=102,dx=Math.cos(ang),dy=Math.sin(ang),L=190;
  hyp.setAttribute('x1',cx-dx*L);hyp.setAttribute('y1',cy-dy*L);
  hyp.setAttribute('x2',cx+dx*L);hyp.setAttribute('y2',cy+dy*L);
  var nx=-dy,ny=dx,off=34;
  m1.setAttribute('x1',cx-dx*L+nx*off);m1.setAttribute('y1',cy-dy*L+ny*off);
  m1.setAttribute('x2',cx+dx*L+nx*off);m1.setAttribute('y2',cy+dy*L+ny*off);
  m2.setAttribute('x1',cx-dx*L-nx*off);m2.setAttribute('y1',cy-dy*L-ny*off);
  m2.setAttribute('x2',cx+dx*L-nx*off);m2.setAttribute('y2',cy+dy*L-ny*off);
  rings.forEach(function(r,i){r.setAttribute('r',7+2.5*Math.sin(t*3+i*2));});
 };
};
/* ---------- 6. k-NN ---------- */
VIZ['knn']=function(g,W,H,R){
 grid(g,W,H);
 var pts=[],i,x,y;
 for(i=0;i<26;i++){x=30+R()*300;y=20+R()*180;var c=(x<180?R()<.8:R()<.2)?C.cyan:C.rose;pts.push(E('circle',{cx:x,cy:y,r:3.4,fill:c,opacity:.7},g));}
 var qx=180,qy=100;
 var star=E('path',{d:'M180,88 l3.5,7 7.6.6 -5.8,5 1.7,7.4 -6.9-3.9 -7,3.9 1.8-7.4 -5.8-5 7.6-.6z',fill:C.gold,stroke:'#7c5a10','stroke-width':1},g);
 label(g,qx,qy+26,'query',C.gold,9,'middle');
 var ring=E('circle',{cx:qx,cy:qy,r:10,fill:'none',stroke:C.gold,'stroke-width':1.5,opacity:.8},g);
 var out=label(g,180,206,'',C.text,11,'middle');
 var dists=pts.map(function(p){var dx=+p.getAttribute('cx')-qx,dy=+p.getAttribute('cy')-qy;return[Math.hypot(dx,dy),p];}).sort(function(a,b){return a[0]-b[0];});
 return function(t){var cyc=t%7,ks=[1,3,5],ki=Math.floor(cyc/2.33)%3,k=ks[ki];
  ring.setAttribute('r',10+((t*40)%(dists[k-1][0]+14)));
  dists.forEach(function(d,i){d[1].setAttribute('r',i<k?5.5:3.4);d[1].setAttribute('stroke',i<k?C.gold:'none');d[1].setAttribute('stroke-width',i<k?1.6:0);});
  var a=0;for(var i=0;i<k;i++){if(dists[i][1].getAttribute('fill')===C.cyan)a++;}
  out.textContent='k='+k+' → '+(a>k/2?'● cyan ('+a+'/'+k+')':'● rose ('+(k-a)+'/'+k+')');
 };
};
/* ---------- 7. Naive Bayes ---------- */
VIZ['naive-bayes']=function(g,W,H,R){
 grid(g,W,H);
 function gpath(mu,sig,col){var d='';for(var x=20;x<=340;x+=4){var y=170-120*Math.exp(-((x-mu)*(x-mu))/(2*sig*sig));d+=(x===20?'M':'L')+x+','+y.toFixed(1)+' ';}return E('path',{d:d,fill:'none',stroke:col,'stroke-width':2.5},g);}
 gpath(130,42,C.cyan);gpath(230,42,C.rose);
 label(g,130,196,'P(x|A)',C.cyan,10,'middle');label(g,230,196,'P(x|B)',C.rose,10,'middle');
 var marker=E('line',{x1:180,y1:20,x2:180,y2:180,stroke:C.gold,'stroke-width':2},g);
 var tri=E('path',{d:'M180,14 l7,12 h-14 z',fill:C.gold},g);
 var barA=E('rect',{x:30,y:30,width:0,height:10,fill:C.cyan,rx:3},g);
 var barB=E('rect',{x:30,y:46,width:0,height:10,fill:C.rose,rx:3},g);
 label(g,24,38,'P(A|x)',C.text,9);label(g,24,54,'P(B|x)',C.text,9);
 return function(t){var cyc=t%6,seg=Math.floor(cyc/2)%3,mx=[100,180,260][seg];
  marker.setAttribute('x1',mx);marker.setAttribute('x2',mx);tri.setAttribute('transform','translate('+(mx-180)+',0)');
  var la=Math.exp(-((mx-130)*(mx-130))/(2*42*42)),lb=Math.exp(-((mx-230)*(mx-230))/(2*42*42)),s=la+lb;
  barA.setAttribute('width',120*la/s);barB.setAttribute('width',120*lb/s);
 };
};
/* ---------- 8. Gradient Boosting ---------- */
VIZ['gradient-boosting']=function(g,W,H,R){
 grid(g,W,H);
 label(g,24,20,'residual error per round',C.text,10);
 var bars=[],i;
 for(i=0;i<6;i++){bars.push(E('rect',{x:40+i*48,y:60,width:30,height:100,fill:C.rose,opacity:.8,rx:3},g));}
 var round=label(g,320,30,'round 1/4',C.gold,11,'end');
 var stumps=[];
 return function(t){var cyc=t%8,r=Math.min(4,1+Math.floor(cyc/2));
  round.textContent='round '+r+'/4';
  var shrink=Math.pow(0.55,r-1);
  bars.forEach(function(b,i){var h=100*shrink*(0.7+0.6*((i*37)%10)/10);b.setAttribute('height',h);b.setAttribute('y',160-h);});
  while(stumps.length<r){var n=stumps.length;
   stumps.push(E('line',{x1:30,y1:150-n*22,x2:330,y2:150-n*22,stroke:C.cyan,'stroke-width':1.6,'stroke-dasharray':'7 4',opacity:.85},g));}
  stumps.forEach(function(s,i){s.style.opacity=i<r?0.85:0;});
 };
};
/* ---------- 9. AdaBoost ---------- */
VIZ['adaboost']=function(g,W,H,R){
 grid(g,W,H);
 var pts=[],i,x,y,miss=[3,9];
 for(i=0;i<12;i++){x=40+(i%6)*52;y=60+Math.floor(i/6)*70;
  var c=(i%6<3)?C.cyan:C.rose;
  pts.push({el:E('circle',{cx:x,cy:y,r:6,fill:c,opacity:.85},g),miss:miss.indexOf(i)>=0});}
 var stump=E('line',{x1:190,y1:30,x2:190,y2:170,stroke:C.gold,'stroke-width':2},g);
 var rd=label(g,320,24,'round 1/3',C.gold,11,'end');
 return function(t){var cyc=t%7.5,r=Math.min(3,1+Math.floor(cyc/2.5));
  rd.textContent='round '+r+'/3';
  pts.forEach(function(p,i){var w=p.miss?6+3.2*(r-1):Math.max(2.5,6-1.8*(r-1));
   p.el.setAttribute('r',w);p.el.setAttribute('stroke',p.miss?C.gold:'none');p.el.setAttribute('stroke-width',1.5);});
  stump.setAttribute('x1',190+(r-2)*36);stump.setAttribute('x2',190+(r-2)*36);
 };
};
/* ---------- 10. XGBoost ---------- */
VIZ['xgboost']=function(g,W,H,R){
 grid(g,W,H);
 var d='M30,170 ';var pts=[[30,170],[90,140],[150,100],[210,62],[270,40],[330,30]];
 pts.forEach(function(p){d+='L'+p[0]+','+p[1]+' ';});
 var curve=E('path',{d:d,fill:'none',stroke:C.emerald,'stroke-width':2.5},g);
 var L=curve.getTotalLength();curve.style.strokeDasharray=L;curve.style.strokeDashoffset=L;
 label(g,24,200,'train loss ↓',C.emerald,10);
 for(var i=0;i<8;i++){E('rect',{x:36+i*38,y:196,width:22,height:8,fill:C.violet,opacity:.25,rx:2},g);}
 var workers=g;
 var wb=[];for(i=0;i<8;i++){wb.push(E('rect',{x:36+i*38,y:196,width:22,height:8,fill:C.violet,opacity:.9,rx:2},g));}
 var pruned=E('g',{opacity:0},g);
 E('line',{x1:250,y1:60,x2:290,y2:100,stroke:C.dim,'stroke-width':1.5},pruned);
 E('line',{x1:250,y1:60,x2:210,y2:100,stroke:C.dim,'stroke-width':1.5},pruned);
 label(pruned,250,52,'pruned ✕',C.rose,9,'middle');
 label(g,320,24,'parallel trees',C.violet,10,'end');
 return function(t){var cyc=t%6,k=cyc<3?ease(cyc/3):1;
  curve.style.strokeDashoffset=L*(1-k);
  wb.forEach(function(b,i){b.style.opacity=i/8<k?0.9:0.15;});
  pruned.style.opacity=cyc>4?Math.min(1,(cyc-4)):0;
 };
};
/* ---------- 11. k-Means ---------- */
VIZ['k-means']=function(g,W,H,R){
 grid(g,W,H);
 var centers=[[90,70],[270,70],[180,165]],cols=[C.cyan,C.rose,C.gold];
 var pts=[],i,c,x,y;
 for(c=0;c<3;c++)for(i=0;i<12;i++){x=centers[c][0]+gauss(R,0,26);y=centers[c][1]+gauss(R,0,20);
  pts.push({el:E('circle',{cx:x,cy:y,r:3.4,fill:cols[c],opacity:.8},g),x:x,y:y,a:c});}
 var marks=centers.map(function(cc,i){var m=E('g',{},g);
  E('line',{x1:cc[0]-7,y1:cc[1]-7,x2:cc[0]+7,y2:cc[1]+7,stroke:'#fff','stroke-width':2.5},m);
  E('line',{x1:cc[0]-7,y1:cc[1]+7,x2:cc[0]+7,y2:cc[1]-7,stroke:'#fff','stroke-width':2.5},m);return m;});
 var it=label(g,320,24,'iter 0',C.text,10,'end');
 var step=0;
 function reassign(){var sums=[[0,0,0],[0,0,0],[0,0,0]];
  pts.forEach(function(p){var best=0,bd=1e9;
   centers.forEach(function(cc,i){var d=(p.x-cc[0])*(p.x-cc[0])+(p.y-cc[1])*(p.y-cc[1]);if(d<bd){bd=d;best=i;}});
   p.a=best;p.el.setAttribute('fill',cols[best]);sums[best][0]+=p.x;sums[best][1]+=p.y;sums[best][2]++;});
  centers.forEach(function(cc,i){if(sums[i][2]){cc[0]=sums[i][0]/sums[i][2];cc[1]=sums[i][1]/sums[i][2];}});
  step++;it.textContent='iter '+step;}
 reassign();reassign();
 var lastStep=0;
 return function(t){var s=Math.floor(t/1.6);
  if(s!==lastStep){lastStep=s;reassign();}
  centers.forEach(function(cc,i){var m=marks[i].childNodes;
   m[0].setAttribute('x1',cc[0]-7);m[0].setAttribute('y1',cc[1]-7);m[0].setAttribute('x2',cc[0]+7);m[0].setAttribute('y2',cc[1]+7);
   m[1].setAttribute('x1',cc[0]-7);m[1].setAttribute('y1',cc[1]+7);m[1].setAttribute('x2',cc[0]+7);m[1].setAttribute('y2',cc[1]-7);});
 };
};
/* ---------- 12. Hierarchical Clustering ---------- */
VIZ['hierarchical-clustering']=function(g,W,H,R){
 grid(g,W,H);
 var n=8,xs=[],i;
 for(i=0;i<n;i++){xs.push(40+i*40);E('circle',{cx:40+i*40,cy:196,r:4,fill:C.cyan,opacity:.85},g);}
 function link(x1,x2,y){var my=y-26;
  var p=E('path',{d:'M'+x1+',196 L'+x1+','+my+' L'+x2+','+my+' L'+x2+',196',fill:'none',stroke:C.violet,'stroke-width':1.8},g);
  var L=p.getTotalLength();p.style.strokeDasharray=L;p.style.strokeDashoffset=L;return{p:p,L:L,mx:(x1+x2)/2,my:my};}
 var merges=[],pairs=[[0,1],[2,3],[4,5],[6,7],[40,120],[200,280],[80,240]];
 var ys=[0,0,0,0,1,1,2];
 pairs.forEach(function(pr,j){var x1=pr[0]<8?xs[pr[0]]:pr[0],x2=pr[1]<8?xs[pr[1]]:pr[1];
  merges.push(link(x1,x2,196-ys[j]*0));});
 label(g,24,24,'agglomerative merging →',C.violet,10);
 var top=E('circle',{cx:180,cy:34,r:5,fill:C.gold,opacity:0},g);
 return function(t){var cyc=t%8;
  merges.forEach(function(m,i){var k=Math.max(0,Math.min(1,(cyc-0.4-i*0.85)/0.7));
   m.p.style.strokeDashoffset=m.L*(1-ease(k));});
  top.style.opacity=cyc>6.6?Math.min(1,cyc-6.6):0;
 };
};
/* ---------- 13. DBSCAN ---------- */
VIZ['dbscan']=function(g,W,H,R){
 grid(g,W,H);
 var pts=[],i,x,y;
 var blobs=[[110,90,26],[250,120,30]];
 blobs.forEach(function(b){for(i=0;i<16;i++){x=b[0]+gauss(R,0,b[2]);y=b[1]+gauss(R,0,b[2]*0.8);
  pts.push({el:E('circle',{cx:x,cy:y,r:3.4,fill:C.dim,opacity:.8},g),x:x,y:y,core:false});}});
 for(i=0;i<5;i++){x=40+R()*280;y=20+R()*180;
  pts.push({el:E('circle',{cx:x,cy:y,r:2.6,fill:'#5b6478',opacity:.7},g),x:x,y:y,noise:true});}
 var eps=46;
 var wave=E('circle',{cx:0,cy:0,r:0,fill:'none',stroke:C.cyan,'stroke-width':1.5,opacity:0},g);
 label(g,24,200,'ε-neighborhood chains core points',C.cyan,10);
 return function(t){var cyc=t%6;
  var visited={},queue=[],found=[];
  function neighbors(p){var out=[];pts.forEach(function(q){if(q===p||q.noise)return;
   if(Math.hypot(p.x-q.x,p.y-q.y)<eps)out.push(q);});return out;}
  var seeds=pts.filter(function(p){return !p.noise;}).slice(0,10);
  seeds.forEach(function(s){var nb=neighbors(s);if(nb.length>=4){s.core=true;nb.forEach(function(q){q.core=true;});}});
  var k=Math.min(1,cyc/3.2);
  pts.forEach(function(p){if(p.noise){p.el.setAttribute('fill','#5b6478');return;}
   p.el.setAttribute('fill',p.core?C.cyan:C.violet);p.el.setAttribute('opacity',p.core?0.4+0.5*k:0.8);});
  var si=Math.floor(cyc*2)%Math.max(1,seeds.length),sp=seeds[si];
  if(sp){wave.setAttribute('cx',sp.x);wave.setAttribute('cy',sp.y);
   wave.setAttribute('r',(cyc*60)%eps);wave.setAttribute('opacity',0.7);}
 };
};
/* ---------- 14. PCA ---------- */
VIZ['pca']=function(g,W,H,R){
 var grp=E('g',{},g);grid(grp,W,H);
 var pts=[],i;
 for(i=0;i<30;i++){var a=R()*Math.PI*2,r=Math.sqrt(R());
  var lx=Math.cos(a)*r*110,ly=Math.sin(a)*r*38;
  var ang=0.5,x=180+lx*Math.cos(ang)-ly*Math.sin(ang),y=105+lx*Math.sin(ang)+ly*Math.cos(ang);
  pts.push({el:E('circle',{cx:x,cy:y,r:3.2,fill:C.blue,opacity:.75},grp),lx:lx,ly:ly});}
 var ax1=E('line',{x1:70,y1:160,x2:290,y2:50,stroke:C.gold,'stroke-width':2},grp);
 var ax2=E('line',{x1:150,y1:30,x2:210,y2:180,stroke:C.dim,'stroke-width':1.2,'stroke-dasharray':'5 4'},grp);
 label(grp,292,48,'PC1',C.gold,10);label(grp,212,184,'PC2',C.dim,10);
 var projs=[];for(i=0;i<5;i++){projs.push(E('line',{stroke:C.gold,'stroke-width':1,opacity:.5,'stroke-dasharray':'3 3'},grp));}
 return function(t){var cyc=t%7,k=cyc<3.5?ease(cyc/3.5):1;
  var rot=0.5*(1-k);
  pts.forEach(function(p){var x=180+p.lx*Math.cos(rot)-p.ly*Math.sin(rot),y=105+p.lx*Math.sin(rot)+p.ly*Math.cos(rot);
   p.el.setAttribute('cx',x);p.el.setAttribute('cy',y);});
  var a1=Math.atan2(50-160,290-70)-0.5*(1-k);
  var dx=Math.cos(a1),dy=Math.sin(a1);
  ax1.setAttribute('x1',180-dx*115);ax1.setAttribute('y1',105-dy*115);
  ax1.setAttribute('x2',180+dx*115);ax1.setAttribute('y2',105+dy*115);
  projs.forEach(function(pr,i){var p=pts[i*6];var px=+p.el.getAttribute('cx'),py=+p.el.getAttribute('cy');
   var t2=((px-180)*dx+(py-105)*dy);var qx=180+dx*t2,qy=105+dy*t2;
   pr.setAttribute('x1',px);pr.setAttribute('y1',py);pr.setAttribute('x2',qx);pr.setAttribute('y2',qy);
   pr.style.opacity=k>0.8?0.6:0;});
 };
};
/* ---------- 15. t-SNE ---------- */
VIZ['tsne']=function(g,W,H,R){
 grid(g,W,H);
 label(g,24,20,'high-dim neighborhoods',C.dim,10);
 label(g,216,20,'2-D embedding',C.emerald,10);
 E('line',{x1:196,y1:60,x2:164,y2:60,stroke:C.axis,'stroke-width':1},g);
 var pts=[],i,cols=[C.cyan,C.rose,C.gold];
 for(i=0;i<24;i++){var c=i%3;
  var sx=60+gauss(R,0,34),sy=110+gauss(R,0,52);
  var tx=258+Math.cos(c*2.1)*34+gauss(R,0,10),ty=110+Math.sin(c*2.1)*38+gauss(R,0,10);
  pts.push({el:E('circle',{cx:sx,cy:sy,r:3.4,fill:cols[c],opacity:.85},g),sx:sx,sy:sy,tx:tx,ty:ty});}
 return function(t){var cyc=t%8,k=cyc<3.5?ease(cyc/3.5):(cyc<5?1:1-ease((cyc-5)/3));
  pts.forEach(function(p){p.el.setAttribute('cx',p.sx+(p.tx-p.sx)*k);p.el.setAttribute('cy',p.sy+(p.ty-p.sy)*k);});
 };
};
/* ---------- 16. Actor-Critic ---------- */
VIZ['actor-critic']=function(g,W,H,R){
 grid(g,W,H);
 function node(x,y,l,col){E('rect',{x:x-44,y:y-20,width:88,height:40,rx:10,fill:'#101a30',stroke:col,'stroke-width':2},g);
  label(g,x,y+4,l,col,11,'middle');}
 node(90,70,'ACTOR',C.cyan);node(270,70,'CRITIC',C.violet);
 E('rect',{x:136,y:150,width:88,height:40,rx:10,fill:'#101a30',stroke:C.dim,'stroke-width':2},g);
 label(g,180,174,'ENV',C.dim,11,'middle');
 var flows=[
  {d:'M134,70 L226,70',l:'state s',c:C.dim},
  {d:'M110,90 Q140,130 158,150',l:'action a',c:C.cyan},
  {d:'M202,150 Q230,130 250,90',l:'reward r',c:C.gold},
  {d:'M226,70 Q180,40 134,70',l:'advantage δ',c:C.violet}];
 var fl=flows.map(function(f){var p=E('path',{d:f.d,fill:'none',stroke:f.c,'stroke-width':1.8,'stroke-dasharray':'7 6',opacity:.35},g);
  label(g,0,0,'',f.c,9);return p;});
 var dots=flows.map(function(f){return E('circle',{r:4,fill:f.c},g);});
 label(g,180,24,'advantage steers the actor',C.violet,10,'middle');
 return function(t){
  flows.forEach(function(f,i){var p=fl[i],L=p.getTotalLength();
   var ph=((t*0.9+i*0.25)%1);
   p.style.strokeDashoffset=-ph*L;
   p.setAttribute('opacity',0.3+0.5*Math.abs(Math.sin(t*2+i)));
   var pt=p.getPointAtLength(ph*L);dots[i].setAttribute('cx',pt.x);dots[i].setAttribute('cy',pt.y);});
 };
};
/* ---------- 17. Gaussian Mixture ---------- */
VIZ['gaussian-mixture']=function(g,W,H,R){
 grid(g,W,H);
 var comps=[{x:130,y:105,rx:62,ry:36,c:C.cyan},{x:235,y:115,rx:58,ry:40,c:C.rose}];
 var ells=comps.map(function(cp){return E('ellipse',{cx:cp.x,cy:cp.y,rx:cp.rx,ry:cp.ry,fill:'none',stroke:cp.c,'stroke-width':1.8,'stroke-dasharray':'8 5',opacity:.8},g);});
 var pts=[],i;
 for(i=0;i<26;i++){var c=i%2,cp=comps[c];
  var x=cp.x+gauss(R,0,cp.rx/2.4),y=cp.y+gauss(R,0,cp.ry/2.4);
  var el=E('circle',{cx:x,cy:y,r:3.2,fill:cp.c,opacity:.55},g);
  pts.push({el:el,x:x,y:y});}
 label(g,24,200,'soft responsibilities — every point, every component',C.dim,10);
 return function(t){
  ells.forEach(function(e,i){e.setAttribute('rx',comps[i].rx+6*Math.sin(t*1.2+i*2));
   e.setAttribute('ry',comps[i].ry+5*Math.cos(t*1.1+i));});
  pts.forEach(function(p,i){p.el.setAttribute('opacity',0.35+0.35*Math.abs(Math.sin(t*1.5+i)));});
 };
};
/* ---------- 18. Policy Gradient ---------- */
VIZ['policy-gradient']=function(g,W,H,R){
 grid(g,W,H);
 var d='M30,170 Q100,150 130,110 T220,90 T330,50';
 E('path',{d:d,fill:'none',stroke:C.axis,'stroke-width':1.5,'stroke-dasharray':'4 5'},g);
 var ghost1=E('path',{d:'M30,170 Q90,170 140,130 T230,110 T330,70',fill:'none',stroke:C.dim,'stroke-width':1.2,opacity:.4},g);
 var best=E('path',{d:d,fill:'none',stroke:C.emerald,'stroke-width':2.5},g);
 var L=best.getTotalLength();best.style.strokeDasharray=L;
 var agent=E('circle',{r:6,fill:C.gold,stroke:'#7c5a10','stroke-width':1.5},g);
 var rw=label(g,320,24,'reward 0',C.gold,11,'end');
 label(g,24,200,'rollout → reinforce high-reward paths',C.emerald,10);
 return function(t){var cyc=t%7,ep=Math.floor(cyc/2.33);
  var k=(cyc%2.33)/2.33;
  best.style.strokeDashoffset=L*(1-Math.min(1,k*1.4));
  var pt=best.getPointAtLength(Math.min(1,k)*L);
  agent.setAttribute('cx',pt.x);agent.setAttribute('cy',pt.y);
  rw.textContent='reward '+(ep*37+Math.floor(k*37));
  ghost1.style.opacity=0.4*(1-ep/3);
 };
};
/* ---------- 19. SARSA ---------- */
VIZ['sarsa']=function(g,W,H,R){
 var s=52,ox=96,oy=30;
 for(var r=0;r<3;r++)for(var c=0;c<3;c++)
  E('rect',{x:ox+c*s,y:oy+r*s,width:s-4,height:s-4,rx:6,fill:'#0d1626',stroke:C.axis,'stroke-width':1},g);
 E('rect',{x:ox+2*s,y:oy+2*s,width:s-4,height:s-4,rx:6,fill:'rgba(52,211,153,.15)',stroke:C.emerald,'stroke-width':2},g);
 label(g,ox+2*s+24,oy+2*s+30,'★',C.emerald,16,'middle');
 var path=[[0,0],[1,0],[1,1],[2,1],[2,2]];
 var ag=E('circle',{r:9,fill:C.cyan,stroke:'#0e7490','stroke-width':2},g);
 var arrows=path.map(function(p,i){if(i===path.length-1)return null;
  var n=path[i+1];var x1=ox+p[0]*s+24,y1=oy+p[1]*s+24,x2=ox+n[0]*s+24,y2=oy+n[1]*s+24;
  var a=E('line',{x1:x1,y1:y1,x2:x2,y2:y2,stroke:C.cyan,'stroke-width':1.6,opacity:.25},g);return a;});
 label(g,180,208,'on-policy: learn from the action actually taken',C.cyan,10,'middle');
 return function(t){var cyc=t%6,idx=Math.min(4,Math.floor(cyc/1.1));
  var p=path[idx];ag.setAttribute('cx',ox+p[0]*s+24);ag.setAttribute('cy',oy+p[1]*s+24);
  arrows.forEach(function(a,i){if(a)a.setAttribute('opacity',i<=idx?0.95:0.2);});
 };
};
/* ---------- 20. Q-Learning ---------- */
VIZ['q-learning']=function(g,W,H,R){
 var s=44,ox=92,oy=26;
 var cells=[];
 for(var r=0;r<4;r++)for(var c=0;c<4;c++){
  E('rect',{x:ox+c*s,y:oy+r*s,width:s-3,height:s-3,rx:5,fill:'#0d1626',stroke:C.axis,'stroke-width':1},g);
  var bar=E('rect',{x:ox+c*s+8,y:oy+r*s+s-12,width:0,height:6,fill:C.violet,rx:2},g);
  cells.push({bar:bar,q:R()*0.3});}
 E('rect',{x:ox+3*s,y:oy+3*s,width:s-3,height:s-3,rx:5,fill:'rgba(251,191,36,.12)',stroke:C.gold,'stroke-width':2},g);
 label(g,ox+3*s+20,oy+3*s+30,'★',C.gold,14,'middle');
 var ag=E('circle',{r:8,fill:C.rose,stroke:'#9f1239','stroke-width':2},g);
 label(g,180,210,'off-policy: bootstrap toward the best next action',C.rose,10,'middle');
 var pos=[0,0];
 return function(t){var cyc=t%8,step=Math.floor(cyc/0.7);
  if(R()<0.12){pos=[Math.floor(R()*4),Math.floor(R()*4)];}
  else{if(pos[0]<3)pos[0]++;else if(pos[1]<3)pos[1]++;}
  cells.forEach(function(cl,i){var cr=Math.floor(i/4),cc=i%4;
   var d=Math.abs(cr-pos[1])+Math.abs(cc-pos[0]);
   cl.q=Math.min(1,cl.q+0.02*(4-d)/4);
   cl.bar.setAttribute('width',(s-16)*cl.q);});
  ag.setAttribute('cx',ox+pos[0]*s+20);ag.setAttribute('cy',oy+pos[1]*s+20);
 };
};
/* ---------- 21. Transformer ---------- */
VIZ['transformer']=function(g,W,H,R){
 grid(g,W,H);
 var toks=['The','cat','sat','down','▮'],n=toks.length,bw=56,gap=14,x0=(W-(n*bw+(n-1)*gap))/2;
 var boxes=toks.map(function(tk,i){var x=x0+i*(bw+gap);
  E('rect',{x:x,y:150,width:bw,height:34,rx:8,fill:'#101a30',stroke:C.blue,'stroke-width':1.8},g);
  label(g,x+bw/2,172,tk,C.text,10,'middle');return x+bw/2;});
 var heads=[C.cyan,C.violet,C.gold],arcs=[];
 for(var h=0;h<3;h++)for(var i=0;i<n;i++)for(var j=i+1;j<n;j++){
  var mx=(boxes[i]+boxes[j])/2,hh=150-24-Math.abs(j-i)*16;
  arcs.push({p:E('path',{d:'M'+boxes[i]+',150 Q'+mx+','+hh+' '+boxes[j]+',150',fill:'none',stroke:heads[h],'stroke-width':1.4,opacity:0},g),h:h});}
 label(g,180,30,'multi-head self-attention',C.blue,11,'middle');
 return function(t){var cyc=t%6,active=Math.floor(cyc/2)%3;
  arcs.forEach(function(a){var on=a.h===active;
   a.p.setAttribute('opacity',on?0.75:0.06);
   if(on)a.p.style.strokeDasharray='6 5',a.p.style.strokeDashoffset=-(t*30)%11;});
 };
};
/* ---------- 22. LSTM ---------- */
VIZ['lstm']=function(g,W,H,R){
 grid(g,W,H);
 E('line',{x1:20,y1:60,x2:340,y2:60,stroke:C.gold,'stroke-width':2.5,opacity:.85},g);
 label(g,24,44,'cell state C',C.gold,10);
 var gates=[['forget',90,C.rose],['input',180,C.cyan],['output',270,C.violet]];
 var valves=gates.map(function(gt){var grp=E('g',{},g);
  E('circle',{cx:gt[1],cy:120,r:22,fill:'#101a30',stroke:gt[2],'stroke-width':2},grp);
  label(grp,gt[1],124,gt[0],gt[2],9,'middle');
  E('line',{x1:gt[1],y1:150,x2:gt[1],y2:60,stroke:gt[2],'stroke-width':1.4,'stroke-dasharray':'4 4',opacity:.7},grp);
  return grp;});
 E('line',{x1:20,y1:120,x2:340,y2:120,stroke:C.axis,'stroke-width':1.5},g);
 label(g,24,140,'xₜ in →',C.dim,10);label(g,300,140,'hₜ out →',C.dim,10);
 var pulse=E('circle',{r:5,fill:'#fff'},g);
 return function(t){var cyc=t%5;
  valves.forEach(function(v,i){var open=0.5+0.5*Math.sin(cyc*2.5+i*2.1);
   v.childNodes[0].setAttribute('r',14+8*open);v.setAttribute('opacity',0.55+0.45*open);});
  var px=20+cyc/5*320;pulse.setAttribute('cx',px);pulse.setAttribute('cy',60);
  pulse.setAttribute('opacity',0.9);
 };
};
/* ---------- 23. RNN ---------- */
VIZ['rnn']=function(g,W,H,R){
 grid(g,W,H);
 var cells=[70,150,230,310],toks=['I','love','AI','▮'];
 var boxes=cells.map(function(x,i){E('rect',{x:x-30,y:80,width:60,height:52,rx:10,fill:'#101a30',stroke:C.cyan,'stroke-width':2},g);
  label(g,x,110,'h'+(i+1),C.cyan,11,'middle');
  label(g,x,170,toks[i],C.dim,10,'middle');
  E('line',{x1:x,y1:150,x2:x,y2:132,stroke:C.dim,'stroke-width':1.4},g);return x;});
 for(var i=0;i<3;i++){E('line',{x1:cells[i]+30,y1:106,x2:cells[i+1]-30,y2:106,stroke:C.cyan,'stroke-width':2},g);
  E('path',{d:'M'+(cells[i+1]-30)+',106 l-8,-4 v8 z',fill:C.cyan},g);}
 label(g,180,36,'hidden state flows forward in time',C.cyan,10,'middle');
 var pulse=E('circle',{r:5,fill:C.gold},g);
 return function(t){var cyc=t%4,seg=Math.min(2.99,cyc),i=Math.floor(seg),k=seg-i;
  var x=cells[i]+30+k*50;pulse.setAttribute('cx',x);pulse.setAttribute('cy',106);};
};
/* ---------- 24. CNN ---------- */
VIZ['cnn']=function(g,W,H,R){
 label(g,24,20,'input',C.dim,10);label(g,216,20,'feature map',C.emerald,10);
 var px=10,pix=[];
 for(var r=0;r<8;r++)for(var c=0;c<8;c++){var v=R();
  pix.push(E('rect',{x:24+c*px,y:30+r*px,width:px-1,height:px-1,fill:v>0.6?C.cyan:(v>0.3?'#1e3a5f':'#0d1626')},g));}
 var kern=E('rect',{x:24,y:30,width:px*3,height:px*3,fill:'none',stroke:C.gold,'stroke-width':2},g);
 var fmap=[];
 for(r=0;r<6;r++)for(c=0;c<6;c++){fmap.push(E('rect',{x:216+c*12,y:30+r*12,width:11,height:11,fill:'#0d1626',stroke:C.axis,'stroke-width':0.6},g));}
 return function(t){var cyc=t%7,total=36,idx=Math.min(35,Math.floor(cyc/7*36));
  var kr=Math.floor(idx/6),kc=idx%6;
  kern.setAttribute('x',24+kc*px);kern.setAttribute('y',30+kr*px);
  for(var i=0;i<=idx;i++){var fr=Math.floor(i/6),fc=i%6;
   fmap[i].setAttribute('fill',(fr+fc+idx)%3===0?C.emerald:(fr*fc%2? '#14532d':'#0d1626'));}
  for(i=idx+1;i<36;i++)fmap[i].setAttribute('fill','#0d1626');
 };
};
/* ---------- 25. ANN ---------- */
VIZ['ann']=function(g,W,H,R){
 grid(g,W,H);
 var layers=[4,5,3,2],xs=[60,150,240,315],nodes=[];
 layers.forEach(function(n,li){var ny=[];for(var i=0;i<n;i++){var y=40+i*(140/Math.max(1,n-1))+(n===1?70:0);
   if(n===1)y=110;
   ny.push(E('circle',{cx:xs[li],cy:y,r:9,fill:'#101a30',stroke:C.blue,'stroke-width':1.8},g));}nodes.push(ny);});
 var edges=[];
 for(var li=0;li<3;li++)nodes[li].forEach(function(a){nodes[li+1].forEach(function(b){
  edges.push({a:a,b:b,l:E('line',{x1:a.getAttribute('cx'),y1:a.getAttribute('cy'),x2:b.getAttribute('cx'),y2:b.getAttribute('cy'),stroke:'rgba(96,165,250,.22)','stroke-width':1},g)});});});
 var pulses=[];for(var p=0;p<7;p++){pulses.push({el:E('circle',{r:3.6,fill:C.gold},g),e:Math.floor(R()*edges.length),k:R()});}
 label(g,180,206,'forward pass — weighted sums through nonlinearities',C.blue,10,'middle');
 return function(t){
  pulses.forEach(function(pu){pu.k+=0.012;if(pu.k>1){pu.k=0;pu.e=Math.floor(R()*edges.length);}
   var e=edges[pu.e],x1=+e.a.getAttribute('cx'),y1=+e.a.getAttribute('cy'),x2=+e.b.getAttribute('cx'),y2=+e.b.getAttribute('cy');
   pu.el.setAttribute('cx',x1+(x2-x1)*pu.k);pu.el.setAttribute('cy',y1+(y2-y1)*pu.k);
   pu.el.setAttribute('opacity',Math.sin(pu.k*Math.PI));});
  nodes[3].forEach(function(n,i){n.setAttribute('stroke',C.emerald);});
 };
};
/* ---------- 26. Genetic Algorithms ---------- */
VIZ['genetic-algorithms']=function(g,W,H,R){
 grid(g,W,H);
 var bars=[],i;
 var fits=[];for(i=0;i<8;i++)fits.push(0.25+R()*0.75);
 function draw(y0){bars=[];for(i=0;i<8;i++){var h=fits[i]*90;
  bars.push(E('rect',{x:36+i*38,y:y0-h,width:24,height:h,fill:'#1e3a5f',stroke:C.axis,'stroke-width':1,rx:3},g));}}
 draw(190);
 var gen=label(g,320,24,'gen 1',C.gold,11,'end');
 label(g,24,208,'select → crossover → mutate',C.gold,10);
 var lastGen=1;
 function ranked(){return fits.map(function(f,i){return[f,i];}).sort(function(a,b){return b[0]-a[0];});}
 return function(t){var cyc=t%8,g2=1+Math.floor(cyc/2.6);
  if(g2!==lastGen){lastGen=g2;var rk=ranked(),p1=rk[0][0],p2=rk[1][0];
   for(var j=0;j<8;j++){fits[j]=Math.max(0.15,Math.min(1,((j%2?p1:p2))*0.9+R()*0.25));}
   bars.forEach(function(b){b.parentNode.removeChild(b);});draw(190);}
  gen.textContent='gen '+g2;
  var order=ranked();
  bars.forEach(function(b,i){var rank=order.findIndex(function(o){return o[1]===i;});
   b.setAttribute('fill',rank<2?C.emerald:'#1e3a5f');
   b.setAttribute('stroke',rank<2?C.emerald:C.axis);});
 };
};
/* ---------- 27. Markov Decision Process ---------- */
VIZ['markov-decision-process']=function(g,W,H,R){
 grid(g,W,H);
 var states=[[80,110,'S₀'],[180,60,'S₁'],[180,160,'S₂'],[290,110,'S₃']];
 states.forEach(function(s){E('circle',{cx:s[0],cy:s[1],r:24,fill:'#101a30',stroke:C.violet,'stroke-width':2},g);
  label(g,s[0],s[1]+4,s[2],C.text,11,'middle');});
 var trans=[
  {d:'M104,100 Q140,80 156,68',l:'a₀ p=.7 r=+1'},
  {d:'M104,122 Q140,142 156,152',l:'a₁ p=.3 r=−1'},
  {d:'M204,60 Q250,70 268,96',l:'p=.8 r=+5'},
  {d:'M204,160 Q250,150 268,124',l:'p=.6 r=0'},
  {d:'M180,84 L180,136',l:'p=.5'}];
 trans.forEach(function(tr){E('path',{d:tr.d,fill:'none',stroke:C.dim,'stroke-width':1.4},g);
  label(g,0,0,'',C.dim,8);});
 label(g,140,44,'a₀ p=.7 r=+1',C.dim,8,'middle');
 label(g,140,182,'a₁ p=.3 r=−1',C.dim,8,'middle');
 label(g,248,58,'p=.8 r=+5',C.dim,8,'middle');
 label(g,248,172,'p=.6 r=0',C.dim,8,'middle');
 var tok=E('circle',{r:8,fill:C.gold,stroke:'#7c5a10','stroke-width':2},g);
 var seq=[[80,110],[180,60],[290,110],[180,160],[80,110]];
 return function(t){var cyc=t%7.5,seg=cyc/1.5,idx=Math.floor(seg)%5,k=seg-Math.floor(seg);
  var a=seq[idx],b=seq[(idx+1)%5];
  tok.setAttribute('cx',a[0]+(b[0]-a[0])*k);tok.setAttribute('cy',a[1]+(b[1]-a[1])*k);};
};
/* ---------- 28. Isolation Forest ---------- */
VIZ['isolation-forest']=function(g,W,H,R){
 grid(g,W,H);
 var pts=[],i,x,y;
 for(i=0;i<22;i++){x=40+R()*200;y=40+R()*140;pts.push(E('circle',{cx:x,cy:y,r:3.2,fill:C.blue,opacity:.75},g));}
 var ax=300,ay=40;
 var ano=E('circle',{cx:ax,cy:ay,r:4.5,fill:C.rose,stroke:'#fff','stroke-width':1.2},g);
 label(g,ax,ay-12,'anomaly',C.rose,9,'middle');
 var splits=[
  {x1:270,y1:20,x2:270,y2:190},
  {x1:270,y1:20,x2:340,y2:20},
  {x1:120,y1:20,x2:120,y2:190},
  {x1:40,y1:100,x2:200,y2:100},
  {x1:160,y1:100,x2:160,y2:190}];
 var els=splits.map(function(s){var l=E('line',{x1:s.x1,y1:s.y1,x2:s.x2,y2:s.y2,stroke:C.emerald,'stroke-width':1.6,opacity:0},g);return l;});
 var score=label(g,24,206,'',C.rose,10);
 return function(t){var cyc=t%7;
  els.forEach(function(l,i){var k=Math.max(0,Math.min(1,(cyc-0.4-i*0.9)/0.5));l.setAttribute('opacity',k);});
  ano.setAttribute('r',4.5+1.5*Math.sin(t*4));
  score.textContent=cyc>2.2?'anomaly isolated in 2 splits — short path = outlier':'';
 };
};
/* ---------- 29. Autoencoders ---------- */
VIZ['autoencoders']=function(g,W,H,R){
 grid(g,W,H);
 var layers=[6,3,2,3,6],xs=[50,120,190,260,325],nodes=[];
 layers.forEach(function(n,li){var ny=[];for(var i=0;i<n;i++){var y=60+i*(100/Math.max(1,n-1));
   ny.push(E('circle',{cx:xs[li],cy:y,r:n===2?10:8,fill:'#101a30',stroke:li===2?C.gold:C.violet,'stroke-width':2},g));}nodes.push(ny);});
 for(var li=0;li<4;li++)nodes[li].forEach(function(a){nodes[li+1].forEach(function(b){
  E('line',{x1:a.getAttribute('cx'),y1:a.getAttribute('cy'),x2:b.getAttribute('cx'),y2:b.getAttribute('cy'),stroke:'rgba(167,139,250,.20)','stroke-width':1},g);});});
 label(g,50,180,'input',C.dim,9,'middle');label(g,190,180,'bottleneck',C.gold,9,'middle');label(g,325,180,'x̂ output',C.dim,9,'middle');
 var pulses=[];for(var p=0;p<6;p++)pulses.push(E('circle',{r:3.4,fill:C.pink},g));
 return function(t){var cyc=(t%4)/4;
  pulses.forEach(function(pu,i){var ph=(cyc+i/6)%1;
   var seg=ph*4,li=Math.min(3,Math.floor(seg)),k=seg-li;
   var a=nodes[li][i%nodes[li].length],b=nodes[li+1][i%nodes[li+1].length];
   var x1=+a.getAttribute('cx'),y1=+a.getAttribute('cy'),x2=+b.getAttribute('cx'),y2=+b.getAttribute('cy');
   pu.setAttribute('cx',x1+(x2-x1)*k);pu.setAttribute('cy',y1+(y2-y1)*k);pu.setAttribute('opacity',Math.sin(ph*Math.PI));});
 };
};

/* ---------- 30. Merge Sort ---------- */
VIZ['merge-sort']=function(g,W,H,R){
 grid(g,W,H);
 var orig=[42,18,71,33,55,24,63,47];
 var half=[18,33,42,71,24,47,55,63];
 var sorted=[18,24,33,42,47,55,63,71];
 var base=182,bw=28,gap=38,x0=34;
 var bars=[],vals=[];
 for(var i=0;i<8;i++){
  bars.push(E('rect',{x:x0+i*gap,y:base-orig[i]*1.85,width:bw,height:orig[i]*1.85,fill:C.blue,rx:3},g));
  var v=label(g,x0+i*gap+bw/2,base+16,''+orig[i],C.dim,10,'middle');vals.push(v);
 }
 var div=E('line',{x1:x0+4*gap-5,y1:26,x2:x0+4*gap-5,y2:base,stroke:C.gold,'stroke-width':1.5,'stroke-dasharray':'5 4',opacity:0},g);
 var phase=label(g,180,20,'',C.text,11,'middle');
 return function(t){var cyc=(t%7)/7;
  var arr,mode;
  if(cyc<.3){arr=orig;mode=0;}
  else if(cyc<.65){arr=half;mode=1;}
  else{var k=Math.min(8,Math.floor((cyc-.65)/.35*8.999));
   var pre=sorted.slice(0,k);arr=pre.concat(half.filter(function(v){return pre.indexOf(v)<0;}));mode=2;}
  div.setAttribute('opacity',cyc>=.3&&cyc<.65?.9:0);
  phase.textContent=mode===0?'the unsorted array':(mode===1?'split — each half sorts itself':'merge — take the smaller front, every time');
  for(var i=0;i<8;i++){var v=arr[i];
   bars[i].setAttribute('y',base-v*1.85);bars[i].setAttribute('height',v*1.85);
   bars[i].setAttribute('fill',mode===2&&sorted.indexOf(v)<Math.min(8,Math.floor(Math.max(0,(cyc-.65))/.35*8.999))?C.emerald:(i<4?C.cyan:C.violet));
   if(mode===0)bars[i].setAttribute('fill',C.blue);
   vals[i].textContent=v;}
 };
};

/* ---------- 31. Breadth-First Search ---------- */
VIZ['bfs-traversal']=function(g,W,H,R){
 grid(g,W,H);
 var pos={A:[180,34],B:[100,94],C:[260,94],D:[48,160],E:[148,160],F:[212,160],G:[312,160]};
 var edges=[['A','B'],['A','C'],['B','D'],['B','E'],['C','F'],['C','G']];
 var order=['A','B','C','D','E','F','G'];
 var elines=[];
 for(var i=0;i<edges.length;i++){var a=pos[edges[i][0]],b=pos[edges[i][1]];
  elines.push(E('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:C.axis,'stroke-width':1.5},g));}
 var nodes={},nlabs={};
 for(var n in pos){nodes[n]=E('circle',{cx:pos[n][0],cy:pos[n][1],r:13,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
  nlabs[n]=label(g,pos[n][0],pos[n][1]+4,n,C.text,11,'middle');}
 var phase=label(g,180,196,'',C.text,11,'middle');
 var qlab=label(g,8,196,'',C.gold,10,'start');
 return function(t){var cyc=(t%7)/7;
  var visited,frontier;
  if(cyc<.3){visited=[];frontier=['A'];}
  else if(cyc<.65){visited=['A'];frontier=['B','C'];}
  else{var k=Math.min(4,Math.floor((cyc-.65)/.35*4.999));
   visited=['A','B','C'].concat(order.slice(3,3+k));frontier=order.slice(3+k,7);}
  for(var i=0;i<edges.length;i++){var u=edges[i][0],v=edges[i][1];
   var hot=(visited.indexOf(u)>=0&&frontier.indexOf(v)>=0)||(visited.indexOf(u)>=0&&visited.indexOf(v)>=0);
   elines[i].setAttribute('stroke',hot?C.gold:C.axis);elines[i].setAttribute('stroke-width',hot?2.2:1.5);}
  for(var n in pos){var st=visited.indexOf(n)>=0?2:(frontier.indexOf(n)>=0?1:0);
   nodes[n].setAttribute('fill',st===2?C.emerald:(st===1?'#7c5a12':'#1e293b'));
   nodes[n].setAttribute('stroke',st===2?C.emerald:(st===1?C.gold:C.dim));
   nlabs[n].setAttribute('fill',st===2?'#06281c':C.text);}
  phase.textContent=cyc<.3?'queue the start node':(cyc<.65?'visit level 1 — B, C join the frontier':'visit level 2 — D, E, F, G in queue order');
  qlab.textContent='queue: '+(frontier.length?frontier.join(' '):'empty — every level visited');
 };
};

/* ---------- 32. Dijkstra Shortest Path ---------- */
VIZ['dijkstra-shortest-path']=function(g,W,H,R){
 grid(g,W,H);
 var pos={A:[36,100],B:[110,44],C:[110,156],D:[200,100],E:[284,44],F:[284,156]};
 var edges=[['A','B',2],['A','C',5],['B','C',1],['B','D',4],['C','D',2],['C','E',6],['D','E',1],['D','F',3],['E','F',2]];
 var order=['A','B','C','D','E','F'];
 var dist={A:0,B:2,C:3,D:5,E:6,F:8};
 var elines=[],ewts=[];
 for(var i=0;i<edges.length;i++){var a=pos[edges[i][0]],b=pos[edges[i][1]];
  elines.push(E('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:C.axis,'stroke-width':1.5},g));
  ewts.push(label(g,(a[0]+b[0])/2,(a[1]+b[1])/2-3,String(edges[i][2]),C.dim,9,'middle'));}
 var nodes={},nlabs={},dlabs={};
 for(var n in pos){nodes[n]=E('circle',{cx:pos[n][0],cy:pos[n][1],r:14,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
  nlabs[n]=label(g,pos[n][0],pos[n][1]+1,n,C.text,10,'middle');
  dlabs[n]=label(g,pos[n][0],pos[n][1]+26,'',C.gold,9,'middle');}
 var phase=label(g,180,196,'',C.text,11,'middle');
 return function(t){var cyc=(t%7)/7;
  var settled,tent;
  if(cyc<.3){settled=['A'];tent=['B','C'];}
  else if(cyc<.65){settled=['A','B','C'];tent=['D','E'];}
  else{var k=Math.min(3,Math.floor((cyc-.65)/.35*3.999));
   settled=['A','B','C'].concat(order.slice(3,3+k));tent=order.slice(3+k,6);}
  for(var i=0;i<edges.length;i++){var u=edges[i][0],v=edges[i][1];
   var hot=settled.indexOf(u)>=0&&settled.indexOf(v)>=0;
   elines[i].setAttribute('stroke',hot?C.gold:C.axis);elines[i].setAttribute('stroke-width',hot?2.2:1.5);}
  for(var n in pos){var st=settled.indexOf(n)>=0?2:(tent.indexOf(n)>=0?1:0);
   nodes[n].setAttribute('fill',st===2?C.emerald:(st===1?'#7c5a12':'#1e293b'));
   nodes[n].setAttribute('stroke',st===2?C.emerald:(st===1?C.gold:C.dim));
   nlabs[n].setAttribute('fill',st===2?'#06281c':C.text);
   dlabs[n].textContent=st===2?('d='+dist[n]):(st===1?'tentative':'');}
  phase.textContent=cyc<.3?'settle A (0) — relax to B=2, C=5':(cyc<.65?'settle B (2), then C improves to 3 via B':'settle D (5), E (6), F (8) — all distances final');
 };
};

/* ---------- 33. Quicksort ---------- */
VIZ['quicksort']=function(g,W,H,R){
 grid(g,W,H);
 var orig=[42,18,71,33,55,24,63,47];
 var part=[18,33,24,42,71,55,63,47];
 var sorted=[18,24,33,42,47,55,63,71];
 var base=182,bw=28,gap=38,x0=34;
 var bars=[],vals=[];
 for(var i=0;i<8;i++){
  bars.push(E('rect',{x:x0+i*gap,y:base-orig[i]*1.85,width:bw,height:orig[i]*1.85,fill:C.blue,rx:3},g));
  var v=label(g,x0+i*gap+bw/2,base+16,''+orig[i],C.dim,10,'middle');vals.push(v);
 }
 var div=E('line',{x1:x0+3*gap+bw+5,y1:26,x2:x0+3*gap+bw+5,y2:base,stroke:C.gold,'stroke-width':1.5,'stroke-dasharray':'5 4',opacity:0},g);
 var plab=label(g,x0+bw/2,14,'pivot',C.gold,9,'middle');
 var phase=label(g,180,196,'',C.text,11,'middle');
 return function(t){var cyc=(t%7)/7;
  var arr,mode;
  if(cyc<.3){arr=orig;mode=0;}
  else if(cyc<.65){arr=part;mode=1;}
  else{var k=Math.min(8,Math.floor((cyc-.65)/.35*8.999));
   var pre=sorted.slice(0,k);arr=pre.concat(part.filter(function(v){return pre.indexOf(v)<0;}));mode=2;}
  div.setAttribute('opacity',cyc>=.3&&cyc<.65?.9:0);
  plab.setAttribute('x',mode===0?x0+bw/2:x0+3*gap+bw/2);
  plab.setAttribute('opacity',mode===2?0:.95);
  phase.textContent=mode===0?'pick the pivot — 42':(mode===1?'partition — smaller left of the pivot, larger right':'recurse left and right — each side sorts itself');
  for(var i=0;i<8;i++){var v=arr[i];
   bars[i].setAttribute('y',base-v*1.85);bars[i].setAttribute('height',v*1.85);
   var fill=C.blue;
   if(mode===0)fill=(i===0?C.gold:C.blue);
   else if(mode===1)fill=(v===42?C.emerald:(v<42?C.cyan:C.violet));
   else fill=(sorted.indexOf(v)<Math.min(8,Math.floor(Math.max(0,(cyc-.65))/.35*8.999))?C.emerald:(v===42?C.emerald:(v<42?C.cyan:C.violet)));
   bars[i].setAttribute('fill',fill);
   vals[i].textContent=v;}
 };
};

/* ---------- 34. Binary Search ---------- */
VIZ['binary-search']=function(g,W,H,R){
 grid(g,W,H);
 var arr=[3,9,14,21,27,35,42,51];
 var target=27;
 var x0=20,gap=40,cw=34,cy=72,ch=48;
 var cells=[],vals=[];
 for(var i=0;i<8;i++){
  cells.push(E('rect',{x:x0+i*gap,y:cy,width:cw,height:ch,fill:C.blue,rx:5},g));
  vals.push(label(g,x0+i*gap+cw/2,cy+30,''+arr[i],C.text,13,'middle'));
  label(g,x0+i*gap+cw/2,cy-8,''+i,C.dim,9,'middle');
 }
 var tlab=label(g,180,22,'target = 27',C.gold,12,'middle');
 var midlab=label(g,0,52,'mid',C.gold,10,'middle');
 var lolab=label(g,0,cy+ch+22,'lo',C.cyan,10,'middle');
 var hilab=label(g,0,cy+ch+22,'hi',C.violet,10,'middle');
 var phase=label(g,180,196,'',C.text,11,'middle');
 var ranges=[[0,7,3],[4,7,5],[4,4,4]];
 return function(t){var cyc=(t%7)/7;
  var mode=cyc<.3?0:(cyc<.65?1:2);
  var lo=ranges[mode][0],hi=ranges[mode][1],mid=ranges[mode][2];
  for(var i=0;i<8;i++){
   var active=(i>=lo&&i<=hi);
   var fill=C.blue;
   if(mode===2&&i===mid)fill=C.emerald;
   else if(i===mid)fill=C.gold;
   cells[i].setAttribute('fill',fill);
   cells[i].setAttribute('opacity',active?1:.28);
   vals[i].setAttribute('opacity',active?1:.35);
  }
  midlab.setAttribute('x',x0+mid*gap+cw/2);
  lolab.setAttribute('x',x0+lo*gap+cw/2);
  hilab.setAttribute('x',x0+hi*gap+cw/2);
  lolab.setAttribute('opacity',mode===2?.35:1);
  hilab.setAttribute('opacity',mode===2?.35:1);
  midlab.textContent=mode===2?'found':'mid';
  phase.textContent=mode===0?'probe the middle: 21 < 27 — discard the left half':(mode===1?'probe the middle: 35 > 27 — discard the right half':'27 found at index 4 — 3 probes for 8 elements (log\u2082 8)');
 };
};

/* ---------- 35. Hash Table ---------- */
VIZ['hash-table']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'hash(k) = k mod 6',C.gold,12,'middle');
 var keys=[14,9,22,15,31];
 var buckets=[2,3,4,3,1];
 var bx=64,bw=150,bh=20,gap=4,y0=34;
 var cells=[],vals=[],chain=null,chainVal=null;
 for(var b=0;b<6;b++){
  label(g,bx-10,y0+b*(bh+gap)+14,''+b,C.dim,10,'end');
  cells.push(E('rect',{x:bx,y:y0+b*(bh+gap),width:bw,height:bh,fill:C.blue,rx:4,opacity:.22},g));
  vals.push(label(g,bx+10,y0+b*(bh+gap)+14,'',C.text,11,'start'));
 }
 chain=E('rect',{x:bx+bw+14,y:y0+3*(bh+gap),width:52,height:bh,fill:C.violet,rx:4,opacity:0},g);
 chainVal=label(g,bx+bw+40,y0+3*(bh+gap)+14,'',C.text,11,'middle');
 var chainLab=label(g,bx+bw+40,y0+2*(bh+gap)+14,'chain',C.dim,9,'middle');
 chainLab.setAttribute('opacity',0);
 var keylab=label(g,286,52,'',C.cyan,11,'middle');
 var phase=label(g,180,196,'',C.text,11,'middle');
 return function(t){var cyc=(t%7)/7;
  var mode=cyc<.3?0:(cyc<.65?1:2);
  var shown=mode===0?[0]:(mode===1?[0,1,2,3,4]:[0,1,2,3,4]);
  var content={};
  for(var s=0;s<shown.length;s++){var kk=keys[s],bb=buckets[s];
   if(bb===3&&content[3]!==undefined){continue;}
   content[bb]=kk;}
  for(var b2=0;b2<6;b2++){
   var has=content[b2]!==undefined;
   var fill=C.blue,op=.22;
   if(has){op=1;fill=C.blue;
    if(mode===0&&b2===2)fill=C.gold;
    if(mode===2&&b2===4)fill=C.emerald;
    if(mode===1&&b2===3)fill=C.violet;}
   cells[b2].setAttribute('fill',fill);
   cells[b2].setAttribute('opacity',op);
   vals[b2].textContent=has?(''+content[b2]):'';
  }
  var chained=(mode>=1);
  chain.setAttribute('opacity',chained?1:0);
  chainLab.setAttribute('opacity',chained?1:0);
  chainVal.textContent=chained?'15':'';
  keylab.textContent=mode===0?'insert 14 -> bucket 2':(mode===1?'9 and 15 collide in bucket 3 — chained':'lookup 22 -> bucket 4: found, 1 check');
  phase.textContent=mode===0?'hash the key — no scan of the other buckets':(mode===1?'every other key lands in its own bucket':'average O(1): hash once, check one bucket — no rescan');
 };
};

/* ---------- 36. Sliding Window ---------- */
VIZ['sliding-window']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'longest window with sum \u2264 7',C.gold,12,'middle');
 var arr=[3,1,2,4,2,1];
 var x0=30,gap=52,cw=44,cy=72,ch=48;
 var cells=[],vals=[];
 for(var i=0;i<6;i++){
  cells.push(E('rect',{x:x0+i*gap,y:cy,width:cw,height:ch,fill:C.blue,rx:5},g));
  vals.push(label(g,x0+i*gap+cw/2,cy+30,''+arr[i],C.text,13,'middle'));
  label(g,x0+i*gap+cw/2,cy-8,''+i,C.dim,9,'middle');
 }
 var win=E('rect',{x:0,y:cy-14,width:0,height:ch+28,fill:'none',stroke:C.gold,'stroke-width':2,rx:8},g);
 var llab=label(g,0,cy+ch+34,'L',C.cyan,10,'middle');
 var rlab=label(g,0,cy+ch+34,'R',C.violet,10,'middle');
 var sumlab=label(g,180,158,'',C.text,11,'middle');
 var phase=label(g,180,196,'',C.text,11,'middle');
 var wins=[[0,2],[1,3],[3,5]];
 var sums=[6,7,7];
 return function(t){var cyc=(t%7)/7;
  var mode=cyc<.3?0:(cyc<.65?1:2);
  var lo=wins[mode][0],hi=wins[mode][1];
  for(var i=0;i<6;i++){
   var inwin=(i>=lo&&i<=hi);
   var fill=C.blue;
   if(mode===2&&inwin)fill=C.emerald;
   else if(mode===1&&i===0)fill=C.rose;
   else if(mode===0&&i===hi)fill=C.gold;
   cells[i].setAttribute('fill',fill);
   cells[i].setAttribute('opacity',inwin?1:.28);
   vals[i].setAttribute('opacity',inwin?1:.35);
  }
  win.setAttribute('x',x0+lo*gap-5);
  win.setAttribute('width',(hi-lo)*gap+cw+10);
  llab.setAttribute('x',x0+lo*gap+cw/2);
  rlab.setAttribute('x',x0+hi*gap+cw/2);
  sumlab.textContent='window sum = '+sums[mode]+' / 7 · length '+(hi-lo+1);
  phase.textContent=mode===0?'expand R: 3+1+2 = 6 \u2264 7 — window grows':(mode===1?'adding 4 makes 10 > 7 — shrink L, drop the 3: sum 7':'longest window length 3 — each element entered and left once: O(n)');
 };
};

/* ---------- 37. Two Pointers ---------- */
VIZ['two-pointers']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'sorted pair summing to 26',C.gold,12,'middle');
 var arr=[2,7,11,15,19,26];
 var x0=30,gap=52,cw=44,cy=72,ch=48;
 var cells=[],vals=[];
 for(var i=0;i<6;i++){
  cells.push(E('rect',{x:x0+i*gap,y:cy,width:cw,height:ch,fill:C.blue,rx:5},g));
  vals.push(label(g,x0+i*gap+cw/2,cy+30,''+arr[i],C.text,13,'middle'));
  label(g,x0+i*gap+cw/2,cy-8,''+i,C.dim,9,'middle');
 }
 var llab=label(g,0,cy+ch+34,'L',C.cyan,11,'middle');
 var rlab=label(g,0,cy+ch+34,'R',C.violet,11,'middle');
 var sumlab=label(g,180,158,'',C.text,11,'middle');
 var phase=label(g,180,196,'',C.text,11,'middle');
 var pos=[[0,5],[0,4],[1,4]];
 var sums=[28,21,26];
 return function(t){var cyc=(t%7)/7;
  var mode=cyc<.3?0:(cyc<.65?1:2);
  var lo=pos[mode][0],hi=pos[mode][1];
  for(var i=0;i<6;i++){
   var isptr=(i===lo||i===hi);
   var fill=C.blue;
   if(mode===2&&isptr)fill=C.emerald;
   else if(isptr)fill=C.gold;
   cells[i].setAttribute('fill',fill);
   cells[i].setAttribute('opacity',(mode===2||isptr||(i>lo&&i<hi))?1:.28);
   vals[i].setAttribute('opacity',(mode===2||isptr||(i>lo&&i<hi))?1:.35);
  }
  llab.setAttribute('x',x0+lo*gap+cw/2);
  rlab.setAttribute('x',x0+hi*gap+cw/2);
  sumlab.textContent=arr[lo]+' + '+arr[hi]+' = '+sums[mode]+' / 26';
  phase.textContent=mode===0?'2 + 26 = 28 > 26 — too big: move R in':(mode===1?'2 + 19 = 21 < 26 — too small: move L in':'7 + 19 = 26 — pair found; pointers only converged: O(n), O(1) space');
 };
};

/* ---------- 38. Binary Heap ---------- */
VIZ['binary-heap']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'min-heap: push 1 — watch it bubble to the root',C.gold,12,'middle');
 var pos=[[180,56],[108,110],[252,110],[64,164]];
 var edges=[[0,1],[0,2],[1,3]];
 for(var e=0;e<edges.length;e++){
  var a=pos[edges[e][0]],b=pos[edges[e][1]];
  E('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:C.dim,'stroke-width':1.5},g);
 }
 var states=[[4,9,7,1],[4,1,7,9],[1,4,7,9]];
 var circ=[],vals=[];
 for(var i=0;i<4;i++){
  circ.push(E('circle',{cx:pos[i][0],cy:pos[i][1],r:19,fill:C.blue,stroke:C.dim,'stroke-width':1},g));
  vals.push(label(g,pos[i][0],pos[i][1]+5,'',C.text,13,'middle'));
 }
 label(g,pos[0][0]+30,pos[0][1]-8,'root = peek',C.dim,9,'start');
 var phase=label(g,180,206,'',C.text,11,'middle');
 return function(t){var cyc=(t%7)/7;
  var mode=cyc<.3?0:(cyc<.65?1:2);
  var st=states[mode];
  var hot=mode===0?3:(mode===1?1:0);
  for(var i=0;i<4;i++){
   vals[i].textContent=''+st[i];
   var fill=C.blue;
   if(i===hot)fill=(mode===2?C.emerald:C.gold);
   circ[i].setAttribute('fill',fill);
   circ[i].setAttribute('opacity',(mode===0&&i===3)?1:((i===hot||mode===2)?1:.75));
  }
  phase.textContent=mode===0?'push 1 at the next leaf — array [4, 9, 7, 1]':(mode===1?'1 < parent 9 — swap: bubble up one level':'1 < parent 4 — swap again: root reached, peek = 1 in O(1), push O(log n)');
 };
};

/* ---------- 39. Dynamic Programming ---------- */
VIZ['dynamic-programming']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'climbing stairs, tabulated: dp[i] = dp[i-1] + dp[i-2]',C.gold,12,'middle');
 var dp=[1,1,2,3,5,8];
 var x0=18,gap=54,cw=46,cy=72,ch=48;
 var cells=[],vals=[];
 for(var i=0;i<6;i++){
  cells.push(E('rect',{x:x0+i*gap,y:cy,width:cw,height:ch,fill:C.blue,rx:5},g));
  vals.push(label(g,x0+i*gap+cw/2,cy+30,'',C.text,13,'middle'));
  label(g,x0+i*gap+cw/2,cy-8,'dp['+i+']',C.dim,9,'middle');
 }
 var phase=label(g,180,158,'',C.text,11,'middle');
 var phase2=label(g,180,196,'',C.text,11,'middle');
 var shown=[[1,1,-1,-1,-1,-1],[1,1,2,3,-1,-1],[1,1,2,3,5,8]];
 return function(t){var cyc=(t%7)/7;
  var mode=cyc<.3?0:(cyc<.65?1:2);
  var st=shown[mode];
  for(var i=0;i<6;i++){
   var filled=st[i]>=0;
   var fresh=(mode===0&&i<2)||(mode===1&&i>=2&&i<4)||(mode===2&&i>=4);
   var fill=C.blue;
   if(filled&&fresh)fill=(mode===2&&i===5)?C.emerald:C.gold;
   else if(filled&&mode===2)fill=C.emerald;
   cells[i].setAttribute('fill',fill);
   cells[i].setAttribute('opacity',filled?1:.28);
   vals[i].textContent=filled?(''+st[i]):'?';
   vals[i].setAttribute('opacity',filled?1:.35);
  }
  phase.textContent=mode===0?'base cases first: dp[0] = 1, dp[1] = 1 — the recurrence needs its seeds':(mode===1?'dp[2] = 1 + 1 = 2, dp[3] = 2 + 1 = 3 — each cell reuses solved subproblems':'dp[4] = 3 + 2 = 5, dp[5] = 5 + 3 = 8 — table complete');
  phase2.textContent=mode===2?'tabulation: bottom-up, no recursion, every subproblem solved once — O(n) time':'overlapping subproblems: solve once, read forever';
 };
};

/* ---------- 40. Topological Sort ---------- */
VIZ['topological-sort']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'task DAG: A\u2192B, A\u2192C, B\u2192D, C\u2192D',C.gold,12,'middle');
 var pos={A:[56,105],B:[150,52],C:[150,158],D:[252,105]};
 var edges=[['A','B'],['A','C'],['B','D'],['C','D']];
 var indeg={A:0,B:1,C:1,D:2};
 var elines=[];
 for(var i=0;i<edges.length;i++){var a=pos[edges[i][0]],b=pos[edges[i][1]];
  elines.push(E('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:C.axis,'stroke-width':1.5},g));}
 var nodes={},nlabs={},ilabs={};
 for(var n in pos){nodes[n]=E('circle',{cx:pos[n][0],cy:pos[n][1],r:14,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
  nlabs[n]=label(g,pos[n][0],pos[n][1]+4,n,C.text,11,'middle');
  ilabs[n]=label(g,pos[n][0],pos[n][1]+30,'in '+indeg[n],C.dim,9,'middle');}
 var phase=label(g,180,196,'',C.text,11,'middle');
 var olab=label(g,300,196,'',C.gold,10,'start');
 return function(t){var cyc=(t%7)/7;
  var emitted,frontier;
  if(cyc<.3){emitted=[];frontier=['A'];}
  else if(cyc<.65){emitted=['A'];frontier=['B','C'];}
  else{var k=Math.min(3,Math.floor((cyc-.65)/.35*3.999));
   emitted=['A'].concat(['B','C','D'].slice(0,k));frontier=['B','C','D'].slice(k,3);}
  for(var i=0;i<edges.length;i++){var u=edges[i][0],v=edges[i][1];
   var hot=emitted.indexOf(u)>=0;
   elines[i].setAttribute('stroke',hot?C.gold:C.axis);elines[i].setAttribute('stroke-width',hot?2.2:1.5);}
  for(var n in pos){var st=emitted.indexOf(n)>=0?2:(frontier.indexOf(n)>=0?1:0);
   nodes[n].setAttribute('fill',st===2?C.emerald:(st===1?'#7c5a12':'#1e293b'));
   nodes[n].setAttribute('stroke',st===2?C.emerald:(st===1?C.gold:C.dim));
   nlabs[n].setAttribute('fill',st===2?'#06281c':C.text);}
  phase.textContent=cyc<.3?'indegrees counted — only A has no incoming edges':(cyc<.65?'emit A — B and C are unblocked':'emit B, C, then D — a cycle would strand the rest: no valid order');
  olab.textContent='order: '+(emitted.length?emitted.join(' \u2192 '):'—');
 };
};

/* ---------- 41. Kruskal Minimum Spanning Tree ---------- */
VIZ['kruskal-mst']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'worked graph: Kruskal cheapest-first',C.gold,12,'middle');
 var pos={0:[56,52],1:[150,105],2:[56,158],3:[252,52],4:[252,158]};
 var edges=[[1,2,1],[0,2,2],[3,4,3],[0,1,4],[1,3,5]];
 var elines=[],elabs=[];
 for(var i=0;i<edges.length;i++){var a=pos[edges[i][0]],b=pos[edges[i][1]];
  elines.push(E('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:C.axis,'stroke-width':1.5},g));
  var mx=(a[0]+b[0])/2,my=(a[1]+b[1])/2;
  elabs.push(label(g,mx,my-4,''+edges[i][2],C.dim,10,'middle'));}
 var nodes={},nlabs={};
 for(var n in pos){nodes[n]=E('circle',{cx:pos[n][0],cy:pos[n][1],r:14,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
  nlabs[n]=label(g,pos[n][0],pos[n][1]+4,n,C.text,11,'middle');}
 var phase=label(g,180,196,'',C.text,11,'middle');
 var olab=label(g,300,196,'',C.gold,10,'start');
 return function(t){var cyc=(t%7)/7;
  var taken=[],skipped=false;
  if(cyc<.3){taken=[];}
  else if(cyc<.65){taken=[0,1,2];}
  else{var k=Math.min(2,Math.floor((cyc-.65)/.35*2.999));
   taken=[0,1,2];skipped=k>=1;if(k>=2)taken=[0,1,2,4];}
  var cost=0;
  for(var i=0;i<edges.length;i++){var on=taken.indexOf(i)>=0;
   if(on)cost+=edges[i][2];
   var isSkip=(i===3&&skipped);
   elines[i].setAttribute('stroke',on?C.emerald:(isSkip?C.rose:C.axis));
   elines[i].setAttribute('stroke-width',on?2.4:1.5);
   elines[i].setAttribute('stroke-dasharray',isSkip?'4 3':'none');
   elabs[i].setAttribute('fill',on?C.emerald:(isSkip?C.rose:C.dim));}
  phase.textContent=cyc<.3?'edges sorted cheapest-first: (1,2):1 (0,2):2 (3,4):3 (0,1):4 (1,3):5':(cyc<.65?'take 1, 2, 3 — each joins separate components':(skipped?(taken.length>3?'take (1,3):5 — tree complete: 4 edges, n\u22121':'skip (0,1):4 — it would close the cycle 0\u22121\u22122\u22120'):'take 1, 2, 3 — each joins separate components'));
  olab.textContent='cost: '+(taken.length?cost:'—')+(taken.length===4?' = MST':'');
 };
};

/* ---------- 42. Depth-First Search ---------- */
VIZ['dfs-traversal']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'three colors: unvisited / in-stack / done',C.gold,12,'middle');
 var pos={A:[180,34],B:[100,94],C:[260,94],D:[48,160],E:[148,160],F:[212,160],G:[312,160]};
 var edges=[['A','B'],['A','C'],['B','D'],['B','E'],['C','F'],['C','G']];
 var elines=[];
 for(var i=0;i<edges.length;i++){var a=pos[edges[i][0]],b=pos[edges[i][1]];
  elines.push(E('line',{x1:a[0],y1:a[1],x2:b[0],y2:b[1],stroke:C.axis,'stroke-width':1.5},g));}
 var nodes={},nlabs={};
 for(var n in pos){nodes[n]=E('circle',{cx:pos[n][0],cy:pos[n][1],r:13,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
  nlabs[n]=label(g,pos[n][0],pos[n][1]+4,n,C.text,11,'middle');}
 var phase=label(g,180,196,'',C.text,11,'middle');
 var slab=label(g,8,196,'',C.gold,10,'start');
 return function(t){var cyc=(t%7)/7;
  var gray,black,ph;
  if(cyc<.3){gray=['A','B','D'];black=[];ph='dive first: A \u2192 B \u2192 D \u2014 depth before breadth';}
  else if(cyc<.65){gray=['A'];black=['D','E','B'];ph='backtrack: D, E, then B finish as the stack unwinds';}
  else{var k=Math.min(2,Math.floor((cyc-.65)/.35*2.999));
   if(k===0){gray=['A','C','F'];black=['D','E','B'];ph='second branch: dive A \u2192 C \u2192 F';}
   else if(k===1){gray=['A','C','G'];black=['D','E','B','F'];ph='F is done; dive C \u2192 G';}
   else{gray=[];black=['D','E','B','F','G','C','A'];ph='all done \u2014 discovery order A B D E C F G';}}
  var seen={};for(var i=0;i<gray.length;i++)seen[gray[i]]=1;for(var j=0;j<black.length;j++)seen[black[j]]=1;
  for(var e=0;e<edges.length;e++){var hot=seen[edges[e][0]]&&seen[edges[e][1]];
   elines[e].setAttribute('stroke',hot?C.gold:C.axis);elines[e].setAttribute('stroke-width',hot?2.2:1.5);}
  for(var n in pos){var st=black.indexOf(n)>=0?2:(gray.indexOf(n)>=0?1:0);
   nodes[n].setAttribute('fill',st===2?C.emerald:(st===1?'#7c5a12':'#1e293b'));
   nodes[n].setAttribute('stroke',st===2?C.emerald:(st===1?C.gold:C.dim));
   nlabs[n].setAttribute('fill',st===2?'#06281c':C.text);}
  phase.textContent=ph;
  slab.textContent='stack: '+(gray.length?gray.join(' '):'empty');
 };
};

/* ---------- 43. Euclidean Algorithm (GCD) ---------- */
VIZ['euclid-gcd']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'gcd(48, 180) — the module worked example',C.gold,12,'middle');
 var eqs=['180 = 3×48 + 36','48 = 1×36 + 12','36 = 3×12 + 0'];
 var boxes=[],elabs=[],rlabs=[];
 for(var i=0;i<3;i++){var x=22+i*118;
  boxes.push(E('rect',{x:x,y:64,width:104,height:52,rx:8,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  elabs.push(label(g,x+52,88,eqs[i],C.text,10,'middle'));
  rlabs.push(label(g,x+52,104,'remainder '+(i===0?'36':(i===1?'12':'0')),C.dim,9,'middle'));}
 var phase=label(g,180,150,'',C.text,11,'middle');
 var gcd=label(g,180,176,'',C.emerald,13,'middle');
 return function(t){var cyc=(t%7)/7;
  var active,ph;
  if(cyc<.3){active=0;ph='step 1: 180 ÷ 48 — quotient 3, remainder 36';}
  else if(cyc<.65){active=1;ph='step 2: the pair shifts — (48, 36), remainder 12';}
  else{active=2;ph='step 3: (36, 12) divides exactly — remainder 0';}
  for(var i=0;i<3;i++){var on=i<=active, cur=i===active;
   boxes[i].setAttribute('stroke',cur?C.gold:(on?C.cyan:C.dim));
   boxes[i].setAttribute('fill',cur?'#7c5a12':(on?'#17324a':'#1e293b'));
   elabs[i].setAttribute('fill',on?C.text:C.dim);
   rlabs[i].setAttribute('fill',i===1&&cyc>=.65?C.emerald:(on?C.gold:C.dim));}
  phase.textContent=ph;
  gcd.textContent=cyc>=.65?'gcd(48, 180) = 12 — last nonzero remainder':'';
 };
};

/* ---------- 44. Bayes Update (Base Rates) ---------- */
VIZ['bayes-update']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'the detector example — the module worked example',C.gold,12,'middle');
 label(g,22,48,'prior — all traffic',C.dim,10);
 var prior=E('rect',{x:22,y:56,width:316,height:20,rx:5,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var atk=E('rect',{x:22,y:56,width:5,height:20,fill:C.emerald,stroke:C.emerald,'stroke-width':1},g);
 var atkLab=label(g,338,70,'attacks 1%',C.emerald,10,'end');
 label(g,22,100,'flags — P(+) = 5.94% of traffic',C.dim,10);
 var fTrue=E('rect',{x:22,y:108,width:53,height:20,rx:5,fill:'#14532d',stroke:C.emerald,'stroke-width':1.5},g);
 var fFalse=E('rect',{x:75,y:108,width:263,height:20,fill:'#3f1d2c',stroke:C.rose,'stroke-width':1.5},g);
 var fLab=label(g,22,142,'real 0.99% · false alarms 4.95%',C.dim,10);
 var phase=label(g,180,162,'',C.text,11,'middle');
 var post=label(g,180,184,'',C.emerald,13,'middle');
 return function(t){var cyc=(t%7)/7;
  var ph;
  if(cyc<.3){ph='step 1: prior P(D) = 0.01 — rare events dominate';
   prior.setAttribute('stroke',C.gold);atkLab.setAttribute('fill',C.emerald);
   fTrue.setAttribute('stroke',C.dim);fFalse.setAttribute('stroke',C.dim);}
  else if(cyc<.65){ph='step 2: P(+) = 0.99×0.01 + 0.05×0.99 = 0.0594';
   prior.setAttribute('stroke',C.dim);
   fTrue.setAttribute('stroke',C.gold);fFalse.setAttribute('stroke',C.rose);}
  else{ph='step 3: renormalize — share of flags that are real';
   fTrue.setAttribute('stroke',C.emerald);fFalse.setAttribute('stroke',C.dim);}
  phase.textContent=ph;
  post.textContent=cyc>=.65?'P(malicious | flagged) = 0.167 — only 1 in 6 flags is real':'';
 };
};

/* ---------- 45. Modular Exponentiation (Square-and-Multiply) ---------- */
VIZ['modular-exponentiation']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'5^6 mod 23 — the module worked example',C.gold,12,'middle');
 label(g,22,48,'square — reduce mod 23 every step',C.dim,10);
 var b1=E('rect',{x:22,y:58,width:96,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var b2=E('rect',{x:132,y:58,width:96,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var b3=E('rect',{x:242,y:58,width:96,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var t1=label(g,70,83,'5¹ = 5',C.text,12,'middle');
 var t2=label(g,180,83,'5² ≡ 2',C.text,12,'middle');
 var t3=label(g,290,83,'5⁴ ≡ 4',C.text,12,'middle');
 label(g,22,122,'exponent 6 = 110₂ — multiply the set-bit powers only',C.dim,10);
 var phase=label(g,180,152,'',C.text,11,'middle');
 var out=label(g,180,178,'',C.emerald,13,'middle');
 return function(t){var cyc=(t%7)/7;
  var ph;
  if(cyc<.3){ph='step 1: 5² = 25 ≡ 2 (mod 23) — never the giant power';
   b1.setAttribute('stroke',C.gold);b2.setAttribute('stroke',C.gold);b3.setAttribute('stroke',C.dim);}
  else if(cyc<.65){ph='step 2: square again — 5⁴ ≡ 2² = 4 (mod 23)';
   b1.setAttribute('stroke',C.dim);b2.setAttribute('stroke',C.dim);b3.setAttribute('stroke',C.gold);}
  else{ph='step 3: bits 4 and 2 are set — multiply those powers';
   b1.setAttribute('stroke',C.dim);b2.setAttribute('stroke',C.emerald);b3.setAttribute('stroke',C.emerald);}
  phase.textContent=ph;
  out.textContent=cyc>=.65?'5⁶ = 5⁴ × 5² ≡ 4 × 2 = 8 (mod 23) — intermediates < 23² = 529':'';
 };
};

/* ---------- 46. Modular Inverse (Extended Euclid) ---------- */
VIZ['modular-inverse']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'inverse of 17 mod 3120 — the module toy-RSA example',C.gold,12,'middle');
 label(g,22,48,'run Euclid forward, then back-substitute',C.dim,10);
 var b1=E('rect',{x:12,y:58,width:106,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var b2=E('rect',{x:127,y:58,width:106,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var b3=E('rect',{x:242,y:58,width:106,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var t1=label(g,65,83,'3120=183·17+9',C.text,11,'middle');
 var t2=label(g,180,83,'17=1·9+8',C.text,11,'middle');
 var t3=label(g,295,83,'9=1·8+1',C.text,11,'middle');
 label(g,22,122,'back-substitute: 1 = 2×3120 − 367×17',C.dim,10);
 var phase=label(g,180,152,'',C.text,11,'middle');
 var out=label(g,180,178,'',C.emerald,13,'middle');
 return function(t){var cyc=(t%7)/7;
  var ph;
  if(cyc<.3){ph='step 1: divide down — remainders 9, 8, then 1';
   b1.setAttribute('stroke',C.gold);b2.setAttribute('stroke',C.gold);b3.setAttribute('stroke',C.gold);}
  else if(cyc<.65){ph='step 2: unwind — 1 = 9 − 8 = 2×3120 − 367×17';
   b1.setAttribute('stroke',C.dim);b2.setAttribute('stroke',C.dim);b3.setAttribute('stroke',C.dim);}
  else{ph='step 3: the coefficient of 17, mod 3120, is the inverse';
   b1.setAttribute('stroke',C.dim);b2.setAttribute('stroke',C.dim);b3.setAttribute('stroke',C.emerald);}
  phase.textContent=ph;
  out.textContent=cyc>=.65?'d = 17⁻¹ ≡ −367 ≡ 2753 (mod 3120) — 17×2753 ≡ 1 ✓':'';
 };
};

/* ---------- 47. Diffie-Hellman Exchange ---------- */
VIZ['diffie-hellman-exchange']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'DH mod 23 — the module worked example',C.gold,12,'middle');
 label(g,22,48,'public p = 23, g = 5 — only A and B cross the wire',C.dim,10);
 var b1=E('rect',{x:12,y:58,width:106,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var b2=E('rect',{x:127,y:58,width:106,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var b3=E('rect',{x:242,y:58,width:106,height:40,rx:6,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g);
 var t1=label(g,65,83,'A = 5⁶ ≡ 8',C.text,11,'middle');
 var t2=label(g,180,83,'B = 5¹⁵ ≡ 19',C.text,11,'middle');
 var t3=label(g,295,83,'secret = 2',C.text,11,'middle');
 label(g,22,122,'private a = 6 and b = 15 never leave their owners',C.dim,10);
 var phase=label(g,180,152,'',C.text,11,'middle');
 var out=label(g,180,178,'',C.emerald,13,'middle');
 return function(t){var cyc=(t%7)/7;
  var ph;
  if(cyc<.3){ph='step 1: Alice raises g to her private a — sends A only';
   b1.setAttribute('stroke',C.gold);b2.setAttribute('stroke',C.dim);b3.setAttribute('stroke',C.dim);}
  else if(cyc<.65){ph='step 2: Bob raises g to his private b — sends B only';
   b1.setAttribute('stroke',C.dim);b2.setAttribute('stroke',C.gold);b3.setAttribute('stroke',C.dim);}
  else{ph='step 3: each combines the public value received with their own private';
   b1.setAttribute('stroke',C.dim);b2.setAttribute('stroke',C.dim);b3.setAttribute('stroke',C.emerald);}
  phase.textContent=ph;
  out.textContent=cyc>=.65?'19⁶ ≡ 2 and 8¹⁵ ≡ 2 (mod 23) — both sides hold secret 2':'';
 };
};

/* ---------- 48. Euclidean Algorithm — gcd(1071, 462) ---------- */
VIZ['euclid-gcd-1071-462']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'gcd(1071, 462) — the module drill trace',C.gold,12,'middle');
 var eqs=['1071 = 2×462 + 147','462 = 3×147 + 21','147 = 7×21 + 0'];
 var boxes=[],elabs=[],rlabs=[];
 for(var i=0;i<3;i++){var x=22+i*118;
  boxes.push(E('rect',{x:x,y:64,width:104,height:52,rx:8,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  elabs.push(label(g,x+52,88,eqs[i],C.text,9,'middle'));
  rlabs.push(label(g,x+52,104,'remainder '+(i===0?'147':(i===1?'21':'0')),C.dim,9,'middle'));}
 var phase=label(g,180,150,'',C.text,11,'middle');
 var gcd=label(g,180,176,'',C.emerald,13,'middle');
 return function(t){var cyc=(t%7)/7;
  var active,ph;
  if(cyc<.3){active=0;ph='step 1: 1071 ÷ 462 — quotient 2, remainder 147';}
  else if(cyc<.65){active=1;ph='step 2: the pair shifts — (462, 147), remainder 21';}
  else{active=2;ph='step 3: (147, 21) divides exactly — remainder 0';}
  for(var i=0;i<3;i++){var on=i<=active, cur=i===active;
   boxes[i].setAttribute('stroke',cur?C.gold:(on?C.cyan:C.dim));
   boxes[i].setAttribute('fill',cur?'#7c5a12':(on?'#17324a':'#1e293b'));
   elabs[i].setAttribute('fill',on?C.text:C.dim);
   rlabs[i].setAttribute('fill',i===1&&cyc>=.65?C.emerald:(on?C.gold:C.dim));}
  phase.textContent=ph;
  gcd.textContent=cyc>=.65?'gcd(1071, 462) = 21 — last nonzero remainder':'';
 };
};

/* ---------- 49. Subnet Carving — 192.168.10.0/24 into four /26s ---------- */
VIZ['subnet-carve-192-168-10-26']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'192.168.10.0/24 → four /26 subnets (block 64)',C.gold,11,'middle');
 var nets=['.0/26','.64/26','.128/26','.192/26'];
 var ranges=['.1–.62 · bcast .63','.65–.126 · bcast .127','.129–.190 · bcast .191','.193–.254 · bcast .255'];
 var boxes=[],nlabs=[],rlabs=[];
 for(var i=0;i<4;i++){var x=8+i*89;
  boxes.push(E('rect',{x:x,y:64,width:82,height:52,rx:8,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  nlabs.push(label(g,x+41,88,nets[i],C.text,10,'middle'));
  rlabs.push(label(g,x+41,104,ranges[i],C.dim,7,'middle'));}
 var phase=label(g,180,150,'',C.text,11,'middle');
 var out=label(g,180,176,'',C.emerald,12,'middle');
 return function(t){var cyc=(t%7)/7;
  var active,ph;
  if(cyc<.3){active=0;ph='step 1: borrow 2 bits — 2² = 4 subnets';}
  else if(cyc<.65){active=2;ph='step 2: block size 256−192 = 64 — step by 64';}
  else{active=3;ph='step 3: every subnet carved, none overlapping';}
  for(var i=0;i<4;i++){var on=i<=active, cur=i===active;
   boxes[i].setAttribute('stroke',cur?C.gold:(on?C.cyan:C.dim));
   boxes[i].setAttribute('fill',cur?'#7c5a12':(on?'#17324a':'#1e293b'));
   nlabs[i].setAttribute('fill',on?C.text:C.dim);
   rlabs[i].setAttribute('fill',on?C.gold:C.dim);}
  phase.textContent=ph;
  out.textContent=cyc>=.65?'4 × /26 — 62 usable hosts each':'';
 };
};

/* ---------- 50. Toy Ring Multiplication — (2x + 3)(x^3 + 1) in Z_5[x]/(x^4 + 1) ---------- */
VIZ['ring-mul-toy-z5']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,18,'(2x + 3)(x\u00b3 + 1) in Z\u2085[x]/(x\u2074 + 1)',C.gold,11,'middle');
 var terms=['2x\u2074','3x\u00b3','2x','3'];
 var results=['1','2x','','3x\u00b3'];
 var tboxes=[],tlabs=[],rboxes=[],rlabs=[];
 for(var i=0;i<4;i++){var x=8+i*89;
  tboxes.push(E('rect',{x:x,y:34,width:82,height:36,rx:8,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  tlabs.push(label(g,x+41,57,terms[i],C.text,11,'middle'));
  rboxes.push(E('rect',{x:x,y:96,width:82,height:36,rx:8,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  rlabs.push(label(g,x+41,119,results[i],C.dim,11,'middle'));}
 var fold=label(g,49,86,'2x\u2074 \u2192 \u22122',C.dim,9,'middle');
 var phase=label(g,180,152,'',C.text,11,'middle');
 var out=label(g,180,176,'',C.emerald,12,'middle');
 return function(t){var cyc=(t%7)/7;
  var stage,ph;
  if(cyc<.3){stage=0;ph='step 1: multiply — four terms, up to degree 4';}
  else if(cyc<.65){stage=1;ph='step 2: x\u2074 = \u22121 here, so 2x\u2074 folds to \u22122';}
  else{stage=2;ph='step 3: \u22122 + 3 = 1 (mod 5) — degree back under 4';}
  for(var i=0;i<4;i++){var on=stage>=0, cur=(stage===1&&i===0);
   tboxes[i].setAttribute('stroke',cur?C.gold:C.cyan);
   tboxes[i].setAttribute('fill',cur?'#7c5a12':'#17324a');
   tlabs[i].setAttribute('fill',C.text);}
  tlabs[0].textContent=stage>=1?'\u22122 (folded)':'2x\u2074';
  fold.setAttribute('fill',stage>=1?C.gold:C.dim);
  for(var j=0;j<4;j++){var ron=stage===2&&results[j]!=='';
   rboxes[j].setAttribute('stroke',ron?C.emerald:C.dim);
   rboxes[j].setAttribute('fill',ron?'#173a2a':'#1e293b');
   rlabs[j].setAttribute('fill',ron?C.text:C.dim);}
  phase.textContent=ph;
  out.textContent=stage===2?'result: 3x\u00b3 + 2x + 1 (mod 5)':'';
 };
};

/* ---------- 51. Euclidean Algorithm \u2014 gcd(48, 18) ---------- */
VIZ['euclid-gcd-48-18']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'gcd(48, 18) \u2014 the module worked trace',C.gold,12,'middle');
 var eqs=['48 = 2\u00d718 + 12','18 = 1\u00d712 + 6','12 = 2\u00d76 + 0'];
 var boxes=[],elabs=[],rlabs=[];
 for(var i=0;i<3;i++){var x=22+i*118;
  boxes.push(E('rect',{x:x,y:64,width:104,height:52,rx:8,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  elabs.push(label(g,x+52,88,eqs[i],C.text,9,'middle'));
  rlabs.push(label(g,x+52,104,'remainder '+(i===0?'12':(i===1?'6':'0')),C.dim,9,'middle'));}
 var phase=label(g,180,150,'',C.text,11,'middle');
 var gcd=label(g,180,176,'',C.emerald,13,'middle');
 return function(t){var cyc=(t%7)/7;
  var active,ph;
  if(cyc<.3){active=0;ph='step 1: 48 \u00f7 18 \u2014 quotient 2, remainder 12';}
  else if(cyc<.65){active=1;ph='step 2: the pair shifts \u2014 (18, 12), remainder 6';}
  else{active=2;ph='step 3: (12, 6) divides exactly \u2014 remainder 0';}
  for(var i=0;i<3;i++){var on=i<=active, cur=i===active;
   boxes[i].setAttribute('stroke',cur?C.gold:(on?C.cyan:C.dim));
   boxes[i].setAttribute('fill',cur?'#7c5a12':(on?'#17324a':'#1e293b'));
   elabs[i].setAttribute('fill',on?C.text:C.dim);
   rlabs[i].setAttribute('fill',i===1&&cyc>=.65?C.emerald:(on?C.gold:C.dim));}
  phase.textContent=ph;
  gcd.textContent=cyc>=.65?'gcd(48, 18) = 6 \u2014 last nonzero remainder':'';
 };
};

/* ---------- 52. RSA Toy \u2014 n = 55 ---------- */
VIZ['rsa-toy-55']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'RSA toy \u2014 n = 55, the module worked example',C.gold,12,'middle');
 var eqs=['p=5, q=11 \u2192 n=55','c = 7\u00b3 mod 55 = 13','13\u00b2\u2077 mod 55 = 7'];
 var subs=['\u03c6=40, e=3, d=27','343 = 6\u00d755 + 13','message recovered'];
 var boxes=[],elabs=[],rlabs=[];
 for(var i=0;i<3;i++){var x=22+i*118;
  boxes.push(E('rect',{x:x,y:64,width:104,height:52,rx:8,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  elabs.push(label(g,x+52,88,eqs[i],C.text,9,'middle'));
  rlabs.push(label(g,x+52,104,subs[i],C.dim,9,'middle'));}
 var phase=label(g,180,150,'',C.text,11,'middle');
 var out=label(g,180,176,'',C.emerald,13,'middle');
 return function(t){var cyc=(t%7)/7;
  var active,ph;
  if(cyc<.3){active=0;ph='step 1: keys \u2014 3\u00d727 = 81 = 2\u00d740 + 1, so ed \u2261 1 (mod \u03c6)';}
  else if(cyc<.65){active=1;ph='step 2: encrypt \u2014 raise m = 7 to e = 3, reduce mod 55';}
  else{active=2;ph='step 3: decrypt \u2014 raise c = 13 to d = 27, reduce mod 55';}
  for(var i=0;i<3;i++){var on=i<=active, cur=i===active;
   boxes[i].setAttribute('stroke',cur?C.gold:(on?C.cyan:C.dim));
   boxes[i].setAttribute('fill',cur?'#7c5a12':(on?'#17324a':'#1e293b'));
   elabs[i].setAttribute('fill',on?C.text:C.dim);
   rlabs[i].setAttribute('fill',i===2&&cyc>=.65?C.emerald:(on?C.gold:C.dim));}
  phase.textContent=ph;
  out.textContent=cyc>=.65?'7 \u2192 13 \u2192 7 \u2014 RSA round trip complete':'';
 };
};

/* ---------- 53. Compound Growth \u2014 7% for 5 years ---------- */
VIZ['compound-growth-7pct-5yr']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'Compound growth \u2014 $100,000 at 7%, 5 years',C.gold,12,'middle');
 var vals=[100000,107000,114490,122504,131080,140255];
 var vlabs=['100,000','107,000','114,490','122,504','131,080','140,255'];
 var bars=[],blabs=[];
 for(var i=0;i<6;i++){var x=24+i*54,h=vals[i]/140255*64;
  bars.push(E('rect',{x:x,y:138-h,width:40,height:h,rx:4,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  blabs.push(label(g,x+20,130-h,vlabs[i],C.dim,8,'middle'));
  label(g,x+20,152,'yr '+i,C.dim,9,'middle');}
 var phase=label(g,180,168,'',C.text,10,'middle');
 var out=label(g,180,186,'',C.emerald,12,'middle');
 return function(t){var cyc=(t%7)/7;
  var lit,ph;
  if(cyc<.3){lit=1;ph='step 1: one-step growth \u2014 a 12% raise: $85,000 \u00d7 1.12 = $95,200';}
  else if(cyc<.65){lit=1+Math.floor((cyc-.3)/.35*5);ph='step 2: compound \u2014 each year \u00d7 1.07 on the GROWN balance';}
  else{lit=6;ph='step 3: rule of 72 \u2014 at 7%, doubling takes 72/7 \u2248 10.3 years';}
  for(var i=0;i<6;i++){var on=i<lit, cur=i===lit-1;
   bars[i].setAttribute('stroke',cyc>=.65?C.gold:(cur?C.gold:(on?C.cyan:C.dim)));
   bars[i].setAttribute('fill',cyc>=.65?'#7c5a12':(cur?'#7c5a12':(on?'#17324a':'#1e293b')));
   blabs[i].setAttribute('fill',on?C.text:C.dim);}
  phase.textContent=ph;
  out.textContent=cyc>=.65?'$100,000 \u2192 $140,255 \u2014 compounding beats \u00d7 1.35 simple':'';
 };
};

/* ---------- 54. VLSM Packing \u2014 one /24, four needs ---------- */
VIZ['vlsm-pack-192-168-10']=function(g,W,H,R){
 grid(g,W,H);
 label(g,180,20,'VLSM packing \u2014 192.168.10.0/24, largest first',C.gold,12,'middle');
 var segs=[{a:0,b:63,p:'/26',u:'60 hosts \u00b7 62 usable'},{a:64,b:95,p:'/27',u:'25 hosts \u00b7 30 usable'},{a:96,b:111,p:'/28',u:'10 hosts \u00b7 14 usable'},{a:112,b:115,p:'/30',u:'2 hosts \u00b7 2 usable'}];
 var X=function(v){return 24+v/255*312;};
 var rects=[],labs=[],ulabs=[];
 E('rect',{x:X(0),y:74,width:X(255)-X(0),height:44,rx:4,fill:'none',stroke:C.dim,'stroke-width':1},g);
 for(var i=0;i<4;i++){var s=segs[i];
  rects.push(E('rect',{x:X(s.a),y:74,width:Math.max(3,X(s.b)-X(s.a)),height:44,rx:3,fill:'#1e293b',stroke:C.dim,'stroke-width':1.5},g));
  labs.push(label(g,(X(s.a)+X(s.b))/2,68,s.p,C.dim,10,'middle'));
  ulabs.push(label(g,(X(s.a)+X(s.b))/2,132,'.'+s.a+'\u2013.'+s.b,C.dim,8,'middle'));
  label(g,(X(s.a)+X(s.b))/2,146,s.u,C.dim,7.5,'middle');}
 label(g,X(185),100,'.116\u2013.255 still free',C.dim,9,'middle');
 var phase=label(g,180,168,'',C.text,10,'middle');
 var out=label(g,180,186,'',C.emerald,11,'middle');
 return function(t){var cyc=(t%7)/7;
  var lit,ph;
  if(cyc<.3){lit=1;ph='step 1: biggest need first \u2014 60 hosts take a /26: .0\u2013.63';}
  else if(cyc<.65){lit=2;ph='step 2: next block packs after it \u2014 25 hosts, /27: .64\u2013.95';}
  else{lit=4;ph='step 3: small needs pack the gaps \u2014 /28 .96\u2013.111, /30 .112\u2013.115';}
  for(var i=0;i<4;i++){var on=i<lit, cur=i===lit-1;
   rects[i].setAttribute('stroke',cyc>=.65?C.gold:(cur?C.gold:(on?C.cyan:C.dim)));
   rects[i].setAttribute('fill',cyc>=.65?'#7c5a12':(cur?'#7c5a12':(on?'#17324a':'#1e293b')));
   labs[i].setAttribute('fill',on?C.text:C.dim);
   ulabs[i].setAttribute('fill',on?C.text:C.dim);}
  phase.textContent=ph;
  out.textContent=cyc>=.65?'largest-first: no overlaps, no waste \u2014 boundaries .0 / .64 / .96 / .112':'';
 };
};

/* ================= framework ================= */
var mounts=[],io=null;
var reduceMotion=(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
function findMount(fig){for(var i=0;i<mounts.length;i++)if(mounts[i].fig===fig)return mounts[i];return null;}

/* ---- step pills: active pill derived from the animation time t ---- */
function activeStep(slug,t){
 var per=STEP_CYCLE[slug]||6,frac=(((t%per)+per)%per)/per,cuts=STEP_CUT[slug]||[],i=0;
 for(var k=0;k<cuts.length;k++)if(frac>=cuts[k])i=k+1;
 return i;
}
function paintSteps(m){
 if(!m.pills||!m.pills.length)return;
 var si=activeStep(m.slug,m.t);
 if(si===m.stepIdx)return;m.stepIdx=si;
 for(var i=0;i<m.pills.length;i++)m.pills[i].classList.toggle('on',i===si);
}

/* ---- component CSS (injected once; only touches the new aav-* classes) ---- */
var CSS_ONCE=false;
function injectCSS(){
 if(CSS_ONCE)return;CSS_ONCE=true;
 var st=document.createElement('style');st.setAttribute('data-aav-css','1');
 st.textContent=
 'figure.aav{position:relative;}'+
 '.aav-steps{display:flex;flex-wrap:wrap;gap:6px;margin:10px 0 6px;padding:0;}'+
 'figure.aav[data-orient="vertical"] .aav-steps{flex-direction:column;align-items:stretch;}'+
 '.aav-pill{display:inline-flex;align-items:center;gap:7px;padding:5px 12px 5px 6px;border-radius:999px;'+
 'font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:11px;line-height:1.4;color:#7d8aa0;'+
 'background:rgba(148,163,184,.07);border:1px solid rgba(148,163,184,.18);'+
 'transition:color .25s,border-color .25s,background-color .25s,box-shadow .25s;}'+
 '.aav-pill b{display:inline-flex;align-items:center;justify-content:center;min-width:17px;height:17px;border-radius:50%;'+
 'background:rgba(148,163,184,.16);color:#7d8aa0;font-size:10px;font-weight:700;}'+
 '.aav-pill.on{color:#d9f7fd;border-color:rgba(34,211,238,.6);background:rgba(34,211,238,.10);box-shadow:0 0 14px rgba(34,211,238,.22);}'+
 '.aav-pill.on b{background:#22d3ee;color:#052b33;}'+
 '.aav-tts{position:absolute;top:10px;right:10px;width:30px;height:30px;border-radius:50%;'+
 'border:1px solid rgba(148,163,184,.32);background:rgba(10,17,32,.82);color:#7d8aa0;cursor:pointer;'+
 'display:flex;align-items:center;justify-content:center;padding:0;z-index:2;'+
 'transition:color .2s,border-color .2s,box-shadow .2s;}'+
 '.aav-tts:hover{color:#22d3ee;border-color:rgba(34,211,238,.7);}'+
 '.aav-tts.playing{color:#22d3ee;border-color:#22d3ee;box-shadow:0 0 12px rgba(34,211,238,.45);}'+
 '.aav-tts:focus-visible{outline:2px solid #22d3ee;outline-offset:2px;}'+
 '.aav-tts svg{display:block;}';
 (document.head||document.documentElement).appendChild(st);
}

/* ---- Noah TTS narration toggle (lazy: no network/audio until the button is clicked) ---- */
var TTS_ICON='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" stroke="none"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
function ttsText(slug){
 var steps=(STEPS[slug]||[]).map(function(s,i){return (i+1)+'. '+s+'.';}).join(' ');
 return META[slug][0]+'. '+META[slug][1]+(steps?' Step by step: '+steps:'');
}
function wireTTS(btn,m){
 btn.innerHTML=TTS_ICON;
 btn.addEventListener('click',function(){
  if(m.audio){try{m.audio.pause();}catch(e){}m.audio=null;btn.classList.remove('playing');return;}
  btn.classList.add('playing');
  fetch('/api/noah/tts',{method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({text:ttsText(m.slug),voice:'narrator'})})
  .then(function(r){if(!r.ok)throw new Error('tts http '+r.status);
   var ct=(r.headers.get('content-type')||'').toLowerCase();
   if(ct.indexOf('audio')===0)return r.blob().then(function(b){return URL.createObjectURL(b);});
   return r.json().then(function(j){if(j&&j.url)return j.url;throw new Error('tts: no audio url');});})
  .then(function(url){
   var a=new Audio(url);m.audio=a;
   a.onended=function(){try{URL.revokeObjectURL(url);}catch(e){}m.audio=null;btn.classList.remove('playing');};
   a.onerror=function(){m.audio=null;btn.classList.remove('playing');};
   var pr=a.play();if(pr&&pr.catch)pr.catch(function(){m.audio=null;btn.classList.remove('playing');});})
  .catch(function(){btn.classList.remove('playing');btn.style.display='none';m.audio=null;});
 });
}

function mountFigure(fig){
 if(!fig||fig.getAttribute('data-aav-mounted'))return;
 var slug=fig.getAttribute('data-algo');
 if(!VIZ[slug]||!META[slug])return;
 injectCSS();
 fig.setAttribute('data-aav-mounted','1');
 var vert=fig.getAttribute('data-orient')==='vertical';
 var W=360,H=212;
 var svg=E('svg',{viewBox:vert?'0 0 220 390':'0 0 '+W+' '+H,'class':'aav-svg',role:'img','aria-label':META[slug][0]},null);
 if(vert){svg.style.width='100%';svg.style.height='auto';svg.style.display='block';}
 var target=svg;
 if(vert){var sc=220/W,ty=((390-H*sc)/2).toFixed(1);
  target=E('g',{transform:'translate(0 '+ty+') scale('+sc.toFixed(4)+')'},svg);}
 var stepsEl=document.createElement('div');stepsEl.className='aav-steps';
 var pills=(STEPS[slug]||[]).map(function(s,i){
  var p=document.createElement('span');p.className='aav-pill';
  var n=document.createElement('b');n.textContent=String(i+1);p.appendChild(n);
  var t=document.createElement('span');t.textContent=s;p.appendChild(t);
  stepsEl.appendChild(p);return p;});
 var cap=document.createElement('figcaption');cap.className='aav-cap';
 var st=document.createElement('strong');st.textContent=META[slug][0];
 var sp=document.createElement('span');sp.textContent=META[slug][1];
 cap.appendChild(st);cap.appendChild(sp);
 var btn=document.createElement('button');btn.type='button';btn.className='aav-tts';
 btn.setAttribute('aria-label','Narrate with Noah: '+META[slug][0]);btn.title='Narrate with Noah';
 fig.appendChild(svg);fig.appendChild(stepsEl);fig.appendChild(cap);fig.appendChild(btn);
 var R=mulberry(hash(slug));
 var update;
 try{update=VIZ[slug](target,W,H,R);}catch(e){return;}
 var m={fig:fig,slug:slug,update:update,visible:false,t:R()*8,pills:pills,stepIdx:-1,audio:null};
 wireTTS(btn,m);
 mounts.push(m);
 if(reduceMotion){m.t=2.8;try{update(2.8,0);}catch(e){}}
 else if(io){io.observe(fig);}else{m.visible=true;}
 paintSteps(m);
}
function scan(root){
 (root||document).querySelectorAll('figure.aav[data-algo]').forEach(mountFigure);
}
function boot(){
 if('IntersectionObserver' in window){
  io=new IntersectionObserver(function(es){es.forEach(function(e){var m=findMount(e.target);if(m)m.visible=e.isIntersecting;});},{threshold:0.12,rootMargin:'80px'});
 }
 scan(document);
 if(!reduceMotion){
  var last=0;
  (function tick(now){var t=now/1000,dt=Math.min(0.06,last?t-last:0.016);last=t;
   for(var i=0;i<mounts.length;i++){var m=mounts[i];if(m.visible&&m.update){m.t+=dt;try{m.update(m.t,dt);}catch(e){}paintSteps(m);}}
   requestAnimationFrame(tick);})(0);
 }
 if('MutationObserver' in window){
  var mo=new MutationObserver(function(muts){muts.forEach(function(mu){
   mu.addedNodes.forEach(function(n){if(n.nodeType!==1)return;
    if(n.matches&&n.matches('figure.aav[data-algo]'))mountFigure(n);
    else if(n.querySelectorAll)n.querySelectorAll('figure.aav[data-algo]').forEach(mountFigure);});});});
  mo.observe(document.documentElement,{childList:true,subtree:true});
 }
}
window.AIAlgoViz={refresh:function(){scan(document);}};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',boot);
else boot();
})();
