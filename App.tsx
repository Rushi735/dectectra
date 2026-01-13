import React, { useState, useEffect } from 'react';
import { Layout } from './components/ui/Layout';
import { Navigation } from './components/Navigation';
import { Auth } from './views/Auth';
import { Dashboard } from './views/Dashboard';
import { Verify } from './views/Verify';
import { Settings } from './views/Settings';
import { CallShield } from './views/CallShield';
import { HumanChallenge } from './views/HumanChallenge';
import { History } from './views/History';
import { AdminPanel } from './views/AdminPanel';
import { Profile } from './views/Profile';
import { Ethics } from './views/Ethics';
import { Education } from './views/Education';
import { ViewState, Alert, VerificationResult, RiskLevel, AppSettings, ContentType, User } from './types';
import { TipsModal, TipsFab } from './components/DetectraTips';
import { ShieldAlert, Clock } from 'lucide-react';
import { GlassCard } from './components/ui/GlassCard';

// Demo Data
const DEMO_ALERTS: Alert[] = [
  { id: '1', message: 'Phishing Pattern Detected in SMS', severity: 'warning', timestamp: Date.now() - 1000000 },
  { id: '2', message: 'Device Integrity Verified', severity: 'info', timestamp: Date.now() - 5000000 },
];

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('AUTH');
  const [verifyTab, setVerifyTab] = useState<ContentType | undefined>(undefined);
  const [verifyContext, setVerifyContext] = useState<string | undefined>(undefined);
  const [simpleMode, setSimpleMode] = useState(false);
  const [incomingShareText, setIncomingShareText] = useState<string | undefined>(undefined);
  
  // Tips & Emergency State
  const [isTipsOpen, setIsTipsOpen] = useState(false);
  const [tipsTab, setTipsTab] = useState<'EMERGENCY' | 'LEARN'>('EMERGENCY');
  
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [alerts, setAlerts] = useState<Alert[]>(DEMO_ALERTS);
  const [trustScore, setTrustScore] = useState(92);
  const [challengeContext, setChallengeContext] = useState<string | null>(null);
  
  // --- Simulated Backend State ---
  // In a real app, this is in a database.
  const [registeredUsers, setRegisteredUsers] = useState<User[]>([
    { id: 'demo-user', email: 'user@demo.com', name: 'Demo User', passwordHash: 'password', hasBiometricsEnabled: true }
  ]);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const [settings, setSettings] = useState<AppSettings>({
    alerts: {
      critical: true,
      warning: true,
      info: true,
    },
    sensitivity: 50,
    trustScoreWeights: {
      aiRisk: 50,
      humanVerification: 50,
      alertHistory: 20
    },
    verificationMethods: {
      textPaste: true,
      fileUpload: true,
      deepLink: false
    },
    detectionModules: {
      emailFraud: true,
      imageForensics: true,
      liveCameraScan: true,
      voiceAnalysis: true,
      videoAnalysis: true,
      textAnalysis: true
    },
    contacts: [
      { id: 'c1', name: 'Partner', relation: 'Spouse', isTrusted: true }
    ],
    dataRetentionDays: 30
  });
  
  // History State
  const [history, setHistory] = useState<VerificationResult[]>([]);

  // 0. Handle Shared Content (Web Share Target API)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const title = params.get('title');
    const text = params.get('text');
    const url = params.get('url');

    if (title || text || url) {
       // Combine shared data parts
       const content = [title, text, url].filter(Boolean).join('\n');
       if (content.trim()) {
         setIncomingShareText(content);
         if (isAuthenticated) {
            setVerifyTab(ContentType.TEXT);
            setView('VERIFY');
         }
       }
       // Clean URL to prevent re-triggering on refresh
       window.history.replaceState({}, '', window.location.pathname);
    }
  }, [isAuthenticated]);

  // 1. Data Retention Policy Enforcement
  useEffect(() => {
    if (!isAuthenticated) return;
    
    const retentionMs = settings.dataRetentionDays * 24 * 60 * 60 * 1000;
    const now = Date.now();

    const cleanHistory = history.filter(item => (now - item.timestamp) < retentionMs);
    const cleanAlerts = alerts.filter(item => (now - item.timestamp) < retentionMs);

    if (cleanHistory.length !== history.length) setHistory(cleanHistory);
    if (cleanAlerts.length !== alerts.length) setAlerts(cleanAlerts);
  }, [settings.dataRetentionDays, isAuthenticated, history.length, alerts.length]);

  // 2. Simulate Real-time WebSocket Threats
  useEffect(() => {
    if (!isAuthenticated) return;

    const interval = setInterval(() => {
      // 10% chance to trigger a background threat simulation every 10s
      if (Math.random() < 0.1) {
        const newAlert: Alert = {
          id: crypto.randomUUID(),
          message: 'Background Scan: Suspicious network packet blocked',
          severity: 'warning',
          timestamp: Date.now()
        };
        setAlerts(prev => [newAlert, ...prev]);
        
        const historyWeight = settings.trustScoreWeights.alertHistory / 50; 
        const penalty = Math.ceil(2 * historyWeight); 
        
        setTrustScore(prev => Math.max(0, prev - penalty)); 
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [isAuthenticated, settings.trustScoreWeights.alertHistory]);

  // --- Auth Handlers (Simulating API) ---
  const handleLogin = async (email: string, password: string): Promise<{ success: boolean; message?: string }> => {
    // Simulate network delay
    await new Promise(r => setTimeout(r, 1500));
    
    const user = registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase());
    
    if (!user) {
      return { success: false, message: "User not found. Please register." };
    }
    
    if (user.passwordHash !== password) { // In real app: bcrypt compare
      return { success: false, message: "Incorrect password." };
    }
    
    setCurrentUser(user);
    setIsAuthenticated(true);
    
    // If share text exists, go straight to Verify
    if (incomingShareText) {
       setVerifyTab(ContentType.TEXT);
       setView('VERIFY');
    } else {
       setView('DASHBOARD');
    }
    return { success: true };
  };

  const handleRegister = async (email: string, password: string, name: string): Promise<{ success: boolean; message?: string }> => {
    await new Promise(r => setTimeout(r, 1500));
    
    if (registeredUsers.find(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: "Email already registered." };
    }
    
    const newUser: User = {
      id: crypto.randomUUID(),
      email,
      name,
      passwordHash: password, // Simulated hash
      hasBiometricsEnabled: true
    };
    
    setRegisteredUsers(prev => [...prev, newUser]);
    
    // Auto-login upon registration for better UX
    setCurrentUser(newUser);
    setIsAuthenticated(true);
    
    if (incomingShareText) {
       setVerifyTab(ContentType.TEXT);
       setView('VERIFY');
    } else {
       setView('DASHBOARD');
    }
    
    return { success: true };
  };

  const handleBiometricLogin = async (): Promise<boolean> => {
    // Simulate biometric check (WebAuthn would go here)
    await new Promise(r => setTimeout(r, 1000));
    // For demo, we just log in the first user in the mock DB or the "last active" user
    if (registeredUsers.length > 0) {
      setCurrentUser(registeredUsers[0]);
      setIsAuthenticated(true);
      
      if (incomingShareText) {
         setVerifyTab(ContentType.TEXT);
         setView('VERIFY');
      } else {
         setView('DASHBOARD');
      }
      return true;
    }
    return false;
  };

  const handleSocialAuthSuccess = async (user: any) => {
    // Check if user already exists in local mock db, if not add them
    const existingUser = registeredUsers.find(u => u.email === user.email);
    
    let appUser: User;
    
    if (existingUser) {
      appUser = existingUser;
    } else {
      appUser = {
        id: user.uid,
        email: user.email || '',
        name: user.displayName || 'Social User',
        passwordHash: '', // No password for social login
        hasBiometricsEnabled: false
      };
      setRegisteredUsers(prev => [...prev, appUser]);
    }
    
    setCurrentUser(appUser);
    setIsAuthenticated(true);
    
    if (incomingShareText) {
       setVerifyTab(ContentType.TEXT);
       setView('VERIFY');
    } else {
       setView('DASHBOARD');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUser(null);
    setView('AUTH');
    // Clear alerts or trust score if desired, or keep as device state
  };

  const handleNavigate = (newView: ViewState, context?: ContentType, specificContext?: string) => {
    if (newView === 'VERIFY' && context) {
      setVerifyTab(context);
      setVerifyContext(specificContext);
    } else {
      setVerifyTab(undefined);
      setVerifyContext(undefined);
    }
    setView(newView);
  };

  const handleVerificationComplete = (result: VerificationResult) => {
    setHistory(prev => [result, ...prev]);

    const weightFactor = settings.trustScoreWeights.aiRisk / 50; 
    
    if (result.riskLevel === RiskLevel.SAFE) {
      setTrustScore(prev => Math.min(100, Math.floor(prev + (2 * weightFactor))));
    } else {
      const penalty = result.riskLevel === RiskLevel.HIGH_RISK ? 10 : 5;
      setTrustScore(prev => Math.max(0, Math.floor(prev - (penalty * weightFactor))));
      
      const newAlert: Alert = {
        id: crypto.randomUUID(),
        message: `${result.type} verification flagged as ${result.riskLevel}`,
        severity: result.riskLevel === RiskLevel.HIGH_RISK ? 'critical' : 'warning',
        timestamp: Date.now()
      };
      setAlerts(prev => [newAlert, ...prev]);

      // Trigger Human Challenge if flagged by AI and feature is enabled
      if (result.requiresHumanVerification && settings.trustScoreWeights.humanVerification > 0) {
        setChallengeContext(`Suspicious activity detected in ${result.type} scan: ${result.summary}`);
      }
    }
  };

  // --- NEW: Gamified Trust Loop Handler ---
  const handleQuizSuccess = () => {
    // 1. Boost Trust Score
    setTrustScore(prev => Math.min(100, prev + 5));
    
    // 2. Add Achievement Alert
    const newAlert: Alert = {
      id: crypto.randomUUID(),
      message: 'Daily Challenge Complete: +5 Trust Score',
      severity: 'info',
      timestamp: Date.now()
    };
    setAlerts(prev => [newAlert, ...prev]);
  };

  const visibleAlerts = alerts.filter(a => settings.alerts[a.severity]);

  const renderContent = () => {
    // Note: HumanChallenge is now rendered as an overlay in the return block 
    // to preserve the state of the underlying view (e.g., Verification Results).
    
    switch (view) {
      case 'DASHBOARD':
        return (
          <Dashboard 
            user={currentUser} 
            trustScore={trustScore} 
            recentAlerts={visibleAlerts} 
            onNavigate={handleNavigate} 
            history={history}
            onOpenTips={() => { setTipsTab('EMERGENCY'); setIsTipsOpen(true); }}
          />
        );
      case 'VERIFY':
        return <Verify 
          onVerificationComplete={handleVerificationComplete} 
          sensitivity={settings.sensitivity}
          enabledMethods={settings.verificationMethods}
          detectionModules={settings.detectionModules}
          history={history}
          initialTab={verifyTab}
          initialContext={verifyContext}
          initialContent={incomingShareText}
          onOpenEmergency={() => { setTipsTab('EMERGENCY'); setIsTipsOpen(true); }}
        />;
      case 'CALL_SHIELD':
        return <CallShield onNavigate={handleNavigate} />;
      case 'HISTORY':
        return <History history={history} />;
      case 'SETTINGS':
        return <Settings settings={settings} onUpdateSettings={setSettings} onNavigate={handleNavigate} />;
      case 'ADMIN':
        return <AdminPanel onNavigate={handleNavigate} />;
      case 'PROFILE':
        return <Profile user={currentUser} trustScore={trustScore} onNavigate={handleNavigate} onLogout={handleLogout} />;
      case 'ETHICS':
        return <Ethics onNavigate={handleNavigate} />;
      case 'EDUCATION':
        return (
          <Education 
            onNavigate={handleNavigate} 
            simpleMode={simpleMode} 
            onToggleSimpleMode={setSimpleMode}
            onQuizSuccess={handleQuizSuccess} 
          />
        );
      default:
        return <Dashboard 
          user={currentUser} 
          trustScore={trustScore} 
          recentAlerts={visibleAlerts} 
          onNavigate={handleNavigate} 
          history={history} 
          onOpenTips={() => { setTipsTab('EMERGENCY'); setIsTipsOpen(true); }}
        />;
    }
  };

  return (
    <Layout>
      {!isAuthenticated ? (
        <Auth 
          onLogin={handleLogin} 
          onRegister={handleRegister}
          onBiometricLogin={handleBiometricLogin}
          onSocialLogin={handleSocialAuthSuccess}
        />
      ) : (
        <>
          {renderContent()}
          
          {/* Security Challenge Overlay (High Priority z-index) */}
          {challengeContext && (
            <HumanChallenge 
              context={challengeContext}
              onSuccess={() => {
                setChallengeContext(null);
                const humanWeight = settings.trustScoreWeights.humanVerification / 50;
                setTrustScore(prev => Math.min(100, Math.floor(prev + (5 * humanWeight)))); 
              }}
              onFailure={() => {
                setChallengeContext(null);
                const humanWeight = settings.trustScoreWeights.humanVerification / 50;
                setTrustScore(prev => Math.max(0, Math.floor(prev - (20 * humanWeight))));
                // Navigate back to safe ground if challenge fails
                if (view !== 'DASHBOARD') setView('DASHBOARD');
              }}
            />
          )}

          {/* Global Tips Modal */}
          <TipsModal 
            isOpen={isTipsOpen} 
            onClose={() => setIsTipsOpen(false)} 
            defaultTab={tipsTab}
          />

          {/* Floating Help Button */}
          

          {!challengeContext && view !== 'ADMIN' && view !== 'PROFILE' && view !== 'ETHICS' && <Navigation currentView={view} onNavigate={handleNavigate} />}
        </>
      )}
    </Layout>
  );
};

export default App;
