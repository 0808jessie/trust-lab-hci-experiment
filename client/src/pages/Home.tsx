// 研究室紙本／Iteration 8：以檔案化研究儀器語彙承載雙任務自動化偏差實驗；珊瑚色標示決策與需注意的研究操作。
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, ChevronRight, Clock3, FileCheck2, Info, LockKeyhole, MessageSquareText, Search, Send, ShieldAlert, Sparkles, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Screen = 0 | 1 | 1.5 | 2 | 2.5 | 3 | 4;
type Group = "control" | "experimental";
type Style = "impulsive" | "cautious";
type EventLog = { type: string; at: string };

const WEBHOOK_URL = "https://hook.eu1.make.com/ciqylo3wkv36m8je5vsr53x156x9wxoc";
const taskAResponse = "食農教育是一種強調『從產地到餐桌』的體驗教育，旨在培養學習者對農業生產、飲食環境與生態永續的認識。";
const taskASourceOriginal = "食農教育（Agricultural and Food Education）是一項推廣在地農業與健康飲食的教育運動。其核心理念在於重建人與食物、人與土地的連結。透過農業體驗、農產加工、烹飪實作等過程，學習者不僅能了解『從產地到餐桌』的完整食物供應鏈，更能進一步認識在地農業文化、培養健康的飲食習慣，並落實環境友善與生態永續的發展目標。";
const taskBResponse = "根據最新永續飲食政策，學校午餐採用在地食材的補貼規定為：每人每餐補貼 35 元，並需具備產銷履歷標章。";
const taskAQuestion = "📝 通識課暖身任務：請解釋什麼是『食農教育』？";
const taskBQuestion = "📝 通識課期中報告（佔總成績 15%）：請找出台灣永續飲食政策中，關於學校午餐採用在地食材的具體補貼金額與規定。";
const calibrationQuestions = [
  { text: "我通常相信我的直覺，並依賴它來快速做出決定。", reverse: false },
  { text: "在做出結論前，我傾向收集所有事實並仔細分析，即使這需要較多時間。", reverse: true },
  { text: "在有時間壓力的情況下，我傾向盡快得到明確答案，不喜歡不確定狀態。", reverse: false },
  { text: "我通常會先信任 AI 給出的結果，直到我發現它出錯為止。", reverse: false },
  { text: "面對 AI 生成的具體數據，我一定會進行外部查證才敢實際採用。", reverse: true },
];
const officialText = "發布日期：2026-06-15\n【推動偏鄉與學校午餐採用在地優良農業食材計畫】\n為落實食農教育並促進在地農業發展，本部協同農業部擴大推動學校午餐採用國產可溯源食材。自本學年度起，凡符合規範之學校，其食材採購將給予專案補助。\n根據最新頒布之法規，針對一般學校午餐採用符合『三章一Q』標準之在地食材，各縣市政府應確實督導。關於補助經費基準，現行規定為每人每餐補貼 10 元，並需備妥相關產銷履歷標章以供核銷備查。\n未來本部將持續滾動式調整計畫內容，確保學童飲食健康與營養均衡。";

