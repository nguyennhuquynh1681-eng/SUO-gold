import React, { useEffect, useState, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bot,
  Check,
  Home,
  Sparkles,
  Target,
  User,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { NavSection } from '../types';

interface TourStepConfig {
  id: string;
  title: string;
  description: string;
  targetSelector: string | null;
  navSection?: NavSection;
  needsSidebar?: boolean;
  icon: React.ComponentType<{ className?: string }>;
  accentColor: string;
  softBg: string;
}

const TOUR_STEPS: TourStepConfig[] = [
  {
    id: 'welcome',
    title: 'Chào mừng đến với Smart UniChoice!',
    description:
      'Nền tảng giúp học sinh THPT hiểu rõ năng lực, xác định phương thức xét tuyển có lợi nhất và tối ưu danh sách nguyện vọng theo Thông tư 95/2026/TT-BGDĐT.',
    targetSelector: '[data-tour="brand-logo"]',
    navSection: 'home',
    needsSidebar: true,
    icon: Sparkles,
    accentColor: '#D97706',
    softBg: '#FEF3C7',
  },
  {
    id: 'home',
    title: 'Trang chủ tổng quan',
    description:
      'Theo dõi nhanh tiến độ hoàn thiện hồ sơ, chiến lược xét tuyển gần nhất, danh sách trường/ngành quan tâm và mở nhanh trắc nghiệm định hướng.',
    targetSelector: '[data-tour="nav-home"]',
    navSection: 'home',
    needsSidebar: true,
    icon: Home,
    accentColor: '#D97706',
    softBg: '#FEF3C7',
  },
  {
    id: 'profile',
    title: 'Hồ sơ cá nhân & Nhật ký hành vi',
    description:
      'Làm bài trắc nghiệm định hướng, cập nhật điểm học bạ, điểm thi thử, chứng chỉ ngoại ngữ quốc tế và ghi nhật ký quyết định cùng chỉ số hành vi.',
    targetSelector: '[data-tour="nav-profile"]',
    navSection: 'profile',
    needsSidebar: true,
    icon: User,
    accentColor: '#EA580C',
    softBg: '#FFEDD5',
  },
  {
    id: 'strategy',
    title: 'Chiến lược xét tuyển (Trung tâm)',
    description:
      'Sử dụng Smart Method Matching, quy đổi điểm theo công thức chính thức, mô phỏng kịch bản và kéo thả tối ưu thứ tự nguyện vọng.',
    targetSelector: '[data-tour="nav-strategy"]',
    navSection: 'strategy',
    needsSidebar: true,
    icon: Target,
    accentColor: '#15803D',
    softBg: '#DCFCE7',
  },
  {
    id: 'counseling',
    title: 'Phòng tư vấn ảo (AI Admission Advisor)',
    description:
      'Hỏi đáp trực tiếp trên dữ liệu hồ sơ của chính bạn hoặc gửi lịch hẹn tư vấn với giáo viên, cố vấn hướng nghiệp thực tế.',
    targetSelector: '[data-tour="nav-counseling"]',
    navSection: 'counseling',
    needsSidebar: true,
    icon: Bot,
    accentColor: '#0F766E',
    softBg: '#CCFBF1',
  },
  {
    id: 'complete',
    title: 'Bạn đã sẵn sàng!',
    description:
      'Hãy bắt đầu bằng nút "Bắt đầu phân tích" ở Trang chủ hoặc làm trắc nghiệm định hướng theo nhịp độ của bạn.',
    targetSelector: null,
    navSection: 'home',
    needsSidebar: false,
    icon: Check,
    accentColor: '#D97706',
    softBg: '#FEF3C7',
  },
];

interface SpotRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

function findVisibleTarget(selector: string | null): HTMLElement | null {
  if (!selector) return null;
  const candidates = Array.from(document.querySelectorAll(selector)) as HTMLElement[];
  for (const el of candidates) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

export function ProductTour() {
  const {
    workspace,
    setActiveNav,
    setTourDrawerOpen,
    setProductTourStep,
    completeProductTour,
    skipProductTour,
  } = useWorkspace();

  const [spotRect, setSpotRect] = useState<SpotRect | null>(null);
  const [viewport, setViewport] = useState({
    w: typeof window !== 'undefined' ? window.innerWidth : 1280,
    h: typeof window !== 'undefined' ? window.innerHeight : 800,
  });

  const isTourActive =
    Boolean(workspace) &&
    workspace!.onboardingCompleted &&
    (workspace!.productTourStatus === 'unseen' ||
      workspace!.productTourStatus === 'in_progress');

  const rawStep = workspace?.productTourStep ?? 0;
  const stepIndex = Math.min(Math.max(rawStep, 0), TOUR_STEPS.length - 1);
  const currentStep = TOUR_STEPS[stepIndex];

  const measureTarget = useCallback(
    (shouldScroll = false) => {
      if (!isTourActive) return false;
      setViewport({ w: window.innerWidth, h: window.innerHeight });

      const el = findVisibleTarget(currentStep.targetSelector);
      if (!el) {
        setSpotRect(null);
        return false;
      }
      if (shouldScroll) {
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
      }
      const r = el.getBoundingClientRect();
      const pad = 6;
      setSpotRect({
        top: Math.max(4, r.top - pad),
        left: Math.max(4, r.left - pad),
        width: r.width + pad * 2,
        height: r.height + pad * 2,
      });
      return true;
    },
    [isTourActive, currentStep.targetSelector]
  );

  useEffect(() => {
    if (!isTourActive) return;

    if (currentStep.navSection) {
      setActiveNav(currentStep.navSection);
    }

    const isMobile = window.innerWidth < 1024;
    if (isMobile) {
      setTourDrawerOpen(Boolean(currentStep.needsSidebar));
    } else {
      setTourDrawerOpen(false);
    }

    const foundNow = measureTarget(true);
    const t1 = setTimeout(() => measureTarget(true), 80);
    const t2 = setTimeout(() => measureTarget(false), 240);

    let observer: MutationObserver | null = null;
    if (!foundNow && currentStep.targetSelector) {
      observer = new MutationObserver(() => {
        if (measureTarget(true)) {
          observer?.disconnect();
        }
      });
      observer.observe(document.body, { childList: true, subtree: true });
    }

    const onViewportChange = () => measureTarget(false);
    window.addEventListener('resize', onViewportChange);
    window.addEventListener('scroll', onViewportChange, true);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      observer?.disconnect();
      window.removeEventListener('resize', onViewportChange);
      window.removeEventListener('scroll', onViewportChange, true);
    };
  }, [
    isTourActive,
    stepIndex,
    currentStep.navSection,
    currentStep.needsSidebar,
    currentStep.targetSelector,
    measureTarget,
    setActiveNav,
    setTourDrawerOpen,
  ]);

  useEffect(() => {
    if (!isTourActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipProductTour();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTourActive, skipProductTour]);

  if (!isTourActive || !workspace) return null;

  const isLastStep = stepIndex === TOUR_STEPS.length - 1;
  const Icon = currentStep.icon;

  const handleNext = () => {
    if (isLastStep) {
      completeProductTour();
    } else {
      setProductTourStep(stepIndex + 1);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setProductTourStep(stepIndex - 1);
    }
  };

  const handleClose = () => {
    if (isLastStep) {
      completeProductTour();
    } else {
      skipProductTour();
    }
  };

  const getPopoverStyle = (): React.CSSProperties => {
    const isMobile = viewport.w < 640;
    const cardW = isMobile ? viewport.w - 32 : 370;

    if (!spotRect) {
      return {
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        width: `${Math.min(cardW, 400)}px`,
      };
    }

    if (isMobile) {
      const spotInBottomHalf = spotRect.top > viewport.h * 0.52;
      return spotInBottomHalf
        ? { top: '16px', left: '16px', right: '16px' }
        : { bottom: '16px', left: '16px', right: '16px' };
    }

    const estimatedHeight = 270;
    if (spotRect.left + spotRect.width + 20 + cardW < viewport.w) {
      const clampedTop = Math.min(
        Math.max(16, spotRect.top - 12),
        Math.max(16, viewport.h - estimatedHeight - 16)
      );
      return {
        top: `${clampedTop}px`,
        left: `${spotRect.left + spotRect.width + 20}px`,
        width: `${cardW}px`,
      };
    }

    const leftPos = Math.max(16, spotRect.left - cardW - 20);
    const clampedTop = Math.min(
      Math.max(16, spotRect.top - estimatedHeight + spotRect.height),
      Math.max(16, viewport.h - estimatedHeight - 16)
    );
    return {
      top: `${clampedTop}px`,
      left: `${leftPos}px`,
      width: `${cardW}px`,
    };
  };

  return (
    <div
      className="fixed inset-0 z-[70]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-tour-title"
    >
      <svg
        className="fixed inset-0 w-full h-full pointer-events-auto"
        width={viewport.w}
        height={viewport.h}
        aria-hidden="true"
      >
        <defs>
          <mask id="smart-unichoice-tour-mask">
            <rect x="0" y="0" width={viewport.w} height={viewport.h} fill="white" />
            {spotRect && (
              <rect
                x={spotRect.left}
                y={spotRect.top}
                width={spotRect.width}
                height={spotRect.height}
                rx="14"
                fill="black"
              />
            )}
          </mask>
        </defs>
        <rect
          x="0"
          y="0"
          width={viewport.w}
          height={viewport.h}
          fill="rgba(13, 30, 25, 0.72)"
          mask="url(#smart-unichoice-tour-mask)"
        />
      </svg>

      {spotRect && (
        <div
          aria-hidden="true"
          className="fixed pointer-events-none rounded-[14px] transition-all duration-200"
          style={{
            top: spotRect.top,
            left: spotRect.left,
            width: spotRect.width,
            height: spotRect.height,
            boxShadow: `0 0 0 2px ${currentStep.accentColor}, 0 0 0 5px rgba(19, 42, 36, 0.85)`,
          }}
        />
      )}

      <div
        style={getPopoverStyle()}
        className="fixed z-[75] bg-white border border-[#D7E3DA] rounded-2xl shadow-2xl overflow-hidden transition-all duration-200"
      >
        <div className="h-1.5 w-full" style={{ backgroundColor: currentStep.accentColor }} />

        <div className="p-5 space-y-3.5">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div
                style={{ backgroundColor: currentStep.softBg, color: currentStep.accentColor }}
                className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0"
              >
                <Icon className="w-4.5 h-4.5" />
              </div>
              <div className="min-w-0">
                <div
                  style={{ color: currentStep.accentColor }}
                  className="text-[10.5px] font-mono-num font-bold uppercase tracking-wider"
                >
                  Bước {stepIndex + 1}/{TOUR_STEPS.length}
                </div>
                <h2
                  id="product-tour-title"
                  className="font-display text-base font-bold text-[#13241E] leading-snug"
                >
                  {currentStep.title}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              aria-label="Đóng hướng dẫn sử dụng"
              className="p-1.5 rounded-lg text-[#5F786D] hover:text-[#13241E] hover:bg-[#E6EFE8] transition-colors shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="w-full h-1.5 bg-[#E6EFE8] rounded-full overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{
                width: `${((stepIndex + 1) / TOUR_STEPS.length) * 100}%`,
                backgroundColor: currentStep.accentColor,
              }}
            />
          </div>

          <p className="text-xs sm:text-sm text-[#3D574C] leading-relaxed">{currentStep.description}</p>

          <div className="pt-3 border-t border-[#E6EFE8] flex flex-wrap items-center justify-between gap-2">
            {!isLastStep ? (
              <button
                type="button"
                onClick={skipProductTour}
                className="px-2.5 py-1.5 text-xs font-semibold text-[#5F786D] hover:text-[#13241E] transition-colors whitespace-nowrap"
              >
                Bỏ qua
              </button>
            ) : (
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#15803D]">
                Hoàn tất
              </span>
            )}

            <div className="flex items-center gap-2 ml-auto">
              {stepIndex > 0 && (
                <button
                  type="button"
                  onClick={handleBack}
                  className="px-3 py-1.5 text-xs font-semibold border border-[#D7E3DA] hover:border-[#D97706] text-[#13241E] rounded-lg transition-colors inline-flex items-center gap-1 whitespace-nowrap"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Quay lại</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleNext}
                style={{ backgroundColor: currentStep.accentColor }}
                className="px-4 py-1.5 text-xs font-bold text-white rounded-lg transition-opacity hover:opacity-90 inline-flex items-center gap-1.5 whitespace-nowrap"
              >
                <span>{isLastStep ? 'Bắt đầu ngay' : 'Tiếp theo'}</span>
                {isLastStep ? (
                  <Check className="w-3.5 h-3.5" />
                ) : (
                  <ArrowRight className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
