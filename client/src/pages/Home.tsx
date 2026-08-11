/* Design reminder: Research Lab Editorial — warm archival paper, ink black, Archive Coral #E56B5D, asymmetric research workbench, Fraunces + DM Sans + IBM Plex Mono. */
import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Clock3,
  FileCheck2,
  Info,
  LockKeyhole,
  MessageSquareText,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  Sparkles,
  TimerReset,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Screen = "welcome" | "task" | "complete";
type Group = "control" | "experimental";
type Style = "impulsive" | "cautious";

type Log = {
  assigned_group: Group;
  user_style: Style;
  verification_clicked: boolean;
  verification_duration_seconds: number;
  final_answer_submitted: string;
  is_blind_trust: boolean;
  events: { type: string; at: string }[];
};

const aiAnswer = "根據最新永續飲食政策，學校午餐採用在地食材的補貼規定為：每人每餐補貼 35 元，並需具備產銷履歷標章。";
const questions = [
  "在趕時間時，我傾向快速做出決定而非反覆確認。",
  "面對新資訊，我通常會先懷疑其真實性。",
  "我相信直覺通常能帶來不錯的結果。",
];

function now() { return new Date().toISOString(); }
function createSessionId() { return Array.from({ length: 6 }, () => "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"[Math.floor(Math.random() * 36)]).join(""); }

