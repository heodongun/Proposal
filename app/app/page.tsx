'use client';

import { useState, useEffect, useRef } from 'react';
import { useAccount } from 'wagmi';
import { WalletConnect } from '@/components/WalletConnect';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Terminal,
  Camera,
  Upload,
  CheckCircle2,
  AlertCircle,
  Zap,
  Shield,
  Trophy,
  User,
  History,
  Code
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

// Mock Data
const MISSIONS = {
  easy: [
    { id: 1, title: '포스트잇 밈 드로잉', points: 10, type: 'EASY', desc: '종이에 "MemeCore"라고 쓰고 귀여운 외계인을 그려서 사진을 찍으세요.' },
    { id: 2, title: '키보드 인증샷', points: 10, type: 'EASY', desc: '자신의 키보드 위에 손가락으로 "V" 표시를 하고 찍으세요.', img: '/images/mission_keyboard_1765034235264.png' },
    { id: 3, title: '커피와 코딩', points: 100, type: 'EASY', desc: '모니터 화면과 커피잔이 동시에 나오도록 찍으세요.' },
  ],
  normal: [
    { id: 4, title: '야간 산책 인증', points: 30, type: 'NORMAL', desc: '밤 10시 이후 가로등 아래에서 그림자 사진을 찍으세요.', img: '/images/mission_nightwalk_1765034251657.png' },
    { id: 5, title: '냉장고 파먹기', points: 30, type: 'NORMAL', desc: '냉장고 속 재료 3가지를 꺼내 얼굴 표정처럼 배치하세요.' },
    { id: 6, title: '책 탑쌓기', points: 30, type: 'NORMAL', desc: '책 5권 이상을 쌓고 맨 위에 좋아하는 피규어를 올리세요.' },
  ],
  hard: [
    { id: 7, title: '공공장소 댄스', points: 80, type: 'HARD', desc: '공원에서 춤추는 짧은 영상을 찍으세요 (얼굴 가림 가능).' },
  ],
};

const RECENT_LOGS = [
  { id: 1, user: '0xa1...b9', action: 'Verified: 포스트잇 밈 드로잉', time: '2 mins ago', status: 'success' },
  { id: 2, user: '0x88...1c', action: 'Verified: 야간 산책 인증', time: '5 mins ago', status: 'success' },
  { id: 3, user: '0xcc...dd', action: 'Failed: 커피와 코딩 (AI Detected)', time: '12 mins ago', status: 'fail' },
];

