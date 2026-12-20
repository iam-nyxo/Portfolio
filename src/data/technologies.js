import {
  FaHtml5,
  FaCss3Alt,
  FaReact,
  FaNodeJs,
  FaPhp,
  FaPython,
  FaJava,
  FaGitAlt,
  FaGithub,
  FaCube,
  FaBolt,
} from "react-icons/fa";
import {
  SiJavascript,
  SiTailwindcss,
  SiExpress,
  SiMongodb,
  SiMysql,
  SiThreedotjs,
} from "react-icons/si";
import * as SimpleIcons from "react-icons/si";
import { VscVscode } from "react-icons/vsc";

// ring: which orbit the category sits on (0 = inner, 2 = outer).
// Rings are only for layout. They do not rank skills.
export const categories = [
  { id: "frontend", label: "Frontend", color: "#00c8ff", ring: 2 },
  { id: "backend", label: "Backend", color: "#168bff", ring: 1 },
  { id: "programming", label: "Programming", color: "#a855f7", ring: 0 },
  { id: "creative", label: "3D / Animation", color: "#d8b4fe", ring: 2 },
  { id: "tools", label: "Tools", color: "#e6ecff", ring: 1 },
  { id: "database", label: "Database", color: "#818cf8", ring: 0 },
];

export const technologies = [
  { name: "HTML", category: "frontend", icon: FaHtml5 },
  { name: "CSS", category: "frontend", icon: FaCss3Alt },
  { name: "JavaScript", category: "frontend", icon: SiJavascript },
  { name: "React", category: "frontend", icon: FaReact },
  { name: "Tailwind CSS", category: "frontend", icon: SiTailwindcss },

  { name: "Node.js", category: "backend", icon: FaNodeJs },
  { name: "Express.js", category: "backend", icon: SiExpress },
  { name: "PHP", category: "backend", icon: FaPhp },

  { name: "Python", category: "programming", icon: FaPython },
  { name: "Java", category: "programming", icon: FaJava },

  { name: "Three.js", category: "creative", icon: SiThreedotjs },
  { name: "React Three Fiber", category: "creative", icon: FaCube },
  // Falls back to a bolt icon if this react-icons version has no GreenSock logo
  { name: "GSAP", category: "creative", icon: SimpleIcons.SiGreensock ?? FaBolt },

  { name: "Git", category: "tools", icon: FaGitAlt },
  { name: "GitHub", category: "tools", icon: FaGithub },
  { name: "VS Code", category: "tools", icon: VscVscode },

  { name: "MongoDB", category: "database", icon: SiMongodb },
  { name: "MySQL", category: "database", icon: SiMysql },
];