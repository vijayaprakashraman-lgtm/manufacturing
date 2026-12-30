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
  LayoutDashboard,
  Phone,
  Mail
} from 'lucide-react';
import { LoginModal } from '@/components/auth/LoginModal';
import { RegisterModal } from '@/components/auth/RegisterModal';
import { ScrollReveal } from '@/components/ui/ScrollReveal';

export default function PortfolioPage() {
  const [showLogin, setShowLogin] = React.useState(false);
  const [showRegister, setShowRegister] = React.useState(false);
  const [activeSection, setActiveSection] = React.useState('home');

  const openLogin = () => { setShowRegister(false); setShowLogin(true); };
  const openRegister = () => { setShowLogin(false); setShowRegister(true); };

  React.useEffect(() => {
    const sections = ['home', 'about', 'features', 'qa', 'contact'];
    const sectionElements = sections.map((id) => document.getElementById(id)).filter(Boolean) as HTMLElement[];

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      {
        threshold: 0.2,
        rootMargin: '-80px 0px -40% 0px',
      }
    );

    sectionElements.forEach((el) => observer.observe(el));

    return () => {
      sectionElements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  const features = [
    {
      title: 'Centralized Manufacturing Hub',
      description: 'Full lifecycle batch queue control (Planning → Execution → QA Inspection → Completion) across central plants and branch facilities.',
      bullets: ['Batch Stage Flow', 'Real-Time Execution Queue', 'Central Plant Oversight'],
      icon: <Factory className="w-6 h-6 text-navy" />
    },
    {
      title: 'Multi-Branch Tenant Architecture',
      description: 'Manage unlimited branch locations with allocated quota limits, manager permission controls, and localized stock tracking.',
      bullets: ['Branch Allocation Quotas', 'Manager Command Hub', 'Location-based Permissions'],
      icon: <MapPin className="w-6 h-6 text-navy" />
    },
    {
      title: 'Global Inventory & Inter-Branch Transfers',
      description: 'Seamless dispatch and receipt logic for transferring raw materials and finished goods between central and branch warehouses.',
      bullets: ['Inter-Branch Stock Transfers', 'Automated Stock Ledger', 'Goods Receipt Verification'],
      icon: <Boxes className="w-6 h-6 text-navy" />
    },
    {
      title: 'Granular Role-Based Security (RBAC)',
      description: 'Hierarchical access architecture protecting data across 5 user tiers: Super Admin, Owner, Manager, Worker, and Marketing.',
      bullets: ['5-Tier Access Hierarchy', 'Staff Permission Enforcement', 'HTTP-Only Token Protection'],
      icon: <Users className="w-6 h-6 text-navy" />
    },
    {
      title: 'Automated Quality Assurance & NCR',
      description: 'Comprehensive inspection checklists and Non-Conformance Report (NCR) workflows to isolate defects and enforce standards.',
      bullets: ['Batch QA Pass/Fail Gates', 'Non-Conformance Logging', 'Quarantine Isolation'],
      icon: <ShieldCheck className="w-6 h-6 text-navy" />
    },
    {
      title: 'Consolidated Financials & Reporting',
      description: 'Aggregated analytics for multi-branch revenue, sales invoices, payment ledgers, and live production output trends.',
      bullets: ['Multi-Branch Sales Reports', 'Invoice & Payment Ledger', 'Live Executive Dashboard'],
      icon: <TrendingUp className="w-6 h-6 text-navy" />
    }
  ];

  return (
    <div className="min-h-screen bg-workspace font-sans selection:bg-glacier selection:text-white overflow-x-hidden">
      {/* Top Navigation Bar (Hidden on Mobile) */}
      <nav className="hidden md:block fixed w-full bg-white/80 backdrop-blur-xl border-b border-navy/5 z-50 transition-all shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          {/* Brand Logo & Name */}
          <a href="#home" className="flex items-center gap-3 group cursor-pointer">
            <div className="w-10 h-10 bg-navy rounded-xl flex items-center justify-center shadow-md shadow-navy/20 group-hover:scale-105 transition-transform duration-300 relative overflow-hidden shrink-0">
              <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-transparent"></div>
              <Factory className="w-5 h-5 text-lemon relative z-10" />
            </div>
            <div className="flex flex-col">
              <span className="text-base font-black text-navy leading-tight tracking-tight">Manufacturing Management</span>
              <span className="text-[9px] font-extrabold text-glacier uppercase tracking-wider">by Villzone Software Solutions</span>
            </div>
          </a>

          {/* Navigation Links with Scrollspy Active Highlight */}
          <div className="hidden md:flex items-center gap-1.5 p-1.5 rounded-full bg-workspace/80 border border-navy/5 shadow-inner">
            {[
              { id: 'home', label: 'Home' },
              { id: 'about', label: 'About' },
              { id: 'features', label: 'Features' },
              { id: 'qa', label: 'QA Hub' },
              { id: 'contact', label: 'Contact' },
            ].map((nav) => {
              const isActive = activeSection === nav.id;
              return (
                <a
                  key={nav.id}
                  href={`#${nav.id}`}
                  className={`text-xs font-black px-4 py-2 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'bg-navy text-white shadow-md shadow-navy/20 scale-105'
                      : 'text-navy/60 hover:text-navy hover:bg-white/60'
                  }`}
                >
                  {nav.label}
                </a>
              );
            })}
          </div>

          {/* Auth Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              onClick={openLogin}
              className="hidden sm:inline-flex text-sm font-bold text-navy hover:text-glacier transition-colors px-4 py-2"
            >
              Sign In
            </button>
            <button
              onClick={openRegister}
              className="text-sm font-bold bg-navy text-white hover:bg-navy-light transition-all px-5 py-2.5 rounded-xl shadow-md hover:shadow-xl hover:shadow-navy/20 flex items-center gap-2 text-xs sm:text-sm"
            >
              Register <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </nav>

      {/* Auth Modals */}
      <LoginModal isOpen={showLogin} onClose={() => setShowLogin(false)} onSwitchToRegister={openRegister} />
      <RegisterModal isOpen={showRegister} onClose={() => setShowRegister(false)} onSwitchToLogin={openLogin} />

      {/* 1. Hero Section */}
      <div id="home" className="relative min-h-[90vh] flex items-center justify-center pt-12 md:pt-28 pb-12 overflow-hidden bg-workspace">
        {/* Advanced 3D-like Background Orbs & Grid */}
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px]"></div>
          <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-glacier/20 opacity-60 blur-[100px]"></div>
          <div className="absolute top-20 -left-20 w-96 h-96 bg-glacier/30 rounded-full blur-[120px] mix-blend-multiply animate-pulse"></div>
          <div className="absolute top-40 -right-20 w-96 h-96 bg-lemon/30 rounded-full blur-[120px] mix-blend-multiply animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>

        <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
          {/* Unified Sleek Hero Brand Header */}
          <ScrollReveal direction="down" delay={100}>
            <div className="inline-flex items-center gap-4 mb-10 p-2.5 pr-6 rounded-3xl bg-white/70 backdrop-blur-xl border border-white/80 shadow-[0_10px_35px_rgba(12,27,72,0.06)] hover:shadow-[0_15px_40px_rgba(12,27,72,0.1)] transition-all duration-300 transform hover:-translate-y-0.5 cursor-default">
              <div className="w-12 h-12 bg-navy rounded-2xl flex items-center justify-center shadow-lg shadow-navy/20 relative overflow-hidden shrink-0">
                <div className="absolute inset-0 bg-gradient-to-tr from-lemon/20 via-transparent to-glacier/20"></div>
                <Factory className="w-6 h-6 text-lemon relative z-10" />
              </div>
              <div className="flex flex-col text-left justify-center">
                <div className="flex items-center gap-2">
                  <span className="text-xl sm:text-2xl font-black text-navy leading-none tracking-tight">Manufacturing Management</span>
                  <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                </div>
                <span className="text-[10px] sm:text-[11px] font-extrabold text-glacier uppercase tracking-[0.15em] mt-1.5">BY VILLZONE SOFTWARE SOLUTIONS</span>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={200}>
            <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-navy tracking-tight mb-8 leading-[1.1] [text-wrap:balance]">
              The Ultimate ERP for <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-br from-navy via-glacier to-glacier-dark filter drop-shadow-sm">
                Multi-Branch Factories
              </span>
            </h1>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={300}>
            <p className="text-lg md:text-xl text-navy/70 font-semibold max-w-3xl mx-auto mb-12 leading-relaxed [text-wrap:balance]">
              Centralize production, orchestrate stock across global branches, and empower your workforce with role-specific command hubs. Built for speed, scale, and total control.
            </p>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={400}>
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
          </ScrollReveal>
        </div>
      </div>

      {/* 2. About Project Section */}
      <div id="about" className="py-32 bg-navy relative overflow-hidden z-0">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-[0.03]"></div>

        {/* Dynamic 3D lighting orbs */}
        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[500px] h-[500px] bg-glacier/20 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>
        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[500px] h-[500px] bg-lemon/10 rounded-full blur-[120px] mix-blend-screen pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <ScrollReveal direction="left" delay={100} className="order-2 lg:order-1 relative">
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
            </ScrollReveal>

            <ScrollReveal direction="right" delay={200} className="order-1 lg:order-2">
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
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* 3. Features Showcase */}
      <div id="features" className="py-32 bg-white relative z-10">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal direction="up" delay={100}>
            <div className="text-center max-w-3xl mx-auto mb-20">
              <h2 className="text-4xl md:text-5xl font-black text-navy mb-6 tracking-tight">Enterprise-Grade Features</h2>
              <p className="text-lg text-navy/60 font-semibold leading-relaxed">Everything you need to run a complex, distributed manufacturing business smoothly, elegantly designed into a single unified platform.</p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <ScrollReveal key={index} direction="up" delay={index * 100}>
                <div
                  className="group p-8 md:p-10 rounded-[2rem] bg-workspace border border-navy/5 hover:border-glacier/30 hover:bg-glacier/5 transition-all duration-500 hover:shadow-2xl hover:shadow-glacier/10 hover:-translate-y-2 relative overflow-hidden h-full flex flex-col justify-between"
                >
                  {/* Background glow on hover */}
                  <div className="absolute -inset-4 bg-gradient-to-br from-glacier/10 to-transparent opacity-0 group-hover:opacity-100 blur-xl transition-opacity duration-500 z-0"></div>

                  <div className="relative z-10">
                    <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-navy/5 flex items-center justify-center mb-8 group-hover:scale-110 transition-transform duration-500 group-hover:shadow-md">
                      {feature.icon}
                    </div>
                    <h3 className="text-2xl font-black text-navy mb-4 group-hover:text-glacier-dark transition-colors">{feature.title}</h3>
                    <p className="text-navy/60 font-semibold leading-relaxed text-sm mb-6">
                      {feature.description}
                    </p>
                  </div>

                  <div className="relative z-10 pt-4 border-t border-navy/5 space-y-2">
                    {feature.bullets.map((b, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs font-bold text-navy/70">
                        <CheckCircle2 className="w-3.5 h-3.5 text-glacier shrink-0" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* 4. QA Hub & Compliance Section */}
      <div id="qa" className="py-28 bg-workspace border-t border-navy/5 relative">
        <div className="max-w-7xl mx-auto px-6">
          <ScrollReveal direction="up" delay={100}>
            <div className="text-center max-w-3xl mx-auto mb-16">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-black uppercase tracking-wider mb-4 border border-emerald-200">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                Zero-Defect Quality Control
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-navy mb-4 tracking-tight">Quality Assurance & Compliance Hub</h2>
              <p className="text-navy/60 font-semibold text-base leading-relaxed">Built-in QA gatekeepers to inspect raw materials, track Non-Conformance Reports (NCR), quarantine defective inventory, and enforce compliance before dispatch.</p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              {
                step: '01',
                title: 'Stage Inspection Checklists',
                desc: 'Mandatory QA checklists performed during raw material receipt and mid-batch production stage transitions.',
                tag: 'Pre-Production Gate'
              },
              {
                step: '02',
                title: 'NCR Defect Tracking',
                desc: 'Non-Conformance Reports (NCR) tag defect reasons, root causes, severity scores, and responsible team members.',
                tag: 'Variance Audit'
              },
              {
                step: '03',
                title: 'Quarantine Isolation',
                desc: 'Automatic stock reservation and isolation for failed batches, preventing compromised products from reaching dispatch.',
                tag: 'Stock Isolation'
              },
              {
                step: '04',
                title: 'Manager Approval Gate',
                desc: 'Final pass/fail verification by assigned Branch Managers or Super Admin before batch completion confirmation.',
                tag: 'Sign-Off Authority'
              }
            ].map((qa, idx) => (
              <ScrollReveal key={idx} direction="up" delay={idx * 100}>
                <div className="bg-white p-8 rounded-3xl border border-navy/5 shadow-sm hover:shadow-xl transition-all duration-300 h-full flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-3xl font-black text-glacier">{qa.step}</span>
                      <span className="text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full bg-navy/5 text-navy border border-navy/10">
                        {qa.tag}
                      </span>
                    </div>
                    <h3 className="text-lg font-black text-navy mb-2">{qa.title}</h3>
                    <p className="text-xs font-semibold text-navy/60 leading-relaxed">{qa.desc}</p>
                  </div>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </div>

      {/* 5. Contact & CTA Section */}
      <div id="contact" className="py-28 bg-navy relative overflow-hidden text-white z-0">
        {/* Ambient 3D lighting orbs */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-glacier/15 rounded-full blur-[140px] pointer-events-none"></div>
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] bg-lemon/10 rounded-full blur-[120px] pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-6 relative z-10">
          {/* Contact Details Grid */}
          <ScrollReveal direction="up" delay={100}>
            <div className="text-center max-w-2xl mx-auto mb-16">
              <h2 className="text-3xl md:text-5xl font-black text-white mb-4 tracking-tight">Get in Touch with Us</h2>
              <p className="text-white/70 font-semibold text-base leading-relaxed">Have questions about deployment, pricing, or custom features? Our technical team is ready to assist.</p>
            </div>
          </ScrollReveal>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto mb-20">
            <ScrollReveal direction="up" delay={150}>
              <a
                href="https://wa.me/918807585172?text=Hello%20Villzone%20ERP%20Team,%20I%20have%20an%20inquiry%20regarding%20the%20manufacturing%20system."
                target="_blank"
                rel="noopener noreferrer"
                className="p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-xl text-center flex flex-col items-center hover:bg-white/15 hover:border-emerald-400/50 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer block"
              >
                <div className="w-14 h-14 rounded-2xl bg-[#25D366]/20 border border-[#25D366]/30 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Phone className="w-6 h-6 text-[#25D366]" />
                </div>
                <h4 className="text-xs font-extrabold text-white/50 uppercase tracking-wider mb-1">Direct Support</h4>
                <p className="text-lg font-black text-white group-hover:text-[#25D366] transition-colors">+91 8807585172</p>
                <span className="text-xs font-bold text-[#25D366] mt-3 flex items-center gap-1 group-hover:underline">
                  Chat on WhatsApp &rarr;
                </span>
              </a>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={250}>
              <a
                href="mailto:support@villzone.com?subject=Inquiry%20regarding%20Villzone%20ERP"
                className="p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-xl text-center flex flex-col items-center hover:bg-white/15 hover:border-lemon/50 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer block"
              >
                <div className="w-14 h-14 rounded-2xl bg-lemon/20 border border-lemon/30 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <Mail className="w-6 h-6 text-lemon" />
                </div>
                <h4 className="text-xs font-extrabold text-white/50 uppercase tracking-wider mb-1">Email Inquiries</h4>
                <p className="text-lg font-black text-white group-hover:text-lemon transition-colors">support@villzone.com</p>
                <span className="text-xs font-bold text-lemon mt-3 flex items-center gap-1 group-hover:underline">
                  Send an Email &rarr;
                </span>
              </a>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={350}>
              <a
                href="https://maps.google.com/?q=Villzone+Software+Solutions"
                target="_blank"
                rel="noopener noreferrer"
                className="p-8 rounded-3xl bg-white/10 backdrop-blur-xl border border-white/15 shadow-xl text-center flex flex-col items-center hover:bg-white/15 hover:border-glacier/50 hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 group cursor-pointer block"
              >
                <div className="w-14 h-14 rounded-2xl bg-glacier/20 border border-glacier/30 flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
                  <MapPin className="w-6 h-6 text-glacier" />
                </div>
                <h4 className="text-xs font-extrabold text-white/50 uppercase tracking-wider mb-1">Headquarters</h4>
                <p className="text-lg font-black text-white group-hover:text-glacier transition-colors">Villzone Software Solutions</p>
                <span className="text-xs font-bold text-glacier mt-3 flex items-center gap-1 group-hover:underline">
                  View Location &rarr;
                </span>
              </a>
            </ScrollReveal>
          </div>

          <div className="max-w-3xl mx-auto text-center pt-8 border-t border-white/10">
            <ScrollReveal direction="scale" delay={100}>
              <h3 className="text-3xl font-black text-white mb-4">Ready to Transform Your Manufacturing?</h3>
              <p className="text-white/70 font-semibold text-base mb-8">
                Join the platform built for operational efficiency, transparency, and sustainable growth.
              </p>
              <button
                onClick={openRegister}
                className="inline-flex items-center justify-center px-10 py-4 bg-lemon hover:bg-lemon-hover text-navy rounded-full font-black text-base transition-all shadow-2xl shadow-lemon/20 hover:-translate-y-1 gap-3 border border-lemon/60"
              >
                Create Your Account <ArrowRight className="w-5 h-5" />
              </button>
            </ScrollReveal>
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-navy-dark border-t border-white/10 py-8 text-center text-white/40 font-bold text-sm">
        <p>&copy; {new Date().getFullYear()} Villzone ERP. All rights reserved.</p>
      </footer>
    </div>
  );
}
