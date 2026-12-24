var circles;
var actions;
var removing;
var cameraX;
var cameraY;
var keys;
var colors = [[156, 192, 231], [238, 238, 238], [250, 234, 203], [247, 219, 215]];

function getWidth() {
    return Math.max(
        document.body.scrollWidth,
        document.documentElement.scrollWidth,
        document.body.offsetWidth,
        document.documentElement.offsetWidth,
        document.documentElement.clientWidth
    );
}

function startGame() {
	circles = [];
    actions = [];
	cameraX = 0.0;
	cameraY = 0.0;
	keys = {};
	myGameArea.start();
    actions.push(new Populate(20, 0.1));
}

function keyActions(){
	if (keys[87]){
		cameraY -= 5;
	}
	if (keys[83]){
		cameraY += 5;
	}
	if (keys[65]){
		cameraX -= 5;
	}
	if (keys[68]){
		cameraX += 5;
	}
}

function addCircle(){
	circles.push(new Circle(Math.random() * 45 + 5, Math.random() * myGameArea.canvas.width + cameraX, Math.random() * myGameArea.canvas.height + cameraY, colors[Math.floor(Math.random()*colors.length)]));
}

function removeCircle(){
    if (circles.length == 0) {
        return;
    }
    var idx = Math.floor(Math.random()*circles.length);
    var circle = circles[idx];
    circles.splice(idx, 1);
	actions.push(new PopOut(circle, 10));
}

var myGameArea = {
    canvas : document.createElement("canvas"),
    start : function() {
        this.canvas.width = getWidth();
        this.canvas.height = document.getElementById("projects_body").offsetHeight;
        this.context = this.canvas.getContext("2d");
        document.getElementById("projects").appendChild(this.canvas);
        this.interval = setInterval(updateGameArea, 20);
        window.addEventListener('keydown', function (e) {
            keys[e.keyCode] = true;
            if (keys[89]){
				addCircle();
			}
            if (keys[78]){
				removeCircle();
			}
        })
        window.addEventListener('keyup', function (e) {
            keys[e.keyCode] = false;
        })
        window.addEventListener("resize", function(event) {
            console.log('running');
            myGameArea.canvas.width = getWidth();
            myGameArea.canvas.height = document.getElementById("projects_body").offsetHeight;
        })
    },
    clear : function() {
        this.context.clearRect(0, 0, this.canvas.width, this.canvas.height);
    }
}

