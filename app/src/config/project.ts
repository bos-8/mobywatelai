export const PROJECT_TEAM = [
  { id: "kacper", name: "mgr inż. Kacper Boś", github: "https://github.com/bos-8", linkedin: "https://www.linkedin.com/in/kacper-boss" },
  { id: "jakub", name: "mgr inż. Jakub Mielcarek", github: "https://github.com/vGiacomov", linkedin: "https://www.linkedin.com/in/mielcarekjakub/" },
  { id: "natalia", name: "Natalia Balicka", github: "https://github.com/balickanatalka", linkedin: "https://www.linkedin.com/in/natalia-balicka" },
] as const;

export type DiagramIcon = "laptop" | "server" | "database" | "cloud" | "gear" | "lock" | "bielki" | "gpu";
export type DiagramTone = "blue" | "purple" | "amber" | "teal" | "cyan";
export const TARGET_ARCHITECTURE = [
  { id: "application", icon: "laptop", tone: "blue" },
  { id: "model", icon: "bielki", tone: "purple", planned: true },
  { id: "tools", icon: "gear", tone: "amber" },
  { id: "mcp", icon: "lock", tone: "teal", planned: true },
  { id: "data", icon: "database", tone: "cyan", planned: true },
] as const;
export const AWS_ARCHITECTURE = [
  { id: "browser", icon: "laptop", tone: "blue" },
  { id: "lightsail", icon: "server", tone: "amber" },
  { id: "harness", icon: "gear", tone: "purple" },
  { id: "model", icon: "cloud", tone: "teal" },
] as const;
export const AWS_SUPPORT = [
  { id: "registry", icon: "server", tone: "blue" },
  { id: "auth", icon: "lock", tone: "purple" },
  { id: "logs", icon: "cloud", tone: "amber" },
] as const;
export const ONPREM_ARCHITECTURE = [
  { id: "browser", icon: "laptop", tone: "blue" },
  { id: "application", icon: "server", tone: "teal" },
  { id: "agent", icon: "gear", tone: "amber" },
  { id: "vllm", icon: "gpu", tone: "purple" },
] as const;
export const ONPREM_DATA = [
  { id: "tools", icon: "gear", tone: "amber" },
  { id: "mcp", icon: "lock", tone: "teal" },
  { id: "data", icon: "database", tone: "cyan" },
] as const;
