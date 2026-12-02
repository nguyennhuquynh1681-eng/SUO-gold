import React, { useState } from 'react';
import {
  ArrowLeftRight,
  BarChart3,
  Bot,
  Check,
  Compass,
  Home,
  LogIn,
  LogOut,
  Menu,
  RotateCcw,
  Target,
  User,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useWorkspace } from '../context/WorkspaceContext';
import { NavSection } from '../types';
import { BrandLogo } from './BrandLogo';

const STUDENT_NAV_ITEMS: {
  id: NavSection;
  label: string;
  tourId: string;
  activeClass: string;
  activeIconClass: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  {
    id: 'home',
    label: 'Trang chủ',
    tourId: 'nav-home',
    activeClass: 'bg-[#1D3E35] text-[#FEF3C7] border border-[#F59E0B]/45',
    activeIconClass: 'bg-[#F59E0B] text-[#13241E]',
    icon: Home,
  },
  {
    id: 'profile',
    label: 'Hồ sơ cá nhân',
    tourId: 'nav-profile',
    activeClass: 'bg-[#1D3E35] text-[#FFEDD5] border border-[#FB923C]/45',
    activeIconClass: 'bg-[#EA580C] text-white',
    icon: User,
  },
  {
    id: 'strategy',
    label: 'Chiến lược xét tuyển',
    tourId: 'nav-strategy',
    activeClass: 'bg-[#1D3E35] text-[#DCFCE7] border border-[#22C55E]/40',
    activeIconClass: 'bg-[#16A34A] text-white',
    icon: Target,
  },
  {
    id: 'counseling',
    label: 'Phòng tư vấn ảo',
    tourId: 'nav-counseling',
    activeClass: 'bg-[#1D3E35] text-[#CCFBF1] border border-[#2DD4BF]/40',
    activeIconClass: 'bg-[#0F766E] text-white',
    icon: Bot,
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    activeAccount,
    accounts,
    activeNav,
    setActiveNav,
    switchAccount,
    logout,
    replayOnboarding,
    tourDrawerOpen,
    setTourDrawerOpen,
    startProductTour,
    setAuthOpen,
  } = useWorkspace();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  const isTeacherOrAdmin = activeAccount?.role === 'teacher' || activeAccount?.role === 'admin';
  const isMobileDrawerVisible = mobileMenuOpen || tourDrawerOpen;

  const navItems = isTeacherOrAdmin
    ? [
        ...STUDENT_NAV_ITEMS,
        {
          id: 'survey-admin' as NavSection,
          label: 'Tổ tâm lý & Dữ liệu',
          tourId: 'nav-survey-admin',
          activeClass: 'bg-[#1D3E35] text-[#FFEDD5] border border-[#F97316]/45',
          activeIconClass: 'bg-[#D97706] text-white',
          icon: BarChart3,
        },
      ]
    : STUDENT_NAV_ITEMS;

  const handleNavClick = (id: NavSection) => {
    setActiveNav(id);
    setMobileMenuOpen(false);
    setTourDrawerOpen(false);
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between p-3.5 bg-[#132A24] border-r border-[#23453B] text-[#F4F8F5]">
      <div>
        <div className="px-1.5 py-1.5 mb-4 flex items-center justify-between border-b border-[#23453B] pb-3.5">
          <div data-tour="brand-logo" className="rounded-xl p-1 -m-1">
            <BrandLogo tone="dark" />
          </div>
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
            }}
            className="lg:hidden p-1.5 text-[#B7CEC2] hover:text-white"
            aria-label="Đóng menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-2 mb-2 text-[10.5px] font-semibold uppercase tracking-wider text-[#8FB0A0]">
          Không gian làm việc
        </div>

        <nav className="space-y-1.5" aria-label="Điều hướng chính">
          {navItems.map((item) => {
            const active = activeNav === item.id;
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                data-tour={item.tourId}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-left transition-colors whitespace-nowrap ${
                  active
                    ? item.activeClass
                    : 'text-[#C6D9CE] hover:text-white hover:bg-[#1A3830] border border-transparent'
                }`}
              >
                <div
                  className={`w-7.5 h-7.5 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                    active ? item.activeIconClass : 'bg-[#1A3830] text-[#A8C4B6]'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                </div>
                <span className="text-[13.5px] font-semibold truncate">{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Account & Tour area */}
      <div className="pt-3.5 border-t border-[#23453B] space-y-2">
        {activeAccount ? (
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
              setAccountModalOpen(true);
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl bg-[#18352D] border border-[#285045] hover:border-[#F59E0B]/60 transition-colors group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold text-[#FBBF24]">
                {isTeacherOrAdmin ? 'Giáo viên / Tổ tư vấn' : 'Tài khoản học sinh'}
              </span>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#C6D9CE] group-hover:text-[#FBBF24]">
                <ArrowLeftRight className="w-3 h-3" />
                Đổi TK
              </span>
            </div>
            <div className="text-sm font-bold text-[#F8FAF8] truncate mt-0.5">
              {activeAccount.fullName}
            </div>
            <div className="text-[11px] text-[#9BB8A8] truncate">{activeAccount.email}</div>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
              setAuthOpen(true);
            }}
            className="w-full text-left px-3 py-2.5 rounded-xl bg-[#18352D] border border-[#285045] hover:border-[#F59E0B]/60 transition-colors group"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-[10.5px] font-semibold text-[#B7CEC2]">Chế độ khách</span>
              <span className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-[#FBBF24] group-hover:underline">
                <LogIn className="w-3 h-3" />
                Đăng nhập
              </span>
            </div>
            <div className="text-sm font-bold text-[#F8FAF8] truncate mt-0.5">
              Chưa đăng nhập
            </div>
            <div className="text-[11px] text-[#9BB8A8] truncate">Lưu tạm trên trình duyệt</div>
          </button>
        )}

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
              startProductTour();
            }}
            className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-[#E2ECE6] hover:bg-[#1E4238] bg-[#18352D] border border-[#285045] rounded-lg transition-colors whitespace-nowrap"
          >
            <Compass className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
            <span>Tour</span>
          </button>

          {activeAccount ? (
            <button
              type="button"
              onClick={logout}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-[#FECACA] bg-[#451414]/65 border border-[#7F1D1D]/55 hover:bg-[#7F1D1D]/65 rounded-lg transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Đăng xuất</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                setTourDrawerOpen(false);
                setAccountModalOpen(true);
              }}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-semibold text-[#13241E] bg-[#F59E0B] hover:bg-[#FBBF24] rounded-lg transition-colors whitespace-nowrap"
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>Tài khoản</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F1F6F2] text-[#13241E] flex flex-col lg:flex-row">
      {/* Mobile Header */}
      <header className="lg:hidden sticky top-0 z-30 bg-[#132A24]/95 backdrop-blur-sm border-b border-[#23453B] px-3 sm:px-4 py-2.5 flex items-center justify-between gap-2 text-white">
        <BrandLogo tone="dark" />
        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={startProductTour}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#18352D] border border-[#285045] text-[#E2ECE6] text-xs font-semibold whitespace-nowrap shrink-0"
          >
            <Compass className="w-3.5 h-3.5 text-[#FBBF24] shrink-0" />
            <span>Tour</span>
          </button>
          {activeAccount ? (
            <button
              type="button"
              onClick={() => setAccountModalOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#1D3E35] border border-[#F59E0B]/45 text-[#FDE68A] text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <Users className="w-3.5 h-3.5 shrink-0" />
              <span>Đổi TK</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#F59E0B] text-[#13241E] text-xs font-bold whitespace-nowrap shrink-0"
            >
              <LogIn className="w-3.5 h-3.5 shrink-0" />
              <span>Đăng nhập</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-2 rounded-lg bg-[#18352D] border border-[#285045] text-white shrink-0"
            aria-label="Mở menu điều hướng"
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isMobileDrawerVisible && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#0D1E19]/65"
            onClick={() => {
              setMobileMenuOpen(false);
              setTourDrawerOpen(false);
            }}
          />
          <aside className="relative w-68 max-w-[85vw] h-full z-10">{sidebarContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-w-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-7 py-5 sm:py-8 pb-16">{children}</div>
      </main>

      {/* Account Switcher Modal */}
      {accountModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0D1E19]/60 backdrop-blur-[2px]"
          role="dialog"
          aria-modal="true"
          aria-labelledby="account-switcher-title"
        >
          <div className="w-full max-w-md bg-white border border-[#D7E3DA] rounded-2xl overflow-hidden shadow-2xl">
            <div className="p-5 sm:p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#E6EFE8] pb-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-[#B45309]">
                    Tài khoản & Phân quyền
                  </div>
                  <h3 id="account-switcher-title" className="font-display text-lg font-bold text-[#13241E]">
                    Chuyển đổi tài khoản
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setAccountModalOpen(false)}
                  aria-label="Đóng hộp thoại tài khoản"
                  className="p-1.5 rounded-lg text-[#5F786D] hover:text-[#13241E] hover:bg-[#E6EFE8]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {activeAccount ? (
                <div className="p-3.5 rounded-xl bg-[#FEF3C7]/60 border border-[#F59E0B]/40 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-bold text-[#13241E] truncate">
                      {activeAccount.fullName}
                    </div>
                    <div className="text-xs text-[#3D574C] truncate">{activeAccount.email}</div>
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#15803D] shrink-0">
                    <Check className="w-3.5 h-3.5" />
                    Đang mở
                  </span>
                </div>
              ) : (
                <div className="p-3.5 rounded-xl bg-[#F7FAF7] border border-[#D7E3DA]">
                  <div className="text-sm font-bold text-[#13241E]">Chế độ khách (chưa đăng nhập)</div>
                  <div className="text-xs text-[#3D574C] mt-0.5">
                    Chọn một tài khoản sẵn có hoặc đăng nhập để lưu hồ sơ và chiến lược riêng.
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <div className="text-[11px] font-semibold uppercase tracking-wider text-[#5F786D]">
                  Chuyển nhanh tài khoản
                </div>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {accounts
                    .filter((a) => a.id !== activeAccount?.id)
                    .map((acc) => (
                      <button
                        key={acc.id}
                        type="button"
                        onClick={() => {
                          switchAccount(acc.id);
                          setAccountModalOpen(false);
                          setMobileMenuOpen(false);
                        }}
                        className="w-full text-left px-3.5 py-2.5 rounded-xl border border-[#D7E3DA] bg-[#F7FAF7] hover:border-[#D97706] hover:bg-[#FFFBEB] transition-colors flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-bold text-[#13241E] truncate">
                            {acc.fullName}
                          </div>
                          <div className="text-xs text-[#3D574C] truncate">
                            {acc.role === 'teacher' ? 'Giáo viên · Tổ tư vấn' : 'Học sinh'} · {acc.email}
                          </div>
                        </div>
                        <span className="text-xs font-bold text-[#B45309] shrink-0 whitespace-nowrap">
                          Chuyển →
                        </span>
                      </button>
                    ))}
                </div>
              </div>

              <div className="pt-3 border-t border-[#E6EFE8] space-y-2">
                <button
                  type="button"
                  onClick={() => {
                    setAccountModalOpen(false);
                    startProductTour();
                  }}
                  className="w-full py-2.5 px-4 bg-[#F7FAF7] border border-[#D7E3DA] hover:border-[#15803D] rounded-xl text-xs font-semibold text-[#13241E] flex items-center justify-center gap-2"
                >
                  <Compass className="w-4 h-4 text-[#15803D]" />
                  <span>Xem lại hướng dẫn giao diện</span>
                </button>
                {activeAccount && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountModalOpen(false);
                      replayOnboarding();
                    }}
                    className="w-full py-2.5 px-4 bg-[#F7FAF7] border border-[#D7E3DA] hover:border-[#D97706] rounded-xl text-xs font-semibold text-[#13241E] flex items-center justify-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4 text-[#D97706]" />
                    <span>Xem lại Onboarding 4 bước</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setAccountModalOpen(false);
                    setAuthOpen(true);
                  }}
                  className="w-full py-2.5 px-4 bg-[#D97706] hover:bg-[#B45309] rounded-xl text-xs font-bold text-white flex items-center justify-center gap-2"
                >
                  <UserPlus className="w-4 h-4" />
                  <span>Đăng nhập / Tạo tài khoản mới</span>
                </button>
                {activeAccount && (
                  <button
                    type="button"
                    onClick={() => {
                      setAccountModalOpen(false);
                      logout();
                    }}
                    className="w-full py-2.5 px-4 bg-[#FEF2F2] border border-[#FECACA] hover:bg-[#FEE2E2] rounded-xl text-xs font-semibold text-[#B91C1C] flex items-center justify-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Đăng xuất về chế độ khách</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