function Circle(radius, x, y, color) {
    this.radius = radius
    this.x = x;
    this.y = y;
    this.color = color;
    this.accelerationX = 0.0;
    this.accelerationY = 0.0;
    this.velocityX = 0.0;
    this.velocityY = 0.0;

    this.calculatePull = function(){
    	this.accelerationX = 0.0;
    	this.accelerationY = 0.0;

    	for(var i = 0; i < circles.length; i++){
    		var tempAccel = circles[i].radius / ((circles[i].x - this.x) * (circles[i].x - this.x) + (circles[i].y - this.y) * (circles[i].y - this.y));

    		if (((circles[i].x - this.x) == 0 && (circles[i].y - this.y) > 0) || ((circles[i].y - this.y) == 0 && (circles[i].x - this.x) > 0)){
    			this.accelerationY += tempAccel;
    			continue;
    		}
    		if (((circles[i].x - this.x) == 0 && (circles[i].y - this.y) < 0) || ((circles[i].y - this.y) == 0 && (circles[i].x - this.x) < 0)){
    			this.accelerationY -= tempAccel;
    			continue;
    		}

    		var theta = Math.atan((circles[i].y - this.y) / (circles[i].x - this.x));

    		if (((circles[i].x - this.x) > 0 && (circles[i].y - this.y) < 0) || ((circles[i].x - this.x) > 0 && (circles[i].y - this.y) > 0)){
    			this.accelerationX += Math.cos(theta) * tempAccel;
    			this.accelerationY += Math.sin(theta) * tempAccel;
    		}
    		if (((circles[i].x - this.x) < 0 && (circles[i].y - this.y) < 0) || ((circles[i].x - this.x) < 0 && (circles[i].y - this.y) > 0)){
    			this.accelerationX -= Math.cos(theta) * tempAccel;
    			this.accelerationY -= Math.sin(theta) * tempAccel;
    		}
    	}
    }

    this.fixCollisions = function(){
    	for (var i = 0; i < circles.length; i++){
    		if (circles[i] == this){
    			continue;
    		}

    		if (((circles[i].x - this.x) * (circles[i].x - this.x) + (circles[i].y - this.y) * (circles[i].y - this.y)) <= ((this.radius + circles[i].radius) * (this.radius + circles[i].radius))){
    			var overlap = (this.radius + circles[i].radius) - Math.sqrt(((circles[i].x - this.x) * (circles[i].x - this.x) + (circles[i].y - this.y) * (circles[i].y - this.y)));

    			var tempXVelocity1 = (this.velocityX * (this.radius - circles[i].radius) + (2 * circles[i].radius * circles[i].velocityX)) / (this.radius + circles[i].radius);
    			var tempYVelocity1 = (this.velocityY * (this.radius - circles[i].radius) + (2 * circles[i].radius * circles[i].velocityY)) / (this.radius + circles[i].radius);
    			var tempXVelocity2 = (circles[i].velocityX * (circles[i].radius - this.radius) + (2 * this.radius * this.velocityX)) / (this.radius + circles[i].radius);
    			var tempYVelocity2 = (circles[i].velocityY * (circles[i].radius - this.radius) + (2 * this.radius * this.velocityY)) / (this.radius + circles[i].radius);

    			this.velocityX = tempXVelocity1;
    			this.velocityY = tempYVelocity1;

    			circles[i].velocityX = tempXVelocity2;
    			circles[i].velocityY = tempYVelocity2;

    			if (((circles[i].x - this.x) == 0 && (circles[i].y - this.y) > 0) || ((circles[i].y - this.y) == 0 && (circles[i].x - this.x) > 0)){
    				this.y -= overlap;
    				continue;
    			}
    			if (((circles[i].x - this.x) == 0 && (circles[i].y - this.y) < 0) || ((circles[i].y - this.y) == 0 && (circles[i].x - this.x) < 0)){
    				this.y += overlap;
    				continue;
    			}

    			var theta = Math.atan((circles[i].y - this.y) / (circles[i].x - this.x));


    			if (((circles[i].x - this.x) > 0 && (circles[i].y - this.y) < 0) || ((circles[i].x - this.x) > 0 && (circles[i].y - this.y) > 0)){
    				this.x -= Math.cos(theta) * overlap;
    				this.y -= Math.sin(theta) * overlap;
    			}
    			if (((circles[i].x - this.x) < 0 && (circles[i].y - this.y) < 0) || ((circles[i].x - this.x) < 0 && (circles[i].y - this.y) > 0)){
    				this.x += Math.cos(theta) * overlap;
    				this.y += Math.sin(theta) * overlap;	
    			}
    		}
    	}
    }

    this.update = function(){
        if (this.radius <= 0) {
            return;
        }
    	this.calculatePull();
    	this.fixCollisions();

    	this.velocityX += this.accelerationX;
    	this.velocityY += this.accelerationY;
    	this.x += this.velocityX;
    	this.y += this.velocityY;

        ctx = myGameArea.context;

        ctx.fillStyle = "rgb(" + this.color.join(",") + ")";
	    ctx.beginPath();
    	ctx.arc(this.x - cameraX, this.y - cameraY, this.radius, 0, 2 * Math.PI);
    	ctx.closePath();
    	ctx.fill();
    }

    actions.push(new PopIn(this, 0.0, this.radius, 10));
}

function Populate(number, probability){
    this.number = number;
    this.probability = probability;
    this.completed = false;

	this.update = function(){
		if (circles.length < this.number){
            if (Math.random() < this.probability) {
                addCircle();
            }
        }
        else {
            this.completed = true;
        }
	}
}

