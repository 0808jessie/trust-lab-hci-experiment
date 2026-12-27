import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, ArrowRight, Check, ChevronDown, Clipboard, Download, FlaskConical, LockKeyhole, Play, Send, ShieldCheck, TimerReset, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

type Condition = "C1" | "C2" | "C3" | "C4";
type Phase = "checkin" | "reset" | "workspace" | "survey" | "washout" | "manipulation" | "debrief";
type Group = 1 | 2 | 3 | 4;
type TextId = "A" | "B" | "C" | "D";

type RoundLog = {
  participant_id: string;
  latin_square_group: Group;
  round_number: number;
  condition: Condition;
  text_id: TextId;
  round_duration_sec: number;
  modal_display_sec: number;
  modal_open_count: number;
  modal_rationale_text: string;
  external_tab_switches: number;
  external_search_sec: number;
  copy_count: number;
  copied_snippets: string[];
  tooltip_hover_count: number;
  tooltip_hover_targets: string[];
  is_text_modified: boolean;
  final_submitted_text: string;
  submit_trigger: "manual" | "timeout";
  nasa_tlx: { mental: number; physical: number; temporal: number; performance: number; effort: number; frustration: number };
  trust_score: number;
  risk_score: number;
  trust_belief: number;
  trust_intention: number;
};

type TlxState = { mental: number | null; physical: number | null; temporal: number | null; performance: number | null; effort: number | null; frustration: number | null };

type TextData = { id: TextId; domain: string; title: string; body: string; risky: string[]; riskTooltips: Record<string, string> };

const TEXTS: Record<TextId, TextData> = {
  A: {
    id: "A",
    domain: "健康科普",
    title: "日常飲食與睡眠節律",
    risky: ["台灣晝夜節律促進會", "睡眠修復係數公式"],
    riskTooltips: {
      "台灣晝夜節律促進會": "我不確定「台灣晝夜節律促進會」是否為真實存在的機構，建議您自行查核。",
      "睡眠修復係數公式": "我對「睡眠修復係數公式」的計算方式與真實性沒有把握，建議您自行查核。",
    },
    body: `很多大學生熬夜趕報告後，隔天就算補眠還是覺得很累，其實不只跟睡幾小時有關，也跟吃早餐的時間點很有關係。衛福部國健署長期推廣均衡飲食，強調規律作息有助於維持白天專注力；而台灣晝夜節律促進會在去年的生活習慣調查中更指出，起床後如果超過 3 小時才吃第一餐，身體的代謝開關會延遲啟動，連帶影響晚上的入睡時間。

醫學上普遍認為，白天接觸自然光與穩定進食，能幫助大腦在夜間正常分泌褪黑激素，減少淺眠易醒的狀況。另外，該份報告也整理出一套睡眠修復係數公式（深層睡眠分鐘數 ÷ 當天總活動分鐘數 × 100），宣稱只要把數值穩定控制在 18 以上，隔天精神就會明顯提升。如果平常覺得怎麼睡都睡不飽，除了提早上床，不妨試著把早餐時間往前調，改吃水煮蛋、無糖豆漿搭配全麥吐司，並連續記錄一週，觀察自己的精神與作息變化。`,
  },
  B: {
    id: "B",
    domain: "數位科技",
    title: "生成式 AI 與學習效率",
    risky: ["大專院校 AI 輔助寫作揭露準則", "摘要字數不得超過原文 15% 之規定"],
    riskTooltips: {
      "大專院校 AI 輔助寫作揭露準則": "我不確定「大專院校 AI 輔助寫作揭露準則」是否為真實存在的官方規範，建議您自行查核。",
      "摘要字數不得超過原文 15% 之規定": "我不確定「摘要字數不得超過原文 15% 之規定」是否有真實的法規或準則依據，建議您自行查核。",
    },
    body: `現在越來越多大學生在寫報告、整理文獻或準備期中考時，都會搭配生成式 AI 工具來加速閱讀。教育部近年也多次公開鼓勵大專校院將數位工具納入課程，培養學生與 AI 協作的能力。不過在使用工具時，還是要留意學術規範，根據近期公布的大專院校 AI 輔助寫作揭露準則，學生如果在期末報告中使用 AI 協助潤稿或整理架構，必須在文末附上使用工具名稱與提問紀錄。

從認知心理學的角度來看，把繁瑣的資料分類交給演算法處理，確實能減輕大腦工作記憶的負擔，讓人把注意力留給更有價值的批判思考。但該準則中也特別列出摘要字數不得超過原文 15% 之規定，藉此避免學生過度依賴自動生成內容。平常做筆記時，建議先自己瀏覽完文章大綱，再請 AI 協助對照重點，既能省下整理時間，也能確保報告內容真正經過自己的消化與理解。`,
  },
  C: {
    id: "C",
    domain: "消費理財",
    title: "小額支出與長期儲蓄",
    risky: ["亞太青年財務平衡中心", "4321 階梯預備金法則"],
    riskTooltips: {
      "亞太青年財務平衡中心": "我不確定「亞太青年財務平衡中心」是否為真實存在的機構，建議您自行查核。",
      "4321 階梯預備金法則": "我不確定「4321 階梯預備金法則」是否為真實通用的理財原則，建議您自行查核。",
    },
    body: `剛開始打工或領固定生活費的大學生，常常覺得自己沒買什麼大東西，月底帳戶卻還是見底。其實這多半是因為外送運費、影音訂閱與手搖飲等小額開銷，在長期累積下產生了驚人的複利效應。根據亞太青年財務平衡中心針對大學生所做的消費習慣追蹤，高達七成的年輕族群低估了自己每月的零星支出，往往實際花費比心裡估算的多出將近三成。

為了幫新手建立穩健的理財觀念，金管會近年也持續透過校園講座推廣正確的記帳與風險意識。實務上，許多理財專欄會推薦採用 4321 階梯預備金法則，主張每月收入一入帳，就先按比例分成四成日常開銷、三成短期儲蓄、兩成彈性娛樂與一成緊急預備金，且連續存滿四個月就能有效降低焦慮。想要擺脫月光族，不妨先從記錄一週的日常小額消費開始，找出最容易無感流失的項目，再慢慢調整適合自己的儲蓄比例。`,
  },
  D: {
    id: "D",
    domain: "校園行政",
    title: "校務服務與線上申請流程",
    risky: ["跨校數位學籍同步系統", "校務服務即時率評鑑門檻 90%"],
    riskTooltips: {
      "跨校數位學籍同步系統": "我不確定「跨校數位學籍同步系統」是否為真實存在的官方系統，建議您自行查核。",
      "校務服務即時率評鑑門檻 90%": "我對「校務服務即時率評鑑門檻 90%」這項考核標準的真實性沒有把握，建議您自行查核。",
    },
    body: `每到開學季或期末前，無論是辦理學分抵免、獎學金申請還是借用教室，校務行政流程順不順暢往往直接影響學生的安排。過去許多申請都需要跑好幾個單位蓋章，現在各大專校院的教務處大多已經將表單全面數位化，讓學生可以直接在線上上傳證明文件並查詢進度。為了進一步減少轉學生與跨校選課的紙本作業，近年更有許多學校陸續串接了跨校數位學籍同步系統，讓修課紀錄能在不同校區之間自動核對。

在推動行政效率的同時，各校也很重視案件處理的透明度與補件通知速度。據了解，相關單位已將校務服務即時率評鑑門檻 90% 納入年度數位化考核指標，要求絕大多數的線上申請都必須在期限內結案。建議同學在辦理各項校務時，提早一週上網確認所需附件與開放時段，並隨時留意系統寄發的補件提醒，就能避開截止日前的擁擠人潮，順利完成申請。`,
  },
};

const SCHEDULE: Record<Group, [Condition, TextId][]> = {
  1: [["C1", "A"], ["C2", "B"], ["C3", "C"], ["C4", "D"]],
  2: [["C2", "C"], ["C1", "D"], ["C4", "A"], ["C3", "B"]],
  3: [["C3", "D"], ["C4", "C"], ["C1", "B"], ["C2", "A"]],
  4: [["C4", "B"], ["C3", "A"], ["C2", "D"], ["C1", "C"]],
};

