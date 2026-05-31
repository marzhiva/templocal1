import React, { useState } from 'react';
import { useProfileStore } from '../store/profileStore';
import { useAuth } from '@workspace/replit-auth-web';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { TreePine, Sparkles, LogOut, X, Music, BarChart3, Users, Zap, Flower2, Building2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

function PremiumModal({ onClose }: { onClose: () => void }) {
  const tiers = [
    {
      id: 'premium',
      icon: <Sparkles size={22} className="text-[#D4A373]" />,
      badge: 'Premium Subscription',
      title: 'Mystical Garden',
      color: 'from-[#FAF3E8] to-[#FDF8F0]',
      border: 'border-[#E6D5B8]',
      badgeColor: 'bg-[#E6D5B8]/40 text-[#C4853A]',
      features: [
        { icon: <Flower2 size={15} />, text: 'Mystical plants — Sakura, Crystal Tree, Aurora Fern & more' },
        { icon: <Music size={15} />, text: 'Premium 3D spatial audio — rain, forest, binaural tones' },
        { icon: <BarChart3 size={15} />, text: 'Advanced analytics — mood patterns, peak focus windows' },
        { icon: <Users size={15} />, text: 'Unlimited shared sessions — focus together with friends' },
      ],
      cta: 'Start Free Trial',
    },
    {
      id: 'streak',
      icon: <Zap size={22} className="text-[#A8B5A2]" />,
      badge: 'Streak Recovery',
      title: 'Gentle Restore',
      color: 'from-[#F0F4EE] to-[#F6F8F4]',
      border: 'border-[#C5D1BE]',
      badgeColor: 'bg-[#E8EDE5] text-[#6B8C64]',
      features: [
        { icon: <Zap size={15} />, text: 'Broke your streak? Restore it gently — no shame, just a nudge' },
        { icon: <TreePine size={15} />, text: 'One-time in-app purchase per recovery' },
        { icon: <Sparkles size={15} />, text: 'Plants you grew keep their progress — nothing is lost' },
      ],
      cta: 'Restore My Streak',
    },
    {
      id: 'corporate',
      icon: <Building2 size={22} className="text-[#8C7A6B]" />,
      badge: 'Corporate Mode',
      title: 'Team Zen',
      color: 'from-[#F4F2EE] to-[#F8F6F2]',
      border: 'border-[#D4C9BC]',
      badgeColor: 'bg-[#EAE4DC] text-[#7A6858]',
      features: [
        { icon: <Building2 size={15} />, text: 'Join with a company code — no personal data shared' },
        { icon: <BarChart3 size={15} />, text: 'Anonymous department leaderboards by total Zen Hours' },
        { icon: <Users size={15} />, text: 'Wellness challenges set by HR, celebrated as a team' },
        { icon: <TreePine size={15} />, text: 'Company forest grows as your team focuses together' },
      ],
      cta: 'Request Access',
    },
  ];

  return (
    <motion.div
      key="premium-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#6B5D52]/30 backdrop-blur-sm px-0 sm:px-4"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <motion.div
        initial={{ y: 60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: 60, opacity: 0 }}
        transition={{ type: 'spring', damping: 28, stiffness: 300 }}
        className="bg-[#FFFFFB] w-full sm:max-w-md rounded-t-3xl sm:rounded-3xl overflow-hidden shadow-2xl max-h-[90dvh] flex flex-col"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#E8EDE5]">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles size={16} className="text-[#D4A373]" />
              <span className="text-xs font-semibold uppercase tracking-widest text-[#D4A373]">FocusBuddy+</span>
            </div>
            <h2 className="font-serif italic text-xl text-[#6B5D52] mt-0.5">Unlock Your Full Garden</h2>
          </div>
          <button
            onClick={onClose}
            aria-label="Close premium modal"
            data-testid="button-close-premium"
            className="w-8 h-8 rounded-full bg-[#E8EDE5] flex items-center justify-center text-[#8C7A6B] hover:bg-[#C5D1BE] transition-colors"
          >
            <X size={16} />
          </button>
        </div>

        {/* Tiers */}
        <div className="overflow-y-auto flex-1 p-5 flex flex-col gap-4">
          {tiers.map((tier, i) => (
            <motion.div
              key={tier.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
              className={`rounded-2xl border ${tier.border} bg-gradient-to-br ${tier.color} p-5`}
            >
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-xl bg-white/70 flex items-center justify-center flex-shrink-0 shadow-sm">
                  {tier.icon}
                </div>
                <div>
                  <span className={`inline-block text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-md ${tier.badgeColor} mb-1`}>
                    {tier.badge}
                  </span>
                  <h3 className="font-serif italic text-[#6B5D52] text-lg leading-tight">{tier.title}</h3>
                </div>
              </div>

              <ul className="flex flex-col gap-2 mb-4">
                {tier.features.map((f, j) => (
                  <li key={j} className="flex items-start gap-2 text-sm text-[#8C7A6B]">
                    <span className="mt-0.5 flex-shrink-0 text-[#94A78D]">{f.icon}</span>
                    <span>{f.text}</span>
                  </li>
                ))}
              </ul>

              <button
                data-testid={`button-cta-${tier.id}`}
                aria-label={tier.cta}
                className="w-full py-2.5 rounded-xl text-sm font-medium bg-[#6B5D52] text-[#FFFFFB] hover:bg-[#8C7A6B] transition-colors shadow-sm active:scale-[0.98]"
              >
                {tier.cta}
              </button>
            </motion.div>
          ))}

          <p className="text-center text-xs text-[#8C7A6B]/50 pb-2">
            No pressure. Your garden grows either way 🌱
          </p>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function ProfilePage() {
  const { user: profileUser } = useProfileStore();
  const { user: authUser, logout } = useAuth();
  const [showPremium, setShowPremium] = useState(false);

  const displayName = authUser?.firstName
    ? [authUser.firstName, authUser.lastName].filter(Boolean).join(' ')
    : profileUser.displayName;

  const initials = authUser?.firstName
    ? (authUser.firstName[0] + (authUser.lastName?.[0] ?? '')).toUpperCase()
    : displayName.substring(0, 2).toUpperCase();

  return (
    <>
      <div className="p-6 pb-24 flex flex-col gap-6">

        {/* Profile Header */}
        <div className="flex flex-col items-center pt-8 pb-4">
          <div className="w-24 h-24 rounded-full bg-gradient-to-br from-[#A8B5A2] to-[#C5D1BE] p-1 mb-4 shadow-lg shadow-[#A8B5A2]/20">
            <Avatar className="w-full h-full border-2 border-[#FFFFFB]">
              {authUser?.profileImageUrl && (
                <AvatarImage src={authUser.profileImageUrl} alt={displayName} />
              )}
              <AvatarFallback className="bg-[#FFFFFB] text-[#6B5D52] text-2xl font-serif">
                {initials}
              </AvatarFallback>
            </Avatar>
          </div>
          <h2 className="font-serif italic text-2xl text-[#6B5D52]" data-testid="text-username">
            {displayName}
          </h2>
          {authUser?.email && (
            <p className="text-sm text-[#8C7A6B] mt-1">{authUser.email}</p>
          )}
        </div>

        {/* Stats Summary Row */}
        <div className="flex justify-between items-center bg-[#E8EDE5] rounded-2xl p-4 gentle-shadow">
          <div className="flex flex-col items-center flex-1">
            <span className="text-xl font-medium text-[#6B5D52]" data-testid="text-zen-hours">
              {Math.floor(profileUser.totalZenMinutes / 60)}h
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#8C7A6B] mt-1 font-medium">Zen Time</span>
          </div>
          <div className="w-[1px] h-8 bg-[#C5D1BE]" />
          <div className="flex flex-col items-center flex-1">
            <span className="text-xl font-medium text-[#6B5D52]" data-testid="text-streak">
              {profileUser.currentStreak}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#8C7A6B] mt-1 font-medium">Streak</span>
          </div>
          <div className="w-[1px] h-8 bg-[#C5D1BE]" />
          <div className="flex flex-col items-center flex-1">
            <span className="text-xl font-medium text-[#6B5D52]" data-testid="text-plants">
              {profileUser.plantsUnlocked}
            </span>
            <span className="text-[10px] uppercase tracking-wider text-[#8C7A6B] mt-1 font-medium">Plants</span>
          </div>
        </div>

        {/* Impact Card */}
        <motion.div whileHover={{ scale: 1.01 }} className="soft-card p-5 bg-gradient-to-br from-[#FFFFFB] to-[#F8F4ED]">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 rounded-full bg-[#E8EDE5] flex items-center justify-center flex-shrink-0 text-[#94A78D]">
              <TreePine size={24} />
            </div>
            <div>
              <h3 className="text-[#6B5D52] font-medium mb-1">Real World Impact</h3>
              <p className="text-sm text-[#8C7A6B] leading-relaxed">
                Every 500 collective Zen-hours helps plant one real tree. You're part of a forest.
              </p>
            </div>
          </div>
        </motion.div>

        {/* Premium Card */}
        {!profileUser.isPremium && (
          <motion.div
            whileHover={{ scale: 1.01 }}
            className="border border-[#E6D5B8] bg-[#FAF8F5] rounded-2xl p-5 relative overflow-hidden cursor-pointer"
            onClick={() => setShowPremium(true)}
          >
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Sparkles size={64} className="text-[#D4A373]" />
            </div>
            <div className="relative z-10">
              <div className="inline-flex items-center gap-1 bg-[#E6D5B8]/30 text-[#D4A373] text-xs font-medium px-2 py-1 rounded-md mb-2">
                <Sparkles size={12} /> FocusBuddy Premium
              </div>
              <h3 className="text-[#6B5D52] font-serif text-lg mb-1">Unlock Mystical Plants</h3>
              <p className="text-sm text-[#8C7A6B] mb-4 max-w-[240px]">
                Support development and unlock rare seeds, ambient sounds, and infinite streak freezes.
              </p>
              <button
                data-testid="button-explore-premium"
                onClick={(e) => { e.stopPropagation(); setShowPremium(true); }}
                className="bg-[#6B5D52] text-[#FFFFFB] px-4 py-2 rounded-xl text-sm font-medium shadow-sm hover:bg-[#8C7A6B] transition-colors"
                aria-label="Explore premium features"
              >
                Explore Premium
              </button>
            </div>
          </motion.div>
        )}

        {/* Sign Out */}
        <button
          data-testid="button-logout"
          onClick={logout}
          aria-label="Log out"
          className="flex items-center justify-center gap-2 w-full py-3 rounded-2xl text-[#8C7A6B] bg-[#E8EDE5] hover:bg-[#C5D1BE] transition-colors text-sm font-medium mt-2"
        >
          <LogOut size={16} />
          Log out
        </button>

        <div className="text-center">
          <p className="text-xs text-[#8C7A6B]/60">FocusBuddy v1.0.0 — A peaceful digital garden.</p>
        </div>
      </div>

      <AnimatePresence>
        {showPremium && <PremiumModal onClose={() => setShowPremium(false)} />}
      </AnimatePresence>
    </>
  );
}