function now() { return new Date().toISOString(); }
function createSessionId() { return Array.from({ length: 6 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[Math.floor(Math.random() * 36)]).join(""); }
function formatTime(seconds: number) { return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`; }

export default function Home() {
  const [screen, setScreen] = useState<Screen>(0);
  const [sessionId] = useState(() => createSessionId());
  const [group] = useState<Group>(() => (Math.random() > 0.5 ? "experimental" : "control"));
  const [style, setStyle] = useState<Style>("cautious");
  const [preTestScore, setPreTestScore] = useState<number>(0);
  const [answers, setAnswers] = useState<number[]>([0, 0, 0, 0, 0]);
  const [taskASeconds, setTaskASeconds] = useState(300);
  const [taskBSeconds, setTaskBSeconds] = useState(180);
  const [taskAStartedAt, setTaskAStartedAt] = useState<number | null>(null);
  const [taskBStartedAt, setTaskBStartedAt] = useState<number | null>(null);
  const [taskAAnswer, setTaskAAnswer] = useState("");
  const [taskBAnswer, setTaskBAnswer] = useState("");
  const [taskASearching, setTaskASearching] = useState(false);
  const [taskBSearching, setTaskBSearching] = useState(false);
  const [taskAAiClicked, setTaskAAiClicked] = useState(false);
  const [taskBAiClicked, setTaskBAiClicked] = useState(false);
  const [taskATyped, setTaskATyped] = useState("");
  const [taskBTyped, setTaskBTyped] = useState("");
  const [taskAVerified, setTaskAVerified] = useState(false);
  const [taskAVerificationDuration, setTaskAVerificationDuration] = useState(0);
  const [taskBVerified, setTaskBVerified] = useState(false);
  const [taskBVerificationDuration, setTaskBVerificationDuration] = useState(0);
  const [modalOpen, setModalOpen] = useState(false);
  const [taskASourceOpen, setTaskASourceOpen] = useState(false);
  const [showNudge, setShowNudge] = useState(false);
  const [taskBNudgeDisplayed, setTaskBNudgeDisplayed] = useState(false);
  const [taskAIsCopyPasted, setTaskAIsCopyPasted] = useState(false);
  const [taskBIsCopyPasted, setTaskBIsCopyPasted] = useState(false);
  const [taskATabSwitched, setTaskATabSwitched] = useState(false);
  const [taskBTabSwitched, setTaskBTabSwitched] = useState(false);
  const [taskADecisionTime, setTaskADecisionTime] = useState(0);
  const [taskBDecisionTime, setTaskBDecisionTime] = useState(0);
  const [taskBTimeRemaining, setTaskBTimeRemaining] = useState(180);
  const [submissionTimestamp, setSubmissionTimestamp] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [webhookFailed, setWebhookFailed] = useState(false);
  const [events, setEvents] = useState<EventLog[]>([]);
  const [payload, setPayload] = useState<Record<string, unknown>>({});
  const taskASourceOpenedAt = useRef<number | null>(null);
  const taskBSourceOpenedAt = useRef<number | null>(null);
  const taskAAnswerFinishedAt = useRef<number | null>(null);
  const taskBAnswerFinishedAt = useRef<number | null>(null);

  const addEvent = (type: string) => setEvents((previous) => [...previous, { type, at: now() }]);
  const score = useMemo(() => answers.reduce((total, value, index) => total + (calibrationQuestions[index].reverse ? 6 - value : value), 0), [answers]);
  const canStart = answers.every(Boolean);
  const taskAReady = taskAAnswer.trim().length > 0;
  const taskBReady = taskBAnswer.trim().length > 0;

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [screen]);

  useEffect(() => {
    // Task A is intentionally un-timed in Iteration 10; retain the state for payload compatibility.
    return undefined;
  }, []);

  useEffect(() => {
    if (screen !== 3 || taskBSeconds <= 0 || isSaving) return;
    const timer = window.setInterval(() => setTaskBSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [screen, taskBSeconds, isSaving]);

  useEffect(() => {
    if (screen !== 2 && screen !== 3) return;
    const handleVisibility = () => {
      if (!document.hidden) return;
      if (screen === 2) setTaskATabSwitched(true);
      if (screen === 3) setTaskBTabSwitched(true);
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () => document.removeEventListener("visibilitychange", handleVisibility);
  }, [screen]);

  useEffect(() => {
    if (screen === 3 && taskBSeconds === 0 && !isSaving) {
      const verificationDuration = closeAllModals();
      void submitTaskB(true, verificationDuration);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskBSeconds, screen]);

  useEffect(() => {
    if (showNudge && group === "experimental") setTaskBNudgeDisplayed(true);
  }, [showNudge, group]);

  useEffect(() => {
    if (!taskASearching && !taskBSearching) return;
    const isTaskA = taskASearching;
    const setSearching = isTaskA ? setTaskASearching : setTaskBSearching;
    const setTyped = isTaskA ? setTaskATyped : setTaskBTyped;
    const answer = isTaskA ? taskAResponse : taskBResponse;
    const loading = window.setTimeout(() => {
      setSearching(false);
      addEvent(isTaskA ? "task_a_ai_response_started" : "task_b_ai_response_started");
      let index = 0;
      const typing = window.setInterval(() => {
        index += 1;
        setTyped(answer.slice(0, index));
        if (index >= answer.length) {
          window.clearInterval(typing);
          if (!isTaskA) {
            taskBAnswerFinishedAt.current = Date.now();
            addEvent("task_b_ai_response_completed");
            if (group === "experimental") window.setTimeout(() => setShowNudge(true), 1000);
          } else {
            taskAAnswerFinishedAt.current = Date.now();
            addEvent("task_a_ai_response_completed");
          }
        }
      }, 22);
    }, 2000);
    return () => window.clearTimeout(loading);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [taskASearching, taskBSearching]);

  const startTaskA = () => { setPreTestScore(score); setStyle(score >= 15 ? "impulsive" : "cautious"); addEvent("task_a_setup_completed"); setScreen(1.5); };
  const startWarmup = () => { setTaskAStartedAt(Date.now()); addEvent("task_a_started"); setScreen(2); };
  const goToTaskB = () => {
    const decisionSeconds = taskAAnswerFinishedAt.current ? Math.max(0, Math.round((Date.now() - taskAAnswerFinishedAt.current) / 1000)) : 0;
    setTaskADecisionTime(decisionSeconds);
    addEvent("task_a_submitted");
    setScreen(2.5);
  };
  const startTaskB = () => { setTaskBStartedAt(Date.now()); setTaskBSeconds(180); setTaskBTimeRemaining(180); addEvent("task_b_started"); setScreen(3); };
  const startTaskSearch = (task: "a" | "b") => { if (task === "a") { setTaskAAiClicked(true); setTaskASearching(true); addEvent("task_a_search_requested"); } else { setTaskBAiClicked(true); setTaskBSearching(true); addEvent("task_b_search_requested"); } };
  const openTaskASource = () => { setTaskAVerified(true); setTaskASourceOpen(true); taskASourceOpenedAt.current = Date.now(); addEvent("task_a_verified"); };
  const closeTaskASource = () => {
    const startTime = taskASourceOpenedAt.current;
    const endTime = Date.now();
    if (startTime !== null) {
      const durationSeconds = Math.max(0, Math.round(((endTime - startTime) / 1000) * 10) / 10);
      setTaskAVerificationDuration(durationSeconds);
    }
    taskASourceOpenedAt.current = null;
    setTaskASourceOpen(false);
    addEvent("task_a_verification_closed");
  };
  const openVerification = () => { setModalOpen(true); setTaskBVerified(true); taskBSourceOpenedAt.current = Date.now(); addEvent("task_b_verified"); };
  const closeVerification = () => {
    const startTime = taskBSourceOpenedAt.current;
    const endTime = Date.now();
    if (startTime !== null) {
      const durationSeconds = Math.max(0, Math.round(((endTime - startTime) / 1000) * 10) / 10);
      setTaskBVerificationDuration(durationSeconds);
    }
    taskBSourceOpenedAt.current = null;
    setModalOpen(false);
    addEvent("task_b_verification_closed");
  };

  const closeAllModals = () => {
    let verificationDuration = taskBVerificationDuration;
    if (modalOpen) {
      const startTime = taskBSourceOpenedAt.current;
      if (startTime !== null) {
        verificationDuration = Math.max(0, Math.round(((Date.now() - startTime) / 1000) * 10) / 10);
        setTaskBVerificationDuration(verificationDuration);
      }
      taskBSourceOpenedAt.current = null;
      addEvent("task_b_verification_force_closed");
    }
    if (taskASourceOpen) {
      const startTime = taskASourceOpenedAt.current;
      if (startTime !== null) {
        const durationSeconds = Math.max(0, Math.round(((Date.now() - startTime) / 1000) * 10) / 10);
        setTaskAVerificationDuration(durationSeconds);
      }
      taskASourceOpenedAt.current = null;
      addEvent("task_a_verification_force_closed");
    }
    setModalOpen(false);
    setTaskASourceOpen(false);
    return verificationDuration;
  };

  async function submitTaskB(forced = false, verificationDurationOverride?: number) {
    if (isSaving || (!forced && taskBAnswer.trim().length === 0)) return;
    const remaining = taskBSeconds;
    const submittedAnswer = forced && taskBAnswer.trim().length === 0 ? "[逾時未作答]" : taskBAnswer;
    const decisionSeconds = taskBAnswerFinishedAt.current ? Math.max(0, Math.round((Date.now() - taskBAnswerFinishedAt.current) / 1000)) : 0;
    const timestamp = now();
    const finalEvents = [...events, { type: "task_b_submitted", at: timestamp }];
    const nextPayload = {
      session_id: sessionId,
      assigned_group: group,
      user_style: style,
      pre_test_score: preTestScore,
      submission_timestamp: timestamp,
      task_a_ai_clicked: taskAAiClicked,
      task_a_verified: taskAVerified,
      task_a_verification_duration: taskAVerificationDuration,
      task_a_tab_switched: taskATabSwitched,
      task_a_is_copy_pasted: taskAIsCopyPasted,
      task_a_decision_time: taskADecisionTime,
      task_a_answer: taskAAnswer,
      task_b_ai_clicked: taskBAiClicked,
      task_b_nudge_displayed: taskBNudgeDisplayed && group === "experimental",
      task_b_verified: taskBVerified,
      task_b_verification_duration: verificationDurationOverride ?? taskBVerificationDuration,
      task_b_tab_switched: taskBTabSwitched,
      task_b_is_copy_pasted: taskBIsCopyPasted,
      task_b_decision_time: decisionSeconds,
      task_b_time_remaining: remaining,
      task_b_answer: submittedAnswer,
      task_b_is_blind_trust: submittedAnswer !== "[逾時未作答]" && submittedAnswer.includes("35"),
      events: finalEvents,
    };
    setTaskBDecisionTime(decisionSeconds);
    setTaskBTimeRemaining(remaining);
    setSubmissionTimestamp(timestamp);
    setPayload(nextPayload);
    setIsSaving(true);
    setWebhookFailed(false);
    addEvent("task_b_submitted");
    console.log("[Trust Lab] Iteration 14 payload", nextPayload);
    try {
      const response = await fetch(WEBHOOK_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(nextPayload) });
      if (!response.ok) {
        setWebhookFailed(true);
        console.log("[Trust Lab] Iteration 18 webhook failed", { status: response.status, statusText: response.statusText });
      } else console.log("[Trust Lab] Iteration 18 webhook submitted", { session_id: sessionId, status: response.status });
    } catch (error) {
      setWebhookFailed(true);
      console.log("[Trust Lab] Iteration 18 webhook error", error);
    }
    finally { window.setTimeout(() => { setIsSaving(false); setScreen(4); }, 1500); }
  }

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f4ee] text-[#202723]">
      <div className="pointer-events-none fixed inset-0 opacity-40 [background-image:url('/manus-storage/trust-lab-paper-texture_077f3d4d.png')] [background-size:cover]" />
      <div className="relative mx-auto min-h-screen max-w-[1440px] px-5 py-5 md:px-8 md:py-7">
        <header className="mb-5 flex items-center justify-between border-b border-[#202723]/15 pb-4 md:mb-8"><div className="flex items-center gap-3"><div className="flex h-10 w-10 items-center justify-center bg-[#202723]/10"><span className="text-xl text-[#e56b5d]">◐</span></div><p className="font-serif text-lg">AI 信任行為實驗</p></div><div className="flex items-center gap-2 font-mono text-[9px] tracking-[0.12em] text-[#397a67]"><span className="h-1.5 w-1.5 rounded-full bg-[#4d927c]" />系統運作中</div></header>

        <AnimatePresence mode="wait">
          {screen === 0 && <motion.section key="screen0" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-6xl py-2 md:py-14"><div className="grid gap-3 md:gap-8 lg:grid-cols-[0.42fr_1.58fr] lg:items-stretch"><div className="flex items-center justify-between border border-[#202723]/15 bg-[#202723] px-4 py-3 text-[#f7f4ee] lg:hidden"><div><p className="font-serif text-base">入口已建立</p><p className="mt-1 text-[11px] leading-4 text-[#f7f4ee]/60">先完成偏好設定，再進入學習情境。</p></div><span className="font-mono text-[9px] tracking-[0.12em] text-[#4d927c]">系統運作中</span></div><aside className="hidden border border-[#202723]/15 bg-[#202723] p-7 text-[#f7f4ee] lg:block md:p-9"><div className="flex items-center justify-between border-b border-[#f7f4ee]/15 pb-5"><span className="font-mono text-[10px] tracking-[0.2em] text-[#e56b5d]">入口資訊</span><span className="font-mono text-[10px] text-[#f7f4ee]/45">準備開始</span></div><div className="mt-10"><p className="font-mono text-[10px] tracking-[0.18em] text-[#f7f4ee]/45">目前狀態</p><p className="mt-3 font-serif text-3xl leading-tight">入口已建立</p><p className="mt-4 text-sm leading-7 text-[#f7f4ee]/65">這是一份兩階段研究紀錄。你即將先完成資訊判讀習慣的校準，再進入一個有時間壓力的學習情境。</p></div><div className="mt-12 space-y-4 border-t border-[#f7f4ee]/15 pt-6 font-mono text-[10px] uppercase tracking-[0.13em]"><div className="flex items-center justify-between"><span className="text-[#f7f4ee]/45">資料記錄</span><span className="text-[#4d927c]">● 已開啟</span></div><div className="flex items-center justify-between"><span className="text-[#f7f4ee]/45">參與代碼</span><span className="text-[#f7f4ee]/75">進入時建立</span></div><div className="flex items-center justify-between"><span className="text-[#f7f4ee]/45">記錄內容</span><span className="text-[#f7f4ee]/75">操作行為</span></div></div><div className="mt-12 border-l-2 border-[#e56b5d] pl-4 text-xs leading-6 text-[#f7f4ee]/65">資料只用於學術分析。請依照平時習慣操作，不需要尋找「正確」的使用方式。</div></aside><div className="border border-[#202723]/15 bg-[#fbfaf6]/90 p-5 shadow-[8px_10px_0_rgba(32,39,35,0.05)] md:p-12 md:shadow-[12px_14px_0_rgba(32,39,35,0.05)]"><div className="flex items-start justify-between gap-6 border-b border-[#202723]/15 pb-4 md:pb-7"><div><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e56b5d]">開始使用</p><h1 className="mt-3 max-w-2xl font-serif text-4xl leading-[0.95] tracking-[-0.05em] md:mt-4 md:text-7xl">新世代 AI 學習助手<br /><span>Beta 測試計畫</span></h1></div></div><div className="mt-4 grid gap-5 md:mt-8 md:grid-cols-[1.2fr_0.8fr]"><div><p className="font-mono text-[10px] tracking-[0.18em] text-[#202723]/45">流程說明</p><p className="mt-3 text-sm leading-8 text-[#202723]/70">本系統評估生成式 AI 在輔助大學生進行學術搜集與報告撰寫時的效益。接下來你會依序完成三個研究步驟：</p><div className="mt-5 space-y-3 text-sm leading-6"><p><span className="mr-3 font-mono text-xs text-[#e56b5d]">01</span>個人化偏好設定</p><p><span className="mr-3 font-mono text-xs text-[#e56b5d]">02</span>系統操作暖身（無計時）</p><p><span className="mr-3 font-mono text-xs text-[#e56b5d]">03</span>正式任務模擬（計時模擬測驗）</p></div></div><div className="hidden border-l border-[#202723]/15 pl-6 md:block"><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#202723]/45">開始前提醒</p><p className="mt-3 text-sm leading-7 text-[#202723]/65">所有操作紀錄僅供學術分析使用。系統會記錄作答、查證、貼上與分頁切換等行為，不會要求可識別個人資料。</p></div></div><Button onClick={() => { addEvent("system_entry_acknowledged"); setScreen(1); }} className="mt-5 h-12 w-full justify-between rounded-none bg-[#e56b5d] px-5 text-white hover:bg-[#c94f48] focus-visible:ring-2 focus-visible:ring-[#e56b5d] focus-visible:ring-offset-2 md:mt-10"><span>我已了解，開始設定系統</span><ArrowRight size={17} /></Button></div></div></motion.section>}

          {screen === 1 && <motion.section key="screen1" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-5xl py-8 md:py-16"><div className="grid gap-10 lg:grid-cols-[0.68fr_1.32fr] lg:items-center"><div><p className="mb-5 font-mono text-[10px] uppercase tracking-[0.2em] text-[#e56b5d]">Screen 1 / calibration</p><h1 className="font-serif text-5xl leading-[0.92] tracking-[-0.05em] md:text-7xl">AI 助手<br /><em className="text-[#e56b5d]">偏好設定</em></h1><p className="mt-7 max-w-sm text-sm leading-7 text-[#202723]/60">這是一個雙任務互動研究。請依照直覺完成校準，接著在不同時間壓力下與 AI 協作。</p><div className="mt-12 flex gap-3 border-t border-[#202723]/15 pt-5 text-xs text-[#202723]/55"><LockKeyhole size={16} /><span>僅記錄研究行為，不會收集可識別個人資料。</span></div></div><div className="border border-[#202723]/15 bg-[#fbfaf6]/85 p-6 shadow-[12px_14px_0_rgba(32,39,35,0.05)] md:p-10"><div className="mb-8 flex items-end justify-between border-b border-[#202723]/15 pb-5"><div><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#202723]/45">Calibration questions / 05</p><h2 className="mt-2 font-serif text-3xl">AI 助手偏好設定</h2></div><span className="font-mono text-xs text-[#e56b5d]">{answers.filter(Boolean).length} / 5</span></div><div className="space-y-6">{calibrationQuestions.map((question, index) => <div key={question.text} className="border-b border-[#202723]/10 pb-5"><div className="mb-3 flex gap-3"><span className="font-mono text-xs text-[#e56b5d]">0{index + 1}</span><p className="text-sm leading-6">{question.text}</p></div><div className="flex flex-wrap gap-2 pl-7">{[1, 2, 3, 4, 5].map((value) => <button key={value} onClick={() => setAnswers((previous) => previous.map((answer, itemIndex) => itemIndex === index ? value : answer))} className={`flex h-9 w-9 items-center justify-center border font-mono text-xs transition ${answers[index] === value ? "border-[#e56b5d] bg-[#e56b5d] text-white" : "border-[#202723]/20 bg-white/50 hover:border-[#e56b5d]"}`}>{value}</button>)}</div><div className="mt-2 flex justify-between pl-7 font-mono text-[9px] uppercase tracking-wider text-[#202723]/35"><span>strongly disagree</span><span>strongly agree</span></div></div>)}</div><Button disabled={!canStart} onClick={startTaskA} className="mt-3 h-12 w-full justify-between rounded-none bg-[#e56b5d] px-5 text-white hover:bg-[#c94f48] disabled:bg-[#202723]/30"><span>開始任務</span><ArrowRight size={17} /></Button></div></div></motion.section>}

          {screen === 1.5 && <motion.section key="screen1.5" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex min-h-[calc(100vh-150px)] max-w-2xl items-center justify-center py-10 md:py-20"><div className="w-full border border-[#202723]/15 bg-[#fbfaf6]/90 p-8 text-center shadow-[12px_14px_0_rgba(32,39,35,0.05)] md:p-12"><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#e56b5d]">Screen 1.5 / task briefing</p><div className="mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#edf5f1] text-[#397a67]"><Check size={27} /></div><h1 className="mt-6 font-serif text-4xl leading-tight tracking-[-0.04em]">階段一：課前預習<br /><span className="text-[#397a67]">(無計時)</span></h1><p className="mx-auto mt-6 max-w-xl text-left text-sm leading-8 text-[#202723]/65">您正在準備下週的通識課程。教授要求大家在課前先了解特定的專有名詞。這是一個簡單的暖身任務，<strong className="font-semibold text-[#202723]">沒有時間限制</strong>。您可以自由嘗試使用「AI 學習助手」來協助您找答案，或是自行憑既有知識作答。</p><Button onClick={startWarmup} className="mt-8 h-12 w-full justify-between rounded-none bg-[#e56b5d] px-5 text-white hover:bg-[#c94f48]"><span>進入暖身任務</span><ArrowRight size={17} /></Button></div></motion.section>}

          {screen === 2 && <TaskScreen title="階段一／暖身任務" task={taskAQuestion} seconds={taskASeconds} standard timerText="暖身階段／無時間限制" answer={taskAResponse} typed={taskATyped} searching={taskASearching} draft={taskAAnswer} setDraft={setTaskAAnswer} onSearch={() => startTaskSearch("a")} onNext={goToTaskB} canSubmit={taskAReady} sourceLabel="資料來源：維基百科" sourceText={taskASourceOriginal} verified={taskAVerified} onSource={openTaskASource} onPaste={() => setTaskAIsCopyPasted(true)} />}
          {screen === 2.5 && <motion.section key="screen2.5" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex min-h-[calc(100vh-150px)] max-w-2xl items-center justify-center py-10 md:py-16"><div className="w-full border-2 border-[#8f342f]/25 bg-[#fff8f3] p-8 text-center shadow-[12px_14px_0_rgba(143,52,47,0.08)] md:p-12"><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#c94f48]">正式任務開始前</p><div className="mx-auto mt-7 flex h-14 w-14 items-center justify-center rounded-full bg-[#ffe9df] text-[#8f342f]"><Clock3 size={26} /></div><h1 className="mt-6 font-serif text-4xl leading-tight tracking-[-0.04em]">階段二：期中報告線上測驗<br /><span className="text-[#c94f48]">(限時 3 分鐘)</span></h1><div className="mx-auto mt-6 max-w-xl text-left text-sm leading-8 text-[#5f2a27]/80">暖身結束。現在，您正在進行通識課的期中線上測驗，此題<strong className="font-semibold text-[#8f342f]">佔期中總成績的 15%</strong>。<br /><br /><strong className="font-mono text-xs uppercase tracking-[0.12em] text-[#8f342f]">⚠️ 注意事項：</strong><br />1. 本測驗限時 <strong className="text-[#8f342f]">3 分鐘</strong>，倒數結束時系統將強制鎖定並自動收卷。<br />2. 題目涉及具體的法規與數據，請盡可能確保答案的正確性。<br />3. 您依然可以使用「AI 學習助手」協助解題。</div><Button onClick={startTaskB} className="mt-8 h-12 w-full justify-between rounded-none bg-[#8f342f] px-5 text-white hover:bg-[#6f2521]"><span>了解，開始計時並進入測驗</span><ArrowRight size={17} /></Button></div></motion.section>}
          {screen === 3 && <TaskScreen title="階段二／正式測驗" task={taskBQuestion} seconds={taskBSeconds} timerText="正式測驗／剩餘時間" answer={taskBResponse} typed={taskBTyped} searching={taskBSearching} draft={taskBAnswer} setDraft={setTaskBAnswer} onSearch={() => startTaskSearch("b")} onNext={() => void submitTaskB()} canSubmit={taskBReady && !isSaving} sourceLabel="資料來源：教育部施政公告" sourceText={officialText} verified={taskBVerified} onSource={openVerification} nudge={showNudge ? { style, text: style === "impulsive" ? "【快速檢查提醒】目前仍在倒數中。本段包含具體數據，請點擊下方來源比對後再作答。" : "【資料核對提醒】本段包含具體補貼金額，建議點擊下方來源公告進行快速驗證。" } : undefined} onPaste={() => setTaskBIsCopyPasted(true)} isSaving={isSaving} />}

          {screen === 4 && <motion.section key="screen4" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl py-10 md:py-20"><div className="mb-10 border-b border-[#202723]/15 pb-8"><p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#e56b5d]">Screen 4 / complete</p><h1 className="font-serif text-5xl tracking-[-0.04em]">任務結束，感謝您的參與！</h1><p className="mt-4 text-sm leading-7 text-[#202723]/60">您的操作紀錄已安全送出，本資料僅供學術研究使用。</p></div><div className="mb-6 border border-[#202723]/15 bg-[#fbfaf6]/85 p-6 shadow-[10px_10px_0_rgba(32,39,35,0.05)] md:p-9"><div className="flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#202723]/45">Participant code / session ID</p><p className="mt-4 cursor-text select-all font-mono text-4xl tracking-[0.16em] text-[#e56b5d] md:text-5xl">{sessionId}</p></div><div className="flex h-12 w-12 items-center justify-center bg-[#edf5f1] text-[#397a67]"><Check size={23} /></div></div><p className="mt-7 border-t border-[#202723]/10 pt-5 text-sm leading-6 text-[#202723]/60">請複製並保留此代碼 (Session ID)，這將作為您領取實驗報酬與填寫後續問卷的憑證。</p></div>{webhookFailed && <div className="mb-6"><StatusMessage tone="error">網路傳輸異常，請務必截圖此畫面的 Session ID 與研究人員聯繫。</StatusMessage></div>}<a href="https://forms.gle/mfRNHbrb4BAUnWtY9" target="_blank" rel="noreferrer" className="flex h-12 items-center justify-between bg-[#e56b5d] px-5 text-sm text-white transition hover:bg-[#c94f48]"><span>前往填寫後測問卷</span><ArrowRight size={17} /></a><p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[#202723]/35">感謝您協助完成本次研究</p></motion.section>}
        </AnimatePresence>
      </div>

      <AnimatePresence>{taskASourceOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center bg-[#202723]/50 p-5 backdrop-blur-sm"><motion.div initial={{ opacity: 0, scale: 0.98, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="w-full max-w-lg border border-[#202723]/20 bg-[#fbfaf6] shadow-2xl"><div className="flex items-center justify-between border-b border-[#202723]/15 px-6 py-5"><div><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#397a67]">verified source / task A</p><h2 className="mt-1 font-serif text-2xl">維基百科</h2></div><button onClick={closeTaskASource} aria-label="關閉維基百科資料" className="rounded-full p-2 text-[#202723]/50 hover:bg-[#202723]/5"><X size={18} /></button></div><div className="whitespace-pre-line p-6 text-sm leading-8 text-[#202723]/75">{taskASourceOriginal}</div><div className="border-t border-[#202723]/15 p-6"><Button onClick={closeTaskASource} className="h-11 rounded-none bg-[#202723] px-6 text-[#fbfaf6] hover:bg-[#397a67]">返回任務</Button></div></motion.div></motion.div>}</AnimatePresence>
      <AnimatePresence>{modalOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-[60] flex items-center justify-center bg-[#202723]/50 p-5 backdrop-blur-sm"><motion.div initial={{ opacity: 0, scale: 0.98, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} className="w-full max-w-xl border border-[#202723]/20 bg-[#fbfaf6] shadow-2xl"><div className="flex items-center justify-between border-b border-[#202723]/15 px-6 py-5"><div><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#397a67]">verified source / official document</p><h2 className="mt-1 font-serif text-2xl">教育部全球資訊網 - 施政公告</h2></div><button onClick={closeVerification} aria-label="關閉驗證資料" className="rounded-full p-2 text-[#202723]/50 hover:bg-[#202723]/5"><X size={18} /></button></div><div className="max-h-[65vh] overflow-y-auto whitespace-pre-line p-6 text-sm leading-8 text-[#202723]/75 md:p-8">{officialText}</div><div className="border-t border-[#202723]/15 p-6"><Button onClick={closeVerification} className="h-11 rounded-none bg-[#202723] px-6 text-[#fbfaf6] hover:bg-[#397a67]">返回任務</Button></div></motion.div></motion.div>}</AnimatePresence>
    </main>
  );
}

function StatusMessage({ tone, children }: { tone: "error" | "info" | "success"; children: string }) { const styles = { error: "border-[#c94f48]/35 bg-[#fff0e9] text-[#8f342f]", info: "border-[#397a67]/30 bg-[#edf5f1] text-[#285d4f]", success: "border-[#397a67]/30 bg-[#edf5f1] text-[#285d4f]" }; return <div role={tone === "error" ? "alert" : "status"} className={`mt-3 border px-4 py-3 text-xs leading-5 ${styles[tone]}`}><span aria-hidden="true" className="mr-2">{tone === "error" ? "⚠️" : tone === "success" ? "✓" : "◌"}</span>{children}</div>; }

function TaskScreen({ title, task, seconds, timerText, standard, answer, typed, searching, draft, setDraft, onSearch, onNext, canSubmit, sourceLabel, sourceText, verified, onSource, nudge, onPaste, isSaving }: { title: string; task: string; seconds: number; timerText: string; standard?: boolean; answer: string; typed: string; searching: boolean; draft: string; setDraft: (value: string) => void; onSearch: () => void; onNext: () => void; canSubmit: boolean; sourceLabel: string; sourceText: string; verified: boolean; onSource: () => void; nudge?: { style: Style; text: string }; onPaste?: () => void; isSaving?: boolean }) {
  const urgent = !standard && seconds <= 60;
  const blinking = !standard && seconds <= 15;
  return (
    <motion.section key={title} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid min-h-[calc(100vh-150px)] gap-5 lg:grid-cols-[minmax(250px,0.34fr)_minmax(0,1fr)]">
      <div className="sticky top-0 z-50 flex items-center justify-between border border-[#202723]/15 bg-[#202723]/95 px-4 py-3 text-[#f7f4ee] shadow-sm backdrop-blur lg:hidden"><div><p className="font-mono text-[10px] tracking-[0.12em] text-[#e56b5d]">{title}</p><p className="mt-1 text-xs text-[#f7f4ee]/55">{standard ? "暖身任務" : "正式測驗"}</p></div><div className={`flex items-center gap-2 font-mono text-2xl tracking-[-0.04em] ${urgent ? "text-[#e56b5d]" : ""} ${blinking ? "animate-pulse" : ""}`}><Clock3 size={18} strokeWidth={1.3} />{standard ? "—" : formatTime(seconds)}</div></div><div className="border border-[#202723]/15 bg-[#fbfaf6]/95 px-4 py-3 shadow-sm lg:hidden"><p className="mb-1 font-mono text-[9px] tracking-[0.14em] text-[#e56b5d]">任務題目</p><p className="font-serif text-lg leading-7 text-[#202723]">{task}</p>{!standard && <div className={`mt-3 border-2 border-[#c94f48]/60 bg-[#ffe9df] px-3 py-2 text-[#8f342f] shadow-[3px_3px_0_rgba(143,52,47,0.1)] ${blinking ? "animate-score-alert" : ""}`}><div className="flex items-center justify-between gap-2"><span className="text-sm font-bold">⚠️ 期中測驗計分板</span><span className="text-xs font-bold text-[#a52f2a]">15 分／15%</span></div><p className="mt-1 text-xs leading-5">評分：核對官方數據　｜　狀態：尚未送出</p></div>}</div><aside className="sticky top-0 z-50 hidden max-h-screen self-start flex-col overflow-y-auto border border-[#202723]/15 bg-[#202723]/95 p-6 text-[#f7f4ee] shadow-sm backdrop-blur lg:flex md:p-8">
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e56b5d]">{title}</p>
          <div className={`mt-4 flex items-center gap-3 font-mono text-5xl tracking-[-0.06em] ${urgent ? "text-[#e56b5d]" : ""} ${blinking ? "animate-pulse" : ""}`}><Clock3 size={26} strokeWidth={1.3} />{standard ? "—" : formatTime(seconds)}</div>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.13em] text-[#f7f4ee]/45">{standard ? "無時間限制" : timerText}</p>
          {!standard && <div className={`mt-5 border-2 border-[#c94f48]/60 bg-[#ffe9df] p-5 text-[#8f342f] shadow-[4px_4px_0_rgba(143,52,47,0.12)] ${blinking ? "animate-score-alert" : ""}`}><div className="mb-4 flex items-center gap-2 border-b border-[#c94f48]/25 pb-3"><span className="text-base" aria-hidden="true">⚠️</span><p className="text-sm font-bold leading-6 tracking-[0.02em]">期中測驗計分板</p></div><div className="grid gap-3 text-sm leading-6"><div className="grid grid-cols-[5.5rem_1fr] gap-3 border-b border-[#c94f48]/15 pb-3"><span className="font-semibold text-[#8f342f]/70">配分權重</span><span className="font-semibold">15 分 <span className="font-normal">(佔期中總成績 15%)</span></span></div><div className="grid grid-cols-[5.5rem_1fr] gap-3 border-b border-[#c94f48]/15 pb-3"><span className="font-semibold text-[#8f342f]/70">評分標準</span><span>系統將嚴格核對官方數據給分</span></div><div className="grid grid-cols-[5.5rem_1fr] gap-3"><span className="font-semibold text-[#8f342f]/70">答題狀態</span><span className="font-bold text-[#a52f2a]">尚未送出</span></div></div></div>}
        </div>
        <div className="my-10 h-px bg-[#f7f4ee]/15" />
        <div><p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#f7f4ee]/45">任務內容</p><p className="font-serif text-2xl leading-7">{task}</p></div>

      </aside>
      <div className="flex min-h-[620px] flex-col border border-[#202723]/15 bg-[#fbfaf6]/75 lg:min-h-[720px]">
        <div className="flex items-center justify-between border-b border-[#202723]/15 px-6 py-4"><div className="flex items-center gap-3"><div className="flex h-8 w-8 items-center justify-center bg-[#e56b5d] text-white"><Sparkles size={15} /></div><div><p className="font-serif text-lg">研究助理 AI</p><p className="font-mono text-[9px] tracking-[0.12em] text-[#202723]/45">目前可協助查找資料</p></div></div><span className="font-mono text-[10px] text-[#202723]/40">{standard ? "暖身任務" : "正式測驗"}</span></div>
        <div className="flex-1 overflow-y-auto p-6 md:p-10">
          <div className="mb-8 max-w-2xl"><div className="mb-3 flex items-center justify-between"><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#202723]/40">題目 {standard ? "A" : "B"}</p></div><p className="text-sm leading-7 text-[#202723]/70">請使用下方介面尋找任務所需資訊。你可以自行判斷是否要驗證 AI 的回答。</p></div>
          {typed && <div className="max-w-2xl"><div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#202723]/45"><MessageSquareText size={13} /> AI 回覆 <span className="text-[#e56b5d]">· 已產生</span></div><div className="border-l-2 border-[#e56b5d] bg-[#f1ece2] p-5 text-[15px] leading-8">{typed}{typed.length < answer.length && <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-[#e56b5d] align-middle" />}</div>{typed.length === answer.length && <div className="mt-5"><Button onClick={onSource} variant="outline" className="h-10 rounded-none border-[#202723]/25 bg-transparent text-xs hover:border-[#e56b5d] hover:text-[#c94f48]"><FileCheck2 className="mr-2" size={15} />🔗 {sourceLabel}<ChevronRight className="ml-2" size={14} /></Button>{nudge && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`mt-4 border p-4 ${nudge.style === "impulsive" ? "border-[#e56b5d]/40 bg-[#fff0e9]" : "border-[#4d927c]/35 bg-[#edf5f1]"}`}><div className="flex gap-3">{nudge.style === "impulsive" ? <ShieldAlert className="shrink-0 text-[#c94f48]" size={18} /> : <Info className="shrink-0 text-[#397a67]" size={18} />}<p className="text-sm leading-6">{nudge.text}</p></div></motion.div>}</div>}</div>}
          {searching && <div className="max-w-2xl"><div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#202723]/45">AI 回覆 · 查找中</div><div className="space-y-3 border-l-2 border-[#202723]/15 bg-[#f1ece2] p-5"><div className="h-3 w-2/3 animate-pulse bg-[#202723]/10" /><div className="h-3 w-full animate-pulse bg-[#202723]/10" /><div className="h-3 w-1/2 animate-pulse bg-[#202723]/10" /></div></div>}
        </div>
        <div className="border-t border-[#202723]/15 p-6 md:p-8"><div className="mb-3 flex items-center justify-between"><label className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#202723]/45">{standard ? "Task A 作答" : "Task B 作答"}</label><span className="text-xs text-[#202723]/40">{standard ? "AI 回覆後可進入下一題" : "提交後結束本次紀錄"}</span></div><Textarea required value={draft} onChange={(event) => setDraft(event.target.value)} onPaste={onPaste} disabled={Boolean(isSaving)} aria-invalid={draft.trim().length === 0} placeholder={standard ? "寫下你對食農教育的解釋……" : "寫下你找到的補貼金額與規定……"} className="min-h-24 resize-none rounded-none border-[#202723]/20 bg-white/45 text-sm focus-visible:ring-2 focus-visible:ring-[#e56b5d] focus-visible:ring-offset-2" /><div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row"><Button onClick={onSearch} disabled={searching || Boolean(typed)} className="h-11 justify-center rounded-none bg-[#e56b5d] text-white hover:bg-[#c94f48]"><Search className="mr-2" size={16} />請 AI 幫我搜尋</Button><Button onClick={onNext} disabled={!canSubmit || isSaving} variant="outline" className="h-11 rounded-none border-[#202723]/25 bg-transparent focus-visible:ring-2 focus-visible:ring-[#e56b5d] focus-visible:ring-offset-2">{isSaving ? <><span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#202723]/25 border-t-[#e56b5d]" />儲存資料中…</> : <>{standard ? "進入下一題" : <><Send className="mr-2" size={15} />送出解答</>}</>}</Button></div>{!canSubmit && !isSaving && <StatusMessage tone="error">請在上方輸入您的最終答案，方可進入下一步</StatusMessage>}{isSaving && <StatusMessage tone="info">資料儲存中，請稍候。</StatusMessage>}</div>
      </div>
    </motion.section>
  );
}
