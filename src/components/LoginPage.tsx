'use client';

import React, { useState } from 'react';
import {
  Shield,
  KeyRound,
  User,
  Mail,
  Lock,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Building2,
  Briefcase,
  Layers,
  FileCheck,
} from 'lucide-react';
import { UserRole } from '@/lib/rbac';

interface LoginPageProps {
  onLoginSuccess: (user: { id: string; name: string; email: string; role: UserRole }) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState<string>('owner@factory.com');
  const [password, setPassword] = useState<string>('owner123');
  const [name, setName] = useState<string>('');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [successMsg, setSuccessMsg] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Pre-configured role credentials for instant testing
  const rolePresets = [
    {
      role: 'OWNER' as UserRole,
      title: 'Factory Owner',
      email: 'owner@factory.com',
      password: 'owner123',
      desc: 'Full Unrestricted Access • Executive Cockpit & All Desks',
      badgeColor: 'border-slate-800 bg-slate-900 text-white',
    },
    {
      role: 'ADMIN' as UserRole,
      title: 'Factory Admin',
      email: 'admin@factory.com',
      password: 'admin123',
      desc: 'Billing Desk • Invoicing, Purchases, Payments & Dispatch',
      badgeColor: 'border-blue-700 bg-blue-900 text-white',
    },
    {
      role: 'SALESMAN' as UserRole,
      title: 'Salesman A (Field)',
      email: 'salesman.a@factory.com',
      password: 'sales123',
      desc: 'Mobile Field Portal • Retailer Orders & Offline Queue',
      badgeColor: 'border-emerald-700 bg-emerald-900 text-white',
    },
    {
      role: 'PRODUCTION' as UserRole,
      title: 'Production Supervisor',
      email: 'production@factory.com',
      password: 'prod123',
      desc: 'Factory Floor Terminal • Recipe BOM, Issues & Batch Runs',
      badgeColor: 'border-amber-700 bg-amber-900 text-white',
    },
    {
      role: 'AUDITOR' as UserRole,
      title: 'Auditor & Accountant',
      email: 'auditor@factory.com',
      password: 'audit123',
      desc: 'Statutory Reports • Sales Register, GSTR-1 & Tally XML',
      badgeColor: 'border-purple-700 bg-purple-900 text-white',
    },
  ];

  const handleSelectPreset = (preset: (typeof rolePresets)[0]) => {
    setEmail(preset.email);
    setPassword(preset.password);
    setErrorMsg('');
  };

  const handleDirectLogin = async (preset: (typeof rolePresets)[0]) => {
    setEmail(preset.email);
    setPassword(preset.password);
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: preset.email, password: preset.password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Sign in failed');
      }

