export type Category = 'ai' | 'rl' | 'robotics' | 'algo' | 'data' | 'tools' | 'apps' | 'course';
export type VisualKind =
  | 'snn' | 'acc' | 'turtle' | 'fin' | 'box' | 'arm' | 'sysmod' | 'dctrl' | 'pylabs' | 'compass' | 'td3' | 'library' | 'hex' | 'uno' | 'hangman'
  | Exclude<Category, 'rl'>;
export type FilterKey = 'all' | Category | 'co';

export interface Project {
  id: string;
  repo: string | null;
  title: string;
  desc: string;
  tags: string[];
  cat: Category;
  visual?: VisualKind;
  image?: 'cv' | 'gng' | 'opt' | 'ros';
  featured?: true;
  coauthor?: true;
  badge?: string;
  course?: string;
  play?: 'hex' | 'uno' | 'hangman';
}

const me = 'TFelbor/';
const co = 'liviacardaccia02/';

type Raw = Omit<Project, 'id'>;

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const build = (rows: Raw[]): Project[] =>
  rows.map((r) => ({ id: r.repo ? r.repo.split('/')[1] : slug(r.title), ...r }));

const FEATURED: Raw[] = [
  { repo: co + 'SNN-vs-ANN', title: 'Spiking vs. artificial networks', desc: 'Research paper, in progress at KTH: hybrid ANN→SNN conversion with fine-tuning against direct surrogate-gradient training, on event-based N-MNIST.', tags: ['Python', 'SpikingJelly', 'PyTorch'], badge: 'Co-author · paper', visual: 'snn', cat: 'ai', coauthor: true },
  { repo: co + 'RL-Adaptive-Cruise-Control-Algorithm-Analysis', title: 'RL adaptive cruise control', desc: 'Q-Learning vs. SARSA vs. SARSA(λ) on a stochastic vehicle-following simulation, with policy heatmaps and KPI logs.', tags: ['Python', 'Tabular RL'], badge: 'Co-author', visual: 'acc', cat: 'rl', coauthor: true, course: 'Polytech Nice-Sophia · Reinforcement Learning' },
  { repo: me + 'turtlebot3-gesture-detection', title: 'TurtleBot3 gesture control', desc: 'R&D project, two semesters: drive a TurtleBot3 with hand gestures. MediaPipe heuristics, then a MobileNetV2 CNN, streamed over Tailscale.', tags: ['Python', 'ROS', 'PyTorch', 'OpenCV'], visual: 'turtle', cat: 'robotics' },
  { repo: me + 'ai-financial-agent', title: 'AI financial agent', desc: 'Multi-agent analysis of equities and crypto: fundamentals, sentiment and risk agents that explain their call.', tags: ['Python', 'LLM agents'], visual: 'fin', cat: 'ai' },
  { repo: me + 'daedal-studio', title: 'Daedal parametric engine', desc: 'Archived codebase of Daedal Studio: a CSG engine accurate to ±0.05 mm, a print pipeline and AI issue→PR agents.', tags: ['Python', 'CSG', 'Apache 2.0'], visual: 'box', cat: 'tools' },
  { repo: me + 'fk-ik-robotic-arm', title: 'Robotic arm FK / IK', desc: 'Forward and inverse kinematics for a 6-DOF Kinova Gen3 using cyclic coordinate descent, with solutions animated in Blender.', tags: ['C++', 'GLM', 'CMake'], visual: 'arm', cat: 'robotics' },
].map((r) => ({ ...r, featured: true as const })) as Raw[];

