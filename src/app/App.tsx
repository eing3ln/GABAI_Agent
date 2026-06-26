import { useState, useMemo, useRef } from "react";
import {
  LayoutDashboard, ClipboardList, BookOpen, Network, AppWindow,
  Key, Brain, BarChart2, FileText, Settings, LogOut, Search, Upload,
  Plus, Pencil, Trash2, X, Award, Users, TrendingUp, MessageSquare,
  FolderOpen, Sparkles, Check, ArrowRight, Bell, GraduationCap,
  CheckCircle2, Clock, AlertCircle, User, Lock, Eye, EyeOff,
  Circle, ChevronRight, BarChart, Shield, Star, ChevronDown,
  Activity, Target, Zap, BookCheck, RefreshCw, ToggleLeft, ToggleRight,
  Download, Edit3
} from "lucide-react";

// ─── Types ──────────────────────────────────────────────────────────────────
type Role = "learner" | "trainer";
type PageStatus = "not-started" | "in-progress" | "done";
type LearnerPage =
  | "dashboard" | "onboarding-checklist" | "house-rules"
  | "org-chart" | "app-intro" | "access-checklist"
  | "knowledge-check" | "quarterly-assessment" | "readiness-report";
type TrainerPage =
  | "dashboard" | "onboarding-checklist" | "content-manager"
  | "assessment-generator" | "quarterly-manager" | "progress-tracker" | "feedback";

interface CheckItem { id: string; text: string; day: number; checked: boolean; }
interface TrainerItem { id: string; text: string; day: number; }
interface ContentItem { id: string; text: string; }

// ─── Data ────────────────────────────────────────────────────────────────────
const ONBOARDING_ITEMS: CheckItem[] = [
  { id: "oc1",  text: "Attend orientation meeting with HR",                  day: 1, checked: false },
  { id: "oc2",  text: "Complete and submit all HR paperwork",                day: 1, checked: false },
  { id: "oc3",  text: "Set up workstation and peripherals",                  day: 1, checked: false },
  { id: "oc4",  text: "Meet team members and direct manager",                day: 1, checked: false },
  { id: "oc5",  text: "Receive system access credentials from IT",           day: 1, checked: false },
  { id: "oc6",  text: "Review the company handbook and culture guide",       day: 1, checked: false },
  { id: "oc7",  text: "Complete software installation checklist",            day: 2, checked: false },
  { id: "oc8",  text: "Attend process overview and workflow session",        day: 2, checked: false },
  { id: "oc9",  text: "Shadow a senior colleague for at least 2 hours",     day: 2, checked: false },
  { id: "oc10", text: "Submit your first daily progress update",             day: 2, checked: false },
  { id: "oc11", text: "Set up local development environment",                day: 2, checked: false },
  { id: "oc12", text: "Review codebase introduction document",               day: 2, checked: false },
  { id: "oc13", text: "Complete your first independent task",                day: 3, checked: false },
  { id: "oc14", text: "Participate in a code review session",                day: 3, checked: false },
  { id: "oc15", text: "Read system architecture documentation",              day: 3, checked: false },
  { id: "oc16", text: "Attend team standup and introduce yourself",          day: 3, checked: false },
  { id: "oc17", text: "Set up monitoring and alerting tools",                day: 3, checked: false },
  { id: "oc18", text: "Review security and compliance policies",             day: 3, checked: false },
  { id: "oc19", text: "Complete first project assignment",                   day: 4, checked: false },
  { id: "oc20", text: "Submit assignment for peer review",                   day: 4, checked: false },
  { id: "oc21", text: "Attend end-of-week feedback session with trainer",   day: 4, checked: false },
  { id: "oc22", text: "Set personal 30-day goals with your manager",        day: 4, checked: false },
  { id: "oc23", text: "Complete mandatory compliance training module",       day: 4, checked: false },
  { id: "oc24", text: "Final check-in and Q&A with your assigned trainer",  day: 4, checked: false },
];

const ACCESS_ITEMS: CheckItem[] = [
  { id: "ac1",  text: "VPN client installed and connection verified",                        day: 1, checked: false },
  { id: "ac2",  text: "Corporate email (Outlook) fully configured",                          day: 1, checked: false },
  { id: "ac3",  text: "Slack workspace joined and channels subscribed",                      day: 1, checked: false },
  { id: "ac4",  text: "GitHub / GitLab account created and SSH keys configured",             day: 1, checked: false },
  { id: "ac5",  text: "Jira project board access granted and tested",                        day: 2, checked: false },
  { id: "ac6",  text: "Confluence wiki access configured",                                   day: 2, checked: false },
  { id: "ac7",  text: "Figma / design tool access (if applicable)",                          day: 2, checked: false },
  { id: "ac8",  text: "Local development environment fully running",                         day: 2, checked: false },
  { id: "ac9",  text: "Staging server SSH access verified",                                  day: 3, checked: false },
  { id: "ac10", text: "Production read-only access requested and approved",                  day: 3, checked: false },
  { id: "ac11", text: "Monitoring dashboard (Grafana / Datadog) access confirmed",           day: 3, checked: false },
  { id: "ac12", text: "Database read-only access verified",                                  day: 3, checked: false },
  { id: "ac13", text: "Two-factor authentication (2FA) enabled on all tools",                day: 4, checked: false },
  { id: "ac14", text: "Password manager vault set up with team secrets",                     day: 4, checked: false },
  { id: "ac15", text: "Backup communication channel (Teams/Zoom) configured",                day: 4, checked: false },
  { id: "ac16", text: "Final access audit completed with IT team",                           day: 4, checked: false },
];

const KC_QUESTIONS = [
  { id: 0, q: "What is the primary purpose of the onboarding checklist?", options: ["Track employee performance metrics", "Ensure new hires complete all required tasks systematically", "Schedule recurring team meetings", "Manage project timelines and deliverables"] },
  { id: 1, q: "When you encounter a blocker during your work, what should be your first step?", options: ["Wait silently and hope it resolves on its own", "Skip the task without notifying anyone", "Communicate the blocker to your team or manager immediately", "Escalate directly to the CEO"] },
  { id: 2, q: "How often are quarterly assessments conducted in the platform?", options: ["Every month", "Every week", "Every 3 months", "Every 6 months"] },
];

const QA_QUESTIONS = [
  { id: 0, q: "Which project management tool is primarily used in our development workflow?", options: ["Trello", "Asana", "Jira", "Monday.com"] },
  { id: 1, q: "What is the standard process before merging a pull request?", options: ["Push directly to main without review", "Create a PR and get at least 2 peer approvals before merging", "Only senior engineers need to review code", "Self-review and self-approval is sufficient"] },
  { id: 2, q: "What is the expected response time for a critical production bug?", options: ["Within 24 hours during business hours only", "Within 1 hour regardless of time", "During the next sprint planning", "No specific SLA is defined"] },
];

const EID_DB: Record<string, { name: string; level: string; role: string; dept: string }> = {
  "EID-001": { name: "Alex Chen",       level: "L7 — Principal Engineer",    role: "Principal Software Engineer", dept: "Engineering" },
  "EID-002": { name: "Maria Santos",    level: "L6 — Staff Engineer",        role: "Staff Software Engineer",     dept: "Engineering" },
  "EID-003": { name: "James Wilson",    level: "L5 — Senior Engineer",       role: "Senior Software Engineer",    dept: "Engineering" },
  "EID-004": { name: "Priya Patel",     level: "L4 — Engineer II",           role: "Software Engineer II",        dept: "Engineering" },
  "EID-005": { name: "Tom Anderson",    level: "L3 — Engineer I",            role: "Software Engineer I",         dept: "Engineering" },
  "EID-006": { name: "Lisa Park",       level: "L8 — Engineering Manager",   role: "Engineering Manager",         dept: "Engineering" },
  "EID-007": { name: "Robert Kim",      level: "L5 — Senior Designer",       role: "Senior Product Designer",     dept: "Design" },
  "EID-008": { name: "Amy Zhang",       level: "L4 — Product Manager",       role: "Product Manager",             dept: "Product" },
};

const HOUSE_RULES = [
  { id: 1, icon: Clock,        rule: "Be punctual to all scheduled meetings and daily standups",                      scenario: "You have a standup at 9 AM but feel you have nothing to report. What do you do?",                   answer: "Attend anyway — standups are for alignment, not just updates. Mention your current task status." },
  { id: 2, icon: MessageSquare,rule: "Communicate proactively when blocked — never stay silent for more than 2 hours", scenario: "You've been stuck on a tricky bug for 3 hours with no progress. What is the right course of action?", answer: "Immediately reach out to your team in Slack, share context, and ask for help or pair programming." },
  { id: 3, icon: BookCheck,    rule: "Follow code review guidelines and provide constructive feedback",               scenario: "You spot a critical bug in a teammate's PR that will break production. How do you handle it?",         answer: "Leave a clear, respectful comment in the PR with explanation and a suggested fix." },
  { id: 4, icon: FileText,     rule: "Maintain clear and complete documentation for all significant work",            scenario: "You solved a tricky infrastructure problem. What should you do before closing the ticket?",           answer: "Write up the root cause, steps to reproduce, and your solution in the ticket or wiki." },
  { id: 5, icon: Shield,       rule: "Respect team working hours and async communication norms",                      scenario: "It is 11 PM and you have a non-urgent question for a teammate. How do you proceed?",                 answer: "Send a message in Slack and mark it as non-urgent — don't expect a reply until next business day." },
];

const LEARNER_NAV = [
  { id: "dashboard",             label: "Dashboard",              icon: LayoutDashboard },
  { id: "onboarding-checklist",  label: "Onboarding Checklist",   icon: ClipboardList   },
  { id: "house-rules",           label: "House Rules",            icon: BookOpen        },
  { id: "org-chart",             label: "Organizational Chart",   icon: Network         },
  { id: "app-intro",             label: "App Introduction",       icon: AppWindow       },
  { id: "access-checklist",      label: "Access Checklist",       icon: Key             },
  { id: "knowledge-check",       label: "Knowledge Check",        icon: Brain           },
  { id: "quarterly-assessment",  label: "Quarterly Assessment",   icon: BarChart2       },
  { id: "readiness-report",      label: "Readiness Report",       icon: FileText        },
];

const TRAINER_NAV = [
  { id: "dashboard",            label: "Dashboard",                icon: LayoutDashboard },
  { id: "onboarding-checklist", label: "Onboarding Checklist",    icon: ClipboardList   },
  { id: "content-manager",      label: "Content Manager",         icon: FolderOpen      },
  { id: "assessment-generator", label: "Assessment Generator",    icon: Sparkles        },
  { id: "quarterly-manager",    label: "Quarterly Assessments",   icon: BarChart2       },
  { id: "progress-tracker",     label: "Learner Progress",        icon: TrendingUp      },
  { id: "feedback",             label: "Feedback",                icon: MessageSquare   },
];