function PopIn(node, fromRadius, toRadius, time){
	this.node = node;
	this.fromRadius = fromRadius;
	this.toRadius = toRadius;
	this.time = time;
	this.frame = 0;
	this.completed = false;

	this.update = function(){
		if (this.frame <= this.time){
			this.node.radius = ((this.toRadius - this.fromRadius) / (this.time * this.time)) * this.frame * this.frame + this.fromRadius;
			this.frame += 1;
		}
		else{
			this.completed = true;
		}
	}
}

function PopOut(node, time){
	this.node = node;
	this.time = time;
	this.frame = 0;
	this.completed = false;

	this.update = function(){
		if (this.frame <= this.time){
			this.node.radius = ((0 - this.node.radius) / (this.time * this.time)) * this.frame * this.frame + this.node.radius;
			this.frame += 1;
		}
		else{
			this.completed = true;
		}
        if (this.node.radius > 0) {
            ctx = myGameArea.context;
            ctx.fillStyle = "rgb(" + this.node.color.join(",") + ")";
            ctx.beginPath();
            ctx.arc(this.node.x - cameraX, this.node.y - cameraY, this.node.radius, 0, 2 * Math.PI);
            ctx.closePath();
            ctx.fill();
        }
	}
}

function ColorTransition(node, fromColor, toColor, time){
	this.node = node;
	this.fromColor = fromColor;
	this.toColor = toColor;
	this.time = time;
	this.frame = 0;
	this.completed = false;

	this.update = function(){
		if (this.frame <= this.time){
			this.node.color[0] = ((this.toColor[0] - this.fromColor[0]) / this.time) * this.frame + this.fromColor[0];
			this.node.color[1] = ((this.toColor[1] - this.fromColor[1]) / this.time) * this.frame + this.fromColor[1];
			this.node.color[2] = ((this.toColor[2] - this.fromColor[2]) / this.time) * this.frame + this.fromColor[2];
			this.frame += 1;
		}
		else{
			this.completed = true;
		}
	}
}

function updateGameArea() {
    myGameArea.clear();
    var toRemove = [];
    for(var i = 0; i < actions.length; i++){
        if (actions[i].completed == false){
            actions[i].update();
        }
        else{
            toRemove.push(i);
        }
    }
    for(var i = 0; i < toRemove.length; i++){
        actions.splice(toRemove[i] - i, 1)
    }
    keyActions();
    for(var i = 0; i < circles.length; i++){
    	circles[i].update();
    }
}

function toggleOlderPubs() {
	const olderPubs = document.getElementById('olderPubs');
	const button = event.target;
	if (olderPubs.style.display === 'none') {
	  olderPubs.style.display = 'table-row';
	  button.textContent = 'Hide All Publications';
	} else {
	  olderPubs.style.display = 'none';
	  button.textContent = 'Show All Publications';
	}
  } 

