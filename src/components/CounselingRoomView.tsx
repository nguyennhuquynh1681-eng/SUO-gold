import React, { useState } from 'react';
import {
  Bot,
  CalendarClock,
  CheckCircle2,
  FileText,
  Info,
  Send,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { sendChatMessage } from '../services/aiService';
import { exportStudentTestReport } from '../services/exportService';
import { computeProfileCompleteness, getAverageGpa } from '../services/methodMatching';

const SUGGESTED_QUESTIONS = [
  'Tôi nên dùng phương thức nào để thi vào ngành tôi thích?',
  'Điểm mạnh của tôi là gì?',
  'Tôi có cần thi thêm chứng chỉ hoặc kỳ thi riêng không?',
  'Làm sao tối ưu thứ tự nguyện vọng?',
  'Nếu điểm thi thử chưa cao thì tôi nên làm gì?',
];

export function CounselingRoomView() {
  const {
    workspace,
    surveyWaves,
    aiStatus,
    appendCounselingMessage,
    clearCounselingHistory,
    createCounselingBooking,
    setActiveNav,
  } = useWorkspace();

  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [modeNotice, setModeNotice] = useState('');

  const [bookingTopic, setBookingTopic] = useState('Rà soát phương thức & danh sách nguyện vọng');
  const [bookingTime, setBookingTime] = useState('Chiều Thứ 5 (15:00 – 16:00)');
  const [bookingNote, setBookingNote] = useState('');
  const [bookingSaved, setBookingSaved] = useState(false);

  if (!workspace) return null;

  const avgGpa = getAverageGpa(workspace.profile);
  const completeness = computeProfileCompleteness(workspace.profile);

  const handleSend = async (questionText?: string) => {
    const text = (questionText ?? input).trim();
    if (!text || sending) return;

    setInput('');
    setSending(true);
    setModeNotice('');

    const historySnapshot = workspace.counselingChatHistory.map((m) => ({
      role: m.role,
      content: m.content,
    }));

    appendCounselingMessage({ role: 'user', content: text });

    try {
      const res = await sendChatMessage(text, historySnapshot, workspace);
      appendCounselingMessage({
        role: 'assistant',
        content: res.reply,
        mode: res.mode,
      });
      if (res.notice) {
        setModeNotice(res.notice);
      }
    } finally {
      setSending(false);
    }
  };

  const handleBookingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTopic.trim()) return;
    createCounselingBooking({
      topic: bookingTopic.trim(),
      preferredTime: bookingTime.trim(),
      note: bookingNote.trim(),
    });
    setBookingNote('');
    setBookingSaved(true);
    setTimeout(() => setBookingSaved(false), 3200);
  };

  return (
    <div className="space-y-5">
      {/* Deep Pine Hero Header + Golden-Amber Highlights */}
      <header className="relative overflow-hidden bg-[#132A24] text-[#F8FAF8] rounded-2xl p-5 sm:p-6 border border-[#23453B]">
        <svg
          aria-hidden="true"
          viewBox="0 0 260 200"
          className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-40 w-52 opacity-25 hidden md:block"
        >
          <circle cx="155" cy="100" r="74" fill="none" stroke="#34D399" strokeWidth="1.25" strokeDasharray="5 5" />
          <circle cx="155" cy="100" r="46" fill="none" stroke="#F59E0B" strokeWidth="1.25" />
          <rect x="122" y="72" width="66" height="44" rx="12" fill="#D97706" fillOpacity="0.22" stroke="#FBBF24" strokeWidth="1.5" />
          <polygon points="140,116 155,132 165,116" fill="#FBBF24" />
        </svg>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-11 h-11 rounded-xl bg-[#F59E0B]/15 border border-[#F59E0B]/35 text-[#FBBF24] flex items-center justify-center shrink-0">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#FBBF24] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>UNI COUNSELING ROOM · PHÒNG TƯ VẤN ẢO</span>
              </div>
              <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white mt-0.5">
                AI Admission Advisor
              </h1>
              <p className="text-xs sm:text-sm text-[#B7CEC3] mt-1 max-w-2xl leading-relaxed">
                Phân tích trực tiếp trên hồ sơ học tập, chiến lược đã lưu và Thông tư 95/2026/TT-BGDĐT. Minh bạch dữ liệu thiếu, không đóng giả cố vấn con người.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <span
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border whitespace-nowrap ${
                aiStatus.geminiConfigured
                  ? 'bg-[#D97706]/25 border-[#FBBF24]/50 text-[#FDE68A]'
                  : 'bg-[#1D3B32] border-[#2E574A] text-[#D7E6DE]'
              }`}
            >
              {aiStatus.geminiConfigured
                ? 'Trực tuyến: Gemini AI'
                : 'Chế độ Demo nội bộ (theo hồ sơ)'}
            </span>
            {workspace.counselingChatHistory.length > 0 && (
              <button
                type="button"
                onClick={clearCounselingHistory}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#1D3B32] border border-[#2E574A] hover:border-[#F59E0B]/60 hover:text-[#FDE68A] text-xs font-bold text-[#D7E6DE] whitespace-nowrap transition-colors"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Xóa hội thoại</span>
              </button>
            )}
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: AI Admission Advisor Chat */}
        <section className="lg:col-span-8 bg-white border border-[#D7E3DB] rounded-2xl flex flex-col min-h-[500px] overflow-hidden shadow-xs">
          {/* Context Strip */}
          <div className="px-4 sm:px-5 py-3 bg-[#F7FAF7] border-b border-[#D7E3DB] flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="text-[#4A655A] font-medium">
              Hồ sơ hiện tại:{' '}
              <strong className="font-mono-num text-[#13241E]">GPA {avgGpa ?? '—'}</strong> ·{' '}
              <strong className="font-mono-num text-[#13241E]">
                THPT {workspace.profile.estimatedExamScore ?? '—'}
              </strong>{' '}
              · <strong className="font-mono-num text-[#13241E]">{workspace.wishes.length} NV</strong> ·{' '}
              <strong className="font-mono-num text-[#0F766E]">{completeness.percent}% đầy đủ</strong>
            </div>
            <button
              type="button"
              onClick={() => setActiveNav('profile')}
              className="px-2.5 py-1 rounded-lg bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold whitespace-nowrap shrink-0 transition-colors"
            >
              Bổ sung hồ sơ →
            </button>
          </div>

          {/* Suggested Prompts */}
          <div className="px-4 sm:px-5 py-3 border-b border-[#E4EDE7] space-y-2 bg-white">
            <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Câu hỏi gợi ý nhanh</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={sending}
                  onClick={() => handleSend(q)}
                  className="text-left px-2.5 py-1.5 rounded-xl bg-[#F7FAF7] hover:bg-[#FFFBEB] border border-[#D7E3DB] hover:border-[#F59E0B] text-xs font-medium text-[#1F352D] transition-colors disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Messages Viewport */}
          <div className="flex-1 p-4 sm:p-5 space-y-3.5 overflow-y-auto max-h-[390px] bg-white">
            {workspace.counselingChatHistory.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-5 space-y-2.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFFBEB] border border-[#FCD34D] text-[#D97706] flex items-center justify-center">
                  <Bot className="w-5 h-5" />
                </div>
                <h2 className="font-display text-base font-bold text-[#13241E]">
                  Chào bạn đến với Uni Counseling Room
                </h2>
                <p className="text-xs sm:text-sm text-[#4A655A] max-w-md leading-relaxed">
                  Chọn một câu hỏi gợi ý phía trên hoặc nhập thắc mắc của bạn để hệ thống phân tích trực tiếp từ điểm số, chứng chỉ và chiến lược đã lưu.
                </p>
              </div>
            ) : (
              workspace.counselingChatHistory.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-line ${
                      msg.role === 'user'
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E]'
                    }`}
                  >
                    {msg.role === 'assistant' && (
                      <div className="flex items-center justify-between gap-2 text-[10px] font-bold uppercase tracking-wider text-[#0F766E] mb-1">
                        <span>AI Admission Advisor</span>
                        <span>{msg.mode === 'gemini' ? 'Gemini AI' : 'Demo nội bộ'}</span>
                      </div>
                    )}
                    {msg.content}
                  </div>
                </div>
              ))
            )}
            {sending && (
              <div className="flex justify-start">
                <div className="rounded-2xl px-4 py-2.5 bg-[#FFFBEB] border border-[#FCD34D] text-xs font-semibold text-[#92400E]">
                  Đang phân tích hồ sơ và đối chiếu quy chế...
                </div>
              </div>
            )}
          </div>

          {modeNotice && (
            <div className="mx-4 sm:mx-5 mb-2 px-3 py-2 rounded-xl bg-[#FFFBEB] border border-[#FCD34D] text-[11px] text-[#92400E] flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 shrink-0 text-[#D97706]" />
              <span>{modeNotice}</span>
            </div>
          )}

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3.5 sm:p-4 border-t border-[#D7E3DB] bg-[#F7FAF7] flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Đặt câu hỏi về phương thức xét tuyển, điểm mạnh hoặc thứ tự nguyện vọng..."
              className="flex-1 px-3.5 py-2 text-sm bg-white border border-[#D7E3DB] text-[#13241E] placeholder-[#7C9388] rounded-xl focus:outline-none focus:border-[#D97706]"
            />
            <button
              type="submit"
              disabled={!input.trim() || sending}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D97706] hover:bg-[#B45309] disabled:opacity-50 text-white text-xs font-bold rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Gửi</span>
            </button>
          </form>
        </section>

        {/* Right: Real Teacher / Counselor Appointment Queue */}
        <aside className="lg:col-span-4 space-y-4">
          <section className="bg-white border border-[#D7E3DB] rounded-2xl p-4 sm:p-5 space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#0F766E] flex items-center justify-center shrink-0">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#0F766E]">
                  ĐỒNG HÀNH TRỰC TIẾP
                </div>
                <h2 className="font-display text-sm sm:text-base font-bold text-[#13241E]">
                  Đặt lịch với Giáo viên / Cố vấn thật
                </h2>
              </div>
            </div>

            <p className="text-xs text-[#4A655A] leading-relaxed">
              Nếu bạn cần trao đổi trực tiếp với thầy cô tổ tư vấn tâm lý – hướng nghiệp tại trường, hãy gửi yêu cầu đặt lịch thật dưới đây.
            </p>

            {workspace.personalSurveySubmissions.length > 0 && (
              <div className="p-3 rounded-xl bg-[#F7FAF7] border border-[#D7E3DB] flex items-center justify-between gap-2 text-xs">
                <div className="min-w-0">
                  <div className="font-bold text-[#13241E] truncate">
                    Phiếu test {workspace.personalSurveySubmissions[0].participantCode}
                  </div>
                  <div className="text-[11px] text-[#4A655A] font-mono-num">
                    Phân vân {workspace.personalSurveySubmissions[0].hesitationLevel}/5 · Tự tin{' '}
                    {workspace.personalSurveySubmissions[0].confidenceLevel}/5
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    exportStudentTestReport(
                      'pdf',
                      workspace.personalSurveySubmissions.slice(0, 1),
                      surveyWaves,
                      {
                        studentLabel: workspace.personalSurveySubmissions[0].participantCode,
                        purpose: 'Phiếu chỉ số phục vụ đính kèm buổi gặp Tổ tâm lý học đường',
                      }
                    )
                  }
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white border border-[#D7E3DB] hover:border-[#D97706] text-[#B45309] text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors"
                >
                  <FileText className="w-3 h-3" />
                  <span>Xuất PDF</span>
                </button>
              </div>
            )}

            {bookingSaved && (
              <div className="p-2.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-xs font-bold text-[#065F46] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0" />
                <span>Đã ghi nhận yêu cầu hẹn cố vấn.</span>
              </div>
            )}

            <form onSubmit={handleBookingSubmit} className="space-y-2.5">
              <div>
                <label className="block text-xs font-semibold text-[#1F352D] mb-1">
                  Chủ đề cần trao đổi
                </label>
                <input
                  type="text"
                  required
                  value={bookingTopic}
                  onChange={(e) => setBookingTopic(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F352D] mb-1">
                  Khung giờ mong muốn
                </label>
                <input
                  type="text"
                  required
                  value={bookingTime}
                  onChange={(e) => setBookingTime(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#1F352D] mb-1">
                  Ghi chú câu hỏi chuẩn bị trước
                </label>
                <textarea
                  rows={2}
                  value={bookingNote}
                  onChange={(e) => setBookingNote(e.target.value)}
                  placeholder="VD: Em đang phân vân giữa Bách khoa và KHTN..."
                  className="w-full px-3 py-2 text-xs bg-[#F7FAF7] border border-[#D7E3DB] text-[#13241E] placeholder-[#7C9388] rounded-xl focus:outline-none focus:border-[#D97706]"
                />
              </div>

              <button
                type="submit"
                className="w-full py-2.5 bg-[#EA580C] hover:bg-[#C2410C] text-white text-xs font-bold rounded-xl inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors"
              >
                <CalendarClock className="w-3.5 h-3.5" />
                <span>Gửi yêu cầu đặt lịch</span>
              </button>
            </form>

            {workspace.counselingBookings.length > 0 && (
              <div className="pt-3 border-t border-[#E4EDE7] space-y-2">
                <div className="text-[11px] font-bold uppercase tracking-wider text-[#4A655A]">
                  Lịch hẹn đã gửi ({workspace.counselingBookings.length})
                </div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {workspace.counselingBookings.map((b) => (
                    <div
                      key={b.id}
                      className="p-2.5 rounded-xl bg-[#F7FAF7] border border-[#D7E3DB] text-xs space-y-0.5"
                    >
                      <div className="font-bold text-[#13241E]">{b.topic}</div>
                      <div className="text-[#4A655A]">{b.preferredTime}</div>
                      <div className="text-[10px] font-bold text-[#0F766E]">{b.status}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  );
}