const INDEX: Raw[] = [
  { repo: me + 'essay-classification-model', title: 'Student vs. LLM essays', desc: 'Classifier that tells human-written essays from LLM-generated ones.', tags: ['Jupyter', 'NLP'], cat: 'ai' },
  { repo: me + 'ai-asset-eval', title: 'AI finance dashboard', desc: 'AI-assisted analysis of stocks, crypto, REITs and ETFs.', tags: ['Python', 'Streamlit'], cat: 'ai' },
  { repo: me + 'embedded-ai', title: 'Embedded AI', desc: 'Gesture classifier deployed to an STM32 microcontroller, plus Growing Neural Gas experiments. Polytech Nice-Sophia.', tags: ['Python', 'Keras', 'STM32'], image: 'gng', cat: 'ai', course: 'Polytech Nice-Sophia · Embedded AI' },
  { repo: me + 'drl-td3', title: 'TD3 from scratch', desc: 'Twin Delayed DDPG for continuous control.', tags: ['Python', 'PyTorch'], visual: 'td3', cat: 'rl' },
  { repo: co + 'Artificial-Neural-Networks-and-Deep-Architectures', title: 'Neural nets & deep architectures', desc: 'KTH lab work: perceptrons to RBMs and deep belief nets.', tags: ['Jupyter'], cat: 'ai', coauthor: true, course: 'KTH · Artificial Neural Networks & Deep Architectures' },
  { repo: me + 'covid19-prediction-hmm', title: 'COVID-19 with HMMs', desc: 'Case-count forecasting with hidden Markov models.', tags: ['Python', 'HMM'], cat: 'ai' },
  { repo: me + 'ai-hedge-fund', title: 'AI hedge fund (fork)', desc: 'Experiments on a multi-agent trading-team framework.', tags: ['Python', 'Fork'], cat: 'ai' },
  { repo: me + 'astar-robotics', title: 'A* robot navigation', desc: 'Path planning and control for a simulated robot.', tags: ['Java'], cat: 'robotics', course: 'Hobart and William Smith' },
  { repo: null, title: '3D machine vision', desc: 'Kinect and ZED stereo calibration, depth estimation and merged RGB-D point clouds of whole rooms.', tags: ['MATLAB', 'Point clouds'], image: 'cv', cat: 'robotics', course: 'Polytech Nice-Sophia · 3D Machine Vision' },
  { repo: me + 'ros-course-lab-solutions', title: 'ROS 2 & Gazebo', desc: 'ROS 2 nodes and a PX100 arm doing pick-and-place in Gazebo.', tags: ['ROS 2', 'Python'], image: 'ros', cat: 'robotics', course: 'Polytech Nice-Sophia · ROS 2 & Gazebo' },
  { repo: null, title: 'Sensor fusion', desc: 'A digital compass from accelerometer and magnetometer data, with quaternion orientation.', tags: ['MATLAB', 'IMU'], visual: 'compass', cat: 'robotics', course: 'Polytech Nice-Sophia · Robotics & Sensor Fusion' },
  { repo: me + 'map-path-finder', title: 'Map path finder', desc: 'Route finding on a road-map graph with Dijkstra and A*.', tags: ['C++'], cat: 'algo', course: 'Polytech Nice-Sophia · Algorithms & OOP in C++' },
  { repo: me + 'timeo', title: 'Timeo', desc: 'Time-based orienteering solver.', tags: ['Java', 'Optimisation'], cat: 'algo', course: 'Hobart and William Smith' },
  { repo: me + 'skio', title: 'Skio', desc: 'Ski-orienteering path optimiser.', tags: ['Java', 'Graphs'], cat: 'algo', course: 'Hobart and William Smith' },
  { repo: me + 'dijkstra', title: 'Dijkstra', desc: 'Shortest paths on weighted graphs.', tags: ['Java'], cat: 'algo', course: 'Hobart and William Smith' },
  { repo: me + 'parser', title: 'Parser generator', desc: 'Parsing-table generator and expression parser.', tags: ['Java', 'Compilers'], cat: 'algo', course: 'Hobart and William Smith' },
  { repo: me + 'act-cli', title: 'Auto-completion tree', desc: 'Trie-based autocomplete as a CLI.', tags: ['Java'], cat: 'algo', course: 'Hobart and William Smith' },
  { repo: me + 'sorting-algs-runtime-analysis', title: 'Sorting runtime analysis', desc: 'Empirical runtimes of classic sorting algorithms.', tags: ['Java'], cat: 'algo', course: 'Hobart and William Smith' },
  { repo: me + 'leetCode-solutions', title: 'LeetCode solutions', desc: 'Selected solutions that run as CLI apps.', tags: ['Python'], cat: 'algo' },
  { repo: me + 'market-motion', title: 'Market motion', desc: 'S&P 500 vs. crypto: volatility and time-series modelling.', tags: ['R'], cat: 'data' },
  { repo: me + 'tcg-dimensions', title: 'TCG dimensions', desc: 'Open dataset of card, sleeve and box dimensions with sources.', tags: ['Dataset', 'CC BY 4.0'], cat: 'data' },
  { repo: me + 'claude-issue-to-pr-template', title: 'Issue → PR pipeline', desc: 'GitHub Actions template where Claude Code turns issues into reviewed PRs.', tags: ['Python', 'CI'], cat: 'tools' },
  { repo: me + 'ai-library', title: 'AI resource library', desc: 'Curated, searchable library of AI resources.', tags: ['TypeScript'], visual: 'library', cat: 'tools' },
  { repo: me + 'hex-ai-cpu', title: 'Hex with AI', desc: 'Hex on a 7×7 board against an AI opponent. Playable right here.', tags: ['Java', 'Game AI'], visual: 'hex', cat: 'apps', play: 'hex', course: 'Hobart and William Smith' },
  { repo: me + 'hangman-networked', title: 'Networked hangman', desc: 'Hangman against a built-in word list, rebuilt for the web.', tags: ['Java', 'Sockets'], visual: 'hangman', cat: 'apps', play: 'hangman', course: 'Hobart and William Smith' },
  { repo: me + 'simple-stock-tracking', title: 'Stock tracker', desc: 'Desktop stock-tracking app.', tags: ['JavaFX'], cat: 'apps', course: 'Hobart and William Smith' },
  { repo: me + 'simple-uno-game', title: 'UNO', desc: 'UNO against a bot, rebuilt for the web with real rules.', tags: ['Java'], visual: 'uno', cat: 'apps', play: 'uno', course: 'Hobart and William Smith' },
  { repo: me + 'portfolio-basic-gui', title: 'JavaFX GUI', desc: 'Basic JavaFX application.', tags: ['JavaFX'], cat: 'apps', course: 'Hobart and William Smith' },
  { repo: me + 'math-stats-course-contents', title: 'Gradient-free optimisation', desc: 'Particle swarm vs. consensus-based optimisation on hard cost landscapes.', tags: ['Python', 'Jupyter'], image: 'opt', cat: 'course', course: 'Polytech Nice-Sophia · Math & Stats' },
  { repo: null, title: 'System modelling', desc: 'Modelling and analysing dynamic system responses.', tags: ['MATLAB'], visual: 'sysmod', cat: 'course', course: 'Polytech Nice-Sophia · System Modelling & Analysis' },
  { repo: null, title: 'Digital control', desc: 'Controller design labs in Simulink: PI and reference-model control of sampled systems.', tags: ['Simulink'], visual: 'dctrl', cat: 'course', course: 'Polytech Nice-Sophia · Digital Control' },
  { repo: me + 'python-course-lab-solutions', title: 'Python labs', desc: 'Graphs, DFS, stacks and OOP. Polytech Nice-Sophia.', tags: ['Python'], visual: 'pylabs', cat: 'course', course: 'Polytech Nice-Sophia · Python' },
];

