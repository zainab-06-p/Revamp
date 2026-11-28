import React, { useState } from 'react';
import { BarChart3, ShoppingBag, TrendingUp, Users, Calendar, MessageSquare, ChevronRight, Zap, Shield, Clock } from 'lucide-react';

export default function RetailCommandCenterPreview() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-white">
      <header className="border-b-4 border-[#3D5AFE] bg-gradient-to-r from-[#0F172A] via-[#1E293B] to-[#0F172A] text-white shadow-2xl">
        <div className="mx-auto max-w-7xl px-8 py-8">
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="relative">
                <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-[#2979FF] to-[#3D5AFE] opacity-60 blur-lg"></div>
                <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-[#2979FF] to-[#3D5AFE]">
                  <ShoppingBag className="h-8 w-8 text-white" />
                </div>
              </div>
              <div>
                <h1 className="text-4xl font-black tracking-tight">RETAIL COMMAND</h1>
                <p className="text-sm font-medium tracking-widest text-[#93C5FD]">MULTI-LOCATION OPERATIONS HUB</p>
              </div>
            </div>
            <div className="text-right">
              <p className="mb-1 text-xs uppercase tracking-[0.2em] text-white/70">Premium Dashboard</p>
              <p className="text-2xl font-black text-[#93C5FD]">v2.0</p>
            </div>
          </div>

          <div className="flex gap-2 border-t border-white/10 pt-6">
            {['Overview', 'Stores', 'Performance', 'Insights'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab.toLowerCase())}
                className={`px-6 py-2 text-sm font-bold uppercase tracking-widest transition-all duration-300 ${
                  activeTab === tab.toLowerCase() ? 'rounded-t-xl bg-[#2979FF] text-white' : 'text-white/70 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-8 py-16">
        <div className="space-y-12">
          <div>
            <div className="mb-8 inline-block">
              <p className="mb-1 text-xs font-black uppercase tracking-[0.3em] text-[#3D5AFE]">Performance Metrics</p>
              <h2 className="text-4xl font-black text-[#0F172A]">Key Insights</h2>
              <div className="mt-3 h-1 w-20 bg-gradient-to-r from-[#2979FF] to-[#3D5AFE]"></div>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
              {[
                { icon: ShoppingBag, label: 'Total Orders', value: '2,547', subtext: '+12% this week' },
                { icon: TrendingUp, label: 'Revenue', value: '₹85,420', subtext: '+8% growth' },
                { icon: Users, label: 'Active Customers', value: '1,234', subtext: '+5% new users' },
                { icon: BarChart3, label: 'Avg Growth', value: '+24%', subtext: 'Quarter over quarter' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="group relative overflow-hidden rounded-2xl border-2 border-[#93C5FD]/40 bg-white p-6 transition-all duration-300 hover:border-[#2979FF] hover:shadow-2xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-[#2979FF] to-[#3D5AFE] opacity-0 transition-opacity duration-300 group-hover:opacity-5"></div>
                    <div className="relative z-10">
                      <div className="mb-4 flex items-start justify-between">
                        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-[#2979FF] to-[#3D5AFE] shadow-lg">
                          <Icon className="h-7 w-7 text-white" />
                        </div>
                        <TrendingUp className="h-5 w-5 text-[#2979FF] opacity-0 transition-opacity group-hover:opacity-100" />
                      </div>
                      <p className="mb-2 text-xs font-black uppercase tracking-widest text-[#64748B]">{stat.label}</p>
                      <p className="mb-1 text-3xl font-black text-[#0F172A]">{stat.value}</p>
                      <p className="text-xs font-bold text-[#2563EB]">{stat.subtext}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border-2 border-[#93C5FD]/40 bg-gradient-to-br from-[#EFF6FF] to-white p-10 shadow-lg">
            <h2 className="mb-2 text-3xl font-black text-[#0F172A]">Quick Operations</h2>
            <p className="mb-8 text-sm font-bold uppercase tracking-widest text-[#475569]">Access critical functions instantly</p>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {[
                { icon: ShoppingBag, label: 'View Orders', desc: '247 pending' },
                { icon: Calendar, label: 'Appointments', desc: '18 scheduled' },
                { icon: MessageSquare, label: 'Messages', desc: '5 new' },
              ].map((action) => {
                const Icon = action.icon;
                return (
                  <button key={action.label} className="group flex items-start justify-between rounded-xl border-2 border-[#93C5FD]/50 bg-white p-6 text-left transition-all duration-300 hover:border-[#2979FF] hover:shadow-xl">
                    <div className="flex items-start gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-[#2979FF] to-[#3D5AFE] shadow-lg">
                        <Icon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <p className="text-lg font-black text-[#0F172A]">{action.label}</p>
                        <p className="mt-1 text-xs font-bold text-[#64748B]">{action.desc}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 translate-x-0 text-[#2979FF] opacity-0 transition-all group-hover:translate-x-1 group-hover:opacity-100" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="rounded-3xl border-2 border-[#3D5AFE]/30 bg-gradient-to-r from-[#0F172A] to-[#1E293B] p-12 text-center text-white shadow-2xl">
            <p className="mb-4 text-sm font-black uppercase tracking-[0.3em] text-[#93C5FD]">Ready to Scale?</p>
            <h2 className="mb-6 text-4xl font-black">Transform Your Retail Operations</h2>
            <p className="mx-auto mb-8 max-w-2xl text-lg font-bold text-white/85">
              Unified management, live analytics, and automated workflows for every location.
            </p>
            <button className="rounded-xl bg-gradient-to-r from-[#2979FF] to-[#3D5AFE] px-10 py-4 text-lg font-black uppercase tracking-widest text-white transition-all duration-300 hover:scale-105 hover:shadow-2xl">
              Get Started Today
            </button>
          </div>
        </div>
      </main>

      <footer className="mt-20 border-t-4 border-[#3D5AFE] bg-[#0F172A] text-white">
        <div className="mx-auto max-w-7xl px-8 py-12 text-center text-sm font-medium text-white/70">
          © 2026 Retail Command Center. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