const MOCK_LEARNERS = [
  { name: "John Smith",       progress: 75, kcScore: 90, qaScore: null, status: "On Track",  statusColor: "text-blue-600 bg-blue-50 border-blue-200"   },
  { name: "Jane Doe",         progress: 40, kcScore: null, qaScore: null, status: "At Risk",  statusColor: "text-amber-600 bg-amber-50 border-amber-200"  },
  { name: "Mike Johnson",     progress: 92, kcScore: 90,  qaScore: 90,   status: "Excellent", statusColor: "text-emerald-600 bg-emerald-50 border-emerald-200" },
  { name: "Sarah Williams",   progress: 58, kcScore: 90,  qaScore: null, status: "On Track",  statusColor: "text-blue-600 bg-blue-50 border-blue-200"   },
  { name: "David Brown",      progress: 20, kcScore: null, qaScore: null, status: "Needs Help",statusColor: "text-red-600 bg-red-50 border-red-200"      },
];

// ─── Shared helper components ────────────────────────────────────────────────
function StatusButtons({ status, onChange }: { status: PageStatus; onChange: (s: PageStatus) => void }) {
  const opts: { val: PageStatus; label: string; active: string }[] = [
    { val: "not-started", label: "Not Started", active: "bg-gray-500 text-white border-gray-500" },
    { val: "in-progress", label: "In Progress", active: "bg-amber-500 text-white border-amber-500" },
    { val: "done",        label: "Done",        active: "bg-emerald-500 text-white border-emerald-500" },
  ];
  return (
    <div className="flex gap-2 flex-wrap">
      {opts.map(o => (
        <button key={o.val} onClick={() => onChange(o.val)}
          className={`px-3 py-1 rounded-full text-xs font-semibold border transition-all ${status === o.val ? o.active : "bg-white text-gray-500 border-gray-200 hover:border-gray-300 hover:text-gray-600"}`}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function PageHeader({ title, description, status, onStatusChange }: { title: string; description: string; status: PageStatus; onStatusChange: (s: PageStatus) => void }) {
  return (
    <div className="px-6 pt-6 pb-4 border-b border-border bg-white mb-0">
      <h1 className="text-xl font-bold text-foreground">{title}</h1>
      <p className="text-muted-foreground text-sm mt-1">{description}</p>
      <div className="mt-3"><StatusButtons status={status} onChange={onStatusChange} /></div>
    </div>
  );
}

function DaySection({ day, title, color, items, onToggle }: { day: number; title: string; color: { bg: string; num: string; }; items: CheckItem[]; onToggle: (id: string) => void }) {
  const checked = items.filter(i => i.checked).length;
  return (
    <div className="border border-border rounded-xl overflow-hidden bg-white shadow-sm">
      <div className={`flex items-center justify-between px-4 py-3 ${color.bg}`}>
        <div className="flex items-center gap-2.5">
          <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${color.num}`}>{day}</div>
          <span className="font-semibold text-sm text-foreground">{title}</span>
        </div>
        <span className="text-xs font-medium text-muted-foreground bg-white/60 px-2 py-0.5 rounded-full">{checked}/{items.length}</span>
      </div>
      <div className="divide-y divide-border">
        {items.map(item => (
          <label key={item.id} className="flex items-start gap-3 px-4 py-3 cursor-pointer hover:bg-muted/30 transition-colors group">
            <button type="button" onClick={() => onToggle(item.id)}
              className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 transition-all ${item.checked ? "bg-emerald-500 border-emerald-500" : "border-gray-300 group-hover:border-primary/40"}`}>
              {item.checked && <Check className="w-3 h-3 text-white" />}
            </button>
            <span className={`text-sm leading-relaxed ${item.checked ? "line-through text-muted-foreground" : "text-foreground"}`}>{item.text}</span>
          </label>
        ))}
      </div>
    </div>
  );
}

const DAY_COLORS = [
  { bg: "bg-blue-50",   num: "bg-blue-500"   },
  { bg: "bg-indigo-50", num: "bg-indigo-500" },
  { bg: "bg-violet-50", num: "bg-violet-500" },
  { bg: "bg-purple-50", num: "bg-purple-600" },
];
const DAY_TITLES_OB = ["Day 1 — Orientation & Setup", "Day 2 — Process & Environment", "Day 3 — Independent Work", "Day 4 — Wrap-up & Goals"];
const DAY_TITLES_AC = ["Day 1 — Core Access", "Day 2 — Tools & Dev Env", "Day 3 — Server & DB Access", "Day 4 — Security & Audit"];

function MCQCard({ num, question, options, selected, onSelect, submitted }: { num: number; question: string; options: string[]; selected: number | undefined; onSelect: (i: number) => void; submitted: boolean }) {
  return (
    <div className="bg-white border border-border rounded-xl p-5 shadow-sm">
      <div className="flex items-start gap-3 mb-4">
        <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm font-bold flex-shrink-0 mt-0.5">{num}</div>
        <p className="text-sm font-semibold text-foreground leading-relaxed">{question}</p>
      </div>
      <div className="space-y-2 ml-10">
        {options.map((opt, i) => (
          <button key={i} onClick={() => !submitted && onSelect(i)} disabled={submitted}
            className={`w-full text-left px-4 py-3 rounded-lg text-sm border transition-all ${selected === i ? "bg-primary/10 border-primary text-primary font-medium" : "bg-white border-border text-foreground hover:bg-muted/50 hover:border-primary/30"} ${submitted ? "cursor-not-allowed" : "cursor-pointer"}`}>
            <span className="font-semibold mr-2.5">{String.fromCharCode(65 + i)}.</span>{opt}
          </button>
        ))}
      </div>
    </div>
  );
}

function RightPanel({ progressPct, todos, reminders, backlogs, checkedCount, totalItems }: {
  progressPct: number; todos: CheckItem[]; reminders: string[]; backlogs: CheckItem[]; checkedCount: number; totalItems: number;
}) {
  return (
    <aside className="w-64 flex-shrink-0 bg-white border-l border-border flex flex-col overflow-y-auto scrollbar-none">
      <div className="p-4 border-b border-border">
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-3">Overall Progress</h3>
        <div className="w-full bg-gray-100 rounded-full h-2.5 mb-2">
          <div className="bg-primary h-2.5 rounded-full transition-all duration-700" style={{ width: `${progressPct}%` }} />
        </div>
        <div className="flex justify-between items-center">
          <span className="text-xs text-muted-foreground">{checkedCount} / {totalItems} tasks</span>
          <span className="text-xs font-bold text-primary">{progressPct}%</span>
        </div>
      </div>
      <div className="p-4 border-b border-border">
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-primary" />To-do
        </h3>
        {todos.length === 0 ? (
          <p className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" />All tasks completed!</p>
        ) : (
          <ul className="space-y-2">
            {todos.map(item => (
              <li key={item.id} className="text-xs text-foreground flex items-start gap-1.5">
                <Circle className="w-3 h-3 text-muted-foreground mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">{item.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="p-4 border-b border-border">
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <Bell className="w-3.5 h-3.5 text-amber-500" />Reminders
        </h3>
        {reminders.length === 0 ? (
          <p className="text-xs text-muted-foreground">No pending reminders</p>
        ) : (
          <ul className="space-y-2">
            {reminders.map((r, i) => (
              <li key={i} className="text-xs text-foreground flex items-start gap-1.5">
                <AlertCircle className="w-3 h-3 text-amber-500 mt-0.5 flex-shrink-0" />
                <span className="leading-relaxed">{r}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="p-4">
        <h3 className="text-xs font-bold text-foreground uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-red-500" />Backlogs
        </h3>
        {backlogs.length === 0 ? (
          <p className="text-xs text-emerald-600 flex items-center gap-1"><CheckCircle2 className="w-3.5 h-3.5" />No backlogs — great work!</p>
        ) : (
          <ul className="space-y-2">
            {backlogs.map(item => (
              <li key={item.id} className="text-xs flex items-start gap-1.5">
                <div className="w-3 h-3 rounded border-2 border-red-400 mt-0.5 flex-shrink-0" />
                <span className="text-red-700 leading-relaxed">{item.text}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}

// ─── Home Page ───────────────────────────────────────────────────────────────
function HomePage({ onSelect }: { onSelect: (r: Role) => void }) {
  return (
    <div className="min-h-screen bg-[#1a1d2e] flex items-center justify-center p-6">
      <div className="w-full max-w-2xl">
        <div className="text-center mb-10">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
            <img src="gabai-logo-white.png" alt="GabAI" className="w-8 h-8 rounded-lg object-contain"/>
          </div>
          <h1 className="text-3xl font-bold text-white">GABAI Agent</h1>
          <p className="text-white/50 mt-2 text-sm">AI-Powered Learning & Assessment Platform</p>
        </div>
        <div className="grid grid-cols-2 gap-5">
          {[
            { role: "learner" as Role, icon: User, title: "Learner", desc: "Access your onboarding journey, complete assessments, and track your readiness progress.", color: "from-blue-500 to-indigo-600" },
            { role: "trainer" as Role, icon: Award, title: "Trainer", desc: "Manage content, generate assessments, track learner progress, and provide feedback.", color: "from-violet-500 to-purple-700" },
          ].map(item => {
            const Icon = item.icon;
            return (
              <button key={item.role} onClick={() => onSelect(item.role)}
                className="group bg-white/5 hover:bg-white/10 border border-white/10 hover:border-white/20 rounded-2xl p-7 text-left transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-black/20">
                <div className={`w-12 h-12 bg-gradient-to-br ${item.color} rounded-xl flex items-center justify-center mb-4 shadow-lg`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h2 className="text-white font-bold text-lg mb-2">{item.title}</h2>
                <p className="text-white/50 text-sm leading-relaxed">{item.desc}</p>
                <div className="flex items-center gap-1 mt-4 text-primary text-sm font-semibold">
                  Continue as {item.title} <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ─── Login Page ──────────────────────────────────────────────────────────────
function LoginPage({ role, username, password, showPassword, loginError, onUsernameChange, onPasswordChange, onTogglePassword, onLogin, onBack }: {
  role: Role; username: string; password: string; showPassword: boolean; loginError: string;
  onUsernameChange: (v: string) => void; onPasswordChange: (v: string) => void;
  onTogglePassword: () => void; onLogin: () => void; onBack: () => void;
}) {
  return (
    <div className="min-h-screen bg-[#1a1d2e] flex items-center justify-center p-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-14 h-14 bg-primary rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-primary/30">
               <img src="gabai-logo-white.png" alt="GabAI" className="w-8 h-8 rounded-lg object-contain"/>
          </div>
          <h1 className="text-2xl font-bold text-white">Sign In</h1>
          <p className="text-white/50 text-sm mt-1">Signing in as <span className="text-primary font-semibold capitalize">{role}</span></p>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
          <div>
            <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1.5 block">Username</label>
            <div className="relative">
              <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input value={username} onChange={e => onUsernameChange(e.target.value)}
                placeholder="Enter your username"
                className="w-full bg-white/10 border border-white/10 rounded-xl pl-9 pr-4 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-primary focus:bg-white/15 transition-all" />
            </div>
          </div>
          <div>
            <label className="text-white/70 text-xs font-semibold uppercase tracking-wider mb-1.5 block">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-white/30" />
              <input value={password} onChange={e => onPasswordChange(e.target.value)}
                type={showPassword ? "text" : "password"} placeholder="Enter your password"
                onKeyDown={e => e.key === "Enter" && onLogin()}
                className="w-full bg-white/10 border border-white/10 rounded-xl pl-9 pr-10 py-2.5 text-white placeholder-white/30 text-sm focus:outline-none focus:border-primary focus:bg-white/15 transition-all" />
              <button onClick={onTogglePassword} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60 transition-colors">
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          {loginError && <p className="text-red-400 text-xs">{loginError}</p>}
          <button onClick={onLogin} className="w-full bg-primary hover:bg-primary/90 text-white font-semibold py-2.5 rounded-xl transition-all hover:shadow-lg hover:shadow-primary/30 text-sm mt-2">
            Sign In
          </button>
        </div>
        <button onClick={onBack} className="mt-4 w-full text-white/40 hover:text-white/60 text-sm transition-colors">← Back to role selection</button>
      </div>
    </div>
  );
}

// ─── Learner Layout ──────────────────────────────────────────────────────────
function LearnerLayout({ currentPage, onNavigate, onSignOut, rightPanelProps, children }: {
  currentPage: LearnerPage; onNavigate: (p: LearnerPage) => void; onSignOut: () => void;
  rightPanelProps: any; children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <aside className="w-56 flex-shrink-0 bg-[#1a1d2e] flex flex-col overflow-y-auto scrollbar-none">
        <div className="px-4 py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center flex-shrink-0">
                 <img src="gabai-logo-white.png" alt="GabAI" className="w-8 h-8 rounded-lg object-contain"/>
            </div>
            <div>
              <p className="text-white text-sm font-bold leading-none">GABAI</p>
              <p className="text-white/40 text-[10px] mt-0.5">Learner Portal</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto scrollbar-none">
          {LEARNER_NAV.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button key={item.id} onClick={() => onNavigate(item.id as LearnerPage)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all text-sm ${isActive ? "bg-primary/20 text-primary" : "text-white/60 hover:text-white hover:bg-white/8"}`}>
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate font-medium text-[13px]">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-0.5">
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-white/50 hover:text-white hover:bg-white/8 transition-all text-sm">
            <Settings className="w-4 h-4 flex-shrink-0" /><span className="font-medium text-[13px]">Settings</span>
          </button>
          <button onClick={onSignOut} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-white/50 hover:text-red-400 hover:bg-red-400/10 transition-all text-sm">
            <LogOut className="w-4 h-4 flex-shrink-0" /><span className="font-medium text-[13px]">Sign Out</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 flex overflow-hidden">
        <div className="flex-1 overflow-y-auto scrollbar-none">{children}</div>
        {currentPage !== "dashboard" && <RightPanel {...rightPanelProps} />}
      </main>
    </div>
  );
}

// ─── Trainer Layout ──────────────────────────────────────────────────────────
function TrainerLayout({ currentPage, onNavigate, onSignOut, children }: {
  currentPage: TrainerPage; onNavigate: (p: TrainerPage) => void; onSignOut: () => void; children: React.ReactNode;
}) {
  return (
    <div className="flex h-screen w-full overflow-hidden bg-background">
      <aside className="w-56 flex-shrink-0 bg-[#1a1d2e] flex flex-col overflow-y-auto scrollbar-none">
        <div className="px-4 py-5 border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-violet-600 rounded-lg flex items-center justify-center flex-shrink-0">
              <img src="gabai-logo-white.png" alt="GabAI" className="w-8 h-8 rounded-lg object-contain"/>
            </div>
            <div>
              <p className="text-white text-sm font-bold leading-none">GABAI</p>
              <p className="text-white/40 text-[10px] mt-0.5">Trainer Portal</p>
            </div>
          </div>
        </div>
        <nav className="flex-1 p-3 space-y-0.5">
          {TRAINER_NAV.map(item => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button key={item.id} onClick={() => onNavigate(item.id as TrainerPage)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-left transition-all text-sm ${isActive ? "bg-violet-500/20 text-violet-400" : "text-white/60 hover:text-white hover:bg-white/8"}`}>
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate font-medium text-[13px]">{item.label}</span>
              </button>
            );
          })}
        </nav>
        <div className="p-3 border-t border-white/10 space-y-0.5">
          <button className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-white/50 hover:text-white hover:bg-white/8 transition-all text-sm">
            <Settings className="w-4 h-4 flex-shrink-0" /><span className="font-medium text-[13px]">Settings</span>
          </button>
          <button onClick={onSignOut} className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-white/50 hover:text-red-400 hover:bg-red-400/10 transition-all text-sm">
            <LogOut className="w-4 h-4 flex-shrink-0" /><span className="font-medium text-[13px]">Sign Out</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto scrollbar-none">{children}</main>
    </div>
  );
}

// ─── Learner: Dashboard ──────────────────────────────────────────────────────
function LearnerDashboard({ progressPct, kcSubmitted, qaSubmitted, onNavigate, checkedCount, totalItems }: {
  progressPct: number; kcSubmitted: boolean; qaSubmitted: boolean; onNavigate: (p: LearnerPage) => void; checkedCount: number; totalItems: number;
}) {
  const assessmentsDone = (kcSubmitted ? 1 : 0) + (qaSubmitted ? 1 : 0);
  const assessmentsPct = Math.round((assessmentsDone / 2) * 100);
  const avgScore = assessmentsDone > 0 ? 90 : 0;
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Welcome back! 👋</h1>
        <p className="text-muted-foreground text-sm mt-1">Here is your onboarding progress overview.</p>
      </div>
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          { label: "Onboarding Progress", value: `${progressPct}%`, sub: `${checkedCount}/${totalItems} tasks done`, color: "text-primary", bar: progressPct, barColor: "bg-primary" },
          { label: "Assessments Completed", value: `${assessmentsPct}%`, sub: `${assessmentsDone}/2 assessments`, color: "text-emerald-500", bar: assessmentsPct, barColor: "bg-emerald-500" },
          { label: "Avg. Assessment Score", value: avgScore > 0 ? `${avgScore}%` : "N/A", sub: "Per week average", color: "text-amber-500", bar: avgScore, barColor: "bg-amber-500" },
        ].map((stat, i) => (
          <div key={i} className="bg-white rounded-xl border border-border p-5 shadow-sm">
            <p className="text-xs text-muted-foreground mb-2">{stat.label}</p>
            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
            {stat.bar > 0 && (
              <div className="w-full bg-gray-100 rounded-full h-1.5 my-2">
                <div className={`${stat.barColor} h-1.5 rounded-full transition-all duration-700`} style={{ width: `${stat.bar}%` }} />
              </div>
            )}
            <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
          </div>
        ))}
      </div>
      <h2 className="text-base font-bold text-foreground mb-3">Quick Navigation</h2>
      <div className="grid grid-cols-2 gap-3">
        {LEARNER_NAV.filter(n => n.id !== "dashboard").map(item => {
          const Icon = item.icon;
          return (
            <button key={item.id} onClick={() => onNavigate(item.id as LearnerPage)}
              className="flex items-center gap-3 bg-white rounded-xl border border-border p-4 hover:border-primary/30 hover:bg-primary/5 transition-all text-left group shadow-sm">
              <div className="w-9 h-9 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors flex-shrink-0">
                <Icon className="w-5 h-5 text-primary" />
              </div>
              <span className="text-sm font-semibold text-foreground">{item.label}</span>
              <ChevronRight className="w-4 h-4 text-muted-foreground ml-auto flex-shrink-0" />
            </button>
          );
        })}
      </div>
    </div>
  );
}

// ─── Learner: Onboarding Checklist ───────────────────────────────────────────
function OnboardingChecklistPage({ items, onToggle, pageStatus, onStatusChange }: {
  items: CheckItem[]; onToggle: (id: string) => void; pageStatus: PageStatus; onStatusChange: (s: PageStatus) => void;
}) {
  return (
    <div>
      <PageHeader title="Onboarding Checklist" description="Complete all tasks across your 4-day onboarding journey." status={pageStatus} onStatusChange={onStatusChange} />
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4].map((day, i) => (
          <DaySection key={day} day={day} title={DAY_TITLES_OB[i]} color={DAY_COLORS[i]} items={items.filter(it => it.day === day)} onToggle={onToggle} />
        ))}
      </div>
    </div>
  );
}

// ─── Learner: House Rules ─────────────────────────────────────────────────────
function HouseRulesPage({ pageStatus, onStatusChange }: { pageStatus: PageStatus; onStatusChange: (s: PageStatus) => void }) {
  const [openScenario, setOpenScenario] = useState<number | null>(null);
  return (
    <div>
      <PageHeader title="House Rules" description="Review and understand the team norms and conduct expectations." status={pageStatus} onStatusChange={onStatusChange} />
      <div className="p-6 space-y-4">
        <div className="bg-white rounded-xl border border-border overflow-hidden shadow-sm">
          <div className="px-5 py-3 bg-primary/5 border-b border-border">
            <h2 className="text-sm font-bold text-primary">Team Rules & Standards</h2>
          </div>
          <div className="divide-y divide-border">
            {HOUSE_RULES.map(({ id, icon: Icon, rule, scenario, answer }) => (
              <div key={id} className="px-5 py-4">
                <div className="flex items-start gap-3 mb-2">
                  <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Icon className="w-4 h-4 text-primary" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-semibold text-foreground">{id}. {rule}</p>
                  </div>
                </div>
                <div className="ml-11">
                  <button onClick={() => setOpenScenario(openScenario === id ? null : id)}
                    className="flex items-center gap-1.5 text-xs text-primary font-semibold hover:underline">
                    <Zap className="w-3 h-3" />
                    Mini Scenario
                    <ChevronDown className={`w-3 h-3 transition-transform ${openScenario === id ? "rotate-180" : ""}`} />
                  </button>
                  {openScenario === id && (
                    <div className="mt-2 bg-amber-50 border border-amber-200 rounded-lg p-3 space-y-2">
                      <p className="text-xs font-semibold text-amber-800">📋 Scenario: {scenario}</p>
                      <p className="text-xs text-amber-700"><span className="font-semibold">Best approach: </span>{answer}</p>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Learner: Org Chart ───────────────────────────────────────────────────────
function OrgChartPage({ eidSearch, eidResult, onEidChange, onEidSearch, pageStatus, onStatusChange }: {
  eidSearch: string; eidResult: typeof EID_DB[string] | null | "not-found";
  onEidChange: (v: string) => void; onEidSearch: () => void;
  pageStatus: PageStatus; onStatusChange: (s: PageStatus) => void;
}) {
  return (
    <div>
      <PageHeader title="Organizational Chart" description="Explore the company hierarchy and search for employee information." status={pageStatus} onStatusChange={onStatusChange} />
      <div className="p-6 space-y-5">
        {/* EID Search */}
        <div className="bg-white rounded-xl border border-border p-5 shadow-sm">
          <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><Search className="w-4 h-4 text-primary" />Employee Lookup</h2>
          <div className="flex gap-2">
            <input value={eidSearch} onChange={e => onEidChange(e.target.value)} onKeyDown={e => e.key === "Enter" && onEidSearch()}
              placeholder="Search by EID (e.g. EID-001)"
              className="flex-1 bg-muted border border-border rounded-lg px-3 py-2 text-sm text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            <button onClick={onEidSearch} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors">Search</button>
          </div>
          {eidResult === "not-found" && <p className="text-red-500 text-xs mt-2">No employee found for "{eidSearch}". Try EID-001 through EID-008.</p>}
          {eidResult && eidResult !== "not-found" && (
            <div className="mt-3 bg-primary/5 border border-primary/20 rounded-lg p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-white font-bold text-sm">
                  {eidResult.name.split(" ").map(n => n[0]).join("")}
                </div>
                <div>
                  <p className="font-bold text-foreground text-sm">{eidResult.name}</p>
                  <p className="text-xs text-muted-foreground">{eidResult.role}</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 mt-3">
                <div className="bg-white rounded-lg p-2.5 border border-border">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-0.5">EID</p>
                  <p className="text-xs font-bold text-foreground">{eidSearch.toUpperCase()}</p>
                </div>
                <div className="bg-white rounded-lg p-2.5 border border-border">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-0.5">Career Level</p>
                  <p className="text-xs font-bold text-foreground">{eidResult.level}</p>
                </div>
                <div className="bg-white rounded-lg p-2.5 border border-border">
                  <p className="text-[10px] text-muted-foreground uppercase font-semibold mb-0.5">Department</p>
                  <p className="text-xs font-bold text-foreground">{eidResult.dept}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Org Chart Visual */}
        <div className="bg-white rounded-xl border border-border p-5 shadow-sm overflow-x-auto">
          <h2 className="text-sm font-bold text-foreground mb-4 flex items-center gap-2"><Network className="w-4 h-4 text-primary" />Organization Hierarchy</h2>
          <div className="min-w-[700px]">
            {/* CEO */}
            <div className="flex justify-center mb-1">
              <OrgBox name="Sarah Johnson" role="Chief Executive Officer" level="C-Suite" color="bg-purple-100 border-purple-300 text-purple-800" />
            </div>
            <div className="flex justify-center"><div className="w-px h-6 bg-gray-300" /></div>
            {/* L2 */}
            <div className="flex justify-center gap-16 mb-1">
              {[
                { name: "Michael Chen", role: "Chief Technology Officer", level: "C-Suite", color: "bg-blue-100 border-blue-300 text-blue-800" },
                { name: "Patricia Lee",  role: "Chief Product Officer",    level: "C-Suite", color: "bg-emerald-100 border-emerald-300 text-emerald-800" },
                { name: "David Moore",  role: "Chief Operations Officer",  level: "C-Suite", color: "bg-orange-100 border-orange-300 text-orange-800" },
              ].map((n, i) => <OrgBox key={i} {...n} />)}
            </div>
            <div className="flex justify-start pl-12"><div className="w-px h-6 bg-gray-300" /></div>
            {/* L3 */}
            <div className="flex gap-3 mb-1">
              {[
                { name: "Lisa Park",   role: "Engineering Manager", level: "L8", color: "bg-indigo-100 border-indigo-300 text-indigo-800" },
                { name: "Alex Chen",   role: "Principal Engineer",  level: "L7", color: "bg-sky-100 border-sky-300 text-sky-800" },
                { name: "Maria Santos",role: "Staff Engineer",      level: "L6", color: "bg-sky-100 border-sky-300 text-sky-800" },
                { name: "Robert Kim",  role: "Senior Designer",     level: "L5", color: "bg-cyan-100 border-cyan-300 text-cyan-800" },
              ].map((n, i) => <OrgBox key={i} {...n} small />)}
            </div>
            <div className="flex justify-start pl-4"><div className="w-px h-6 bg-gray-300" /></div>
            {/* L4 */}
            <div className="flex gap-3">
              {[
                { name: "James Wilson", role: "Senior Engineer",  level: "L5", color: "bg-slate-100 border-slate-300 text-slate-800" },
                { name: "Priya Patel",  role: "Engineer II",      level: "L4", color: "bg-slate-100 border-slate-300 text-slate-800" },
                { name: "Tom Anderson", role: "Engineer I",       level: "L3", color: "bg-slate-100 border-slate-300 text-slate-800" },
                { name: "Amy Zhang",    role: "Product Manager",  level: "L4", color: "bg-teal-100 border-teal-300 text-teal-800" },
              ].map((n, i) => <OrgBox key={i} {...n} small />)}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function OrgBox({ name, role, level, color, small = false }: { name: string; role: string; level: string; color: string; small?: boolean }) {
  return (
    <div className={`border rounded-lg p-2.5 text-center ${color} ${small ? "w-36 min-w-[9rem]" : "w-48"}`}>
      <p className={`font-bold ${small ? "text-xs" : "text-sm"}`}>{name}</p>
      <p className={`${small ? "text-[10px]" : "text-xs"} opacity-75 mt-0.5`}>{role}</p>
      <p className={`${small ? "text-[10px]" : "text-xs"} font-semibold mt-0.5`}>{level}</p>
    </div>
  );
}

// ─── Learner: App Introduction ───────────────────────────────────────────────
function AppIntroPage({ pageStatus, onStatusChange, onProceedToKC }: {
  pageStatus: PageStatus; onStatusChange: (s: PageStatus) => void; onProceedToKC: () => void;
}) {
  return (
    <div>
      <PageHeader title="Application Introduction" description="Learn about the AI Ticket Assistant platform and how to navigate it effectively." status={pageStatus} onStatusChange={onStatusChange} />
      <div className="p-6 space-y-4">
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="bg-gradient-to-r from-primary to-violet-600 px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
                <AppWindow className="w-6 h-6 text-white" />
              </div>
              <div>
                <h2 className="text-white font-bold text-base">AI Ticket Assistant v2.0</h2>
                <p className="text-white/70 text-xs">Onboarding & Learning Platform</p>
              </div>
            </div>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <h3 className="text-sm font-bold text-foreground mb-2">What is this platform?</h3>
              <p className="text-sm text-muted-foreground leading-relaxed">The AI Ticket Assistant is an intelligent support platform designed to streamline ticket resolution, automate repetitive workflows, and deliver smart recommendations to support agents. As a new team member, this platform will be your primary workspace for all customer-facing support operations.</p>
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground mb-2">Key Features</h3>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { icon: Zap,         title: "AI-Powered Suggestions", desc: "Get context-aware response suggestions instantly" },
                  { icon: Target,      title: "Smart Routing",          desc: "Tickets are automatically categorized and routed" },
                  { icon: Activity,    title: "Real-time Dashboard",    desc: "Monitor queue health and SLA compliance live" },
                  { icon: BookCheck,   title: "Knowledge Base",         desc: "Integrated KB with instant search across articles" },
                ].map(({ icon: Icon, title, desc }, i) => (
                  <div key={i} className="flex items-start gap-2.5 bg-muted rounded-lg p-3">
                    <div className="w-7 h-7 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-foreground">{title}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground mb-2">Navigation Guide</h3>
              <div className="space-y-2">
                {[
                  { step: "1", text: "Log in using your employee credentials (EID + password)" },
                  { step: "2", text: "Select your queue from the left sidebar — assigned tickets appear here" },
                  { step: "3", text: "Click any ticket to open the detail view with AI suggestions on the right" },
                  { step: "4", text: "Use the KB search at the top to find relevant articles while responding" },
                  { step: "5", text: "Submit your response and close, escalate, or defer the ticket as appropriate" },
                ].map(({ step, text }) => (
                  <div key={step} className="flex items-start gap-2.5">
                    <div className="w-5 h-5 bg-primary rounded-full flex items-center justify-center text-white text-[10px] font-bold flex-shrink-0 mt-0.5">{step}</div>
                    <p className="text-sm text-foreground">{text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <div className="flex justify-end">
          <button onClick={onProceedToKC}
            className="flex items-center gap-2 bg-primary text-white px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-primary/90 transition-all hover:shadow-lg hover:shadow-primary/30">
            Proceed to Knowledge Check <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Learner: Access Checklist ───────────────────────────────────────────────
function AccessChecklistPage({ items, onToggle, pageStatus, onStatusChange }: {
  items: CheckItem[]; onToggle: (id: string) => void; pageStatus: PageStatus; onStatusChange: (s: PageStatus) => void;
}) {
  return (
    <div>
      <PageHeader title="Access Checklist" description="Verify that all required system and tool accesses are set up correctly." status={pageStatus} onStatusChange={onStatusChange} />
      <div className="p-6 space-y-4">
        {[1, 2, 3, 4].map((day, i) => (
          <DaySection key={day} day={day} title={DAY_TITLES_AC[i]} color={DAY_COLORS[i]} items={items.filter(it => it.day === day)} onToggle={onToggle} />
        ))}
      </div>
    </div>
  );
}

// ─── Learner: Knowledge Check ────────────────────────────────────────────────
function KnowledgeCheckPage({ answers, onAnswer, submitted, onSubmit, pageStatus, onStatusChange }: {
  answers: Record<number, number>; onAnswer: (qId: number, opt: number) => void;
  submitted: boolean; onSubmit: () => void; pageStatus: PageStatus; onStatusChange: (s: PageStatus) => void;
}) {
  const allAnswered = KC_QUESTIONS.every(q => answers[q.id] !== undefined);
  return (
    <div>
      <PageHeader title="Knowledge Check" description="Test your understanding with 3 multiple-choice questions." status={pageStatus} onStatusChange={onStatusChange} />
      <div className="p-6 space-y-4">
        {submitted && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-emerald-800">Assessment Completed!</p>
              <p className="text-xs text-emerald-700 mt-0.5">You scored <strong>90%</strong> on this knowledge check. Great work!</p>
            </div>
          </div>
        )}
        {KC_QUESTIONS.map((q, i) => (
          <MCQCard key={q.id} num={i + 1} question={q.q} options={q.options}
            selected={answers[q.id]} onSelect={opt => onAnswer(q.id, opt)} submitted={submitted} />
        ))}
        {!submitted && (
          <div className="flex justify-end">
            <button onClick={onSubmit} disabled={!allAnswered}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${allAnswered ? "bg-primary text-white hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
              <Check className="w-4 h-4" /> Submit Assessment
            </button>
          </div>
        )}
        {!allAnswered && !submitted && <p className="text-xs text-muted-foreground text-right">Answer all 3 questions to submit.</p>}
      </div>
    </div>
  );
}

// ─── Learner: Quarterly Assessment ───────────────────────────────────────────
function QuarterlyAssessmentPage({ answers, onAnswer, submitted, onSubmit, pageStatus, onStatusChange }: {
  answers: Record<number, number>; onAnswer: (qId: number, opt: number) => void;
  submitted: boolean; onSubmit: () => void; pageStatus: PageStatus; onStatusChange: (s: PageStatus) => void;
}) {
  const allAnswered = QA_QUESTIONS.every(q => answers[q.id] !== undefined);
  return (
    <div>
      <PageHeader title="Quarterly Assessment Hub" description="Complete your quarterly assessment to evaluate knowledge growth." status={pageStatus} onStatusChange={onStatusChange} />
      <div className="p-6 space-y-4">
        <div className="bg-white rounded-xl border border-border p-4 shadow-sm flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
            <Star className="w-5 h-5 text-amber-500" />
          </div>
          <div>
            <p className="text-sm font-bold text-foreground">Q2 2025 Assessment</p>
            <p className="text-xs text-muted-foreground">Topic: General Operations &amp; Workflow • Difficulty: Medium</p>
          </div>
          <span className={`ml-auto text-xs font-semibold px-2.5 py-1 rounded-full border ${submitted ? "bg-emerald-50 text-emerald-700 border-emerald-200" : "bg-amber-50 text-amber-700 border-amber-200"}`}>
            {submitted ? "Completed" : "In Progress"}
          </span>
        </div>
        {submitted && (
          <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex items-center gap-3">
            <CheckCircle2 className="w-6 h-6 text-emerald-500 flex-shrink-0" />
            <div>
              <p className="text-sm font-bold text-emerald-800">Quarterly Assessment Completed!</p>
              <p className="text-xs text-emerald-700 mt-0.5">You scored <strong>90%</strong> on this quarter&apos;s assessment. Excellent performance!</p>
            </div>
          </div>
        )}
        {QA_QUESTIONS.map((q, i) => (
          <MCQCard key={q.id} num={i + 1} question={q.q} options={q.options}
            selected={answers[q.id]} onSelect={opt => onAnswer(q.id, opt)} submitted={submitted} />
        ))}
        {!submitted && (
          <div className="flex justify-end">
            <button onClick={onSubmit} disabled={!allAnswered}
              className={`flex items-center gap-2 px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${allAnswered ? "bg-primary text-white hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
              <Check className="w-4 h-4" /> Submit Assessment
            </button>
          </div>
        )}
        {!allAnswered && !submitted && <p className="text-xs text-muted-foreground text-right">Answer all 3 questions to submit.</p>}
      </div>
    </div>
  );
}

// ─── Learner: Readiness Report ───────────────────────────────────────────────
function ReadinessReportPage({ onboardingCheckedCount, totalOnboarding, accessCheckedCount, totalAccess, kcSubmitted, qaSubmitted, trainerName, comment, onTrainerNameChange, onCommentChange, pageStatus, onStatusChange }: {
  onboardingCheckedCount: number; totalOnboarding: number; accessCheckedCount: number; totalAccess: number;
  kcSubmitted: boolean; qaSubmitted: boolean; trainerName: string; comment: string;
  onTrainerNameChange: (v: string) => void; onCommentChange: (v: string) => void;
  pageStatus: PageStatus; onStatusChange: (s: PageStatus) => void;
}) {
  const overallScore = 85;
  const obPct = totalOnboarding > 0 ? Math.round((onboardingCheckedCount / totalOnboarding) * 100) : 0;
  const acPct = totalAccess > 0 ? Math.round((accessCheckedCount / totalAccess) * 100) : 0;
  return (
    <div>
      <PageHeader title="Readiness Report" description="Your comprehensive readiness summary across all onboarding modules." status={pageStatus} onStatusChange={onStatusChange} />
      <div className="p-6 space-y-4">
        {/* Onboarding Checklist Summary */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-blue-50 border-b border-border">
            <h2 className="text-sm font-bold text-blue-800 flex items-center gap-2"><ClipboardList className="w-4 h-4" />Onboarding Checklist Summary</h2>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-2 gap-4 mb-3">
              <div className="bg-muted rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-primary">{onboardingCheckedCount}/{totalOnboarding}</p>
                <p className="text-xs text-muted-foreground mt-1">Onboarding Tasks Completed</p>
              </div>
              <div className="bg-muted rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-indigo-600">{accessCheckedCount}/{totalAccess}</p>
                <p className="text-xs text-muted-foreground mt-1">Access Items Verified</p>
              </div>
            </div>
            <div className="space-y-2">
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-1"><span>Onboarding Tasks</span><span>{obPct}%</span></div>
                <div className="h-2 bg-gray-100 rounded-full"><div className="h-2 bg-primary rounded-full transition-all" style={{ width: `${obPct}%` }} /></div>
              </div>
              <div>
                <div className="flex justify-between text-xs text-muted-foreground mb-1"><span>Access Checklist</span><span>{acPct}%</span></div>
                <div className="h-2 bg-gray-100 rounded-full"><div className="h-2 bg-indigo-500 rounded-full transition-all" style={{ width: `${acPct}%` }} /></div>
              </div>
            </div>
          </div>
        </div>

        {/* Knowledge Check Scores */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3 bg-emerald-50 border-b border-border">
            <h2 className="text-sm font-bold text-emerald-800 flex items-center gap-2"><Brain className="w-4 h-4" />Knowledge Check Scores</h2>
          </div>
          <div className="p-5">
            <div className="grid grid-cols-2 gap-3">
              {[
                { label: "Knowledge Check", submitted: kcSubmitted, score: 90, color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200" },
                { label: "Quarterly Assessment", submitted: qaSubmitted, score: 90, color: "text-blue-600", bg: "bg-blue-50 border-blue-200" },
              ].map(({ label, submitted, score, color, bg }) => (
                <div key={label} className={`border rounded-lg p-4 ${bg}`}>
                  <p className="text-xs font-semibold text-foreground mb-1">{label}</p>
                  {submitted ? (
                    <>
                      <p className={`text-3xl font-bold ${color}`}>{score}%</p>
                      <span className="text-xs text-emerald-700 font-semibold flex items-center gap-1 mt-1"><CheckCircle2 className="w-3 h-3" />Completed</span>
                    </>
                  ) : (
                    <>
                      <p className="text-2xl font-bold text-muted-foreground">N/A</p>
                      <span className="text-xs text-amber-600 font-semibold flex items-center gap-1 mt-1"><Clock className="w-3 h-3" />Not attempted</span>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Overall Score */}
        <div className="bg-white rounded-xl border border-border shadow-sm p-5">
          <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><Award className="w-4 h-4 text-amber-500" />Overall Readiness Score</h2>
          <div className="flex items-center gap-4">
            <div className="w-20 h-20 rounded-full bg-amber-50 border-4 border-amber-400 flex items-center justify-center">
              <span className="text-xl font-bold text-amber-600">{overallScore}%</span>
            </div>
            <div>
              <p className="text-sm font-semibold text-foreground">Very Satisfactory</p>
              <p className="text-xs text-muted-foreground mt-0.5">Based on onboarding completion, knowledge checks, and assessment performance.</p>
              <div className="w-40 h-2 bg-gray-100 rounded-full mt-2">
                <div className="h-2 bg-amber-400 rounded-full" style={{ width: `${overallScore}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Feedback Form */}
        <div className="bg-white rounded-xl border border-border shadow-sm p-5">
          <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><MessageSquare className="w-4 h-4 text-primary" />Feedback to Trainer</h2>
          <div className="space-y-3">
            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">Trainer&apos;s Name</label>
              <input value={trainerName} onChange={e => onTrainerNameChange(e.target.value)}
                placeholder="Enter your trainer's name"
                className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            </div>
            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">Comments</label>
              <textarea value={comment} onChange={e => onCommentChange(e.target.value)}
                placeholder="Share your feedback, suggestions, or any concerns about the onboarding experience..."
                rows={4}
                className="w-full bg-muted border border-border rounded-lg px-3 py-2 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            </div>
            <div className="flex justify-end">
              <button className="bg-primary text-white px-5 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors">Submit Feedback</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Trainer: Dashboard ───────────────────────────────────────────────────────
function TrainerDashboard() {
  const completionPct = 60;
  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-foreground">Trainer Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of learner activity and platform performance.</p>
      </div>
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { label: "Total Learners",       value: "5",   color: "text-primary",     icon: Users,         bg: "bg-primary/10"   },
          { label: "Assessment Completion",value: "60%", color: "text-emerald-600", icon: CheckCircle2,  bg: "bg-emerald-100" },
          { label: "Avg. Score",           value: "90%", color: "text-amber-600",   icon: Star,          bg: "bg-amber-100"   },
          { label: "Pending Reviews",      value: "2",   color: "text-violet-600",  icon: Clock,         bg: "bg-violet-100"  },
        ].map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="bg-white rounded-xl border border-border p-4 shadow-sm">
              <div className={`w-9 h-9 ${s.bg} rounded-lg flex items-center justify-center mb-3`}>
                <Icon className={`w-5 h-5 ${s.color}`} />
              </div>
              <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          );
        })}
      </div>
      <div className="grid grid-cols-3 gap-4">
        {/* Learner Statistics */}
        <div className="col-span-2 bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-border"><h2 className="text-sm font-bold text-foreground">Learner Statistics</h2></div>
          <div className="p-4">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-xs text-muted-foreground uppercase">
                  <th className="text-left pb-2 font-semibold">Learner</th>
                  <th className="text-left pb-2 font-semibold">Progress</th>
                  <th className="text-left pb-2 font-semibold">KC Score</th>
                  <th className="text-left pb-2 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {MOCK_LEARNERS.map((l, i) => (
                  <tr key={i}>
                    <td className="py-2.5 font-medium text-foreground text-xs">{l.name}</td>
                    <td className="py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="w-20 h-1.5 bg-gray-100 rounded-full">
                          <div className="h-1.5 bg-primary rounded-full" style={{ width: `${l.progress}%` }} />
                        </div>
                        <span className="text-xs text-muted-foreground">{l.progress}%</span>
                      </div>
                    </td>
                    <td className="py-2.5 text-xs font-semibold text-foreground">{l.kcScore ? `${l.kcScore}%` : "—"}</td>
                    <td className="py-2.5">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${l.statusColor}`}>{l.status}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        {/* Recent Uploads */}
        <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
          <div className="px-5 py-3 border-b border-border"><h2 className="text-sm font-bold text-foreground">Recent Uploads</h2></div>
          <div className="p-4 space-y-3">
            {[
              { name: "House Rules.docx",       size: "45 KB", date: "Jun 20" },
              { name: "Organizational Chart.pdf",size: "1.2 MB",date: "Jun 18" },
              { name: "RTO Guidelines.docx",     size: "89 KB", date: "Jun 15" },
            ].map((f, i) => (
              <div key={i} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-foreground truncate">{f.name}</p>
                  <p className="text-[10px] text-muted-foreground">{f.size} · {f.date}</p>
                </div>
                <Download className="w-3.5 h-3.5 text-muted-foreground hover:text-primary cursor-pointer transition-colors" />
              </div>
            ))}
          </div>
          <div className="px-4 pb-4">
            <div className="w-full bg-gray-100 rounded-full h-2 mb-1">
              <div className="bg-emerald-500 h-2 rounded-full" style={{ width: `${completionPct}%` }} />
            </div>
            <p className="text-[10px] text-muted-foreground">{completionPct}% assessment completion overall</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Trainer: Onboarding Checklist (CRUD) ────────────────────────────────────
function TrainerChecklistPage({ items, editingItemId, editingItemText, newItemText, newItemDay, onAdd, onDelete, onStartEdit, onSaveEdit, onCancelEdit, onEditTextChange, onNewTextChange, onNewDayChange }: {
  items: TrainerItem[]; editingItemId: string | null; editingItemText: string;
  newItemText: string; newItemDay: number;
  onAdd: () => void; onDelete: (id: string) => void; onStartEdit: (item: TrainerItem) => void;
  onSaveEdit: () => void; onCancelEdit: () => void; onEditTextChange: (v: string) => void;
  onNewTextChange: (v: string) => void; onNewDayChange: (d: number) => void;
}) {
  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-foreground">Onboarding Checklist</h1>
        <p className="text-muted-foreground text-sm mt-1">Create, edit, and manage onboarding tasks for learners.</p>
      </div>
      {/* Add New Item */}
      <div className="bg-white rounded-xl border border-border p-4 mb-5 shadow-sm">
        <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><Plus className="w-4 h-4 text-primary" />Add New Task</h2>
        <div className="flex gap-2">
          <select value={newItemDay} onChange={e => onNewDayChange(Number(e.target.value))}
            className="bg-muted border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary">
            {[1, 2, 3, 4].map(d => <option key={d} value={d}>Day {d}</option>)}
          </select>
          <input value={newItemText} onChange={e => onNewTextChange(e.target.value)}
            onKeyDown={e => e.key === "Enter" && onAdd()}
            placeholder="Enter task description..."
            className="flex-1 bg-muted border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
          <button onClick={onAdd} className="bg-primary text-white px-4 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors flex items-center gap-1.5">
            <Plus className="w-4 h-4" />Add
          </button>
        </div>
      </div>
      {/* Items by day */}
      <div className="space-y-4">
        {[1, 2, 3, 4].map((day, di) => {
          const dayItems = items.filter(it => it.day === day);
          return (
            <div key={day} className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
              <div className={`flex items-center justify-between px-4 py-3 ${DAY_COLORS[di].bg}`}>
                <div className="flex items-center gap-2">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white ${DAY_COLORS[di].num}`}>{day}</div>
                  <span className="font-semibold text-sm text-foreground">{DAY_TITLES_OB[di]}</span>
                </div>
                <span className="text-xs text-muted-foreground bg-white/60 px-2 py-0.5 rounded-full">{dayItems.length} tasks</span>
              </div>
              <div className="divide-y divide-border">
                {dayItems.length === 0 && <p className="px-4 py-3 text-sm text-muted-foreground italic">No tasks for this day.</p>}
                {dayItems.map(item => (
                  <div key={item.id} className="flex items-center gap-3 px-4 py-3">
                    {editingItemId === item.id ? (
                      <>
                        <input value={editingItemText} onChange={e => onEditTextChange(e.target.value)}
                          onKeyDown={e => { if (e.key === "Enter") onSaveEdit(); if (e.key === "Escape") onCancelEdit(); }}
                          className="flex-1 bg-muted border border-primary rounded-lg px-3 py-1.5 text-sm focus:outline-none" autoFocus />
                        <button onClick={onSaveEdit} className="text-emerald-600 hover:text-emerald-700 p-1.5 rounded-lg hover:bg-emerald-50 transition-colors"><Check className="w-4 h-4" /></button>
                        <button onClick={onCancelEdit} className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg hover:bg-gray-50 transition-colors"><X className="w-4 h-4" /></button>
                      </>
                    ) : (
                      <>
                        <span className="flex-1 text-sm text-foreground">{item.text}</span>
                        <button onClick={() => onStartEdit(item)} className="text-muted-foreground hover:text-primary p-1.5 rounded-lg hover:bg-primary/10 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                        <button onClick={() => onDelete(item.id)} className="text-muted-foreground hover:text-red-500 p-1.5 rounded-lg hover:bg-red-50 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Trainer: Content Manager ─────────────────────────────────────────────────
function ContentManagerPage({ activeTab, onTabChange, items, onItemsChange }: {
  activeTab: "house-rules" | "org-chart" | "app-intro"; onTabChange: (t: "house-rules" | "org-chart" | "app-intro") => void;
  items: { "house-rules": ContentItem[]; "org-chart": ContentItem[]; "app-intro": ContentItem[] };
  onItemsChange: (next: typeof items) => void;
}) {
  const [newText, setNewText] = useState("");
  const [editId, setEditId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const tabs: { id: "house-rules" | "org-chart" | "app-intro"; label: string; icon: any }[] = [
    { id: "house-rules", label: "House Rules",          icon: BookOpen    },
    { id: "org-chart",   label: "Org Chart",            icon: Network     },
    { id: "app-intro",   label: "App Introduction",     icon: AppWindow   },
  ];
  const currentItems = items[activeTab];
  const addItem = () => {
    if (!newText.trim()) return;
    onItemsChange({ ...items, [activeTab]: [...currentItems, { id: String(Date.now()), text: newText.trim() }] });
    setNewText("");
  };
  const deleteItem = (id: string) => onItemsChange({ ...items, [activeTab]: currentItems.filter(i => i.id !== id) });
  const saveEdit = () => {
    onItemsChange({ ...items, [activeTab]: currentItems.map(i => i.id === editId ? { ...i, text: editText } : i) });
    setEditId(null);
  };
  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-foreground">Content Manager</h1>
        <p className="text-muted-foreground text-sm mt-1">Manage content for each onboarding module.</p>
      </div>
      <div className="flex gap-2 mb-5">
        {tabs.map(tab => {
          const Icon = tab.icon;
          return (
            <button key={tab.id} onClick={() => onTabChange(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all ${activeTab === tab.id ? "bg-primary text-white" : "bg-white text-foreground border border-border hover:border-primary/30"}`}>
              <Icon className="w-4 h-4" />{tab.label}
            </button>
          );
        })}
      </div>
      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
        <div className="px-5 py-3 border-b border-border bg-muted/50 flex items-center justify-between">
          <h2 className="text-sm font-bold text-foreground capitalize">{tabs.find(t => t.id === activeTab)?.label}</h2>
          <span className="text-xs text-muted-foreground">{currentItems.length} items</span>
        </div>
        <div className="p-4">
          <div className="flex gap-2 mb-4">
            <input value={newText} onChange={e => setNewText(e.target.value)} onKeyDown={e => e.key === "Enter" && addItem()}
              placeholder="Add new content item..."
              className="flex-1 bg-muted border border-border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
            <button onClick={addItem} className="bg-primary text-white px-3 py-2 rounded-lg text-sm font-semibold hover:bg-primary/90 transition-colors flex items-center gap-1"><Plus className="w-4 h-4" />Add</button>
          </div>
          <div className="space-y-2">
            {currentItems.length === 0 && <p className="text-sm text-muted-foreground italic text-center py-4">No items yet. Add one above.</p>}
            {currentItems.map(item => (
              <div key={item.id} className="flex items-center gap-2 bg-muted rounded-lg px-3 py-2.5">
                {editId === item.id ? (
                  <>
                    <input value={editText} onChange={e => setEditText(e.target.value)}
                      onKeyDown={e => { if (e.key === "Enter") saveEdit(); if (e.key === "Escape") setEditId(null); }}
                      className="flex-1 bg-white border border-primary rounded-lg px-2 py-1 text-sm focus:outline-none" autoFocus />
                    <button onClick={saveEdit} className="text-emerald-600 hover:text-emerald-700 p-1"><Check className="w-4 h-4" /></button>
                    <button onClick={() => setEditId(null)} className="text-gray-400 hover:text-gray-600 p-1"><X className="w-4 h-4" /></button>
                  </>
                ) : (
                  <>
                    <span className="flex-1 text-sm text-foreground">{item.text}</span>
                    <button onClick={() => { setEditId(item.id); setEditText(item.text); }} className="text-muted-foreground hover:text-primary p-1 transition-colors"><Pencil className="w-3.5 h-3.5" /></button>
                    <button onClick={() => deleteItem(item.id)} className="text-muted-foreground hover:text-red-500 p-1 transition-colors"><Trash2 className="w-3.5 h-3.5" /></button>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Trainer: Assessment Generator ────────────────────────────────────────────
function AssessmentGeneratorPage({ uploadedFileName, extractedText, generatedQuestions, onFileUpload, onGenerate, onReset }: {
  uploadedFileName: string; extractedText: string; generatedQuestions: boolean;
  onFileUpload: (name: string) => void; onGenerate: () => void; onReset: () => void;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) onFileUpload(f.name);
  };
  const GEN_QUESTIONS = [
    { q: "According to the document, what is the primary goal of the code review process?", options: ["Speed up deployment", "Ensure code quality and share knowledge", "Replace automated testing", "Reduce team meetings"] },
    { q: "What should a developer do first when an incident occurs in production?", options: ["Fix the bug immediately", "Notify the team and escalate to on-call", "Rollback all recent deployments", "Wait for the team lead to respond"] },
    { q: "Which communication channel is designated for critical alerts as per the document?", options: ["Email threads", "Jira comments", "#incidents Slack channel", "Weekly standup"] },
  ];
  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-foreground">Learner Assessment Generator</h1>
        <p className="text-muted-foreground text-sm mt-1">Upload a document and use AI to generate assessment questions for learners.</p>
      </div>
      <div className="space-y-4">
        {/* Upload */}
        <div className="bg-white rounded-xl border border-border shadow-sm p-5">
          <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><Upload className="w-4 h-4 text-primary" />Upload Document</h2>
          <input ref={fileRef} type="file" accept=".pdf,.docx" onChange={handleFile} className="hidden" />
          {!uploadedFileName ? (
            <button onClick={() => fileRef.current?.click()}
              className="w-full border-2 border-dashed border-border hover:border-primary/50 rounded-xl p-8 flex flex-col items-center gap-2 transition-colors group">
              <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                <Upload className="w-6 h-6 text-primary" />
              </div>
              <p className="text-sm font-semibold text-foreground">Click to upload PDF or DOCX</p>
              <p className="text-xs text-muted-foreground">Maximum file size: 10MB</p>
            </button>
          ) : (
            <div className="flex items-center gap-3 bg-primary/5 border border-primary/20 rounded-xl p-4">
              <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center"><FileText className="w-5 h-5 text-primary" /></div>
              <div className="flex-1">
                <p className="text-sm font-semibold text-foreground">{uploadedFileName}</p>
                <p className="text-xs text-emerald-600 font-semibold flex items-center gap-1 mt-0.5"><CheckCircle2 className="w-3 h-3" />Uploaded successfully</p>
              </div>
              <button onClick={onReset} className="text-muted-foreground hover:text-red-500 transition-colors"><X className="w-4 h-4" /></button>
            </div>
          )}
        </div>

        {/* Extracted Text Preview */}
        {extractedText && (
          <div className="bg-white rounded-xl border border-border shadow-sm p-5">
            <h2 className="text-sm font-bold text-foreground mb-3 flex items-center gap-2"><FileText className="w-4 h-4 text-primary" />Extracted Text Preview</h2>
            <div className="bg-muted rounded-lg p-3 text-xs text-foreground font-mono leading-relaxed max-h-32 overflow-y-auto scrollbar-none whitespace-pre-wrap">{extractedText}</div>
            {!generatedQuestions && (
              <div className="flex justify-end mt-3">
                <button onClick={onGenerate}
                  className="flex items-center gap-2 bg-gradient-to-r from-violet-600 to-primary text-white px-5 py-2.5 rounded-xl font-semibold text-sm hover:opacity-90 transition-opacity shadow-md shadow-primary/20">
                  <Sparkles className="w-4 h-4" />Generate Questions with AI
                </button>
              </div>
            )}
          </div>
        )}

        {/* Generated Questions */}
        {generatedQuestions && (
          <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden">
            <div className="px-5 py-3 border-b border-border bg-gradient-to-r from-violet-50 to-primary/5">
              <h2 className="text-sm font-bold text-foreground flex items-center gap-2"><Sparkles className="w-4 h-4 text-violet-600" />AI-Generated Questions</h2>
              <p className="text-xs text-muted-foreground mt-0.5">These questions have been added to the Knowledge Check page for learners.</p>
            </div>
            <div className="p-5 space-y-4">
              {GEN_QUESTIONS.map((q, i) => (
                <div key={i} className="bg-muted rounded-xl p-4">
                  <p className="text-sm font-semibold text-foreground mb-2">{i + 1}. {q.q}</p>
                  <div className="grid grid-cols-2 gap-1.5">
                    {q.options.map((opt, j) => (
                      <div key={j} className="bg-white border border-border rounded-lg px-3 py-2 text-xs text-foreground">
                        <span className="font-semibold mr-1">{String.fromCharCode(65 + j)}.</span>{opt}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ─── Trainer: Quarterly Assessment Manager ────────────────────────────────────
function QuarterlyManagerPage({ enabled, topic, difficulty, onEnabledChange, onTopicChange, onDifficultyChange }: {
  enabled: boolean; topic: string; difficulty: string;
  onEnabledChange: (v: boolean) => void; onTopicChange: (v: string) => void; onDifficultyChange: (v: string) => void;
}) {
  const topics = ["General Knowledge", "Technical Skills", "Process & Workflow", "Communication", "Security & Compliance"];
  const difficulties = ["Easy", "Medium", "Hard", "Expert"];
  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-foreground">Quarterly Assessment Manager</h1>
        <p className="text-muted-foreground text-sm mt-1">Configure and manage quarterly assessments for learners.</p>
      </div>
      <div className="space-y-4">
        <div className="bg-white rounded-xl border border-border shadow-sm p-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-foreground">Q2 2025 Assessment</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Toggle to enable or disable this assessment for learners.</p>
            </div>
            <button onClick={() => onEnabledChange(!enabled)} className="flex items-center gap-2 transition-all">
              {enabled
                ? <><ToggleRight className="w-8 h-8 text-emerald-500" /><span className="text-xs font-semibold text-emerald-600">Enabled</span></>
                : <><ToggleLeft className="w-8 h-8 text-gray-400" /><span className="text-xs font-semibold text-muted-foreground">Disabled</span></>
              }
            </button>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-border shadow-sm p-5 space-y-4">
          <h2 className="text-sm font-bold text-foreground">Configuration</h2>
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Topic</label>
            <div className="flex flex-wrap gap-2">
              {topics.map(t => (
                <button key={t} onClick={() => onTopicChange(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${topic === t ? "bg-primary text-white border-primary" : "bg-white text-foreground border-border hover:border-primary/40"}`}>
                  {t}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Difficulty Level</label>
            <div className="flex gap-2">
              {difficulties.map(d => (
                <button key={d} onClick={() => onDifficultyChange(d)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold border transition-all ${difficulty === d
                    ? d === "Easy" ? "bg-emerald-500 text-white border-emerald-500"
                      : d === "Medium" ? "bg-amber-500 text-white border-amber-500"
                      : d === "Hard" ? "bg-orange-500 text-white border-orange-500"
                      : "bg-red-500 text-white border-red-500"
                    : "bg-white text-foreground border-border hover:border-primary/40"}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="bg-muted rounded-lg p-3">
            <p className="text-xs text-muted-foreground">Current configuration: <strong className="text-foreground">{topic}</strong> · <strong className="text-foreground">{difficulty}</strong> · {enabled ? <span className="text-emerald-600 font-semibold">Active</span> : <span className="text-red-500 font-semibold">Inactive</span>}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Trainer: Learner Progress Tracker ────────────────────────────────────────
function ProgressTrackerPage() {
  const [selected, setSelected] = useState<number | null>(null);
  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-foreground">Learner Progress Tracker</h1>
        <p className="text-muted-foreground text-sm mt-1">Monitor individual learner progress and readiness levels.</p>
      </div>
      <div className="bg-white rounded-xl border border-border shadow-sm overflow-hidden mb-4">
        <div className="px-5 py-3 border-b border-border"><h2 className="text-sm font-bold text-foreground">All Learners</h2></div>
        <div className="divide-y divide-border">
          {MOCK_LEARNERS.map((l, i) => (
            <button key={i} onClick={() => setSelected(selected === i ? null : i)}
              className="w-full flex items-center gap-4 px-5 py-3.5 hover:bg-muted/30 transition-colors text-left">
              <div className="w-9 h-9 bg-primary/10 rounded-full flex items-center justify-center text-primary font-bold text-sm flex-shrink-0">
                {l.name.split(" ").map(n => n[0]).join("")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-semibold text-foreground">{l.name}</p>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border flex-shrink-0 ${l.statusColor}`}>{l.status}</span>
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <div className="flex-1 h-1.5 bg-gray-100 rounded-full">
                    <div className="h-1.5 bg-primary rounded-full" style={{ width: `${l.progress}%` }} />
                  </div>
                  <span className="text-[10px] text-muted-foreground flex-shrink-0">{l.progress}%</span>
                </div>
              </div>
              <ChevronRight className={`w-4 h-4 text-muted-foreground transition-transform flex-shrink-0 ${selected === i ? "rotate-90" : ""}`} />
            </button>
          ))}
        </div>
      </div>
      {selected !== null && (
        <div className="bg-white rounded-xl border border-border shadow-sm p-5">
          <h2 className="text-sm font-bold text-foreground mb-4">{MOCK_LEARNERS[selected].name} — Detailed View</h2>
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Onboarding Progress", value: `${MOCK_LEARNERS[selected].progress}%`, color: "text-primary" },
              { label: "Knowledge Check",     value: MOCK_LEARNERS[selected].kcScore ? `${MOCK_LEARNERS[selected].kcScore}%` : "Not taken", color: "text-emerald-600" },
              { label: "Quarterly Assessment",value: MOCK_LEARNERS[selected].qaScore ? `${MOCK_LEARNERS[selected].qaScore}%` : "Not taken", color: "text-amber-600" },
            ].map((s, i) => (
              <div key={i} className="bg-muted rounded-lg p-3 text-center">
                <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Trainer: Feedback ─────────────────────────────────────────────────────────
function TrainerFeedbackPage({ learnerName, comment, status, submitted, onLearnerNameChange, onCommentChange, onStatusChange, onSubmit, onReset }: {
  learnerName: string; comment: string; status: string; submitted: boolean;
  onLearnerNameChange: (v: string) => void; onCommentChange: (v: string) => void;
  onStatusChange: (v: string) => void; onSubmit: () => void; onReset: () => void;
}) {
  const statuses = ["Not Satisfactory", "Satisfactory", "Very Satisfactory", "Excellent"];
  const statusColors: Record<string, string> = {
    "Not Satisfactory": "bg-red-500 text-white border-red-500",
    "Satisfactory":      "bg-blue-500 text-white border-blue-500",
    "Very Satisfactory": "bg-emerald-500 text-white border-emerald-500",
    "Excellent":         "bg-amber-500 text-white border-amber-500",
  };
  return (
    <div className="p-6">
      <div className="mb-5">
        <h1 className="text-xl font-bold text-foreground">Learner Feedback</h1>
        <p className="text-muted-foreground text-sm mt-1">Provide structured feedback for your learner&apos;s onboarding performance.</p>
      </div>
      {submitted ? (
        <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-6 text-center">
          <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto mb-3" />
          <h2 className="text-base font-bold text-emerald-800 mb-1">Feedback Submitted!</h2>
          <p className="text-sm text-emerald-700 mb-4">Feedback for <strong>{learnerName}</strong> has been recorded with status <strong>{status}</strong>.</p>
          <button onClick={onReset} className="flex items-center gap-2 bg-white border border-emerald-300 text-emerald-700 px-4 py-2 rounded-lg text-sm font-semibold hover:bg-emerald-50 transition-colors mx-auto">
            <RefreshCw className="w-4 h-4" />Submit Another
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-xl border border-border shadow-sm p-5 space-y-4">
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Learner&apos;s Name</label>
            <input value={learnerName} onChange={e => onLearnerNameChange(e.target.value)} placeholder="Enter learner's full name"
              className="w-full bg-muted border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Overall Status</label>
            <div className="flex flex-wrap gap-2">
              {statuses.map(s => (
                <button key={s} onClick={() => onStatusChange(s)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${status === s ? statusColors[s] : "bg-white text-foreground border-border hover:border-primary/40"}`}>
                  {s}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground mb-1.5 block">Comments</label>
            <textarea value={comment} onChange={e => onCommentChange(e.target.value)}
              placeholder="Describe the learner's performance, areas of improvement, and strengths during the onboarding period..."
              rows={5} className="w-full bg-muted border border-border rounded-lg px-3 py-2.5 text-sm resize-y focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all" />
          </div>
          <div className="flex justify-end">
            <button onClick={onSubmit} disabled={!learnerName.trim() || !comment.trim()}
              className={`px-6 py-2.5 rounded-xl font-semibold text-sm transition-all ${learnerName.trim() && comment.trim() ? "bg-primary text-white hover:bg-primary/90 hover:shadow-lg hover:shadow-primary/30" : "bg-gray-200 text-gray-400 cursor-not-allowed"}`}>
              Submit Feedback
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [role, setRole]           = useState<Role | null>(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [learnerPage, setLearnerPage] = useState<LearnerPage>("dashboard");
  const [trainerPage, setTrainerPage] = useState<TrainerPage>("dashboard");
  const [username, setUsername]   = useState("");
  const [password, setPassword]   = useState("");
  const [showPw, setShowPw]       = useState(false);
  const [loginError, setLoginError] = useState("");

  const [onboardingItems, setOnboardingItems] = useState<CheckItem[]>(ONBOARDING_ITEMS);
  const [accessItems, setAccessItems]         = useState<CheckItem[]>(ACCESS_ITEMS);
  const [pageStatuses, setPageStatuses]       = useState<Record<string, PageStatus>>({
    "onboarding-checklist": "not-started", "house-rules": "not-started",
    "org-chart": "not-started", "app-intro": "not-started",
    "access-checklist": "not-started", "knowledge-check": "not-started",
    "quarterly-assessment": "not-started", "readiness-report": "not-started",
  });

  const [kcAnswers, setKcAnswers]   = useState<Record<number, number>>({});
  const [kcSubmitted, setKcSubmitted] = useState(false);
  const [qaAnswers, setQaAnswers]   = useState<Record<number, number>>({});
  const [qaSubmitted, setQaSubmitted] = useState(false);
  const [eidSearch, setEidSearch]   = useState("");
  const [eidResult, setEidResult]   = useState<typeof EID_DB[string] | null | "not-found">(null);
  const [rfTrainerName, setRfTrainerName] = useState("");
  const [rfComment, setRfComment]   = useState("");

  const [trainerChecklist, setTrainerChecklist] = useState<TrainerItem[]>(ONBOARDING_ITEMS.map(i => ({ id: i.id, text: i.text, day: i.day })));
  const [editingItemId, setEditingItemId]   = useState<string | null>(null);
  const [editingItemText, setEditingItemText] = useState("");
  const [newItemText, setNewItemText]       = useState("");
  const [newItemDay, setNewItemDay]         = useState(1);
  const [contentTab, setContentTab]         = useState<"house-rules" | "org-chart" | "app-intro">("house-rules");
  const [contentItems, setContentItems]     = useState({
    "house-rules": HOUSE_RULES.map(h => ({ id: String(h.id), text: h.rule })),
    "org-chart":   [{ id: "1", text: "Org chart last updated: June 2025" }],
    "app-intro":   [{ id: "1", text: "AI Ticket Assistant v2.0 — Onboarding Platform" }],
  });
  const [uploadedFileName, setUploadedFileName] = useState("");
  const [extractedText, setExtractedText]       = useState("");
  const [generatedQuestions, setGeneratedQuestions] = useState(false);
  const [qaEnabled, setQaEnabled]     = useState(true);
  const [qaTopic, setQaTopic]         = useState("General Knowledge");
  const [qaDifficulty, setQaDifficulty] = useState("Medium");
  const [trainerFL, setTrainerFL]     = useState("");
  const [trainerFC, setTrainerFC]     = useState("");
  const [trainerFS, setTrainerFS]     = useState("Satisfactory");
  const [trainerFSub, setTrainerFSub] = useState(false);

  const totalItems    = onboardingItems.length + accessItems.length;
  const checkedCount  = onboardingItems.filter(i => i.checked).length + accessItems.filter(i => i.checked).length;
  const progressPct   = totalItems > 0 ? Math.round((checkedCount / totalItems) * 100) : 0;
  const obChecked     = onboardingItems.filter(i => i.checked).length;
  const acChecked     = accessItems.filter(i => i.checked).length;

  const pendingTodos  = useMemo(() => onboardingItems.filter(i => !i.checked).slice(0, 4), [onboardingItems]);
  const reminders     = useMemo(() => {
    const r: string[] = [];
    if (!kcSubmitted) r.push("Complete the Knowledge Check assessment");
    if (!qaSubmitted) r.push("Take the Quarterly Assessment");
    if (obChecked < onboardingItems.length) r.push("Finish remaining onboarding tasks");
    if (acChecked < accessItems.length)     r.push("Set up all required system accesses");
    return r.slice(0, 3);
  }, [kcSubmitted, qaSubmitted, obChecked, acChecked, onboardingItems.length, accessItems.length]);
  const backlogs = useMemo(() => onboardingItems.filter(i => i.day <= 2 && !i.checked).slice(0, 3), [onboardingItems]);

  const setPageStatus = (page: string, s: PageStatus) => setPageStatuses(prev => ({ ...prev, [page]: s }));

  const handleLogin = () => {
    if (username.trim() && password.trim()) { setIsLoggedIn(true); setLoginError(""); }
    else setLoginError("Please enter your username and password.");
  };

  const addTrainerItem = () => {
    if (!newItemText.trim()) return;
    setTrainerChecklist(prev => [...prev, { id: `tc${Date.now()}`, text: newItemText.trim(), day: newItemDay }]);
    setNewItemText("");
  };

  if (!role)       return <HomePage onSelect={setRole} />;
  if (!isLoggedIn) return (
    <LoginPage role={role} username={username} password={password} showPassword={showPw}
      loginError={loginError} onUsernameChange={setUsername} onPasswordChange={setPassword}
      onTogglePassword={() => setShowPw(p => !p)} onLogin={handleLogin}
      onBack={() => setRole(null)} />
  );

  const rpProps = { progressPct, todos: pendingTodos, reminders, backlogs, checkedCount, totalItems };

  if (role === "learner") {
    return (
      <LearnerLayout currentPage={learnerPage} onNavigate={setLearnerPage}
        onSignOut={() => { setRole(null); setIsLoggedIn(false); }} rightPanelProps={rpProps}>
        {learnerPage === "dashboard" && <LearnerDashboard progressPct={progressPct} kcSubmitted={kcSubmitted} qaSubmitted={qaSubmitted} onNavigate={setLearnerPage} checkedCount={checkedCount} totalItems={totalItems} />}
        {learnerPage === "onboarding-checklist" && <OnboardingChecklistPage items={onboardingItems} onToggle={id => setOnboardingItems(p => p.map(i => i.id === id ? { ...i, checked: !i.checked } : i))} pageStatus={pageStatuses["onboarding-checklist"]} onStatusChange={s => setPageStatus("onboarding-checklist", s)} />}
        {learnerPage === "house-rules"          && <HouseRulesPage pageStatus={pageStatuses["house-rules"]} onStatusChange={s => setPageStatus("house-rules", s)} />}
        {learnerPage === "org-chart"            && <OrgChartPage eidSearch={eidSearch} eidResult={eidResult} onEidChange={setEidSearch} onEidSearch={() => { const k = eidSearch.trim().toUpperCase(); setEidResult(EID_DB[k] ?? "not-found"); }} pageStatus={pageStatuses["org-chart"]} onStatusChange={s => setPageStatus("org-chart", s)} />}
        {learnerPage === "app-intro"            && <AppIntroPage pageStatus={pageStatuses["app-intro"]} onStatusChange={s => setPageStatus("app-intro", s)} onProceedToKC={() => setLearnerPage("knowledge-check")} />}
        {learnerPage === "access-checklist"     && <AccessChecklistPage items={accessItems} onToggle={id => setAccessItems(p => p.map(i => i.id === id ? { ...i, checked: !i.checked } : i))} pageStatus={pageStatuses["access-checklist"]} onStatusChange={s => setPageStatus("access-checklist", s)} />}
        {learnerPage === "knowledge-check"      && <KnowledgeCheckPage answers={kcAnswers} onAnswer={(q, o) => setKcAnswers(p => ({ ...p, [q]: o }))} submitted={kcSubmitted} onSubmit={() => { if (KC_QUESTIONS.every(q => kcAnswers[q.id] !== undefined)) { setKcSubmitted(true); setPageStatus("knowledge-check", "done"); } }} pageStatus={pageStatuses["knowledge-check"]} onStatusChange={s => setPageStatus("knowledge-check", s)} />}
        {learnerPage === "quarterly-assessment" && <QuarterlyAssessmentPage answers={qaAnswers} onAnswer={(q, o) => setQaAnswers(p => ({ ...p, [q]: o }))} submitted={qaSubmitted} onSubmit={() => { if (QA_QUESTIONS.every(q => qaAnswers[q.id] !== undefined)) { setQaSubmitted(true); setPageStatus("quarterly-assessment", "done"); } }} pageStatus={pageStatuses["quarterly-assessment"]} onStatusChange={s => setPageStatus("quarterly-assessment", s)} />}
        {learnerPage === "readiness-report"     && <ReadinessReportPage onboardingCheckedCount={obChecked} totalOnboarding={onboardingItems.length} accessCheckedCount={acChecked} totalAccess={accessItems.length} kcSubmitted={kcSubmitted} qaSubmitted={qaSubmitted} trainerName={rfTrainerName} comment={rfComment} onTrainerNameChange={setRfTrainerName} onCommentChange={setRfComment} pageStatus={pageStatuses["readiness-report"]} onStatusChange={s => setPageStatus("readiness-report", s)} />}
      </LearnerLayout>
    );
  }

  return (
    <TrainerLayout currentPage={trainerPage} onNavigate={setTrainerPage} onSignOut={() => { setRole(null); setIsLoggedIn(false); }}>
      {trainerPage === "dashboard"            && <TrainerDashboard />}
      {trainerPage === "onboarding-checklist" && <TrainerChecklistPage items={trainerChecklist} editingItemId={editingItemId} editingItemText={editingItemText} newItemText={newItemText} newItemDay={newItemDay} onAdd={addTrainerItem} onDelete={id => setTrainerChecklist(p => p.filter(i => i.id !== id))} onStartEdit={item => { setEditingItemId(item.id); setEditingItemText(item.text); }} onSaveEdit={() => { setTrainerChecklist(p => p.map(i => i.id === editingItemId ? { ...i, text: editingItemText } : i)); setEditingItemId(null); }} onCancelEdit={() => setEditingItemId(null)} onEditTextChange={setEditingItemText} onNewTextChange={setNewItemText} onNewDayChange={setNewItemDay} />}
      {trainerPage === "content-manager"      && <ContentManagerPage activeTab={contentTab} onTabChange={setContentTab} items={contentItems} onItemsChange={setContentItems} />}
      {trainerPage === "assessment-generator" && <AssessmentGeneratorPage uploadedFileName={uploadedFileName} extractedText={extractedText} generatedQuestions={generatedQuestions} onFileUpload={name => { setUploadedFileName(name); setExtractedText(`Extracted content from ${name}:\n\nThis document covers the core principles of our development process, including code review standards, deployment procedures, incident response protocols, and team communication norms. The AI Ticket Assistant platform is designed to streamline support operations and onboarding workflows for all new team members joining the engineering and product functions.`); }} onGenerate={() => setGeneratedQuestions(true)} onReset={() => { setUploadedFileName(""); setExtractedText(""); setGeneratedQuestions(false); }} />}
      {trainerPage === "quarterly-manager"    && <QuarterlyManagerPage enabled={qaEnabled} topic={qaTopic} difficulty={qaDifficulty} onEnabledChange={setQaEnabled} onTopicChange={setQaTopic} onDifficultyChange={setQaDifficulty} />}
      {trainerPage === "progress-tracker"     && <ProgressTrackerPage />}
      {trainerPage === "feedback"             && <TrainerFeedbackPage learnerName={trainerFL} comment={trainerFC} status={trainerFS} submitted={trainerFSub} onLearnerNameChange={setTrainerFL} onCommentChange={setTrainerFC} onStatusChange={setTrainerFS} onSubmit={() => setTrainerFSub(true)} onReset={() => { setTrainerFL(""); setTrainerFC(""); setTrainerFS("Satisfactory"); setTrainerFSub(false); }} />}
    </TrainerLayout>
  );
}
