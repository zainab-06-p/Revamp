import React from 'react';
import { motion } from 'framer-motion';
import {
  Zap,
  Users,
  TrendingUp,
  Lock,
  CheckCircle,
  ArrowRight,
  BarChart3,
  Target,
  Rocket,
  Shield,
  Clock,
  DollarSign,
  Star,
  AlertCircle,
  Download,
  Share2,
  ExternalLink,
  ChevronRight,
  Plus,
  Eye,
  X,
  Loader2,
  Copy,
  Check,
} from 'lucide-react';

/**
 * Enterprise Connect Theme Showcase
 * Professional B2B Platform for Vendor Management & Marketplace
 * Color Scheme: Primary #0A4D8C, Secondary #FF6B35, Accent #00D9FF
 */

const EnterpriseConnectTheme = () => {
  // Design tokens matching the theme
  const tokens = {
    colors: {
      primary: '#0A4D8C',
      secondary: '#FF6B35',
      accent: '#00D9FF',
      neutral: {
        50: '#F8FAFC',
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        800: '#1E293B',
        900: '#0F172A',
      },
    },
    spacing: {
      xs: '0.5rem',
      sm: '1rem',
      md: '1.5rem',
      lg: '2rem',
      xl: '3rem',
    },
  };

  // Animated Counter Component
  const AnimatedCounter = ({ end, duration = 2000, prefix = '' }) => {
    const [count, setCount] = React.useState(0);

    React.useEffect(() => {
      let startTime;
      let animationFrame;

      const animate = (currentTime) => {
        if (!startTime) startTime = currentTime;
        const progress = Math.min((currentTime - startTime) / duration, 1);
        setCount(Math.floor(progress * end));

        if (progress < 1) {
          animationFrame = requestAnimationFrame(animate);
        }
      };

      animationFrame = requestAnimationFrame(animate);
      return () => cancelAnimationFrame(animationFrame);
    }, [end, duration]);

    return (
      <span style={{ color: tokens.colors.primary, fontWeight: 'bold' }}>
        {prefix}
        {count.toLocaleString()}
      </span>
    );
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#ffffff' }}>
      {/* ============ HERO SECTION ============ */}
      <section
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          background: `linear-gradient(to bottom right, ${tokens.colors.primary}, #0d5fa3, ${tokens.colors.accent})`,
        }}
      >
        {/* Grid Background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.1,
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.1) 1px, transparent 1px)',
            backgroundSize: '4rem 4rem',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            container: 'container',
            maxWidth: '1200px',
            width: '100%',
            padding: '20px',
            textAlign: 'center',
          }}
        >
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              style={{
                display: 'inline-block',
                marginBottom: '1.5rem',
              }}
            >
              <span
                style={{
                  backgroundColor: tokens.colors.secondary,
                  color: 'white',
                  padding: '0.5rem 1.5rem',
                  borderRadius: '9999px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                }}
              >
                Connected Vendor Ecosystem
              </span>
            </motion.div>

            <h1
              style={{
                fontSize: 'clamp(2.5rem, 8vw, 3.5rem)',
                fontWeight: 'bold',
                color: 'white',
                marginBottom: '1.5rem',
                lineHeight: 1.2,
              }}
            >
              Build Your Enterprise.
              <br />
              <span style={{ color: tokens.colors.accent }}>Scale With Confidence.</span>
            </h1>

            <p
              style={{
                fontSize: 'clamp(1rem, 2vw, 1.25rem)',
                color: 'rgba(255, 255, 255, 0.9)',
                marginBottom: '3rem',
                maxWidth: '600px',
                margin: '0 auto 3rem',
              }}
            >
              Connect vendors, manage inventory, and grow your business with our unified B2B
              platform designed for enterprise efficiency.
            </p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4, duration: 0.6 }}
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: '3rem',
              }}
            >
              <button
                style={{
                  backgroundColor: tokens.colors.secondary,
                  color: 'white',
                  padding: '1rem 2rem',
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                <Rocket size={20} /> Start Building
              </button>
              <button
                style={{
                  backgroundColor: 'transparent',
                  color: 'white',
                  padding: '1rem 2rem',
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  border: '2px solid white',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.5rem',
                }}
              >
                View Demo
                <ArrowRight size={20} />
              </button>
            </motion.div>

            {/* Stats */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                gap: '2rem',
                maxWidth: '900px',
                margin: '0 auto',
                marginTop: '3rem',
              }}
            >
              {[
                { label: 'Active Vendors', value: 5200, prefix: '' },
                { label: 'Transactions/Month', value: 180, suffix: 'K+', prefix: '' },
                { label: 'Enterprise Clients', value: 340, prefix: '' },
              ].map((stat, idx) => (
                <div key={idx} style={{ textAlign: 'center', color: 'white' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                    <AnimatedCounter end={stat.value} prefix={stat.prefix} />
                    {stat.suffix}
                  </div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Decorative Blur Orbs */}
        <div
          style={{
            position: 'absolute',
            top: '80px',
            left: '40px',
            width: '288px',
            height: '288px',
            backgroundColor: tokens.colors.accent,
            borderRadius: '50%',
            mixBlendMode: 'multiply',
            filter: 'blur(96px)',
            opacity: 0.2,
            animation: 'pulse 4s ease-in-out infinite',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '80px',
            right: '40px',
            width: '288px',
            height: '288px',
            backgroundColor: tokens.colors.secondary,
            borderRadius: '50%',
            mixBlendMode: 'multiply',
            filter: 'blur(96px)',
            opacity: 0.2,
            animation: 'pulse 4s ease-in-out infinite 2s',
          }}
        />

        <style>{`
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
          }
        `}</style>
      </section>

      {/* ============ FEATURES SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: tokens.colors.primary }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2
              style={{
                fontSize: '2.5rem',
                fontWeight: 'bold',
                color: 'white',
                marginBottom: '1rem',
              }}
            >
              Powerful Features
            </h2>
            <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.8)', maxWidth: '600px', margin: '0 auto' }}>
              Everything you need to manage vendors and scale your enterprise
            </p>
          </motion.div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
              gap: '2rem',
            }}
          >
            {[
              {
                icon: Lock,
                title: 'Secure Transactions',
                description: 'Enterprise-grade encryption for all vendor payments',
              },
              {
                icon: BarChart3,
                title: 'Real-time Analytics',
                description: 'Track vendor performance and marketplace metrics',
              },
              {
                icon: Users,
                title: 'Vendor Management',
                description: 'Centralized platform for all vendor relationships',
              },
              {
                icon: Zap,
                title: 'Instant Notifications',
                description: 'Real-time alerts for orders and transactions',
              },
              {
                icon: Shield,
                title: 'Compliance Ready',
                description: 'Built-in audit trails and regulatory compliance',
              },
              {
                icon: TrendingUp,
                title: 'Growth Tools',
                description: 'Marketing integrations to expand your reach',
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                style={{
                  backgroundColor: 'rgba(255,255,255,0.05)',
                  backdropFilter: 'blur(10px)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '1rem',
                  padding: '1.5rem',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.1)';
                  e.currentTarget.style.transform = 'scale(1.05)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.transform = 'scale(1)';
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '0.5rem',
                    background: `linear-gradient(to bottom right, ${tokens.colors.accent}, ${tokens.colors.primary})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <feature.icon size={24} color="white" />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'white', marginBottom: '0.5rem' }}>
                  {feature.title}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.7)' }}>{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ HOW IT WORKS SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#f0f5ff' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '1rem' }}>
              How It Works
            </h2>
            <p style={{ fontSize: '1.125rem', color: '#475569' }}>
              Simple workflow to connect vendors and manage your marketplace
            </p>
          </motion.div>

          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            {[
              {
                number: '01',
                title: 'Connect Vendors',
                description: 'Invite vendors to your marketplace with customizable onboarding',
                icon: Users,
              },
              {
                number: '02',
                title: 'Manage Inventory',
                description: 'Real-time stock tracking and automated reorder management',
                icon: BarChart3,
              },
              {
                number: '03',
                title: 'Process Orders',
                description: 'Streamlined order fulfillment with vendor coordination',
                icon: CheckCircle,
              },
              {
                number: '04',
                title: 'Grow Together',
                description: 'Analytics-driven insights to scale both platform and vendors',
                icon: TrendingUp,
              },
            ].map((step, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: idx % 2 === 0 ? -50 : 50 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.2 }}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '2rem',
                  marginBottom: '3rem',
                  position: 'relative',
                }}
              >
                <div
                  style={{
                    flexShrink: 0,
                    width: '96px',
                    height: '96px',
                    borderRadius: '50%',
                    background: `linear-gradient(to bottom right, ${tokens.colors.primary}, ${tokens.colors.accent})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    boxShadow: '0 10px 25px rgba(10, 77, 140, 0.3)',
                  }}
                >
                  {step.number}
                </div>
                <div
                  style={{
                    flex: 1,
                    backgroundColor: 'white',
                    borderRadius: '1rem',
                    padding: '1.5rem',
                    boxShadow: '0 8px 16px rgba(10, 77, 140, 0.1)',
                    border: '2px solid #e2e8f0',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '0.5rem',
                        backgroundColor: '#f1f5f9',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <step.icon size={24} color={tokens.colors.primary} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '0.5rem' }}>
                        {step.title}
                      </h3>
                      <p style={{ color: '#475569' }}>{step.description}</p>
                    </div>
                  </div>
                </div>

                {idx < 3 && (
                  <div
                    style={{
                      position: 'absolute',
                      left: '48px',
                      top: '96px',
                      width: '2px',
                      height: '48px',
                      background: `linear-gradient(to bottom, ${tokens.colors.accent}, transparent)`,
                    }}
                  />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: 'white' }}>
        <div
          style={{
            maxWidth: '900px',
            margin: '0 auto',
            textAlign: 'center',
            padding: '4rem 2rem',
            borderRadius: '1.5rem',
            background: `linear-gradient(135deg, ${tokens.colors.primary}, ${tokens.colors.accent})`,
          }}
        >
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>
            Ready to Scale Your Business?
          </h2>
          <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.9)', marginBottom: '2rem' }}>
            Join thousands of enterprises managing their vendor ecosystem
          </p>
          <button
            style={{
              backgroundColor: tokens.colors.secondary,
              color: 'white',
              padding: '1rem 3rem',
              fontSize: '1.125rem',
              fontWeight: 600,
              border: 'none',
              borderRadius: '0.5rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.5rem',
            }}
          >
            Get Started Free <ArrowRight size={20} />
          </button>
        </div>
      </section>
    </div>
  );
};

export default EnterpriseConnectTheme;