      onLoginSuccess(data.user);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Sign in failed');
      }

      onLoginSuccess(data.user);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');
    setIsLoading(true);

    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          email,
          password,
          role: 'SALESMAN', // Strictly restricted to SALESMAN
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Sign up failed');
      }

      setSuccessMsg('Account created successfully. Logging in as Field Sales Representative...');
      setTimeout(() => {
        onLoginSuccess(data.user);
      }, 1000);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center p-6 bg-[#f4efe6] text-black overflow-hidden font-normal">
      {/* Visible background image.jpg with increased opacity */}
      <div
        className="absolute inset-0 z-0 pointer-events-none bg-cover bg-center bg-no-repeat opacity-35"
        style={{ backgroundImage: `url('/image.jpg')` }}
      />
      {/* Subtle overlay gradient to keep warm tone */}
      <div className="absolute inset-0 z-0 pointer-events-none bg-amber-50/20 mix-blend-multiply" />

      {/* Main Container Card */}
      <div className="relative z-10 w-full max-w-4xl rounded-3xl border border-[#dedad2] bg-white/95 backdrop-blur-md shadow-2xl p-8 sm:p-10">
        {/* Top Header */}
        <div className="text-center max-w-xl mx-auto pb-6 border-b border-[#ece8df]">
          <div className="inline-flex items-center space-x-2 rounded-full border border-slate-300 bg-slate-100 px-3.5 py-1 text-xs font-medium text-slate-800">
            <Shield className="h-3.5 w-3.5 text-slate-700" />
            <span>Role-Based Access Control • Order-to-Audit Factory System</span>
          </div>
          <h1 className="mt-3 text-2xl sm:text-3xl font-medium tracking-tight text-black">
            NIT Tiruchirappalli Food Manufacturing Portal
          </h1>
          <p className="mt-1 text-sm text-slate-700 font-normal">
            Centre for Digital Infrastructure • Secure Multi-Role Factory Access
          </p>
        </div>

        {/* Sign In / Sign Up Toggle Pill */}
        <div className="mt-6 flex justify-center">
          <div className="inline-flex rounded-full border border-[#d8d3c7] bg-[#f5f2eb] p-1 shadow-inner">
            <button
              type="button"
              onClick={() => {
                setMode('signin');
                setErrorMsg('');
              }}
              className={`rounded-full px-6 py-2 text-sm font-medium transition ${
                mode === 'signin'
                  ? 'bg-black text-white shadow-md'
                  : 'text-slate-700 hover:text-black'
              }`}
            >
              Sign In (All Roles)
            </button>

            <button
              type="button"
              onClick={() => {
                setMode('signup');
                setErrorMsg('');
              }}
              className={`rounded-full px-6 py-2 text-sm font-medium transition ${
                mode === 'signup'
                  ? 'bg-black text-white shadow-md'
                  : 'text-slate-700 hover:text-black'
              }`}
            >
              Sign Up (Sales Representative Only)
            </button>
          </div>
        </div>

        {/* Error and Success Notifications */}
        {errorMsg && (
          <div className="mt-6 flex items-start space-x-2.5 rounded-2xl border border-rose-300 bg-rose-50 p-4 text-sm text-rose-900 font-normal">
            <AlertCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="mt-6 flex items-center space-x-2.5 rounded-2xl border border-emerald-300 bg-emerald-50 p-4 text-sm text-emerald-900 font-normal">
            <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        {/* Reviewer 1-Click Instant Login Bar (For Evaluators & Reviewers) */}
        <div className="mt-6 rounded-2xl border border-[#dedad2] bg-[#fbf9f5] p-4 text-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#dedad2] pb-2.5">
            <div>
              <span className="font-semibold text-black text-sm">Reviewer 1-Click Instant Login:</span>
              <p className="text-slate-600 font-normal mt-0.5">
                No credentials needed to type. Press any role button below to log in immediately as that user:
              </p>
            </div>
            <span className="rounded-full bg-white border border-[#dedad2] px-3 py-1 text-[11px] font-medium text-slate-800 self-start sm:self-auto shadow-sm">
              Reviewer Instant Access
            </span>
          </div>

          <div className="mt-3 grid grid-cols-2 sm:grid-cols-5 gap-2">
            {rolePresets.map((preset) => (
              <button
                key={preset.role}
                type="button"
                disabled={isLoading}
                onClick={() => handleDirectLogin(preset)}
                className="flex flex-col items-center justify-center rounded-xl border border-[#dedad2] bg-white p-2.5 hover:border-black hover:bg-black hover:text-white transition group disabled:opacity-50 text-center shadow-sm"
              >
                <span className="font-semibold text-xs group-hover:text-white text-black">{preset.title}</span>
                <span className="text-[10px] text-slate-500 group-hover:text-slate-300 font-mono mt-0.5">{preset.role}</span>
              </button>
            ))}
          </div>
        </div>

        {/* MODE 1: SIGN IN FORM */}
        {mode === 'signin' && (
          <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
            {/* Left 7 Columns: Form Input */}
            <form onSubmit={handleSignIn} className="space-y-4 lg:col-span-7">
              <div>
                <label className="block text-sm font-medium text-black">Email Address</label>
                <div className="relative mt-1.5">
                  <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    placeholder="user@factory.com"
                    className="w-full rounded-xl border border-[#d2ccc0] bg-white py-2.5 pl-10 pr-3.5 text-sm text-black placeholder-slate-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-black">Password</label>
                <div className="relative mt-1.5">
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-[#d2ccc0] bg-white py-2.5 pl-10 pr-3.5 text-sm text-black placeholder-slate-400 focus:border-black focus:outline-none focus:ring-1 focus:ring-black"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="mt-4 flex w-full items-center justify-center space-x-2 rounded-xl bg-black py-3 text-sm font-medium text-white shadow hover:bg-slate-800 transition disabled:opacity-50"
              >
                <span>{isLoading ? 'Verifying RBAC Credentials...' : 'Sign In to Operations Desk'}</span>
                <ArrowRight className="h-4 w-4" />
              </button>

              <p className="text-xs text-slate-600 font-normal text-center pt-2">
                Click any credential card on the right to populate login details instantly.
              </p>
            </form>

            {/* Right 5 Columns: Clickable Role Credential Cards */}
            <div className="lg:col-span-5 space-y-2.5 border-t lg:border-t-0 lg:border-l border-[#ece8df] lg:pl-6 pt-4 lg:pt-0">
              <span className="block text-xs uppercase tracking-wider font-semibold text-slate-700">
                Preset Role Credentials (Click to Select)
              </span>

              {rolePresets.map((preset) => (
                <div
                  key={preset.role}
                  onClick={() => handleSelectPreset(preset)}
                  className={`cursor-pointer rounded-2xl border p-3 text-xs transition ${
                    email === preset.email
                      ? 'border-black bg-[#f2eee6] shadow-sm'
                      : 'border-[#dedad2] bg-[#fbf9f5] hover:border-slate-500 hover:bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-black text-sm">{preset.title}</span>
                    <span className={`rounded-md px-2 py-0.5 text-[10px] font-semibold border ${preset.badgeColor}`}>
                      {preset.role}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-700 font-normal">{preset.desc}</p>
                  <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-[#dedad2]">
                    <div className="text-[11px] text-slate-800 font-mono">
                      <span>{preset.email}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDirectLogin(preset);
                      }}
                      className="rounded-lg bg-black px-2.5 py-1 text-[11px] font-medium text-white hover:bg-slate-800 transition"
                    >
                      Instant Login →
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* MODE 2: SIGN UP FORM (RESTRICTED TO SALESMAN) */}
        {mode === 'signup' && (
          <form onSubmit={handleSignUp} className="mt-6 max-w-xl mx-auto space-y-4">
            {/* RBAC Notice Banner */}
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-xs text-amber-900 font-normal">
              <strong className="block font-semibold mb-1 text-sm text-black">
                RBAC Registration Policy Notice
              </strong>
              In accordance with factory audit security standards, administrative, production floor, and auditor roles cannot self-register. Only Field Sales Representatives are eligible for self-service account registration. Privileged credentials must be assigned by the factory owner.
            </div>

            <div>
              <label className="block text-sm font-medium text-black">Full Name</label>
              <div className="relative mt-1.5">
                <User className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  placeholder="e.g. S. Ramanathan"
                  className="w-full rounded-xl border border-[#d2ccc0] bg-white py-2.5 pl-10 pr-3.5 text-sm text-black placeholder-slate-400 focus:border-black focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-black">Field Sales Email Address</label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="salesman.new@factory.com"
                  className="w-full rounded-xl border border-[#d2ccc0] bg-white py-2.5 pl-10 pr-3.5 text-sm text-black placeholder-slate-400 focus:border-black focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-black">Password</label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-slate-500" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Create a secure password"
                  className="w-full rounded-xl border border-[#d2ccc0] bg-white py-2.5 pl-10 pr-3.5 text-sm text-black placeholder-slate-400 focus:border-black focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-black">Assigned Access Role</label>
              <div className="mt-1.5 flex items-center justify-between rounded-xl border border-emerald-400 bg-emerald-50/70 p-3 text-xs">
                <div>
                  <span className="font-semibold text-emerald-950 block text-sm">
                    Field Sales Representative (SALESMAN)
                  </span>
                  <span className="text-emerald-800">
                    Mobile order booking, customer catalog stepper, and offline sync.
                  </span>
                </div>
                <span className="rounded-md bg-emerald-800 px-2.5 py-1 text-[11px] font-semibold text-white">
                  Permitted Role
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="mt-4 flex w-full items-center justify-center space-x-2 rounded-xl bg-black py-3 text-sm font-medium text-white shadow hover:bg-slate-800 transition disabled:opacity-50"
            >
              <span>{isLoading ? 'Creating Salesman Account in MySQL...' : 'Complete Sign Up as Sales Representative'}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
