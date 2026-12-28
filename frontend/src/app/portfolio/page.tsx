'use client';

import React from 'react';
import Link from 'next/link';
import {
  Factory,
  MapPin,
  Package,
  TrendingUp,
  Boxes,
  Truck,
  FileText,
  ShieldCheck,
  CheckCircle2,
  Users,
  Settings,
  ArrowRight,
  Search,
  Bell,
  LayoutDashboard
} from 'lucide-react';
import { LoginModal } from '@/components/auth/LoginModal';
import { RegisterModal } from '@/components/auth/RegisterModal';

export default function PortfolioPage() {
  const [showLogin, setShowLogin] = React.useState(false);
  const [showRegister, setShowRegister] = React.useState(false);

  const openLogin = () => { setShowRegister(false); setShowLogin(true); };
  const openRegister = () => { setShowLogin(false); setShowRegister(true); };

  const features = [
    {
      title: 'Centralized Manufacturing',
      description: 'Streamline your central factory operations and track production batches in real-time across the entire network.',
      icon: <Factory className="w-6 h-6 text-navy" />
    },
    {
      title: 'Multi-Branch Management',
      description: 'Manage multiple branches effortlessly. Monitor inventory, sales, and localized production from a single dashboard.',
      icon: <MapPin className="w-6 h-6 text-navy" />
    },
    {
      title: 'Global Inventory Control',
      description: 'Seamless inter-branch stock transfers and robust tracking of raw materials and finished goods.',
      icon: <Boxes className="w-6 h-6 text-navy" />
    },
    {
      title: 'Role-Based Access',
      description: 'Granular control for owners, managers, factory workers, and marketing teams with specialized command hubs.',
      icon: <Users className="w-6 h-6 text-navy" />
    },
    {
      title: 'Advanced Quality Assurance',
      description: 'Track quality inspections and non-conformances rigorously to maintain high production standards.',
      icon: <ShieldCheck className="w-6 h-6 text-navy" />
    },
    {
      title: 'Consolidated Reporting',
      description: 'Get deep insights with aggregated sales, revenue, and production metric reports for all locations.',
      icon: <TrendingUp className="w-6 h-6 text-navy" />
    }
  ];

  return (
    <div className="min-h-screen bg-workspace font-sans selection:bg-glacier selection:text-white overflow-x-hidden">
      {/* Navbar */}
      <nav className="fixed w-full bg-white/70 backdrop-blur-xl border-b border-navy/5 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="w-12 h-12 bg-navy rounded-2xl flex items-center justify-center shadow-lg shadow-navy/20 group-hover:scale-105 transition-transform duration-300 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"></div>
              <Factory className="w-6 h-6 text-lemon relative z-10" />
            </div>
            <span className="text-2xl font-black text-navy tracking-tight">Villzone<span className="text-glacier">ERP</span></span>
          </div>

          {/* Main Nav Links (Hidden on mobile) */}
          <div className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-sm font-bold text-navy/60 hover:text-navy transition-colors">Features</a>
            <a href="#control" className="text-sm font-bold text-navy/60 hover:text-navy transition-colors">Platform</a>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={openLogin}
              className="hidden sm:inline-flex text-sm font-bold text-navy hover:text-glacier transition-colors px-4 py-2"
            >
              Sign In
            </button>
            <button
              onClick={openRegister}
              className="text-sm font-bold bg-navy text-white hover:bg-navy-light transition-all px-6 py-2.5 rounded-xl shadow-md hover:shadow-xl hover:shadow-navy/20 flex items-center gap-2"
            >
              Register <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Auth Modals */}
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} onSwitchToRegister={openRegister} />
      <RegisterModal isOpen={showRegister} onClose={() => setShowRegister(false)} onSwitchToLogin={openLogin} />

      {/* Hero Section */}
      <div className="relative min-h-[90vh] flex items-center justify-center pt-20 overflow-hidden bg-workspace">
        {/* Advanced 3D-like Background Orbs & Grid */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-glacier/20 opacity-60 blur-[100px]"></div>
          <div className="absolute top-20 -left-20 w-96 h-96 bg-glacier/30 rounded-full blur-[120px] mix-blend-multiply animate-pulse"></div>
          <div className="absolute top-40 -right-20 w-96 h-96 bg-lemon/30 rounded-full blur-[120px] mix-blend-multiply animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/60 backdrop-blur-md border border-white/40 shadow-[0_4px_24px_-8px_rgba(0,0,0,0.1)] text-xs font-bold text-navy mb-10 transform hover:scale-105 transition-transform cursor-default">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-ping absolute"></span>
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 relative"></span>
            Next-Generation Factory Management
          </div>

          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-navy tracking-tight mb-8 leading-[1.1] [text-wrap:balance]">
            The Ultimate ERP for <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-br from-navy via-glacier to-glacier-dark filter drop-shadow-sm">
              Multi-Branch Factories
            </span>
          </h1>

          <p className="text-lg md:text-xl text-navy/70 font-semibold max-w-3xl mx-auto mb-12 leading-relaxed [text-wrap:balance]">
            Centralize production, orchestrate stock across global branches, and empower your workforce with role-specific command hubs. Built for speed, scale, and total control.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-5">
            <button
              onClick={openRegister}
              className="w-full sm:w-auto px-8 py-4 bg-navy hover:bg-navy-light text-white rounded-full font-bold text-base transition-all shadow-[0_8px_30px_rgb(12,27,72,0.2)] hover:shadow-[0_8px_30px_rgb(12,27,72,0.3)] flex items-center justify-center gap-3 hover:-translate-y-1"
            >
              Request Access <ArrowRight className="w-5 h-5" />
            </button>
            <button
              onClick={openLogin}
              className="w-full sm:w-auto px-8 py-4 bg-white/80 backdrop-blur-md border border-navy/10 hover:border-glacier hover:bg-glacier/5 text-navy rounded-full font-bold text-base transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md"
            >
              Sign In to Dashboard
            </button>
          </div>

          {/* 3D Dashboard Preview Mockup */}
          <div className="mt-24 relative mx-auto w-full max-w-5xl perspective-1000">
            <div className="absolute inset-0 bg-gradient-to-t from-workspace via-transparent to-transparent z-20 bottom-0 h-1/3"></div>
            <div className="rounded-t-2xl sm:rounded-t-3xl border-t border-x border-white/40 shadow-2xl bg-white/50 backdrop-blur-xl p-2 sm:p-4 transform rotateX-[15deg] origin-bottom hover:rotate-0 transition-transform duration-700 ease-out">
              <div className="rounded-xl sm:rounded-2xl overflow-hidden border border-navy/10 bg-workspace shadow-inner flex flex-col h-[300px] sm:h-[500px]">
                {/* Mockup Header */}
                <div className="h-12 border-b border-navy/5 bg-white flex items-center px-4 justify-between shrink-0">
                  <div className="flex gap-2">
                    <div className="w-3 h-3 rounded-full bg-red-400"></div>
                    <div className="w-3 h-3 rounded-full bg-amber-400"></div>
                    <div className="w-3 h-3 rounded-full bg-emerald-400"></div>
                  </div>
                  <div className="w-1/3 h-7 bg-workspace rounded-lg border border-navy/5 flex items-center px-3 text-[10px] text-navy/40 font-medium">
                    <Search className="w-3 h-3 mr-2" /> Search operations...
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 rounded-full bg-workspace flex items-center justify-center"><Bell className="w-3 h-3 text-navy/50" /></div>
                    <div className="w-8 h-8 rounded-full bg-glacier text-white flex items-center justify-center text-xs font-bold shadow-sm">SA</div>
                  </div>
                </div>
                {/* Mockup Body */}
                <div className="flex-1 p-6 flex gap-6 overflow-hidden bg-workspace">
                  {/* Sidebar */}
                  <div className="w-48 hidden sm:flex flex-col gap-2 shrink-0">
                    <div className="w-full py-2 px-3 bg-white rounded-lg border border-navy/5 flex items-center gap-2 text-navy font-bold text-xs shadow-sm">
                       <LayoutDashboard className="w-4 h-4 text-glacier" /> Dashboard
                    </div>
                    <div className="w-full py-2 px-3 rounded-lg flex items-center gap-2 text-navy/60 font-semibold text-xs hover:bg-white/50">
                       <Factory className="w-4 h-4" /> Production
                    </div>
                    <div className="w-full py-2 px-3 rounded-lg flex items-center gap-2 text-navy/60 font-semibold text-xs hover:bg-white/50">
                       <Users className="w-4 h-4" /> Employees
                    </div>
                    <div className="w-full py-2 px-3 rounded-lg flex items-center gap-2 text-navy/60 font-semibold text-xs hover:bg-white/50 mt-auto">
                       <Settings className="w-4 h-4" /> Settings
                    </div>
                  </div>
                  {/* Content */}
                  <div className="flex-1 flex flex-col gap-6">
                    <div className="flex justify-between items-center shrink-0">
                      <div>
                        <h3 className="text-navy font-black text-lg leading-none">Global Overview</h3>
                        <p className="text-navy/50 text-[10px] font-bold mt-1 uppercase tracking-wider">Real-time Metrics</p>
                      </div>
                      <div className="px-3 py-1 bg-white border border-navy/10 rounded-md text-[10px] font-bold text-navy shadow-sm">
                        Export Report
                      </div>
                    </div>

                    <div className="flex gap-4 shrink-0">
                      <div className="flex-1 h-32 bg-white rounded-xl shadow-sm border border-navy/5 flex flex-col p-4 justify-between relative overflow-hidden">
                         <div className="flex justify-between items-start">
                           <div className="w-8 h-8 rounded-lg bg-emerald-50 flex items-center justify-center border border-emerald-100">
                             <Factory className="w-4 h-4 text-emerald-600" />
                           </div>
                           <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">+12%</span>
                         </div>
                         <div>
                           <p className="text-[10px] font-bold text-navy/40 uppercase tracking-wider">Active Batches</p>
                           <p className="text-2xl font-black text-navy">142</p>
                         </div>
                      </div>
                      <div className="flex-1 h-32 bg-white rounded-xl shadow-sm border border-navy/5 flex flex-col p-4 justify-between relative overflow-hidden">
                         <div className="flex justify-between items-start">
                           <div className="w-8 h-8 rounded-lg bg-glacier/10 flex items-center justify-center border border-glacier/20">
                             <MapPin className="w-4 h-4 text-glacier" />
                           </div>
                           <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">+3</span>
                         </div>
                         <div>
                           <p className="text-[10px] font-bold text-navy/40 uppercase tracking-wider">Total Branches</p>
                           <p className="text-2xl font-black text-navy">24</p>
                         </div>
                      </div>
                      <div className="flex-1 h-32 bg-white rounded-xl shadow-sm border border-navy/5 flex flex-col p-4 justify-between relative overflow-hidden">
                         <div className="flex justify-between items-start">
                           <div className="w-8 h-8 rounded-lg bg-lemon/20 flex items-center justify-center border border-lemon/40">
                             <TrendingUp className="w-4 h-4 text-navy" />
                           </div>
                           <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">+18%</span>
                         </div>
                         <div>
                           <p className="text-[10px] font-bold text-navy/40 uppercase tracking-wider">Revenue (MTD)</p>
                           <p className="text-2xl font-black text-navy">₹4.2M</p>
                         </div>
                      </div>
                    </div>
                    {/* The Grid Box (Fixed visibility) */}
                    <div className="flex-1 bg-white rounded-xl shadow-sm border border-navy/5 p-4 relative overflow-hidden min-h-[150px] flex flex-col">
                      <div className="flex justify-between items-center mb-4 relative z-10">
                        <p className="text-[11px] font-extrabold text-navy uppercase tracking-wider">Production Output (7 Days)</p>
                        <div className="flex gap-2">
                          <span className="w-2 h-2 rounded-full bg-glacier"></span>
                          <span className="w-2 h-2 rounded-full bg-lemon"></span>
                        </div>
                      </div>
                      <div className="absolute inset-0 top-12 opacity-20 bg-[linear-gradient(to_right,#808080_1px,transparent_1px),linear-gradient(to_bottom,#808080_1px,transparent_1px)] bg-[size:24px_24px]"></div>

                      {/* Fake Chart Bars */}
                      <div className="relative z-10 flex-1 flex items-end justify-between gap-2 px-2 pb-2">
                        {[40, 70, 45, 90, 60, 100, 75].map((height, i) => (
                          <div key={i} className="w-1/12 bg-glacier/20 rounded-t-sm relative group" style={{ height: '100%' }}>
                            <div
                              className="absolute bottom-0 w-full bg-glacier rounded-t-sm transition-all duration-1000"
                              style={{ height: `${height}%` }}
                            ></div>
                            <div
                              className="absolute bottom-0 w-full bg-lemon opacity-50 rounded-t-sm"
                              style={{ height: `${height * 0.6}%` }}
                            ></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Showcase */}
      <div id="features" className="py-32 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center max-w-3xl mx-auto mb-20">
            <h2 className="text-4xl md:text-5xl font-black text-navy mb-6 tracking-tight">Enterprise-Grade Features</h2>
            <p className="text-lg text-navy/60 font-semibold leading-relaxed">Everything you need to run a complex, distributed manufacturing business smoothly, elegantly designed into a single unified platform.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-8 md:p-10 rounded-[2rem] bg-workspace border border-navy/5 hover:border-glacier/30 hover:bg-glacier/5 transition-all duration-500 hover:shadow-2xl hover:shadow-glacier/10 hover:-translate-y-2 relative overflow-hidden"
              >
                {/* Background glow on hover */}
                <div className="absolute -inset-4 bg-gradient-to-br from-glacier/10 to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 z-0"></div>

                <div className="relative z-10">
                  <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-navy/5 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 group-hover:shadow-md">
                    {feature.icon}
                  </div>
                  <h3 className="text-2xl font-black text-navy mb-4 group-hover:text-glacier-dark transition-colors">{feature.title}</h3>
                  <p className="text-navy/60 font-semibold leading-relaxed text-base">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Stats/Showcase Banner */}
      <div id="control" className="py-32 bg-navy relative overflow-hidden z-0">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>

        {/* Dynamic 3D lighting orbs */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[500px] bg-glacier/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[500px] h-[500px] bg-lemon/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <div className="order-2 lg:order-1 relative">
              <div className="absolute inset-0 bg-glacier/20 blur-[80px] rounded-full"></div>

              {/* Floating 3D Cards */}
              <div className="relative h-[400px] perspective-1000">
                {/* Main Card */}
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full max-w-sm bg-white/10 backdrop-blur-xl border border-white/20 p-8 rounded-3xl shadow-[0_20px_50px_rgba(0,0,0,0.3)] transform rotateY-[10deg] rotateX-[5deg] hover:rotate-0 hover:scale-105 transition-all duration-700">
                  <div className="flex items-center gap-5 mb-8">
                    <div className="w-14 h-14 rounded-2xl bg-lemon flex items-center justify-center shadow-lg shadow-lemon/20">
                      <Factory className="w-7 h-7 text-navy" />
                    </div>
                    <div>
                      <h4 className="text-white font-black text-xl">Central Factory</h4>
                      <p className="text-white/60 text-sm font-bold flex items-center gap-1 mt-1">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                        Synchronized
                      </p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-lemon w-[85%] rounded-full relative">
                        <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2s_infinite]"></div>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-glacier w-[65%] rounded-full relative">
                        <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_2.5s_infinite]"></div>
                      </div>
                    </div>
                    <div className="h-2 w-full bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full bg-emerald-400 w-[92%] rounded-full relative">
                        <div className="absolute inset-0 bg-white/20 w-full animate-[shimmer_3s_infinite]"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Floating Notification */}
                <div className="absolute top-10 right-0 lg:-right-10 bg-white p-4 rounded-2xl shadow-2xl border border-navy/5 flex items-center gap-3 transform -translate-z-12 rotate-[-5deg] animate-[float_6s_ease-in-out_infinite]">
                   <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center">
                     <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                   </div>
                   <div>
                     <p className="text-navy font-bold text-sm">Batch Approved</p>
                     <p className="text-navy/50 font-semibold text-xs">Branch 04 • Just now</p>
                   </div>
                </div>
              </div>
            </div>

            <div className="order-1 lg:order-2">
              <h2 className="text-4xl md:text-5xl lg:text-6xl font-black text-white mb-8 tracking-tight leading-[1.1]">
                Designed for <br/> <span className="text-glacier">Complete Control</span>
              </h2>
              <p className="text-white/70 font-semibold text-lg md:text-xl mb-10 leading-relaxed max-w-xl">
                Villzone ERP connects every piece of your business logic. From tracking raw materials in the central factory to invoicing sales at distant branches, it all syncs instantly.
              </p>
              <ul className="space-y-5">
                {[
                  'BOM & Production Planning',
                  'Staff & Role Permission Architecture',
                  'Live Invoicing & Receipt Tracking'
                ].map((item, i) => (
                  <li key={i} className="flex items-center gap-4 text-white text-lg font-bold bg-white/5 p-4 rounded-2xl border border-white/10 w-fit hover:bg-white/10 transition-colors">
                    <div className="w-8 h-8 rounded-full bg-glacier/20 flex items-center justify-center">
                      <CheckCircle2 className="w-5 h-5 text-glacier" />
                    </div>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* CTA */}
      <div className="py-24 bg-workspace text-center">
        <div className="max-w-3xl mx-auto px-6">
          <h2 className="text-4xl font-black text-navy mb-6">Ready to Transform Your Manufacturing?</h2>
          <p className="text-navy/60 font-medium text-lg mb-10">
            Join the platform built for operational efficiency, transparency, and sustainable growth.
          </p>
          <button
            onClick={openRegister}
            className="inline-flex items-center justify-center px-10 py-5 bg-navy hover:bg-navy-light text-white rounded-full font-extrabold text-lg transition-all shadow-2xl shadow-navy/30 hover:-translate-y-1 gap-3"
          >
            Create Your Account <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-white border-t border-navy/10 py-8 text-center">
        <p className="text-navy/40 font-bold text-sm">
          &copy; {new Date().getFullYear()} Villzone ERP. All rights reserved.
        </p>
      </footer>
    </div>
  );
}