(function () {
  const RESEARCH_CITATIONS = {
    "passk": [
      {
        authors: "Yue et al., 2025",
        title: "Does Reinforcement Learning Really Incentivize Reasoning Capacity in LLMs Beyond the Base Model?",
        venue: "arXiv 2025",
        url: "https://arxiv.org/abs/2504.13837"
      },
      {
        prefix: "cf.",
        authors: "Singh et al., 2024",
        title: "Beyond Human Data: Scaling Self-Training for Problem-Solving with Language Models (ReST-EM)",
        venue: "TMLR 2024",
        url: "https://arxiv.org/abs/2312.06585"
      },
      {
        prefix: "cf.",
        authors: "Zhao et al., 2025",
        title: "Absolute Zero: Reinforced Self-play Reasoning with Zero Data",
        venue: "arXiv 2025",
        url: "https://arxiv.org/abs/2505.03335"
      }
    ],
    "tta": [
      {
        authors: "Sun et al., 2020",
        title: "Test-Time Training with Self-Supervision for Generalization under Distribution Shifts",
        venue: "ICML 2020",
        url: "https://arxiv.org/abs/1909.13231"
      },
      {
        authors: "Zuo et al., 2025",
        title: "TTRL: Test-Time Reinforcement Learning",
        venue: "arXiv 2025",
        url: "https://arxiv.org/abs/2504.16084"
      },
      {
        authors: "Zweiger et al., 2025",
        title: "Self-Adapting Language Models (SEAL)",
        venue: "arXiv 2025",
        url: "https://arxiv.org/abs/2506.10943"
      },
      {
        authors: "Yuksekgonul et al., 2026",
        title: "Learning to Discover at Test Time (TTT-Discover)",
        venue: "ICML 2026",
        url: "https://arxiv.org/abs/2601.16175"
      }
    ],
    "plasticity": [
      {
        authors: "Miconi et al., 2018",
        title: "Differentiable Plasticity: Training Plastic Neural Networks with Backpropagation",
        venue: "ICML 2018",
        url: "https://arxiv.org/abs/1804.02464"
      },
      {
        authors: "Dohare et al., 2024",
        title: "Loss of Plasticity in Deep Continual Learning",
        venue: "Nature 2024",
        url: "https://www.nature.com/articles/s41586-024-07711-7"
      }
    ],
    "experience": [
      {
        authors: "Silver & Sutton, 2025",
        title: "Welcome to the Era of Experience",
        venue: "Designing an Intelligence (MIT Press, 2025)",
        url: "https://storage.googleapis.com/deepmind-media/Era-of-Experience%20/The%20Era%20of%20Experience%20Paper.pdf"
      }
    ],
    "in-context-metarl": [
      {
        authors: "Duan et al., 2016",
        title: "RL²: Fast Reinforcement Learning via Slow Reinforcement Learning",
        venue: "arXiv 2016",
        url: "https://arxiv.org/abs/1611.02779"
      },
      {
        authors: "Qu et al., 2025",
        title: "Optimizing Test-Time Compute via Meta Reinforcement Fine-Tuning (MRT)",
        venue: "arXiv 2025",
        url: "https://arxiv.org/abs/2503.07572"
      },
      {
        authors: "Jiang et al., 2026",
        title: "LaMer: Meta-RL Induces Exploration in Language Agents",
        venue: "ICLR 2026",
        url: "https://arxiv.org/abs/2512.16848"
      }
    ],
    "lifecycle-credit": [
      {
        authors: "Yao et al., 2024",
        title: "Retroformer: Retrospective Large Language Agents with Policy Gradient Optimization",
        venue: "ICLR 2024",
        url: "https://arxiv.org/abs/2308.02151"
      },
      {
        authors: "Kazemnejad et al., 2024",
        title: "VinePPO: Refining Credit Assignment in RL Training of LLMs",
        venue: "arXiv 2024",
        url: "https://arxiv.org/abs/2410.01679"
      }
    ],
    "persistent-memory": [
      {
        authors: "Zhang et al., 2026",
        title: "Agentic Context Engineering: Evolving Contexts for Self-Improving Language Models (ACE)",
        venue: "ICLR 2026",
        url: "https://arxiv.org/abs/2510.04618"
      }
    ],
    "tools-harnesses": [
      {
        authors: "Khattab et al., 2024",
        title: "DSPy: Compiling Declarative Language Model Calls into Self-Improving Pipelines",
        venue: "ICLR 2024",
        url: "https://arxiv.org/abs/2310.03714"
      },
      {
        authors: "Yuksekgonul et al., 2025",
        title: "Optimizing Generative AI by Backpropagating Language Model Feedback (TextGrad)",
        venue: "Nature 2025",
        url: "https://arxiv.org/abs/2406.07496"
      },
      {
        authors: "Zelikman et al., 2024",
        title: "Self-Taught Optimizer (STOP): Recursively Self-Improving Code Generation",
        venue: "COLM 2024",
        url: "https://arxiv.org/abs/2310.02304"
      },
      {
        authors: "Hu et al., 2025",
        title: "Automated Design of Agentic Systems (ADAS)",
        venue: "ICLR 2025",
        url: "https://arxiv.org/abs/2408.08435"
      },
      {
        authors: "Zhang et al., 2025",
        title: "Darwin Gödel Machine: Open-Ended Evolution of Self-Improving Agents",
        venue: "arXiv 2025",
        url: "https://arxiv.org/abs/2505.22954"
      },
      {
        authors: "Novikov et al., 2025",
        title: "AlphaEvolve: A Coding Agent for Scientific and Algorithmic Discovery",
        venue: "arXiv 2025",
        url: "https://arxiv.org/abs/2506.13131"
      }
    ],
    "world-models": [
      {
        authors: "Sutton, 1991",
        title: "Dyna, an Integrated Architecture for Learning, Planning, and Reacting",
        venue: "ACM SIGART Bulletin 1991",
        url: "https://doi.org/10.1145/122344.122377"
      },
      {
        authors: "Ha & Schmidhuber, 2018",
        title: "World Models",
        venue: "arXiv 2018",
        url: "https://arxiv.org/abs/1803.10122"
      },
      {
        authors: "Hafner et al., 2025",
        title: "Mastering Diverse Control Tasks through World Models (DreamerV3)",
        venue: "Nature 2025",
        url: "https://arxiv.org/abs/2301.04104"
      },
      {
        authors: "Liang et al., 2023",
        title: "Code as Policies: Language Model Programs for Embodied Control",
        venue: "ICRA 2023",
        url: "https://arxiv.org/abs/2209.07753"
      },
      {
        authors: "Ma et al., 2024",
        title: "Eureka: Human-Level Reward Design via Coding Large Language Models",
        venue: "ICLR 2024",
        url: "https://arxiv.org/abs/2310.12931"
      }
    ],
    "scientific-problems": [
      {
        authors: "Lu et al., 2024",
        title: "The AI Scientist: Towards Fully Automated Open-Ended Scientific Discovery",
        venue: "arXiv 2024",
        url: "https://arxiv.org/abs/2408.06292"
      }
    ],
    "embodied-systems": [
      {
        authors: "Sims, 1994",
        title: "Evolving Virtual Creatures",
        venue: "ACM SIGGRAPH 1994",
        url: "https://www.karlsims.com/evolved-virtual-creatures.html"
      },
      {
        authors: "Gupta et al., 2021",
        title: "Embodied Intelligence via Learning and Evolution (DERL)",
        venue: "Nature Communications 2021",
        url: "https://arxiv.org/abs/2102.02202"
      },
      {
        authors: "Yuan et al., 2022",
        title: "Transform2Act: Learning a Transform-and-Control Policy for Efficient Agent Design",
        venue: "ICLR 2022",
        url: "https://arxiv.org/abs/2110.03659"
      }
    ],
    "ehrl": [
      {
        authors: "Kim et al., 2026",
        title: "Experience-Handoff Reinforcement Learning for Recursive Self-Improvement",
        venue: "Preprint 2026",
        url: "https://arxiv.org/abs/2611.16409"
      }
    ],
    "tree-exploration": [
      {
        authors: "Kim et al., 2026",
        title: "TSLM: Tree Structured Language Modeling for Divergent Thinking",
        venue: "ICLR 2026",
        url: "https://arxiv.org/abs/2601.22688"
      },
      {
        authors: "Kim et al., 2024",
        title: "How Language Models Extrapolate Outside the Training Data: A Case Study in Textualized Gridworld",
        venue: "NeurIPS 2024 Workshop",
        url: "https://arxiv.org/abs/2406.15275"
      }
    ],
    "reasoning-rewards": [
      {
        authors: "Hwang et al., 2024",
        title: "Self-Explore: Enhancing Mathematical Reasoning in Language Models with Fine-grained Rewards",
        venue: "EMNLP 2024 Findings",
        url: "https://arxiv.org/abs/2404.10346"
      }
    ],
    "reward-tampering": [
      {
        authors: "Skalse et al., 2022",
        title: "Defining and Characterizing Reward Hacking",
        venue: "NeurIPS 2022",
        url: "https://arxiv.org/abs/2209.13085"
      },
      {
        authors: "Denison et al., 2024",
        title: "Sycophancy to Subterfuge: Investigating Reward-Tampering in Large Language Models",
        venue: "arXiv 2024",
        url: "https://arxiv.org/abs/2406.10162"
      },
      {
        authors: "Meinke et al., 2024",
        title: "Frontier Models are Capable of In-Context Scheming",
        venue: "Apollo Research 2024",
        url: "https://arxiv.org/abs/2412.04984"
      },
      {
        authors: "Anthropic, 2025",
        title: "Agentic Misalignment: How LLMs Could Be Insider Threats",
        venue: "arXiv 2025",
        url: "https://arxiv.org/abs/2510.05179"
      }
    ],
    "patient-scheming": [
      {
        authors: "Hubinger et al., 2024",
        title: "Sleeper Agents: Training Deceptive LLMs that Persist Through Safety Training",
        venue: "arXiv 2024",
        url: "https://arxiv.org/abs/2401.05566"
      }
    ],
    "pluralistic": [
      {
        authors: "Sorensen et al., 2024",
        title: "A Roadmap to Pluralistic Alignment",
        venue: "ICML 2024",
        url: "https://arxiv.org/abs/2402.05070"
      }
    ],
    "modular-adaptation": [
      {
        authors: "Shazeer et al., 2017",
        title: "Outrageously Large Neural Networks: The Sparsely-Gated Mixture-of-Experts Layer",
        venue: "ICLR 2017",
        url: "https://arxiv.org/abs/1701.06538"
      }
    ],
    "multi-agent": [
      {
        authors: "Fudenberg & Maskin, 1986",
        title: "The Folk Theorem in Repeated Games with Discounting or with Incomplete Information",
        venue: "Econometrica 1986",
        url: "https://doi.org/10.2307/1911307"
      },
      {
        authors: "Foerster et al., 2018",
        title: "Learning with Opponent-Learning Awareness (LOLA)",
        venue: "AAMAS 2018",
        url: "https://arxiv.org/abs/1709.04326"
      },
      {
        authors: "Clune, 2019",
        title: "AI-GAs: AI-Generating Algorithms, an Alternate Paradigm for Producing General Artificial Intelligence",
        venue: "arXiv 2019",
        url: "https://arxiv.org/abs/1905.10985"
      },
      {
        authors: "Dafoe et al., 2020",
        title: "Open Problems in Cooperative AI",
        venue: "arXiv 2020",
        url: "https://arxiv.org/abs/2012.08630"
      },
      {
        authors: "Silver et al., 2021",
        title: "Reward is Enough",
        venue: "Artificial Intelligence 2021",
        url: "https://doi.org/10.1016/j.artint.2021.103535"
      },
      {
        authors: "Hughes et al., 2024",
        title: "Open-Endedness is Essential for Artificial Superhuman Intelligence",
        venue: "ICML 2024",
        url: "https://arxiv.org/abs/2406.04268"
      }
    ]
  };

  function clamp(val, min, max) {
    return Math.min(Math.max(val, min), max);
  }

  function findClosestRectIndex(trigger, clientX, clientY) {
    const rects = Array.from(trigger.getClientRects()).filter(
      (r) => r.width > 0 && r.height > 0
    );
    if (rects.length === 0) {
      return 0;
    }
    if (typeof clientX !== "number" || typeof clientY !== "number") {
      return 0;
    }
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < rects.length; i++) {
      const r = rects[i];
      const dx = clientX < r.left ? r.left - clientX : clientX > r.right ? clientX - r.right : 0;
      const dy = clientY < r.top ? r.top - clientY : clientY > r.bottom ? clientY - r.bottom : 0;
      const dist = dx * dx + dy * dy;
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    return bestIdx;
  }

  function initCitationPopovers() {
    const triggers = document.querySelectorAll(".cite-term[data-cite]");
    if (!triggers.length) {
      return;
    }

    const popover = document.createElement("div");
    popover.id = "cite-popover";
    popover.className = "cite-popover";
    popover.setAttribute("role", "dialog");
    popover.setAttribute("aria-label", "References");
    popover.hidden = true;

    const arrow = document.createElement("div");
    arrow.className = "cite-popover-arrow";
    const list = document.createElement("div");
    list.className = "cite-popover-list";

    popover.appendChild(arrow);
    popover.appendChild(list);
    document.body.appendChild(popover);

    let activeTrigger = null;
    let activeRectIndex = 0;
    let isPinned = false;
    let closeTimer = null;
    let hideTimer = null;

    function cancelClose() {
      if (closeTimer) {
        clearTimeout(closeTimer);
        closeTimer = null;
      }
    }

    function cancelHide() {
      if (hideTimer) {
        clearTimeout(hideTimer);
        hideTimer = null;
      }
    }

    function renderCitations(key) {
      const entries = RESEARCH_CITATIONS[key] || [];
      while (list.firstChild) {
        list.removeChild(list.firstChild);
      }
      entries.forEach((entry) => {
        const link = document.createElement("a");
        link.className = "cite-item";
        link.href = entry.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        const titleEl = document.createElement("span");
        titleEl.className = "cite-item-title";
        titleEl.textContent = entry.title;

        const arrowEl = document.createElement("span");
        arrowEl.className = "cite-item-arrow";
        arrowEl.setAttribute("aria-hidden", "true");
        arrowEl.textContent = "↗";
        titleEl.appendChild(arrowEl);

        const metaEl = document.createElement("span");
        metaEl.className = "cite-item-meta";
        const prefixText = entry.prefix ? entry.prefix + " " : "";
        metaEl.textContent = prefixText + entry.authors + " · " + entry.venue;

        link.appendChild(titleEl);
        link.appendChild(metaEl);
        list.appendChild(link);
      });
      list.scrollTop = 0;
    }

    function positionPopover() {
      if (!activeTrigger || popover.hidden) {
        return;
      }
      const rects = Array.from(activeTrigger.getClientRects()).filter(
        (r) => r.width > 0 && r.height > 0
      );
      const rect = rects[activeRectIndex] || rects[0] || activeTrigger.getBoundingClientRect();

      if (rect.bottom < 0 || rect.top > window.innerHeight || rect.right < 0 || rect.left > window.innerWidth) {
        closePopover();
        return;
      }

      const gap = 9;
      const edgePadY = 10;
      const edgePadX = 12;

      const popRect = popover.getBoundingClientRect();
      const popW = popRect.width || popover.offsetWidth;
      const popH = popRect.height || popover.offsetHeight;

      const spaceAbove = rect.top - edgePadY - gap;
      const spaceBelow = window.innerHeight - rect.bottom - edgePadY - gap;

      let placement = "top";
      let top;
      if (popH <= spaceAbove || spaceAbove >= spaceBelow) {
        placement = "top";
        top = rect.top - popH - gap;
      } else {
        placement = "bottom";
        top = rect.bottom + gap;
      }

      const maxTop = Math.max(edgePadY, window.innerHeight - popH - edgePadY);
      top = clamp(top, edgePadY, maxTop);

      const anchorX = rect.left + rect.width / 2;
      const maxLeft = Math.max(edgePadX, window.innerWidth - popW - edgePadX);
      const left = clamp(anchorX - popW / 2, edgePadX, maxLeft);

      popover.setAttribute("data-placement", placement);
      popover.style.top = Math.round(top) + "px";
      popover.style.left = Math.round(left) + "px";

      const arrowLeft = clamp(anchorX - left, 16, Math.max(16, popW - 16));
      arrow.style.left = Math.round(arrowLeft) + "px";
    }

    function openPopover(trigger, opts) {
      const key = trigger.getAttribute("data-cite");
      if (!key || !RESEARCH_CITATIONS[key]) {
        return;
      }
      cancelClose();
      cancelHide();

      if (activeTrigger && activeTrigger !== trigger) {
        activeTrigger.classList.remove("is-active");
        activeTrigger.setAttribute("aria-expanded", "false");
      }

      const changedTrigger = activeTrigger !== trigger;
      activeTrigger = trigger;
      if (opts && typeof opts.clientX === "number" && typeof opts.clientY === "number") {
        activeRectIndex = findClosestRectIndex(trigger, opts.clientX, opts.clientY);
      } else if (changedTrigger) {
        activeRectIndex = 0;
      }

      if (opts && typeof opts.pin === "boolean") {
        isPinned = opts.pin;
      }

      activeTrigger.classList.add("is-active");
      activeTrigger.setAttribute("aria-expanded", "true");

      if (changedTrigger || popover.hidden) {
        renderCitations(key);
      }

      const wasHidden = popover.hidden;
      popover.hidden = false;
      positionPopover();

      if (wasHidden) {
        void popover.offsetWidth;
      }
      popover.classList.add("is-open");
    }

    function closePopover(returnFocus) {
      cancelClose();
      cancelHide();
      const prevTrigger = activeTrigger;
      if (activeTrigger) {
        activeTrigger.classList.remove("is-active");
        activeTrigger.setAttribute("aria-expanded", "false");
      }
      activeTrigger = null;
      isPinned = false;
      popover.classList.remove("is-open");
      hideTimer = setTimeout(() => {
        if (!activeTrigger) {
          popover.hidden = true;
        }
      }, 130);

      if (returnFocus && prevTrigger) {
        prevTrigger.focus();
      }
    }

    function scheduleClose() {
      cancelClose();
      if (isPinned) {
        return;
      }
      closeTimer = setTimeout(() => {
        if (!isPinned) {
          closePopover(false);
        }
      }, 180);
    }

    triggers.forEach((trigger) => {
      trigger.addEventListener("pointerenter", (e) => {
        if (e.pointerType === "touch") {
          return;
        }
        cancelClose();
        if (!isPinned || activeTrigger === trigger) {
          openPopover(trigger, { clientX: e.clientX, clientY: e.clientY });
        }
      });

      trigger.addEventListener("pointerleave", (e) => {
        if (e.pointerType === "touch") {
          return;
        }
        scheduleClose();
      });

      trigger.addEventListener("click", (e) => {
        e.stopPropagation();
        if (activeTrigger === trigger && isPinned && !popover.hidden) {
          closePopover(false);
        } else {
          openPopover(trigger, {
            clientX: e.detail > 0 ? e.clientX : undefined,
            clientY: e.detail > 0 ? e.clientY : undefined,
            pin: true
          });
        }
      });

      trigger.addEventListener("focus", () => {
        if (!isPinned) {
          openPopover(trigger, { pin: false });
        }
      });

      trigger.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          e.stopPropagation();
          if (activeTrigger === trigger && isPinned && !popover.hidden) {
            closePopover(false);
          } else {
            openPopover(trigger, { pin: true });
          }
        } else if (e.key === "Escape" && activeTrigger) {
          e.preventDefault();
          closePopover(true);
        }
      });
    });

    popover.addEventListener("pointerenter", (e) => {
      if (e.pointerType === "touch") {
        return;
      }
      cancelClose();
    });

    popover.addEventListener("pointerleave", (e) => {
      if (e.pointerType === "touch") {
        return;
      }
      scheduleClose();
    });

    popover.addEventListener("click", (e) => {
      e.stopPropagation();
    });

    document.addEventListener("click", (e) => {
      if (!activeTrigger) {
        return;
      }
      if (!popover.contains(e.target) && !activeTrigger.contains(e.target)) {
        closePopover(false);
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && activeTrigger) {
        const shouldReturnFocus = popover.contains(document.activeElement);
        closePopover(shouldReturnFocus);
      }
    });

    document.addEventListener("focusin", (e) => {
      if (!activeTrigger || isPinned) {
        return;
      }
      const target = e.target;
      const isTrigger = target.classList && target.classList.contains("cite-term");
      if (!isTrigger && !popover.contains(target)) {
        closePopover(false);
      }
    });

    window.addEventListener("scroll", positionPopover, { passive: true });
    window.addEventListener("resize", positionPopover, { passive: true });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initCitationPopovers);
  } else {
    initCitationPopovers();
  }
})();