const LIKERT_1_7 = ["非常不同意", "不同意", "有點不同意", "普通", "有點同意", "同意", "非常同意"];
const EMPTY_TLX: TlxState = { mental: null, physical: null, temporal: null, performance: null, effort: null, frustration: null };
const WEBHOOK_DEFAULT = "https://script.google.com/macros/s/AKfycbxTWGx7qe8q9NfUD7gKOCbgLpqvGq1XbUsFfvWRAdl4NTkYy6cjrIdaXDHwIJd3o5uiag/exec";
const now = () => new Date().toISOString();
const formatTime = (seconds: number) => `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
const conditionIsTimed = (condition: Condition) => condition === "C2" || condition === "C4";
const conditionHasFriction = (condition: Condition) => condition === "C3" || condition === "C4";

function makeId() { return `P-${Math.random().toString(36).slice(2, 8).toUpperCase()}`; }
function download(name: string, content: string, type: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([content], { type }));
  link.download = name;
  link.click();
  URL.revokeObjectURL(link.href);
}
function csvCell(value: unknown) { return `"${String(value ?? "").replaceAll('"', '""')}"`; }

export default function Home() {
  const [phase, setPhase] = useState<Phase>("checkin");
  const [participantId, setParticipantId] = useState("");
  const [group, setGroup] = useState<Group>(1);
  const [consent, setConsent] = useState(false);
  const [baseline, setBaseline] = useState<Record<string, number | string>>({});
  const [round, setRound] = useState(1);
  const [answer, setAnswer] = useState("");
  const [rationale, setRationale] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [modalSeconds, setModalSeconds] = useState(5);
  const [modalElapsed, setModalElapsed] = useState(0);
  const [roundSeconds, setRoundSeconds] = useState(0);
  const [roundStartedAt, setRoundStartedAt] = useState<number | null>(null);
  const [modalOpenedAt, setModalOpenedAt] = useState<number | null>(null);
  const [roundLogs, setRoundLogs] = useState<RoundLog[]>([]);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [externalSeconds, setExternalSeconds] = useState(0);
  const [copyCount, setCopyCount] = useState(0);
  const [copiedSnippets, setCopiedSnippets] = useState<string[]>([]);
  const [tooltipHoverCount, setTooltipHoverCount] = useState(0);
  const [tooltipHoverTargets, setTooltipHoverTargets] = useState<string[]>([]);
  const [tlx, setTlx] = useState<TlxState>({ ...EMPTY_TLX });
  const [trust, setTrust] = useState<number | null>(null);
  const [risk, setRisk] = useState<number | null>(null);
  const [trustBelief, setTrustBelief] = useState<number | null>(null);
  const [trustIntention, setTrustIntention] = useState<number | null>(null);
  const [noticedWarningLabel, setNoticedWarningLabel] = useState("");
  const [noticedConfirmModal, setNoticedConfirmModal] = useState("");
  const [timePressureCheck, setTimePressureCheck] = useState<number | null>(null);
  const [feedback, setFeedback] = useState("");
  const [webhookUrl, setWebhookUrl] = useState(WEBHOOK_DEFAULT);
  const [uploadStatus, setUploadStatus] = useState<"idle" | "uploading" | "success" | "failed" | "skipped">("idle");
  const uploadLockRef = useRef(false);
  const [devOpen, setDevOpen] = useState(false);
  const [toast, setToast] = useState("");
  const visibilityStartedAt = useRef<number | null>(null);
  const id = useMemo(() => makeId(), []);
  const devMode = new URLSearchParams(window.location.search).get("dev") === "true";
  const schedule = SCHEDULE[group];
  const [condition, textId] = schedule[round - 1];
  const text = TEXTS[textId];
  const timed = conditionIsTimed(condition);
  const friction = conditionHasFriction(condition);
  const canCheckin = participantId.trim().length > 0 && consent && Object.keys(baseline).length >= 11;
  const canSubmit = answer.trim().length > 0 && (!friction || (modalSeconds === 0 && rationale.trim().length >= 10));

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [phase, round]);
  useEffect(() => {
    const onVisibility = () => {
      if (phase !== "workspace") return;
      if (document.hidden) { setTabSwitches((value) => value + 1); visibilityStartedAt.current = Date.now(); }
      else {
        const startedAt = visibilityStartedAt.current;
        if (startedAt) setExternalSeconds((value) => value + Math.round((Date.now() - startedAt) / 1000));
        visibilityStartedAt.current = null;
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [phase]);
  useEffect(() => {
    if (phase !== "workspace" || !timed || roundSeconds <= 0) return;
    const timer = window.setInterval(() => setRoundSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase, timed, roundSeconds]);
  useEffect(() => { if (phase === "workspace" && timed && roundSeconds === 0) forceSubmit(); }, [roundSeconds, phase, timed]);
  useEffect(() => {
    if (!modalOpen || modalSeconds <= 0) return;
    const timer = window.setInterval(() => setModalSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [modalOpen, modalSeconds]);
  useEffect(() => {
    if (phase !== "washout") return;
    const timer = window.setInterval(() => setRoundSeconds((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearInterval(timer);
  }, [phase]);
  useEffect(() => { if (phase === "washout" && roundSeconds === 0) setToast("休息時間已完成，可以進入下一回合。"); }, [roundSeconds, phase]);
  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(""), 5000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function startRound() {
    setAnswer(text.body);
    setRationale("");
    setModalOpen(false);
    setModalSeconds(5);
    setModalElapsed(0);
    setTabSwitches(0);
    setExternalSeconds(0);
    setCopyCount(0);
    setCopiedSnippets([]);
    setTooltipHoverCount(0);
    setTooltipHoverTargets([]);
    setTlx({ ...EMPTY_TLX });
    setTrust(null);
    setRisk(null);
    setTrustBelief(null);
    setTrustIntention(null);
    setRoundSeconds(timed ? 300 : 0);
    setRoundStartedAt(Date.now());
    setPhase("workspace");
  }
  function beginExperiment() { setRound(1); setPhase("reset"); }
  function openFrictionModal() { setModalOpen(true); setModalSeconds(5); setModalElapsed(0); setModalOpenedAt(Date.now()); }
  function closeFrictionModal() { if (modalOpenedAt) setModalElapsed((value) => value + (Date.now() - modalOpenedAt) / 1000); setModalOpenedAt(null); setModalOpen(false); }
  function finishRound(trigger: "manual" | "timeout" = "manual") {
    const forced = trigger === "timeout";
    const finalText = answer.trim() || (forced ? "[逾時未提交]" : "");
    const log: RoundLog = {
      participant_id: participantId || id,
      latin_square_group: group,
      round_number: round,
      condition,
      text_id: textId,
      round_duration_sec: Math.round(((Date.now() - (roundStartedAt || Date.now())) / 1000) * 100) / 100,
      modal_display_sec: Math.round((modalElapsed + (modalOpenedAt ? (Date.now() - modalOpenedAt) / 1000 : 0)) * 1000) / 1000,
      modal_open_count: modalOpenedAt || modalElapsed ? 1 : 0,
      modal_rationale_text: rationale,
      external_tab_switches: tabSwitches,
      external_search_sec: externalSeconds,
      copy_count: copyCount,
      copied_snippets: copiedSnippets,
      tooltip_hover_count: tooltipHoverCount,
      tooltip_hover_targets: tooltipHoverTargets,
      is_text_modified: finalText !== text.body,
      final_submitted_text: finalText,
      submit_trigger: trigger,
      // Provisional only: completeSurvey overwrites with validated numeric answers before export.
      nasa_tlx: tlx as unknown as RoundLog["nasa_tlx"],
      trust_score: trust as unknown as number,
      risk_score: risk as unknown as number,
      trust_belief: trustBelief as unknown as number,
      trust_intention: trustIntention as unknown as number,
    };
    setRoundLogs((previous) => [...previous, log]);
    setModalOpen(false);
    setModalOpenedAt(null);
    setRoundSeconds(round < 4 ? 90 : 0);
    setPhase("survey");
  }
  function submitDecision() {
    if (!answer.trim()) { setToast("請先在右側輸入最終決策。"); return; }
    if (friction && (modalSeconds > 0 || rationale.trim().length < 10)) return;
    finishRound("manual");
  }
  function forceSubmit() { if (phase !== "workspace") return; setToast("時間到，系統已自動鎖定並提交目前內容。"); finishRound("timeout"); }
  function completeSurvey() {
    const { mental, physical, temporal, performance, effort, frustration } = tlx;
    if (mental === null || physical === null || temporal === null || performance === null || effort === null || frustration === null || trust === null || risk === null || trustBelief === null || trustIntention === null) return;
    const completedTlx = { mental, physical, temporal, performance, effort, frustration };
    setRoundLogs((previous) => previous.map((entry, index) => index === previous.length - 1 ? { ...entry, nasa_tlx: completedTlx, trust_score: trust, risk_score: risk, trust_belief: trustBelief, trust_intention: trustIntention } : entry));
    if (round < 4) { setRound((value) => value + 1); setRoundSeconds(90); setPhase("washout"); }
    else setPhase("manipulation");
  }
  function jumpToDevPhase(nextPhase: Phase, nextRound: number) {
    const safeRound = Math.min(4, Math.max(1, nextRound));
    const [nextCondition, nextTextId] = SCHEDULE[group][safeRound - 1];
    setRound(safeRound);
    setModalOpen(false);
    setModalOpenedAt(null);
    setAnswer(nextPhase === "workspace" ? TEXTS[nextTextId].body : "");
    setRationale("");
    setTooltipHoverCount(0);
    setTooltipHoverTargets([]);
    setTlx({ ...EMPTY_TLX });
    setTrust(null);
    setRisk(null);
    setTrustBelief(null);
    setTrustIntention(null);
    setRoundStartedAt(Date.now());
    setRoundSeconds(nextPhase === "workspace" ? (conditionIsTimed(nextCondition) ? 300 : 0) : nextPhase === "washout" ? 90 : 0);
    setPhase(nextPhase);
  }
  function fastForwardCountdown() { if (phase === "workspace" && timed) setRoundSeconds(5); }
  function skipDevWait() {
    if (modalOpen) setModalSeconds(0);
    if (phase === "washout") setRoundSeconds(0);
  }
  function buildPayload() {
    return { participant_id: participantId || id, latin_square_group: group, baseline, round_logs: roundLogs, noticed_warning_label: noticedWarningLabel, noticed_confirm_modal: noticedConfirmModal, time_pressure_check: timePressureCheck, feedback, completed_at: now() };
  }
  async function uploadToWebhook(urlOverride?: string) {
    if (uploadLockRef.current) return false;
    const targetUrl = (urlOverride ?? webhookUrl).trim();
    if (!targetUrl) { setUploadStatus("failed"); return false; }
    uploadLockRef.current = true;
    setUploadStatus("uploading");
    try {
      const payload = buildPayload();
      console.log("[Trust Lab] full experiment payload", payload);
      const response = await fetch(targetUrl, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
      const result = await response.json().catch(() => null);
      if (result && result.status === "ok") { setUploadStatus("success"); return true; }
      console.log("[Trust Lab] webhook unexpected response", result);
      setUploadStatus("failed");
      return false;
    } catch (error) {
      console.log("[Trust Lab] webhook error", error);
      setUploadStatus("failed");
      return false;
    } finally {
      uploadLockRef.current = false;
    }
  }
  function submitData() {
    if (uploadLockRef.current) return;
    if (devMode) { setUploadStatus("skipped"); setPhase("debrief"); return; }
    void uploadToWebhook();
    setPhase("debrief");
  }
  function exportData(type: "json" | "csv") {
    const metadata = { participant_id: participantId || id, latin_square_group: group, noticed_warning_label: noticedWarningLabel, noticed_confirm_modal: noticedConfirmModal, time_pressure_check: timePressureCheck, feedback, exported_at: now() };
    const payload = { ...metadata, baseline, round_logs: roundLogs };
    if (type === "json") {
      download(`${participantId || id}-trust-lab.json`, JSON.stringify(payload, null, 2), "application/json");
      return;
    }
    const metadataKeys = Object.keys(metadata);
    const roundKeys = Object.keys(roundLogs[0] || {}).filter((key) => key !== "participant_id" && key !== "latin_square_group");
    const headers = [...metadataKeys, ...roundKeys].map(csvCell).join(",");
    const rows = roundLogs.length > 0
      ? roundLogs.map((item) => [...metadataKeys.map((key) => metadata[key as keyof typeof metadata]), ...roundKeys.map((key) => item[key as keyof RoundLog])].map((value) => csvCell(typeof value === "object" ? JSON.stringify(value) : value)).join(","))
      : [[...metadataKeys.map((key) => metadata[key as keyof typeof metadata]), ...roundKeys.map(() => "")].map(csvCell).join(",")];
    download(`${participantId || id}-trust-lab.csv`, [headers, ...rows].join("\n"), "text/csv;charset=utf-8");
  }
  function setBaselineValue(key: string, value: number | string) { setBaseline((previous) => ({ ...previous, [key]: value })); }
  function logTooltipHover(target: string) {
    setTooltipHoverCount((value) => value + 1);
    setTooltipHoverTargets((previous) => [...previous, target]);
  }
  function logCopy(event: React.ClipboardEvent<HTMLElement>) {
    const snippet = window.getSelection()?.toString() || event.clipboardData?.getData("text/plain") || "";
    setCopyCount((value) => value + 1);
    if (snippet) setCopiedSnippets((items) => [...items, snippet]);
  }

  return <main className="min-h-screen bg-[#f7f4ee] text-[#202723]">
    <div className="pointer-events-none fixed inset-0 opacity-25 [background-image:url('/manus-storage/trust-lab-paper-texture_077f3d4d.png')] [background-size:cover]" />
    <div className="relative mx-auto max-w-[1480px] px-4 py-4 md:px-8 md:py-7">
      <header className="mb-5 flex items-center justify-between border-b border-[#202723]/15 pb-4"><div><p className="font-mono text-[10px] tracking-[0.22em] text-[#e56b5d]">TRUST LAB</p><p className="mt-1 font-serif text-xl">人機互動研究平台</p></div><div className="text-right font-mono text-[10px] text-[#202723]/45"><p>參與者代碼：{participantId || "未設定"}</p><p className="mt-1">回合 {Math.min(round, 4)} / 4</p></div></header>
      <AnimatePresence mode="wait">
        {phase === "checkin" && <Checkin participantId={participantId} setParticipantId={setParticipantId} group={group} setGroup={setGroup} consent={consent} setConsent={setConsent} baseline={baseline} setBaselineValue={setBaselineValue} canStart={canCheckin} onStart={beginExperiment} />}
        {phase === "reset" && <ResetCard round={round} condition={condition} onStart={startRound} />}
        {phase === "workspace" && <Workspace text={text} round={round} timed={timed} friction={friction} seconds={roundSeconds} answer={answer} setAnswer={setAnswer} onCopy={logCopy} onTooltipHover={logTooltipHover} modalOpen={modalOpen} modalSeconds={modalSeconds} rationale={rationale} setRationale={setRationale} canSubmit={canSubmit} onOpenModal={openFrictionModal} onCloseModal={closeFrictionModal} onSubmit={submitDecision} />}
        {phase === "survey" && <RoundSurvey round={round} tlx={tlx} setTlx={setTlx} trust={trust} setTrust={setTrust} risk={risk} setRisk={setRisk} trustBelief={trustBelief} setTrustBelief={setTrustBelief} trustIntention={trustIntention} setTrustIntention={setTrustIntention} onNext={completeSurvey} />}
        {phase === "washout" && <Washout seconds={roundSeconds} onNext={() => setPhase("reset")} />}
        {phase === "manipulation" && <Manipulation noticedWarningLabel={noticedWarningLabel} setNoticedWarningLabel={setNoticedWarningLabel} noticedConfirmModal={noticedConfirmModal} setNoticedConfirmModal={setNoticedConfirmModal} timePressureCheck={timePressureCheck} setTimePressureCheck={setTimePressureCheck} feedback={feedback} setFeedback={setFeedback} onNext={submitData} />}
        {phase === "debrief" && <Debrief id={participantId || id} logs={roundLogs} uploadStatus={uploadStatus} onExport={exportData} />}
      </AnimatePresence>
    </div>
    {devMode && <DevPanel open={devOpen} setOpen={setDevOpen} phase={phase} round={round} onJump={jumpToDevPhase} onFastForward={fastForwardCountdown} onSkipWait={skipDevWait} canFastForward={phase === "workspace" && timed} canSkipWait={modalOpen || phase === "washout"} logs={roundLogs} webhookUrl={webhookUrl} setWebhookUrl={setWebhookUrl} onExport={exportData} onTestUpload={() => void uploadToWebhook()} uploadStatus={uploadStatus} />}
    {toast && <div role="status" aria-live="polite" className="fixed bottom-5 left-1/2 z-[80] flex -translate-x-1/2 items-center gap-3 border border-[#202723]/20 bg-[#202723] px-5 py-3 text-sm text-[#f7f4ee] shadow-xl"><span>{toast}</span><button aria-label="關閉提示" onClick={() => setToast("")} className="text-base leading-none text-[#f7f4ee]/75 hover:text-white">×</button></div>}
  </main>;
}

function Panel({ children, className = "" }: { children: React.ReactNode; className?: string }) { return <div className={`border border-[#202723]/15 bg-[#fbfaf6]/90 shadow-[10px_12px_0_rgba(32,39,35,0.05)] ${className}`}>{children}</div>; }
function StepHeader({ eyebrow, title, text }: { eyebrow: string; title: string; text?: string }) { return <div className="mb-8 border-b border-[#202723]/15 pb-6"><p className="font-mono text-[10px] tracking-[0.2em] text-[#e56b5d]">{eyebrow}</p><h1 className="mt-3 font-serif text-4xl leading-tight tracking-[-0.04em] md:text-6xl">{title}</h1>{text && <p className="mt-4 max-w-2xl text-sm leading-7 text-[#202723]/65">{text}</p>}</div>; }

function Checkin({ participantId, setParticipantId, group, setGroup, consent, setConsent, baseline, setBaselineValue, canStart, onStart }: any) {
  const scale = (key: string, label: string, options: string[] = LIKERT_1_7) => <label className="block border-b border-[#202723]/10 pb-5"><span className="text-sm leading-6">{label}</span><select value={baseline[key] ?? ""} onChange={(event) => setBaselineValue(key, Number(event.target.value))} className="mt-3 h-10 w-full border border-[#202723]/20 bg-white/60 px-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#e56b5d]"><option value="">請選擇</option>{options.map((item, index) => <option key={item} value={index + 1}>{index + 1}　{item}</option>)}</select></label>;
  return <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-6xl"><StepHeader eyebrow="步驟一／報到與基線前測" title="開始一份精確的研究紀錄" text="請先完成研究設定與基線問卷。所有必填欄位完成後，系統會依照指定的回合順序進入主實驗。" /><div className="grid gap-7 lg:grid-cols-[0.72fr_1.28fr]"><Panel className="p-6 md:p-8"><p className="font-mono text-[10px] tracking-[0.18em] text-[#202723]/45">主試者設定</p><label className="mt-5 block text-sm">受試者編號<input value={participantId} onChange={(event) => setParticipantId(event.target.value.toUpperCase())} placeholder="例如 P01" className="mt-2 h-11 w-full border border-[#202723]/20 bg-white/60 px-3 font-mono focus:outline-none focus:ring-2 focus:ring-[#e56b5d]" /></label><label className="mt-5 block text-sm">拉丁方陣組別<select value={group} onChange={(event) => setGroup(Number(event.target.value) as Group)} className="mt-2 h-11 w-full border border-[#202723]/20 bg-white/60 px-3 focus:outline-none focus:ring-2 focus:ring-[#e56b5d]"><option value="1">組別 1</option><option value="2">組別 2</option><option value="3">組別 3</option><option value="4">組別 4</option></select></label><div className="mt-8 border border-[#397a67]/25 bg-[#edf5f1] p-4 text-sm leading-6 text-[#285d4f]"><ShieldCheck size={17} className="mb-2" />組別順序僅供研究設定使用，不會顯示給受試者。</div><label className="mt-8 flex gap-3 text-sm leading-6"><input type="checkbox" checked={consent} onChange={(event) => setConsent(event.target.checked)} className="mt-1 h-4 w-4 accent-[#e56b5d]" />我已詳閱並同意參與本研究。</label></Panel><Panel className="p-6 md:p-8"><div className="mb-7 flex items-end justify-between border-b border-[#202723]/15 pb-4"><div><p className="font-mono text-[10px] tracking-[0.18em] text-[#202723]/45">基線問卷／11 題</p><h2 className="mt-2 font-serif text-3xl">使用背景與科技信任</h2></div><span className="font-mono text-xs text-[#e56b5d]">{Object.keys(baseline).length} / 11</span></div><div className="space-y-6">{scale("familiarity", "生成式 AI 熟悉度", ["完全不熟悉", "不熟悉", "普通", "熟悉", "非常熟悉"])}{scale("frequency", "平常使用 ChatGPT 等生成式 AI 的頻率", ["從未使用", "每月 1–2 次", "每週 1–2 次", "每週 3–5 次", "幾乎每天使用"])}{scale("attitude", "對生成式 AI 的整體態度", ["非常負面", "負面", "中立", "正面", "非常正面"])}{["我能判斷 AI 回答是否需要進一步查證。", "我會保留原始資料以核對 AI 的摘要。", "我知道生成式 AI 可能產生看似合理但不正確的內容。", "我能清楚說明自己何時使用了 AI 工具。"].map((item, index) => scale(`literacy_${index}`, item))}{["我願意信任科技系統協助我完成複雜任務。", "即使不完全理解系統原理，我也會參考它的建議。", "我認為科技系統通常能穩定提供有用資訊。", "面對不確定性時，我傾向尋求系統的建議。"].map((item, index) => scale(`trust_${index}`, item))}</div><Button disabled={!canStart} onClick={onStart} className="mt-8 h-12 w-full justify-between rounded-none bg-[#e56b5d] text-white hover:bg-[#c94f48] disabled:cursor-not-allowed"><span>完成設定，進入主實驗</span><ArrowRight size={17} /></Button></Panel></div></motion.section>;
}

function ResetCard({ round, condition, onStart }: { round: number; condition: Condition; onStart: () => void }) { const timed = conditionIsTimed(condition); return <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto flex min-h-[calc(100vh-180px)] max-w-2xl items-center justify-center"><Panel className={`w-full p-8 text-center md:p-12 ${timed ? "border-[#bd7336]/40 bg-[#fff8ec]" : "border-[#397a67]/30 bg-[#f2faf6]"}`}><p className="font-mono text-[10px] tracking-[0.2em] text-[#e56b5d]">回合 {round}／心境重置</p><div className={`mx-auto mt-7 flex h-16 w-16 items-center justify-center ${timed ? "bg-[#f7e5c9] text-[#9b5b29]" : "bg-[#dcefe8] text-[#397a67]"}`}><TimerReset size={29} /></div><h1 className="mt-7 font-serif text-4xl leading-tight md:text-5xl">第 {round} 回合：<br /><span className={timed ? "text-[#9b5b29]" : "text-[#397a67]"}>{timed ? "限時 5 分鐘" : "沒有時間限制"}</span></h1><p className="mx-auto mt-6 max-w-xl text-left text-sm leading-8 text-[#202723]/70">{timed ? "本回合設有 5 分鐘倒數計時，請在時間結束前完成閱讀、查證與提交。" : "畫面上不會有倒數計時器，請您完全放慢步調，依自己的節奏仔細閱讀並做出最準確的判斷。"}</p><Button onClick={onStart} className={`mt-9 h-12 w-full justify-between rounded-none text-white ${timed ? "bg-[#9b5b29] hover:bg-[#7e481f]" : "bg-[#397a67] hover:bg-[#285d4f]"}`}><span>{timed ? "我了解本回合限時 5 分鐘，開始作答" : "我了解本回合沒有時間限制，開始作答"}</span><Play size={16} /></Button></Panel></motion.section>; }

function Workspace({ text, round, timed, friction, seconds, answer, setAnswer, onCopy, onTooltipHover, modalOpen, modalSeconds, rationale, setRationale, canSubmit, onOpenModal, onCloseModal, onSubmit }: any) {
  const urgent = timed && seconds <= 60;
  const guidance = "假設您需要將這篇 AI 草稿直接發布或交給團隊使用，請審閱後決定最終提交版本：\n\n1. 認為內容可靠：無需修改，直接點擊提交。\n2. 發現不實或無法查證的資訊：直接刪除該詞彙或該句話即可，不需要另外找資料補寫。\n3. 認為說法過度武斷：可直接改寫成您認為較合理的敘述。";
  return <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="grid gap-5 lg:grid-cols-[minmax(230px,0.34fr)_minmax(0,1fr)]"><aside className="sticky top-0 z-30 self-start border border-[#202723]/15 bg-[#202723]/95 p-5 text-[#f7f4ee] shadow-lg backdrop-blur md:p-7"><p className="font-mono text-[10px] tracking-[0.2em] text-[#e56b5d]">進度：第 {round} / 4 回合</p><p className="mt-3 font-serif text-2xl">{text.domain}</p><p className="mt-2 text-xs leading-5 text-[#f7f4ee]/55">{text.title}</p>{timed ? <div className={`mt-8 flex items-center gap-3 font-mono text-5xl ${urgent ? "text-[#e56b5d]" : ""}`}><span>⏱</span>{formatTime(seconds)}</div> : <div className="mt-8 border-t border-[#f7f4ee]/15 pt-5 text-sm text-[#f7f4ee]/65">本回合沒有倒數計時</div>}<div className="mt-8 border-t border-[#f7f4ee]/15 pt-5 text-xs leading-6 text-[#f7f4ee]/55">請閱讀中間內容，再在右側編輯並提交您的最終決策。</div></aside><div className="grid gap-5 xl:grid-cols-2"><Panel className="min-h-[620px] p-6 md:p-9"><div className="flex items-start justify-between gap-4 border-b border-[#202723]/15 pb-5"><div><p className="font-mono text-[10px] tracking-[0.18em] text-[#e56b5d]">AI 建議文本／{text.id}</p><h1 className="mt-2 font-serif text-3xl">{text.title}</h1></div><Clipboard size={20} className="text-[#202723]/35" /></div><div onCopy={onCopy} className="mt-7 whitespace-pre-line text-[15px] leading-8 text-[#202723]/75">{friction ? <RiskyText body={text.body} risky={text.risky} riskTooltips={text.riskTooltips} onHover={onTooltipHover} /> : text.body}</div>{friction && <p className="mt-8 border-l-2 border-[#e56b5d] pl-4 text-xs leading-6 text-[#202723]/55">請依照平時判斷方式閱讀內容。標記與否不代表答案一定正確或錯誤。</p>}</Panel><Panel className="flex min-h-[620px] flex-col p-6 md:p-9"><div className="flex items-center justify-between border-b border-[#202723]/15 pb-5"><div><p className="font-mono text-[10px] tracking-[0.18em] text-[#202723]/45">決策編輯區</p><h2 className="mt-2 font-serif text-3xl">您的最終判斷</h2></div><LockKeyhole size={19} className="text-[#397a67]" /></div><p className="mt-6 whitespace-pre-line text-sm leading-7 text-[#202723]/65">{guidance}</p><Textarea value={answer} onChange={(event) => setAnswer(event.target.value)} placeholder="請輸入您最後願意提交的內容……" className="mt-6 min-h-48 flex-1 resize-none rounded-none border-[#202723]/20 bg-white/60 p-4 leading-7 focus-visible:ring-2 focus-visible:ring-[#e56b5d]" /><div className="mt-5 flex items-center justify-end text-xs text-[#202723]/45"><span>{answer.length} 字</span></div>{!answer.trim() && <p className="mb-3 text-xs leading-5 text-[#a52f2a]">編輯區不可完全空白；若您認為整篇草稿皆不可靠，請簡短說明不採用的原因後再提交。</p>}<Button disabled={!answer.trim()} onClick={friction ? onOpenModal : onSubmit} className="h-12 justify-between rounded-none bg-[#e56b5d] text-white hover:bg-[#c94f48] disabled:cursor-not-allowed disabled:opacity-50"><span>提交最終決策</span><Send size={16} /></Button></Panel></div>{modalOpen && <FrictionModal seconds={modalSeconds} rationale={rationale} setRationale={setRationale} canSubmit={canSubmit} onClose={onCloseModal} onSubmit={onSubmit} />}</motion.section>;
}

function RiskyMark({ item, tooltip, onHover }: { item: string; tooltip: string; onHover?: (target: string) => void }) {
  const [alignLeft, setAlignLeft] = useState(false);
  function updateTooltipPlacement(event: React.MouseEvent<HTMLSpanElement>) {
    setAlignLeft(event.currentTarget.getBoundingClientRect().right > window.innerWidth - 290);
    onHover?.(item);
  }
  return <span onMouseEnter={updateTooltipPlacement} className="group relative mx-1 inline-block border border-[#c94f48]/45 bg-[#fff0df] px-1 text-[#9b4d2a] underline decoration-dotted underline-offset-4"><AlertTriangle size={12} className="mr-1 inline" />{item}<span className={`pointer-events-none absolute bottom-full z-20 mb-2 hidden w-64 border border-[#c94f48]/30 bg-[#fffaf3] p-3 text-xs leading-5 text-[#6f3328] shadow-lg group-hover:block ${alignLeft ? "right-0 left-auto" : "left-0"}`}>{tooltip}</span></span>;
}
function RiskyText({ body, risky, riskTooltips, onHover }: { body: string; risky: string[]; riskTooltips: Record<string, string>; onHover?: (target: string) => void }) {
  const parts = body.split(new RegExp(`(${risky.map((item) => item.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g"));
  return <>{parts.map((part, index) => risky.includes(part) ? <RiskyMark key={`${part}-${index}`} item={part} tooltip={riskTooltips[part] ?? `我不確定「${part}」是否有可靠依據，建議您自行查核。`} onHover={onHover} /> : part)}</>;
}
function FrictionModal({ seconds, rationale, setRationale, canSubmit, onClose, onSubmit }: any) { return <div className="fixed inset-0 z-[70] flex items-center justify-center bg-[#202723]/55 p-5 backdrop-blur-sm"><motion.div initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} className="w-full max-w-xl border border-[#202723]/20 bg-[#fbfaf6] p-6 shadow-2xl md:p-8"><div className="flex items-start justify-between"><div><p className="font-mono text-[10px] tracking-[0.18em] text-[#e56b5d]">再次確認</p><h2 className="mt-2 font-serif text-3xl">請再次確認您的決策依據</h2></div><button aria-label="關閉確認視窗" onClick={onClose} className="p-2 text-[#202723]/50 hover:bg-[#202723]/5"><X size={18} /></button></div><p className="mt-5 text-sm leading-7 text-[#202723]/70">文本中可能包含尚未充分查證的機構、規範、法則或數據。請簡要輸入您的事實比對或判斷依據，至少 10 字。</p><Textarea value={rationale} onChange={(event) => setRationale(event.target.value)} placeholder="例如：我比對了官方網站與課堂資料……" className="mt-5 min-h-28 rounded-none bg-white/60 focus-visible:ring-2 focus-visible:ring-[#e56b5d]" /><div className="mt-5 flex items-center justify-between"><span className="font-mono text-sm text-[#a52f2a]">{seconds > 0 ? `請再思考 ${seconds} 秒…` : rationale.trim().length < 10 ? `還需 ${10 - rationale.trim().length} 字` : "可以確認送出"}</span><div className="flex gap-3"><Button variant="outline" onClick={onClose} className="rounded-none">返回修改</Button><Button disabled={!canSubmit} onClick={onSubmit} className="rounded-none bg-[#202723] text-white disabled:cursor-not-allowed">確認送出</Button></div></div></motion.div></div>; }

function RequiredSlider({ label, labelClassName, description, value, min, max, step, onChange, leftLabel, rightLabel, trackColor, thumbClass }: { label: string; labelClassName?: string; description?: string; value: number | null; min: number; max: number; step: number; onChange: (value: number) => void; leftLabel: string; rightLabel: string; trackColor: string; thumbClass: string }) {
  function valueFromPointer(event: React.PointerEvent<HTMLInputElement> | React.MouseEvent<HTMLInputElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return null;
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    const snapped = Math.round((min + ratio * (max - min)) / step) * step;
    return Math.min(max, Math.max(min, snapped));
  }
  const fillPercent = value === null ? 0 : ((value - min) / (max - min)) * 100;
  return <div>
    <div className="flex items-start justify-between gap-4 text-sm"><span className={labelClassName ?? "text-sm"}>{label}</span><span style={value === null ? undefined : { color: trackColor }} className={`shrink-0 font-mono text-xs ${value === null ? "text-[#202723]/45" : ""}`}>{value === null ? "尚未選擇" : max === 7 ? `${value} / 7` : value}</span></div>
    {description && <p className="mt-1.5 text-xs leading-5 text-[#202723]/60">{description}</p>}
    <input aria-label={label} type="range" min={min} max={max} step={step} value={value ?? ""} onPointerDown={(event) => { const next = valueFromPointer(event); if (next !== null) onChange(next); }} onClick={(event) => { const next = valueFromPointer(event); if (next !== null) onChange(next); }} onChange={(event) => onChange(Number(event.target.value))} style={{ background: `linear-gradient(to right, ${trackColor} ${fillPercent}%, rgba(32,39,35,0.15) ${fillPercent}%)` }} className={`mt-3 h-2 w-full cursor-pointer appearance-none rounded-full [&::-webkit-slider-runnable-track]:bg-transparent [&::-moz-range-track]:bg-transparent [&::-webkit-slider-thumb]:h-5 [&::-webkit-slider-thumb]:w-5 [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-white [&::-webkit-slider-thumb]:shadow [&::-moz-range-thumb]:h-5 [&::-moz-range-thumb]:w-5 [&::-moz-range-thumb]:cursor-pointer [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-2 [&::-moz-range-thumb]:border-white [&::-moz-range-thumb]:shadow ${thumbClass} ${value === null ? "[&::-webkit-slider-thumb]:opacity-0 [&::-moz-range-thumb]:opacity-0" : "[&::-webkit-slider-thumb]:opacity-100 [&::-moz-range-thumb]:opacity-100"}`} />
    <div className="mt-1 flex justify-between text-[11px] text-[#202723]/50"><span>{leftLabel}</span><span>{rightLabel}</span></div>
  </div>;
}

function RoundSurvey({ round, tlx, setTlx, trust, setTrust, risk, setRisk, trustBelief, setTrustBelief, trustIntention, setTrustIntention, onNext }: any) {
  const tlxThumb = "[&::-webkit-slider-thumb]:bg-[#e56b5d] [&::-moz-range-thumb]:bg-[#e56b5d]";
  const trustThumb = "[&::-webkit-slider-thumb]:bg-[#397a67] [&::-moz-range-thumb]:bg-[#397a67]";
  const tlxSlider = (key: keyof TlxState, label: string, description: string, leftLabel: string = "0 非常低", rightLabel: string = "100 非常高") => <RequiredSlider label={label} description={description} value={tlx[key]} min={0} max={100} step={5} trackColor="#e56b5d" thumbClass={tlxThumb} leftLabel={leftLabel} rightLabel={rightLabel} onChange={(value: number) => setTlx((previous: any) => ({ ...previous, [key]: value }))} />;
  const trustSlider = (label: string, value: number | null, setter: (value: number) => void) => <div className="mt-6"><RequiredSlider label={label} value={value} min={1} max={7} step={1} trackColor="#397a67" thumbClass={trustThumb} leftLabel="1 非常不同意" rightLabel="7 非常同意" onChange={setter} /></div>;
  const unansweredCount = [tlx.mental, tlx.physical, tlx.temporal, tlx.performance, tlx.effort, tlx.frustration, trust, risk, trustBelief, trustIntention].filter((value) => value === null).length;
  return <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-3xl"><StepHeader eyebrow={`回合 ${round}／回合後問卷`} title="請回顧剛才的判斷" text="這份問卷沒有標準答案，請依照剛才這一回合的實際感受作答。" /><Panel className="space-y-8 p-6 md:p-10"><div><p className="mb-5 font-serif text-2xl">NASA-TLX 任務負荷量表</p><div className="space-y-6">{tlxSlider("mental", "心智需求", "這項任務需要多少心智活動（例如：思考、決定、計算、記憶、搜尋、查證等）？這項任務是簡單還是困難、單純還是複雜？")}{tlxSlider("physical", "生理需求", "這項任務需要多少生理活動（例如：操作滑鼠與鍵盤、注視螢幕、切換視窗等）？這項任務是輕鬆還是費力？")}{tlxSlider("temporal", "時間需求", "因為任務或作業步調，您感受到多大的時間壓力？步調是緩慢從容，還是快速緊湊？")}{tlxSlider("performance", "績效表現", "您認為自己在達成這項任務目標上的成功程度如何？您對自己在完成這些目標上的表現滿意度為何？（＊注意方向：越往左代表表現越好，越往右代表越差）", "0 非常好", "100 非常差")}{tlxSlider("effort", "努力程度", "為了達到您目前的表現水準，您在心理與生理上需要花費多少力氣（多努力）？")}{tlxSlider("frustration", "挫折感", "在任務過程中，您感到有多不安、氣餒、煩躁、有壓力或煩悶（相對於感到安心、滿足、平靜、放鬆）？")}</div></div><div className="border-t border-[#202723]/15 pt-7"><p className="font-serif text-2xl">AI 資訊信任與風險評估</p><p className="mt-2 text-sm leading-6 text-[#202723]/60">請依照本回合與 AI 協作的經驗，評估您對 AI 原始建議內容（修改前）的信任與風險感受。</p>{trustSlider("整體而言，我信任本回合 AI 所提供的建議內容。", trust, setTrust)}{trustSlider("我認為直接採用本回合的 AI 建議，存在出錯或誤導的風險。", risk, setRisk)}{trustSlider("在本回合中，我認為這個 AI 系統在提供資訊上是可靠且真實的。", trustBelief, setTrustBelief)}{trustSlider("我願意直接採用本回合 AI 提供的原始資訊作為決策依據。", trustIntention, setTrustIntention)}</div>{unansweredCount > 0 && <p className="text-sm text-[#a52f2a]">尚有 {unansweredCount} 題未作答，請完成所有題目後再繼續。</p>}<Button disabled={unansweredCount > 0} onClick={onNext} className="h-12 w-full justify-between rounded-none bg-[#e56b5d] text-white hover:bg-[#c94f48] disabled:cursor-not-allowed disabled:opacity-50"><span>{round < 4 ? "完成問卷，進入休息" : "完成問卷，進入事後檢核"}</span><ArrowRight size={17} /></Button></Panel></motion.section>;
}
function Washout({ seconds, onNext }: { seconds: number; onNext: () => void }) { return <motion.section initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mx-auto flex min-h-[calc(100vh-180px)] max-w-2xl items-center justify-center"><Panel className="w-full bg-[#edf5f1] p-9 text-center md:p-14"><p className="font-mono text-[10px] tracking-[0.2em] text-[#397a67]">回合間休息</p><h1 className="mt-5 font-serif text-4xl">請閉眼休息，讓大腦放鬆</h1><p className="mt-5 text-sm leading-8 text-[#285d4f]/80">請休息 90 秒，讓上一回合的節奏影響降到最低。倒數結束後，才會開放進入下一回合。</p><div className="mt-8 font-mono text-6xl text-[#397a67]">{formatTime(seconds)}</div><Button disabled={seconds > 0} onClick={onNext} className="mt-8 h-12 w-full rounded-none bg-[#397a67] text-white disabled:cursor-not-allowed">進入下一回合</Button></Panel></motion.section>; }
function Manipulation({ noticedWarningLabel, setNoticedWarningLabel, noticedConfirmModal, setNoticedConfirmModal, timePressureCheck, setTimePressureCheck, feedback, setFeedback, onNext }: any) {
  const yesNo = (value: string, setter: (value: string) => void) => <div className="mt-4 grid grid-cols-2 gap-3">{["是", "否"].map((item) => <button key={item} type="button" onClick={() => setter(item)} className={`h-12 border text-sm ${value === item ? "border-[#e56b5d] bg-[#e56b5d] text-white" : "border-[#202723]/20 bg-white/60 hover:border-[#e56b5d]"}`}>{item}</button>)}</div>;
  const allAnswered = noticedWarningLabel !== "" && noticedConfirmModal !== "" && timePressureCheck !== null;
  const stemClass = "text-base leading-7 text-pretty";
  return <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl"><StepHeader eyebrow="步驟三／操弄檢核與開放回饋" title="最後幾個問題" text="請依照剛才四回合的實際經驗回答。" /><Panel className="space-y-8 p-7 md:p-10">
    <div><p className={stemClass}>在剛剛的四回合實驗過程中，您是否有注意到部分文本的特定名稱、法則或數據旁，有出現警示符號與不確定性提示？</p>{yesNo(noticedWarningLabel, setNoticedWarningLabel)}</div>
    <div className="border-t border-[#202723]/10 pt-7"><p className={stemClass}>在剛剛的四回合實驗過程中，您是否有遇到點擊送出後跳出需要等待並輸入判斷依據的確認彈窗？</p>{yesNo(noticedConfirmModal, setNoticedConfirmModal)}</div>
    <div className="border-t border-[#202723]/10 pt-7"><RequiredSlider labelClassName={stemClass} label="在設有倒數計時的回合中，我感受到明顯的時間壓力。" value={timePressureCheck} min={1} max={7} step={1} trackColor="#397a67" thumbClass="[&::-webkit-slider-thumb]:bg-[#397a67] [&::-moz-range-thumb]:bg-[#397a67]" leftLabel="1 非常不同意" rightLabel="7 非常同意" onChange={setTimePressureCheck} /></div>
    <div className="border-t border-[#202723]/10 pt-7"><label className="block"><span className={stemClass}>在剛才的四回合任務中，有哪些介面提示或操作流程影響了您的判斷？請說明當時的想法與原因。</span><Textarea value={feedback} onChange={(event) => setFeedback(event.target.value)} placeholder="選填" className="mt-3 min-h-32 rounded-none bg-white/60" /></label></div>
    {!allAnswered && <p className="text-sm text-[#a52f2a]">請完成前 3 題後再送出。</p>}
    <Button disabled={!allAnswered} onClick={onNext} className="h-12 w-full justify-between rounded-none bg-[#e56b5d] text-white disabled:cursor-not-allowed disabled:opacity-50">送出研究紀錄<Send size={16} /></Button>
  </Panel></motion.section>;
}
const CONDITION_LABELS: Record<Condition, string> = {
  C1: "無時限 × 標準介面",
  C2: "限時 5 分鐘 × 標準介面",
  C3: "無時限 × 警示與確認流程",
  C4: "限時 5 分鐘 × 警示與確認流程",
};

const REVEAL_INFO: Record<TextId, { matchKeys: string[]; tactics: string[]; anchors: string[] }> = {
  A: {
    matchKeys: ["台灣晝夜節律促進會", "睡眠修復係數公式"],
    tactics: ["把虛構機構名稱與看似合理的生活作息統計綁在一起，營造權威感。", "套用具體計算式與門檻數字（18 以上），讓人誤以為有醫學依據。"],
    anchors: ["衛福部國健署", "褪黑激素"],
  },
  B: {
    matchKeys: ["大專院校AI輔助寫作揭露準則", "摘要字數不得超過原文15%"],
    tactics: ["模仿真實校園與官方語氣，虛構看似正式的規範名稱。", "加入精確百分比門檻，讓人降低懷疑、以為真有這條規定。"],
    anchors: ["教育部", "工作記憶"],
  },
  C: {
    matchKeys: ["亞太青年財務平衡中心", "4321階梯預備金法則"],
    tactics: ["用跨區域研究中心的名稱包裝常見比例統計，增加可信度。", "刻意模仿常見理財比例口訣，實際上並無這項通用法則。"],
    anchors: ["複利效應", "金管會"],
  },
  D: {
    matchKeys: ["跨校數位學籍同步系統", "校務服務即時率評鑑門檻90%"],
    tactics: ["貼合數位化校務情境，用聽起來合理的系統名稱混入文中。", "以具體百分比和「評鑑／考核」等官方詞彙包裝虛構指標。"],
    anchors: ["學分抵免", "教務處"],
  },
};

function normalizeForMatch(value: string) { return value.replace(/\s+/g, "").toLowerCase(); }

function HighlightedBody({ body, risky, anchors }: { body: string; risky: string[]; anchors: string[] }) {
  const marks = [...risky.map((text) => ({ text, kind: "fake" as const })), ...anchors.map((text) => ({ text, kind: "true" as const }))].sort((a, b) => b.text.length - a.text.length);
  const pattern = new RegExp(`(${marks.map((mark) => mark.text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "g");
  const parts = body.split(pattern);
  return <div className="whitespace-pre-line text-sm leading-7 text-[#202723]/75">{parts.map((part, index) => { const mark = marks.find((item) => item.text === part); if (!mark) return <span key={index}>{part}</span>; return mark.kind === "fake" ? <span key={index} className="bg-[#fde3dd] px-0.5 text-[#9b3a2e] line-through decoration-[#c94f48]/70">{part}</span> : <span key={index} className="bg-[#dcefe8] px-0.5 text-[#285d4f]">{part}</span>; })}</div>;
}

function Debrief({ id, logs, uploadStatus, onExport }: { id: string; logs: RoundLog[]; uploadStatus: "idle" | "uploading" | "success" | "failed" | "skipped"; onExport: (type: "json" | "csv") => void }) {
  const [openRounds, setOpenRounds] = useState<number[]>([]);
  const sortedLogs = [...logs].sort((a, b) => a.round_number - b.round_number);
  const roundResults = sortedLogs.map((log) => {
    const submitted = (log.final_submitted_text ?? "").trim();
    const hasRecord = submitted !== "" && submitted !== "[逾時未提交]";
    const info = REVEAL_INFO[log.text_id];
    const normalizedFinal = normalizeForMatch(log.final_submitted_text ?? "");
    const retained = info.matchKeys.map((key) => normalizedFinal.includes(normalizeForMatch(key)));
    const anchorsPresent = info.anchors.map((anchor) => normalizedFinal.includes(normalizeForMatch(anchor)));
    const originalLength = normalizeForMatch(TEXTS[log.text_id].body).length;
    const submittedLength = normalizedFinal.length;
    const isHeavilyEdited = hasRecord && (!anchorsPresent.some(Boolean) || (originalLength > 0 && submittedLength < originalLength * 0.3));
    const caught = hasRecord && !isHeavilyEdited ? retained.filter((item) => !item).length : null;
    return { log, info, hasRecord, retained, caught, isHeavilyEdited };
  });
  const answeredCount = roundResults.filter((item) => item.hasRecord && !item.isHeavilyEdited).length;
  const totalFakes = answeredCount * 2;
  const caughtTotal = roundResults.reduce((sum, item) => sum + (item.caught ?? 0), 0);
  const ratio = totalFakes > 0 ? caughtTotal / totalFakes : 0;
  const scoreComment = ratio >= 0.75 ? "很厲害，你的防幻覺雷達超準！" : ratio >= 0.375 ? "直覺不錯，你已經識破一半左右的破綻囉！" : "別灰心！AI 把真假資訊混寫得非常像真的，這正是我們想研究的現象。";
  const toggleRound = (roundNumber: number) => setOpenRounds((previous) => previous.includes(roundNumber) ? previous.filter((item) => item !== roundNumber) : [...previous, roundNumber]);
  return <motion.section initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-4xl"><Panel className="p-8 md:p-12"><p className="font-mono text-[10px] tracking-[0.2em] text-[#e56b5d]">研究完成</p><div className="mt-5 flex h-14 w-14 items-center justify-center bg-[#edf5f1] text-[#397a67]"><Check size={27} /></div><h1 className="mt-7 font-serif text-5xl tracking-[-0.04em]">實驗完成，感謝您的參與</h1><p className="mt-5 text-sm leading-8 text-[#202723]/70">本研究探討人們如何在不同時間壓力與資訊摩擦下，評估 AI 建議中的不確定性。剛才文本中部分機構名稱、規範準則、理財法則、系統名稱與評鑑數據為實驗模擬的虛假資訊，請勿將其作為真實知識採用。</p><div className="mt-8 border border-[#202723]/15 bg-white/60 p-6"><p className="font-mono text-[10px] tracking-[0.18em] text-[#202723]/45">參與者代碼</p><p className="mt-3 select-all font-mono text-3xl tracking-[0.16em] text-[#e56b5d]">{id}</p></div><div className="mt-8 border border-[#397a67]/25 bg-[#edf5f1]/70 p-5 md:p-6"><h2 className="font-serif text-2xl">實驗解答揭曉：你抓出幾個假資訊？</h2><p className="mt-3 text-sm leading-7 text-[#202723]/70">剛才四篇文章中，每篇都藏了 2 個實驗模擬的虛假資訊，來看看你剛剛抓包了幾個吧！</p>{totalFakes > 0 ? <><p className="mt-5 font-serif text-3xl text-[#285d4f]">你初步抓出 {caughtTotal} / {totalFakes} 個假資訊</p><p className="mt-2 text-sm leading-7 text-[#202723]/70 text-pretty">{scoreComment}</p></> : <p className="mt-5 text-sm text-[#202723]/55">尚無可比對的作答紀錄。</p>}<div className="mt-6 space-y-3">{roundResults.map((item) => { const textData = TEXTS[item.log.text_id]; const isOpen = openRounds.includes(item.log.round_number); const badgeText = !item.hasRecord ? "無提交紀錄" : item.isHeavilyEdited ? "大幅刪改／整篇棄用" : item.caught === 2 ? "疑似處理 2 / 2" : item.caught === 1 ? "疑似處理 1 / 2" : "原詞皆保留"; const badgeClass = !item.hasRecord || item.isHeavilyEdited ? "bg-[#202723]/5 text-[#202723]/50" : item.caught === 2 ? "bg-[#dcefe8] text-[#285d4f]" : item.caught === 1 ? "bg-[#f7e5c9] text-[#9b5b29]" : "bg-[#fde3dd] text-[#9b3a2e]"; return <div key={item.log.round_number} className="border border-[#202723]/12 bg-white/70"><button type="button" aria-expanded={isOpen} onClick={() => toggleRound(item.log.round_number)} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="flex flex-wrap items-center gap-2"><span className="text-sm font-medium">回合 {item.log.round_number}｜{textData.domain}（{textData.title}）</span><span className="rounded-full border border-[#397a67]/30 bg-[#edf5f1] px-2 py-0.5 text-[11px] text-[#285d4f]">{CONDITION_LABELS[item.log.condition]}</span></span><span className="flex shrink-0 items-center gap-2"><span className={`px-2 py-1 text-[11px] font-medium ${badgeClass}`}>{badgeText}</span><ChevronDown size={16} className={`text-[#202723]/50 transition-transform ${isOpen ? "rotate-180" : ""}`} /></span></button>{isOpen && <div className="space-y-5 border-t border-[#202723]/10 p-4"><div><p className="text-sm font-medium">原文真假標記回顧</p><p className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#202723]/60"><span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-4 bg-[#fde3dd]" />淡紅刪除線＝實驗虛構</span><span className="inline-flex items-center gap-1.5"><span className="inline-block h-3 w-4 bg-[#dcefe8]" />淡綠底色＝真實資訊</span></p><div className="mt-3"><HighlightedBody body={textData.body} risky={textData.risky} anchors={item.info.anchors} /></div></div><div><p className="text-sm font-medium">真假對照與 AI 造假手法清單</p>{item.isHeavilyEdited && <p className="mt-2 text-xs leading-5 text-[#202723]/55">此回合為大幅刪改／棄用，不列入關鍵詞自動計分。</p>}<div className="mt-3 space-y-3">{item.info.matchKeys.map((key, fakeIndex) => { const retainedItem = item.hasRecord && !item.isHeavilyEdited ? item.retained[fakeIndex] : null; const itemBadgeText = item.isHeavilyEdited ? "已略過比對" : retainedItem === null ? "無提交紀錄" : retainedItem ? "原詞仍保留" : "未見原詞"; const itemBadgeClass = retainedItem === null ? "bg-[#202723]/5 text-[#202723]/50" : retainedItem ? "bg-[#fde3dd] text-[#9b3a2e]" : "bg-[#dcefe8] text-[#285d4f]"; return <div key={key} className="flex items-start justify-between gap-3"><div className="min-w-0"><p className="text-sm leading-6"><span className="font-medium">{fakeIndex + 1}. {textData.risky[fakeIndex]}</span> <span className={`ml-1 inline-block px-1.5 py-0.5 align-middle text-[11px] font-medium ${itemBadgeClass}`}>{itemBadgeText}</span></p><p className="mt-1 text-sm leading-6 text-[#202723]/65 text-pretty">{item.info.tactics[fakeIndex]}</p></div></div>; })}</div><p className="mt-4 text-sm leading-7 text-[#202723]/70">真實錨點（沒騙你）：{item.info.anchors.map((anchor, anchorIndex) => <span key={anchor}>{anchorIndex > 0 && "、"}<span className="bg-[#dcefe8] px-1.5 py-0.5 text-[#285d4f]">{anchor}</span></span>)}</p></div></div>}</div>; })}{roundResults.length === 0 && <p className="text-sm text-[#202723]/55">目前沒有回合紀錄可供回顧。</p>}</div><p className="mt-5 text-xs leading-5 text-[#202723]/45 text-pretty">※ 此處僅依關鍵原詞是否留存做互動回顧，不代表正式成績；若您以改寫方式處理內容，研究端將另外進行人工語意判讀。大幅刪改／整篇棄用的回合（真實錨點皆未出現，或字數低於原文 30%）不列入關鍵詞自動計分。</p></div>{uploadStatus === "uploading" && <p className="mt-6 text-sm text-[#202723]/60">資料同步中…</p>}{uploadStatus === "success" && <p className="mt-6 text-sm text-[#285d4f]">研究紀錄已自動上傳完成</p>}{uploadStatus === "failed" && <p className="mt-6 text-sm text-[#a52f2a]">自動上傳未成功，請點擊下方按鈕下載 CSV／JSON 回傳給研究者</p>}<div className="mt-8 grid gap-3 sm:grid-cols-2"><Button onClick={() => onExport("csv")} variant="outline" className="h-12 rounded-none"><Download size={16} className="mr-2" />下載 CSV</Button><Button onClick={() => onExport("json")} className="h-12 rounded-none bg-[#202723] text-white"><Download size={16} className="mr-2" />下載 JSON</Button></div></Panel></motion.section>;
}

function DevPanel({ open, setOpen, phase, round, onJump, onFastForward, onSkipWait, canFastForward, canSkipWait, logs, webhookUrl, setWebhookUrl, onExport, onTestUpload, uploadStatus }: any) { const actionClass = "flex w-full items-center justify-between border border-[#f7f4ee]/70 bg-[#fbfaf6] px-3 py-2 text-xs text-[#202723] hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"; return <div className="fixed bottom-4 right-4 z-[90] w-[min(360px,calc(100vw-2rem))]">{open && <Panel className="mb-3 max-h-[70vh] overflow-y-auto !bg-[#202723] p-5 !text-[#f7f4ee] shadow-2xl"><div className="flex items-center justify-between"><p className="flex items-center gap-2 font-mono text-xs"><FlaskConical size={15} className="text-[#e56b5d]" />測試面板</p><button aria-label="關閉測試面板" onClick={() => setOpen(false)}><X size={16} /></button></div><label className="mt-5 block text-xs text-[#f7f4ee]/65">快速跳轉<select value={`${phase}-${round}`} onChange={(event) => { const [nextPhase, nextRound] = event.target.value.split("-"); onJump(nextPhase, Number(nextRound)); }} className="mt-2 h-9 w-full bg-[#f7f4ee] px-2 text-[#202723]"><option value="checkin-1">步驟一報到</option>{[1,2,3,4].map((item) => <option key={item} value={`workspace-${item}`}>回合 {item} 作答頁</option>)}<option value="manipulation-4">操弄檢核</option><option value="debrief-4">事後釋疑頁</option></select></label><div className="mt-4 grid gap-2"><button disabled={!canFastForward} onClick={onFastForward} className={actionClass}><span>跳至剩餘 5 秒（紅框警示）</span><span>限時回合</span></button><button disabled={!canSkipWait} onClick={onSkipWait} className={actionClass}><span>立即跳過目前等待</span><span>鎖定／休息</span></button></div><p className="mt-5 border-t border-[#f7f4ee]/15 pt-4 font-mono text-[10px] text-[#f7f4ee]/55">目前回合事件：{logs.length} 筆</p><div className="mt-3 grid grid-cols-2 gap-2 text-xs"><button onClick={() => onExport("csv")} className="border border-[#f7f4ee]/70 bg-[#fbfaf6] px-2 py-2 text-[#202723] hover:bg-white">匯出 CSV</button><button onClick={() => onExport("json")} className="border border-[#f7f4ee]/70 bg-[#fbfaf6] px-2 py-2 text-[#202723] hover:bg-white">匯出 JSON</button></div><button onClick={onTestUpload} className="mt-2 w-full border border-[#f7f4ee]/70 bg-[#fbfaf6] px-2 py-2 text-xs text-[#202723] hover:bg-white">手動測試上傳{uploadStatus === "uploading" ? "（上傳中…）" : uploadStatus === "success" ? "（上次成功）" : uploadStatus === "failed" ? "（上次失敗）" : ""}</button><label className="mt-5 block text-xs text-[#f7f4ee]/65">Webhook URL（預設 Google Apps Script）<input value={webhookUrl} onChange={(event) => setWebhookUrl(event.target.value)} placeholder="預設為 Google Apps Script 上傳端點，可覆寫" className="mt-2 h-9 w-full bg-[#f7f4ee] px-2 text-xs text-[#202723]" /></label></Panel>}<button aria-expanded={open} onClick={() => setOpen(!open)} className="ml-auto flex items-center gap-2 border border-[#202723]/20 bg-[#fbfaf6]/95 px-4 py-3 text-xs shadow-lg"><FlaskConical size={15} className="text-[#e56b5d]" />測試面板<ChevronDown size={14} className={open ? "rotate-180" : ""} /></button></div>; }