export const PROJECTS: Project[] = build([...FEATURED, ...INDEX]);

export const FILTERS: { key: FilterKey; label: string }[] = [
  { key: 'all', label: 'All' },
  { key: 'ai', label: 'AI & ML' },
  { key: 'rl', label: 'Reinforcement learning' },
  { key: 'robotics', label: 'Robotics' },
  { key: 'algo', label: 'Algorithms' },
  { key: 'data', label: 'Data' },
  { key: 'tools', label: 'Tools' },
  { key: 'apps', label: 'Apps & games' },
  { key: 'course', label: 'Coursework' },
  { key: 'co', label: 'Co-authored' },
];

export const LANG_COLORS: Record<string, string> = {
  Python: '#3572A5', Java: '#B07219', JavaFX: '#B07219', 'C++': '#F34B7D', Jupyter: '#DA5B0B', R: '#198CE7',
  TypeScript: '#3178C6', MATLAB: '#E16737', Simulink: '#E16737',
};

export function matchesFilter(p: Project, f: FilterKey): boolean {
  if (f === 'all') return true;
  if (f === 'course') return !!p.course;
  if (f === 'co') return !!p.coauthor;
  return p.cat === f;
}

/** The generated-visual kind a card without a photo uses. */
export function visualKindOf(p: Project): VisualKind {
  return p.visual ?? (p.cat === 'rl' ? 'ai' : p.cat);
}

/** Every filter key a project answers to, e.g. `['all', 'robotics', 'course']`. */
export function filterKeysOf(p: Project): FilterKey[] {
  return FILTERS.map((f) => f.key).filter((k) => matchesFilter(p, k));
}
