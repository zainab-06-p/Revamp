import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Shield, 
  Zap, 
  Award,
  ArrowRight,
  Users,
  CheckCircle2,
  FileText,
  Target,
  TrendingUp,
  Check
} from 'lucide-react'

export const WorkProofLanding = () => {
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      const rect = document.getElementById('hero-section')?.getBoundingClientRect()
      if (rect) {
        setMousePosition({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top
        })
      }
    }

    const heroElement = document.getElementById('hero-section')
    if (heroElement) {
      heroElement.addEventListener('mousemove', handleMouseMove)
      return () => heroElement.removeEventListener('mousemove', handleMouseMove)
    }
  }, [])

  return (
    <div className="bg-gradient-to-b from-[#0A0F2E] via-[#0D1444] to-[#0A0F2E] text-white min-h-screen">
      {/* Hero Section */}
      <section
        id="hero-section"
        className="relative min-h-screen flex items-center justify-center overflow-hidden px-4 py-20"
      >
        {/* Background gradient orb */}
        <motion.div
          className="absolute inset-0 opacity-40 pointer-events-none"
          style={{
            background: `radial-gradient(circle 500px at ${mousePosition.x}px ${mousePosition.y}px, rgba(59, 130, 246, 0.15), transparent 80%)`,
          }}
          transition={{ type: 'tween', ease: 'linear' }}
        />

        <div className="relative z-10 max-w-5xl mx-auto text-center">
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/30 bg-white/10 mb-8"
          >
            <Shield className="w-4 h-4 text-white" />
            <span className="text-sm font-medium text-white">Aurora Workflow Theme</span>
          </motion.div>

          {/* Main Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-6xl md:text-7xl font-bold mb-6 leading-tight text-white"
          >
            High-Trust Team Workflow
            <br />
            with Clear Delivery Stages
          </motion.h1>

          {/* Subheading */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-xl text-white/80 mb-12 max-w-3xl mx-auto leading-relaxed"
          >
            Organize work in clear phases, align stakeholders quickly, and move from plan to execution with confidence.
            Built for teams that value speed, clarity, and dependable delivery.
          </motion.p>

          {/* CTA Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="flex flex-col sm:flex-row gap-4 justify-center mb-16"
          >
            <button className="px-8 py-4 rounded-full font-bold text-white bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-800 hover:to-blue-700 transition-all shadow-lg shadow-blue-700/40 flex items-center justify-center gap-2">
              <Target className="w-5 h-5" />
              Start Workspace
              <ArrowRight className="w-5 h-5" />
            </button>
            <button className="px-8 py-4 rounded-full font-bold text-white border border-white/30 bg-white/10 hover:bg-white/20 transition-all">
              Explore Layout
            </button>
          </motion.div>

          {/* Statistics */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-20"
          >
            {[
              { icon: Shield, label: 'Workflow Clarity', value: '98%' },
              { icon: Users, label: 'Active Teams', value: '3.2K+' },
              { icon: CheckCircle2, label: 'Tasks Completed', value: '120K+' }
            ].map((stat, i) => {
              const Icon = stat.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + i * 0.1 }}
                  className="bg-white/10 border border-white/20 rounded-2xl p-6 backdrop-blur-sm"
                >
                  <Icon className="w-8 h-8 text-white mb-3 mx-auto" />
                  <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                  <div className="text-sm text-white/70">{stat.label}</div>
                </motion.div>
              )
            })}
          </motion.div>
        </div>
      </section>

      {/* Role Selector Section */}
      <section className="relative py-24 px-4 bg-gradient-to-b from-[#0A0F2E] to-[#0D1444]">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Choose Your Workflow Role</h2>
            <p className="text-lg text-white/70">Pick the responsibility track that matches your operating style</p>
          </motion.div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                title: 'Planner',
                desc: 'Define goals, timeline blocks, and expected delivery outcomes',
                icon: FileText,
                features: ['Phase templates', 'Goal mapping', 'Approval checkpoints']
              },
              {
                title: 'Reviewer',
                desc: 'Validate progress, remove blockers, and approve stage completion',
                icon: CheckCircle2,
                features: ['Review queue', 'Fast decision flow', 'Mobile-ready controls']
              },
              {
                title: 'Operator',
                desc: 'Execute tasks, update status, and keep delivery velocity high',
                icon: Award,
                features: ['Task execution board', 'Progress tracking', 'Performance history']
              }
            ].map((role, i) => {
              const Icon = role.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  whileHover={{ y: -8 }}
                  className="bg-white/10 border border-white/20 rounded-2xl p-8 backdrop-blur-sm hover:border-white/40 transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-2xl font-bold text-white mb-2">{role.title}</h3>
                  <p className="text-white/70 mb-6">{role.desc}</p>
                  <ul className="space-y-3">
                    {role.features.map((feature, j) => (
                      <li key={j} className="flex items-center text-white">
                        <Check className="w-4 h-4 text-white mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="relative py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white mb-4">Powerful Features</h2>
            <p className="text-lg text-white/70">Everything you need to run fast, structured, and transparent execution</p>
          </motion.div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { icon: CheckCircle2, title: 'Stage Verification', desc: 'Approve each delivery stage with confidence' },
              { icon: Award, title: 'Quality Benchmarks', desc: 'Track consistency through shared standards' },
              { icon: TrendingUp, title: 'Performance Insights', desc: 'Monitor velocity and completion patterns' },
              { icon: Zap, title: 'Execution Momentum', desc: 'Keep projects moving with rapid transitions' },
              { icon: Shield, title: 'Governance Controls', desc: 'Maintain clarity with role-based review flow' },
              { icon: Target, title: 'Outcome Alignment', desc: 'Keep every task tied to measurable goals' }
            ].map((feature, i) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-white/10 border border-white/20 rounded-2xl p-6 backdrop-blur-sm hover:border-white/40 transition-all"
                >
                  <div className="w-12 h-12 rounded-lg bg-white/20 flex items-center justify-center mb-4">
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">{feature.title}</h3>
                  <p className="text-white/70">{feature.desc}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="bg-gradient-to-r from-blue-700 to-blue-600 rounded-3xl p-12 text-center"
          >
            <h2 className="text-4xl font-bold text-white mb-4">Ready to Get Started?</h2>
            <p className="text-lg text-white/90 mb-8">
              Launch Aurora Workflow and turn planning into confident execution.
            </p>
            <button className="px-8 py-4 rounded-full font-bold text-blue-700 bg-white hover:bg-gray-100 transition-all inline-flex items-center gap-2">
              <Target className="w-5 h-5" />
              Start Workflow
              <ArrowRight className="w-5 h-5" />
            </button>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-12 px-4">
        <div className="max-w-6xl mx-auto text-center text-white/60">
          <p>&copy; 2026 Aurora Workflow. Designed for high-clarity collaboration.</p>
        </div>
      </footer>
    </div>
  )
}

export default WorkProofLanding