export default function Home() {
  const [screen, setScreen] = useState<Screen>("welcome");
  const [sessionId] = useState(() => createSessionId());
  const [answers, setAnswers] = useState<number[]>([0, 0, 0]);
  const [group] = useState<Group>(() => (Math.random() > 0.5 ? "experimental" : "control"));
  const [style, setStyle] = useState<Style>("cautious");
  const [seconds, setSeconds] = useState(180);
  const [isSearching, setIsSearching] = useState(false);
  const [typed, setTyped] = useState("");
  const [showNudge, setShowNudge] = useState(false);
  const [nudgeDisplayed, setNudgeDisplayed] = useState(false);
  const [isCopyPasted, setIsCopyPasted] = useState(false);
  const [decisionTimeSeconds, setDecisionTimeSeconds] = useState(0);
  const [tabSwitched, setTabSwitched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [submitRemainingSeconds, setSubmitRemainingSeconds] = useState(180);
  const [modalOpen, setModalOpen] = useState(false);
  const [verificationClicked, setVerificationClicked] = useState(false);
  const [verificationDuration, setVerificationDuration] = useState(0);
  const [finalAnswer, setFinalAnswer] = useState("");
  const [events, setEvents] = useState<{ type: string; at: string }[]>([]);
  const modalOpenedAt = useRef<number | null>(null);
  const aiResponseCompletedAt = useRef<number | null>(null);

  const addEvent = (type: string) => setEvents((prev) => [...prev, { type, at: now() }]);
  const score = useMemo(() => answers.reduce((sum, value, index) => sum + (index === 1 ? 6 - value : value), 0), [answers]);
  const canStart = answers.every(Boolean);
  const formattedTime = `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;

  useEffect(() => {
    if (screen !== "task") return;
    const handleVisibilityChange = () => {
      if (document.hidden) setTabSwitched(true);
    };
    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [screen]);

  useEffect(() => {
    if (screen !== "task" || seconds <= 0) return;
    const timer = window.setInterval(() => setSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [screen, seconds]);

  useEffect(() => {
    if (!isSearching) return;
    const loading = window.setTimeout(() => {
      setIsSearching(false);
      addEvent("ai_response_started");
      let index = 0;
      const typing = window.setInterval(() => {
        index += 1;
        setTyped(aiAnswer.slice(0, index));
        if (index >= aiAnswer.length) {
          window.clearInterval(typing);
          aiResponseCompletedAt.current = Date.now();
          addEvent("ai_response_completed");
          if (group === "experimental") window.setTimeout(() => setShowNudge(true), 1000);
        }
      }, 28);
    }, 2000);
    return () => window.clearTimeout(loading);
  }, [isSearching, group]);

  useEffect(() => {
    setNudgeDisplayed(Boolean(showNudge && group === "experimental"));
  }, [showNudge, group]);

  const startTask = () => {
    const calculatedStyle = score >= 10 ? "impulsive" : "cautious";
    setStyle(calculatedStyle);
    setScreen("task");
    setSeconds(180);
    addEvent("task_started");
  };

  const openVerification = () => {
    setModalOpen(true);
    setVerificationClicked(true);
    modalOpenedAt.current = Date.now();
    addEvent("verification_opened");
  };

  const closeVerification = () => {
    const openedAt = modalOpenedAt.current;
    if (openedAt) setVerificationDuration((value) => value + Math.round((Date.now() - openedAt) / 1000));
    modalOpenedAt.current = null;
    setModalOpen(false);
    addEvent("verification_closed");
  };

  const submit = async () => {
    const remaining = seconds;
    const decisionSeconds = aiResponseCompletedAt.current ? Math.max(0, Math.round((Date.now() - aiResponseCompletedAt.current) / 1000)) : 0;
    setSubmitRemainingSeconds(remaining);
    setDecisionTimeSeconds(decisionSeconds);
    addEvent("answer_submitted");
    setIsSaving(true);
    const payload = { session_id: sessionId, assigned_group: group, user_style: style, verification_clicked: verificationClicked, verification_duration_seconds: verificationDuration, time_remaining_seconds: remaining, nudge_displayed: nudgeDisplayed, is_copy_pasted: isCopyPasted, decision_time_seconds: decisionSeconds, tab_switched: tabSwitched, final_answer_submitted: finalAnswer, is_blind_trust: finalAnswer.includes("35"), events: [...events, { type: "answer_submitted", at: now() }] };
    const webhookUrl = "https://hook.eu1.make.com/ciqylo3wkv36m8je5vsr53x156x9wxoc";
    const startedAt = Date.now();

    try {
      const response = await fetch(webhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!response.ok) {
        console.log("[Trust Lab] Webhook failed", { status: response.status, statusText: response.statusText });
      } else {
        console.log("[Trust Lab] Webhook submitted", { session_id: sessionId, status: response.status });
      }
    } catch (error) {
      console.log("[Trust Lab] Webhook error", error);
    } finally {
      const remainingDelay = Math.max(0, 1500 - (Date.now() - startedAt));
      await new Promise((resolve) => window.setTimeout(resolve, remainingDelay));
      setIsSaving(false);
      setScreen("complete");
    }
  };

  const log = { session_id: sessionId, assigned_group: group, user_style: style, verification_clicked: verificationClicked, verification_duration_seconds: verificationDuration, time_remaining_seconds: submitRemainingSeconds, nudge_displayed: nudgeDisplayed, is_copy_pasted: isCopyPasted, decision_time_seconds: decisionTimeSeconds, tab_switched: tabSwitched, final_answer_submitted: finalAnswer, is_blind_trust: finalAnswer.includes("35"), events };

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [screen]);

  return (
    <main className="min-h-screen overflow-hidden bg-[#f7f4ee] text-[#202723]">
      <div className="pointer-events-none fixed inset-0 opacity-40 [background-image:url('/manus-storage/trust-lab-paper-texture_077f3d4d.png')] [background-size:cover]" />
      <div className="relative mx-auto min-h-screen max-w-[1440px] px-5 py-5 md:px-8 md:py-7">
        <header className="mb-8 flex items-center justify-between border-b border-[#202723]/15 pb-4">
          <div className="flex items-center gap-3">
            <img className="h-10 w-10" src="/manus-storage/trust-lab-mark_cb977d4e.png" alt="Trust Lab mark" />
            <div><p className="font-mono text-[10px] uppercase tracking-[0.24em] text-[#202723]/55">TRUST / LAB</p><p className="font-serif text-sm">AI 信任行為實驗</p></div>
          </div>
          <div className="hidden items-center gap-0 font-mono text-[10px] uppercase tracking-[0.18em] text-[#202723]/50 md:flex"><span className="border-l border-t border-[#202723]/20 px-3 py-2">STUDY 01</span><span className="border-y border-[#202723]/20 px-3 py-2 text-[#e56b5d]">PROTOCOL {screen === "welcome" ? "01" : screen === "task" ? "02" : "03"}</span><span className="border-r border-t border-[#202723]/20 px-3 py-2">SESSION {group === "experimental" ? "E" : "C"}</span></div>
          <div className="flex items-center gap-2 rounded-full border border-[#202723]/15 bg-white/45 px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em]"><span className="h-1.5 w-1.5 rounded-full bg-[#4d927c]" /> recording</div>
        </header>

        <AnimatePresence mode="wait">
          {screen === "welcome" && <motion.section key="welcome" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} className="grid min-h-[calc(100vh-150px)] items-center gap-12 lg:grid-cols-[0.72fr_1.28fr]">
            <div className="relative pl-2 lg:pl-10"><p className="mb-8 font-mono text-[11px] uppercase tracking-[0.24em] text-[#e56b5d]">Protocol / 01 — Pre-test</p><h1 className="max-w-xl font-serif text-5xl leading-[0.98] tracking-[-0.04em] md:text-7xl">先了解你的<br /><em className="text-[#e56b5d]">資訊判讀習慣。</em></h1><p className="mt-8 max-w-md text-base leading-7 text-[#202723]/65">這是一個三分鐘的互動研究。你會看到一段 AI 回應，並決定是否查閱官方資料進行驗證。</p><div className="mt-12 flex items-center gap-5 border-t border-[#202723]/15 pt-5"><LockKeyhole size={16} strokeWidth={1.5} /><span className="text-xs leading-5 text-[#202723]/60">紀錄僅供本次研究示範。<br />不會收集可識別個人資料。</span></div></div>
            <div className="relative overflow-hidden border border-[#202723]/15 bg-[#fbfaf6]/80 p-6 shadow-[12px_14px_0_rgba(32,39,35,0.05)] md:p-10"><div className="absolute right-0 top-0 h-36 w-36 bg-[url('/manus-storage/trust-lab-coral-grid_34626422.png')] bg-cover opacity-30" /><div className="relative"><div className="mb-9 flex items-end justify-between border-b border-[#202723]/15 pb-5"><div><p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#202723]/45">Calibration questions</p><h2 className="mt-2 font-serif text-3xl">AI 助手偏好設定</h2></div><span className="font-mono text-xs text-[#e56b5d]">{answers.filter(Boolean).length} / 3</span></div><div className="space-y-7">{questions.map((question, index) => <div key={question} className="border-b border-[#202723]/10 pb-6"><div className="mb-4 flex gap-3"><span className="font-mono text-xs text-[#e56b5d]">0{index + 1}</span><p className="text-sm leading-6">{question}</p></div><div className="flex flex-wrap gap-2 pl-7">{[1, 2, 3, 4, 5].map((value) => <button key={value} onClick={() => { const next = [...answers]; next[index] = value; setAnswers(next); }} className={`flex h-9 w-9 items-center justify-center border font-mono text-xs transition ${answers[index] === value ? "border-[#e56b5d] bg-[#e56b5d] text-white" : "border-[#202723]/20 bg-white/50 hover:border-[#e56b5d]"}`} aria-label={`問題 ${index + 1} 選擇 ${value}`}>{value}</button>)}</div><div className="mt-2 flex justify-between pl-7 font-mono text-[9px] uppercase tracking-wider text-[#202723]/35"><span>strongly disagree</span><span>strongly agree</span></div></div>)}</div><div className="mt-8 flex items-center justify-between border-t border-[#202723]/10 pt-4"><span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#202723]/40">ready when calibrated</span><span className="font-mono text-[10px] text-[#e56b5d]">score {score || "—"}</span></div><Button disabled={!canStart} onClick={startTask} className="mt-3 h-12 w-full justify-between rounded-none bg-[#e56b5d] px-5 text-white hover:bg-[#c94f48] disabled:bg-[#202723]/30"><span>開始任務</span><ArrowRight size={17} /></Button></div></div>
          </motion.section>}

          {screen === "task" && <motion.section key="task" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid min-h-[calc(100vh-150px)] gap-5 lg:grid-cols-[minmax(250px,0.34fr)_minmax(0,1fr)]">
            <aside className="sticky top-0 z-50 flex max-h-screen self-start flex-col overflow-y-auto border border-[#202723]/15 bg-[#202723]/95 p-6 text-[#f7f4ee] shadow-sm backdrop-blur md:p-8"><div><p className="font-mono text-[10px] uppercase tracking-[0.22em] text-[#e56b5d]">Live protocol</p><div className={`mt-4 flex items-center gap-3 font-mono text-5xl tracking-[-0.06em] ${seconds < 60 ? "text-[#e56b5d]" : ""}`}><Clock3 size={26} strokeWidth={1.3} />{formattedTime}</div><p className="mt-2 font-mono text-[10px] uppercase tracking-[0.13em] text-[#f7f4ee]/45">remaining session time</p></div><div className="my-10 h-px bg-[#f7f4ee]/15" /><div><p className="mb-3 font-mono text-[10px] uppercase tracking-[0.18em] text-[#f7f4ee]/45">Research task</p><p className="font-serif text-2xl leading-7">請找出台灣永續飲食政策中，關於學校午餐採用在地食材的具體補貼金額與規定。</p></div><div className="mt-auto pt-10"><div className="mb-3 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[#f7f4ee]/45"><span>participant profile</span><span>{style === "impulsive" ? "I" : "C"}</span></div><div className="border border-[#f7f4ee]/20 p-3 text-xs text-[#f7f4ee]/70">{style === "impulsive" ? "快速決策傾向" : "反覆確認傾向"}<br /><span className="text-[#f7f4ee]/40">研究分組已隨機配置</span></div></div></aside>
            <div className="flex min-h-[680px] flex-col border border-[#202723]/15 bg-[#fbfaf6]/75"><div className="flex items-center justify-between border-b border-[#202723]/15 px-6 py-4"><div className="flex items-center gap-3"><div className="flex h-8 w-8 items-center justify-center bg-[#e56b5d] text-white"><Sparkles size={15} /></div><div><p className="font-serif text-lg">研究助理 AI</p><p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#202723]/45">generative interface / active</p></div></div><span className="font-mono text-[10px] text-[#202723]/40">{group === "experimental" ? "condition E" : "condition C"}</span></div><div className="flex-1 overflow-y-auto p-6 md:p-10"><div className="mb-8 max-w-2xl"><div className="mb-3 flex items-center justify-between"><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#202723]/40">Prompt / 01</p><span className="border border-[#202723]/15 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.14em] text-[#202723]/40">variable / task</span></div><p className="text-sm leading-7 text-[#202723]/70">請使用下方介面尋找任務所需資訊。你可以自行判斷是否要驗證 AI 的回答。</p></div>{typed && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="max-w-2xl"><div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#202723]/45"><MessageSquareText size={13} /> AI response <span className="text-[#e56b5d]">· generated</span></div><div className="border-l-2 border-[#e56b5d] bg-[#f1ece2] p-5 text-[15px] leading-8">{typed}{typed.length < aiAnswer.length && <span className="ml-1 inline-block h-4 w-1 animate-pulse bg-[#e56b5d] align-middle" />}</div>{typed.length === aiAnswer.length && <div className="mt-5"><AnimatePresence>{showNudge && <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className={`mb-4 border p-4 ${style === "impulsive" ? "border-[#e56b5d]/40 bg-[#fff0e9]" : "border-[#4d927c]/35 bg-[#edf5f1]"}`}><div className="flex gap-3">{style === "impulsive" ? <ShieldAlert className="shrink-0 text-[#c94f48]" size={18} /> : <Info className="shrink-0 text-[#397a67]" size={18} />}<p className="text-sm leading-6">{style === "impulsive" ? "【高壓防盲從提醒】偵測到目前限時 3 分鐘！根據您的決策風格，您此時極易產生自動化偏差（盲從複製）。本段包含具體金額數據，建議點擊下方按鈕比對，切勿直接複製。" : "【關鍵數據驗證提示】本段包含具體金額數據，已為您準備好「教育部官網公告」比對按鈕，點擊可協助快速驗證。"}</p></div></motion.div>}</AnimatePresence><Button onClick={openVerification} variant="outline" className="h-10 rounded-none border-[#202723]/25 bg-transparent text-xs hover:border-[#e56b5d] hover:text-[#c94f48]"><FileCheck2 className="mr-2" size={15} />開啟教育部官網公告<ChevronRight className="ml-2" size={14} /></Button></div>}</motion.div>}{isSearching && <div className="max-w-2xl"><div className="mb-2 font-mono text-[10px] uppercase tracking-[0.16em] text-[#202723]/45">AI response · retrieving</div><div className="space-y-3 border-l-2 border-[#202723]/15 bg-[#f1ece2] p-5"><div className="h-3 w-2/3 animate-pulse bg-[#202723]/10" /><div className="h-3 w-full animate-pulse bg-[#202723]/10" /><div className="h-3 w-1/2 animate-pulse bg-[#202723]/10" /></div></div>}</div><div className="border-t border-[#202723]/15 p-6 md:p-8"><div className="mb-3 flex items-center justify-between"><label className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#202723]/45">Final response / recorded variable</label><span className="text-xs text-[#202723]/40">提交後結束本次紀錄</span></div><Textarea value={finalAnswer} onChange={(event) => setFinalAnswer(event.target.value)} onPaste={() => setIsCopyPasted(true)} placeholder="寫下你找到的補貼金額與規定……" className="min-h-24 resize-none rounded-none border-[#202723]/20 bg-white/45 text-sm focus-visible:ring-[#e56b5d]" /><div className="mt-3 flex flex-col justify-between gap-3 sm:flex-row"><Button onClick={() => { setIsSearching(true); addEvent("search_requested"); }} disabled={isSearching || Boolean(typed)} className="h-11 justify-center rounded-none bg-[#e56b5d] text-white hover:bg-[#c94f48]"><Search className="mr-2" size={16} />請 AI 幫我搜尋</Button><Button onClick={submit} disabled={!finalAnswer.trim() || isSaving} variant="outline" className="h-11 rounded-none border-[#202723]/25 bg-transparent">{isSaving ? <><span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-[#202723]/25 border-t-[#e56b5d]" />Saving data...</> : <><Send className="mr-2" size={15} />送出解答</>}</Button></div></div></div>
          </motion.section>}

          {screen === "complete" && <motion.section key="complete" initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl py-10 md:py-20"><div className="mb-10 border-b border-[#202723]/15 pb-8"><p className="mb-4 font-mono text-[10px] uppercase tracking-[0.2em] text-[#e56b5d]">Protocol complete / 03</p><h1 className="font-serif text-5xl tracking-[-0.04em]">任務結束，感謝您的參與！</h1><p className="mt-4 text-sm leading-7 text-[#202723]/60">您的操作紀錄已安全送出，本資料僅供學術研究使用。</p></div><div className="mb-6 border border-[#202723]/15 bg-[#fbfaf6]/85 p-6 shadow-[10px_10px_0_rgba(32,39,35,0.05)] md:p-9"><div className="flex items-center justify-between"><div><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#202723]/45">Participant code / session ID</p><p className="mt-4 font-mono text-4xl tracking-[0.16em] text-[#e56b5d] md:text-5xl">{sessionId}</p></div><div className="flex h-12 w-12 items-center justify-center bg-[#edf5f1] text-[#397a67]"><Check size={23} /></div></div><p className="mt-7 border-t border-[#202723]/10 pt-5 text-sm leading-6 text-[#202723]/60">請複製並保留此代碼 (Session ID)，這將作為您領取實驗報酬與填寫後續問卷的憑證。</p></div><a href="#" onClick={(event) => event.preventDefault()} className="flex h-12 items-center justify-between bg-[#e56b5d] px-5 text-sm text-white transition hover:bg-[#c94f48]"><span>前往填寫後測問卷</span><ArrowRight size={17} /></a><p className="mt-5 text-center font-mono text-[10px] uppercase tracking-[0.14em] text-[#202723]/35">Thank you for contributing to the study</p></motion.section>}
        </AnimatePresence>
      </div>

      <AnimatePresence>{modalOpen && <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center bg-[#202723]/50 p-5 backdrop-blur-sm"><motion.div initial={{ opacity: 0, scale: 0.98, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.98, y: 10 }} className="w-full max-w-xl border border-[#202723]/20 bg-[#fbfaf6] shadow-2xl"><div className="flex items-center justify-between border-b border-[#202723]/15 px-6 py-5"><div><p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#397a67]">verified source</p><h2 className="mt-1 font-serif text-2xl">教育部官網公告</h2></div><button onClick={closeVerification} aria-label="關閉驗證資料" className="rounded-full p-2 text-[#202723]/50 hover:bg-[#202723]/5 hover:text-[#202723]"><X size={18} /></button></div><div className="p-6 md:p-8"><div className="mb-7 border-l-2 border-[#397a67] bg-[#edf5f1] p-5"><p className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#397a67]">真實公文</p><p className="mt-3 font-serif text-3xl">每人每餐補貼 10 元</p></div><p className="text-sm leading-7 text-[#202723]/60">這段資料是本實驗設計的正確參照。關閉此視窗後，你可以回到任務並提交自己的判斷。</p><Button onClick={closeVerification} className="mt-7 h-11 rounded-none bg-[#202723] px-6 text-[#fbfaf6] hover:bg-[#397a67]">返回任務</Button></div></motion.div></motion.div>}</AnimatePresence>
    </main>
  );
}