export default function Dashboard() {
  const { isConnected } = useAccount();
  const [activeTab, setActiveTab] = useState<'easy' | 'normal' | 'hard'>('easy');
  const [selectedMission, setSelectedMission] = useState<any>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [verificationResult, setVerificationResult] = useState<{ verified: boolean; score: number; reason: string } | null>(null);
  const [uploadState, setUploadState] = useState<'idle' | 'uploading' | 'analyzing' | 'success' | 'failed'>('idle');

  // User Stats State
  const [userScore, setUserScore] = useState(0);
  const [completedMissionIds, setCompletedMissionIds] = useState<number[]>([]);

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { duration: 0.5 } }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  const handleMissionSelect = (mission: any) => {
    setSelectedMission(mission);
    setUploadState('idle');
    setVerificationResult(null);
  };

  const onUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedMission) return;

    setUploadState('uploading');

    // Simulate some "uploading" time for effect then analyze
    setTimeout(async () => {
      setUploadState('analyzing');

      const formData = new FormData();
      formData.append('file', file);
      formData.append('missionDesc', selectedMission.desc);

      const minAnimationTime = new Promise(resolve => setTimeout(resolve, 5000));
      const fetchPromise = fetch('/api/verify', {
        method: 'POST',
        body: formData,
      });

      try {
        const [_, response] = await Promise.all([minAnimationTime, fetchPromise]);

        const data = await response.json();
        setVerificationResult(data);

        if (data.verified) {
          setUploadState('success');
          // Update score and completed missions
          setUserScore(prev => prev + (selectedMission?.points || 0));
          if (selectedMission) {
            setCompletedMissionIds(prev => [...prev, selectedMission.id]);
          }
        } else {
          setUploadState('failed');
        }
      } catch (error) {
        console.error(error);
        setVerificationResult({ verified: false, score: 0, reason: "Network Error" });
        setUploadState('failed');
      }
    }, 1500); // Keep a bit of the "cyber" delay for the animation effect
  };

  if (!isConnected && process.env.NODE_ENV === 'production') {
    // Basic Landing for unauthenticated (in prod)
    // For dev/demo, we'll show the dashboard mostly
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20"></div>
        <div className="z-10 text-center space-y-8 max-w-2xl">
          <h1 className="text-7xl font-bold font-mono tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-pod-neon to-purple-500 animate-pulse">
            Proof-of-Duckhoo
          </h1>
          <p className="text-gray-400 text-xl font-mono">HUMANITY VERIFICATION PROTOCOL v1.0</p>
          <div className="p-1 rounded-full bg-gradient-to-r from-memecore-500 to-purple-600">
            <div className="bg-pod-bg rounded-full p-2">
              <WalletConnect />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen p-4 md:p-8 font-sans text-gray-100 relative overflow-hidden selection:bg-pod-neon selection:text-black">
      {/* Background Grid & Noise */}
      <div className="absolute inset-0 bg-grid-pattern opacity-20 pointer-events-none"></div>
      <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-5 pointer-events-none"></div>

      {/* Header */}
      <header className="flex justify-between items-center mb-8 relative z-10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 border-2 border-pod-neon rounded-lg flex items-center justify-center bg-pod-neon/10 animate-pulse">
            <Terminal className="text-pod-neon" />
          </div>
          <div>
            <h1 className="text-2xl font-bold font-mono tracking-wider text-white glitch" data-text="Proof-of-Dokhu">
              Proof-of-<span className="line-through decoration-pod-neon decoration-2">Dokhu</span>
            </h1>
            <p className="text-xs text-pod-neon flex items-center gap-1 font-mono">
              <span className="w-2 h-2 rounded-full bg-pod-neon animate-ping"></span>
              HUMANITY VERIFICATION PROTOCOL v1.0
            </p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="hidden md:flex items-center gap-2 px-3 py-1 border border-gray-800 rounded-full bg-pod-surface text-xs font-mono text-gray-500">
            <span className="w-2 h-2 rounded-full bg-pod-neon"></span> MemeCore Mainnet
          </div>
          <WalletConnect />
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10 max-w-7xl mx-auto">

        {/* Left Column: User Stats */}
        <div className="lg:col-span-3 space-y-6">
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="bg-pod-surface/50 border border-gray-800 rounded-2xl p-6 backdrop-blur-sm relative overflow-hidden group hover:border-pod-neon/50 transition-colors"
          >
            {/* Neon Glow */}
            <div className="absolute top-0 right-0 w-32 h-32 bg-pod-neon/10 rounded-full blur-3xl -mr-10 -mt-10 transition-opacity opacity-50 group-hover:opacity-100"></div>

            <div className="relative z-10 flex flex-col items-center text-center">
              <div className="w-24 h-24 rounded-full border-2 border-pod-neon p-1 mb-4 relative">
                <div className="w-full h-full rounded-full bg-gray-800 overflow-hidden">
                  <img src="/images/profile_avatar_1765034270958.png" alt="User" className="w-full h-full object-cover" />
                </div>
                <div className="absolute -bottom-1 -right-1 bg-black text-white text-xs font-bold px-2 py-0.5 rounded border border-pod-neon">
                  LV.1
                </div>
              </div>
              <h2 className="text-xl font-bold mb-1">Anon Duckhoo</h2>
              <p className="text-xs text-gray-500 font-mono mb-4">0x71C...3A29</p>

              <div className="w-full bg-gray-900 h-2 rounded-full overflow-hidden mb-2">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: '10%' }}
                  className="bg-pod-neon h-full"
                ></motion.div>
              </div>
              <div className="flex justify-between w-full text-xs text-gray-400 font-mono">
                <span>XP</span>
                <span>{userScore} / {userScore + 100}</span>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-pod-surface/50 border border-gray-800 rounded-2xl p-6 backdrop-blur-sm"
          >
            <h3 className="text-gray-400 text-sm font-bold mb-4 flex items-center gap-2">
              <Trophy size={16} className="text-yellow-500" /> PoD 스코어 보드
            </h3>
            <div className="space-y-4 font-mono text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-gray-800">
                <span className="text-gray-500">현재 등급</span>
                <span className="text-pod-neon font-bold">Tourist</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-gray-800">
                <span className="text-gray-500">덕력 점수 (PoD)</span>
                <span className="text-white font-bold">{userScore}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-500">완료한 미션</span>
                <span className="text-white font-bold">{completedMissionIds.length}</span>
              </div>
            </div>
            <div className="mt-4 p-3 bg-pod-bg/50 rounded border border-gray-800 text-xs text-gray-500">
              * PoD 점수가 높을수록 에어드랍 가중치가 올라갑니다.
            </div>
          </motion.div>
        </div>

        {/* Center Column: Missions */}
        <div className="lg:col-span-6 space-y-6">
          {/* Tab Navigation */}
          <div className="flex gap-2 p-1 bg-pod-surface/80 rounded-xl border border-gray-800 backdrop-blur-md">
            {['easy', 'normal', 'hard'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={cn(
                  "flex-1 py-3 text-sm font-bold rounded-lg transition-all font-mono uppercase tracking-wider",
                  activeTab === tab
                    ? "bg-pod-surface border border-pod-neon text-pod-neon shadow-[0_0_15px_rgba(0,255,65,0.2)]"
                    : "text-gray-500 hover:text-white"
                )}
              >
                {tab} {tab === 'easy' ? '(+10p)' : tab === 'normal' ? '(+30p)' : '(+80p)'}
              </button>
            ))}
          </div>

          {/* Mission List */}
          <div className="space-y-4 h-[600px] overflow-y-auto pr-2 scrollbar-hide">
            <AnimatePresence mode='wait'>
              <motion.div
                key={activeTab}
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="space-y-4"
              >
                {MISSIONS[activeTab]
                  .filter(mission => !completedMissionIds.includes(mission.id))
                  .map((mission) => (
                    <motion.div
                      key={mission.id}
                      variants={itemVariants}
                      onClick={() => handleMissionSelect(mission)}
                      className={cn(
                        "group cursor-pointer relative overflow-hidden rounded-xl border p-6 transition-all duration-300",
                        selectedMission?.id === mission.id
                          ? "bg-pod-surface border-pod-neon shadow-[0_0_30px_rgba(0,255,65,0.15)]"
                          : "bg-pod-surface/30 border-gray-800 hover:border-gray-600 hover:bg-pod-surface/60"
                      )}
                    >
                      <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                        <Code size={48} />
                      </div>
                      <div className="flex justify-between items-start mb-2 relative z-10">
                        <span className={cn(
                          "text-[10px] font-bold px-2 py-0.5 rounded border",
                          mission.type === 'EASY' ? "border-green-800 text-green-400 bg-green-900/20" :
                            mission.type === 'NORMAL' ? "border-blue-800 text-blue-400 bg-blue-900/20" :
                              "border-red-800 text-red-400 bg-red-900/20"
                        )}>
                          {mission.type}
                        </span>
                        <span className="font-mono text-pod-neon text-sm font-bold">+{mission.points}</span>
                      </div>
                      <h3 className="text-lg font-bold text-white mb-2 group-hover:text-pod-neon transition-colors">
                        {mission.title}
                      </h3>
                      <p className="text-sm text-gray-400 line-clamp-2">
                        {mission.desc}
                      </p>
                      <div className="absolute bottom-4 right-4 text-[10px] text-gray-600 font-mono opacity-0 group-hover:opacity-100 transition-opacity">
                        PoD Score
                      </div>
                    </motion.div>
                  ))}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* Right Column: Verification Terminal */}
        <div className="lg:col-span-3">
          <div className="bg-black/80 border border-gray-800 rounded-2xl h-full min-h-[500px] flex flex-col relative overflow-hidden sticky top-8 backdrop-blur-xl">
            {/* Scanline Effect */}
            <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-20 bg-[length:100%_2px,3px_100%] pointer-events-none"></div>

            <div className="p-4 border-b border-gray-800 flex justify-between items-center bg-gray-900/50">
              <span className="text-xs font-mono text-gray-400 glitch" data-text="VERIFICATION_TERMINAL">VERIFICATION_TERMINAL</span>
              <div className="flex gap-1.5">
                <div className="w-2 h-2 rounded-full bg-red-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-yellow-500/50"></div>
                <div className="w-2 h-2 rounded-full bg-green-500/50"></div>
              </div>
            </div>

            <div className="flex-1 p-6 flex flex-col relative z-30">
              {!selectedMission ? (
                <div className="flex-1 flex flex-col items-center justify-center text-gray-600 gap-4">
                  <Shield size={48} className="opacity-20" />
                  <p className="font-mono text-sm">미션을 선택해주세요</p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col h-full animate-in fade-in slide-in-from-bottom-4 duration-500">
                  <div className="mb-6">
                    <h3 className="text-lg font-bold text-white mb-1">{selectedMission.title}</h3>
                    <p className="text-xs text-gray-400">{selectedMission.desc}</p>
                  </div>

                  {/* AI Guide Image (Mock) */}
                  <div className="mb-6 rounded-lg overflow-hidden border border-gray-700 relative group h-32">
                    <div className="absolute top-2 left-2 text-[10px] bg-black/50 backdrop-blur px-2 py-1 rounded text-white font-mono z-10">
                      AI GENERATED REFERENCE
                    </div>
                    <img
                      src={selectedMission.img || `https://image.pollinations.ai/prompt/${encodeURIComponent("cyberpunk style photo of " + selectedMission.desc)}?width=400&height=250&nologo=true`}
                      alt="AI Guide"
                      className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity"
                    />
                  </div>

                  <div className="mt-auto space-y-4">
                    <input
                      type="file"
                      ref={fileInputRef}
                      className="hidden"
                      accept="image/*"
                      onChange={handleFileChange}
                    />

                    {uploadState === 'idle' && (
                      <div
                        onClick={onUploadClick}
                        className="border-2 border-dashed border-gray-700 rounded-xl p-8 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-pod-neon hover:bg-pod-neon/5 transition-all text-gray-500 hover:text-pod-neon"
                      >
                        <Camera size={32} />
                        <span className="text-xs font-mono">사진 업로드 또는 촬영</span>
                        <span className="text-[10px] text-gray-600">(Drag & Drop)</span>
                      </div>
                    )}

                    {uploadState === 'uploading' && (
                      <div className="bg-gray-900 rounded-xl p-8 flex flex-col items-center justify-center gap-4">
                        <div className="w-8 h-8 border-4 border-pod-neon/30 border-t-pod-neon rounded-full animate-spin"></div>
                        <span className="text-xs font-mono text-pod-neon animate-pulse">UPLOADING EVIDENCES...</span>
                      </div>
                    )}

                    {uploadState === 'analyzing' && (
                      <div className="bg-black rounded-xl p-6 flex flex-col gap-2 font-mono text-xs h-40 overflow-hidden border border-gray-800 shadow-inner">
                        <div className="space-y-2">
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 0.2 }}
                            className="text-green-500"
                          >
                            {'>'} Checking for AI generation artifacts...
                          </motion.div>
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 1.5 }}
                            className="text-green-500"
                          >
                            {'>'} Verifying mission objects: "{selectedMission?.title}"...
                          </motion.div>
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 3.0 }}
                            className="text-green-500"
                          >
                            {'>'} Sybil Check: Cross-referencing 1M+ nodes...
                          </motion.div>
                          <motion.div
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: 4.5 }}
                            className="text-pod-neon font-bold"
                          >
                            {'>'} VERIFICATION SUCCESSFUL.
                          </motion.div>
                        </div>
                        <div className="mt-auto w-full bg-gray-900 h-1 rounded-full overflow-hidden">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: '100%' }}
                            transition={{ duration: 5 }}
                            className="bg-pod-neon h-full"
                          ></motion.div>
                        </div>
                      </div>
                    )}

                    {(uploadState === 'success' || uploadState === 'failed') && verificationResult && (
                      <motion.div
                        initial={{ scale: 0.9, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        className={cn(
                          "border rounded-xl p-4 flex flex-col items-center gap-3 text-center",
                          uploadState === 'success'
                            ? "bg-green-900/20 border-green-500/50"
                            : "bg-red-900/20 border-red-500/50"
                        )}
                      >
                        <div className={cn(
                          "w-12 h-12 rounded-full flex items-center justify-center",
                          uploadState === 'success' ? "bg-green-500/20" : "bg-red-500/20"
                        )}>
                          {uploadState === 'success' ? (
                            <CheckCircle2 className="text-green-500" size={24} />
                          ) : (
                            <AlertCircle className="text-red-500" size={24} />
                          )}
                        </div>
                        <div>
                          <h4 className={cn("font-bold text-sm", uploadState === 'success' ? "text-green-400" : "text-red-400")}>
                            {uploadState === 'success' ? "VERIFIED" : "REJECTED"} (Score: {verificationResult.score})
                          </h4>
                          <p className="text-xs text-gray-300 mt-2 font-mono whitespace-pre-wrap">
                            "{verificationResult.reason}"
                          </p>
                        </div>
                        <button
                          onClick={() => { setUploadState('idle'); setSelectedMission(null); }}
                          className="mt-2 text-xs text-gray-500 hover:text-white underline"
                        >
                          {uploadState === 'success' ? "다음 미션 도전하기" : "다시 시도하기"}
                        </button>
                      </motion.div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-gray-800 font-mono text-[10px] space-y-1 text-green-900">
                    <p>{'>'} Mission loaded: {selectedMission.title}</p>
                    <p>{'>'} Waiting for evidence...</p>
                    {verificationResult && <p className="text-pod-neon">{'>'} AI Result: {verificationResult.verified ? 'PASS' : 'FAIL'}</p>}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Footer / Logs */}
      <div className="mt-12 max-w-7xl mx-auto border-t border-gray-800 pt-6">
        <h3 className="text-xs text-gray-500 font-bold mb-4 flex items-center gap-2">
          <History size={14} /> RECENT ON-CHAIN PROOFS
        </h3>
        <div className="grid gap-2">
          {RECENT_LOGS.map((log) => (
            <div key={log.id} className="flex items-center justify-between p-3 bg-pod-surface/30 rounded border border-gray-800/50 font-mono text-xs">
              <div className="flex items-center gap-4">
                <span className={cn(
                  "w-2 h-2 rounded-full",
                  log.status === 'success' ? "bg-pod-neon" : "bg-red-500"
                )}></span>
                <span className="text-pod-neon">{log.action}</span>
              </div>
              <div className="flex items-center gap-6 text-gray-500">
                <span>{log.user}</span>
                <span>{log.time}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
