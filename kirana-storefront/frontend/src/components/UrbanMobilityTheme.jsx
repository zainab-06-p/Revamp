import React from 'react';
import { motion } from 'framer-motion';
import {
  Truck,
  MapPin,
  Clock,
  Shield,
  TrendingUp,
  Zap,
  DollarSign,
  Star,
  CheckCircle,
  ArrowRight,
  Package,
  Users,
  BarChart3,
  Smartphone,
  Network,
  Gauge,
  Lightbulb,
  Eye,
} from 'lucide-react';

/**
 * Urban Mobility Theme Showcase
 * Modern Fleet Delivery & Logistics Platform
 * Color Scheme: Cyan #0891b2, Purple #a855f7, Sky Blue #0284c7
 */

const UrbanMobilityTheme = () => {
  const tokens = {
    colors: {
      primary: '#0891b2', // Cyan
      secondary: '#a855f7', // Purple
      accent: '#0284c7', // Sky Blue
      neutral: {
        50: '#f0f7ff',
        100: '#e0f2fe',
        200: '#bae6fd',
        300: '#7dd3fc',
        800: '#0c4a6e',
        900: '#082f49',
      },
    },
  };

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
          background: `linear-gradient(135deg, ${tokens.colors.primary} 0%, #0284c7 25%, ${tokens.colors.secondary} 50%, #7c3aed 75%, #6d28d9 100%)`,
        }}
      >
        {/* Animated Grid Background */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.15,
            backgroundImage:
              'linear-gradient(to right, rgba(255,255,255,0.2) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.2) 1px, transparent 1px)',
            backgroundSize: '4rem 4rem',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 10,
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
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  backdropFilter: 'blur(10px)',
                  color: 'white',
                  padding: '0.75rem 1.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                }}
              >
                🚚 Connected Fleet Management
              </span>
            </motion.div>

            <h1
              style={{
                fontSize: 'clamp(2.5rem, 8vw, 4rem)',
                fontWeight: 'bold',
                color: 'white',
                marginBottom: '1.5rem',
                lineHeight: 1.2,
                textShadow: '0 10px 30px rgba(0, 0, 0, 0.3)',
              }}
            >
              Logistics Made
              <br />
              <span style={{ color: '#cffafe' }}>Intelligent & Simple.</span>
            </h1>

            <p
              style={{
                fontSize: 'clamp(1rem, 2vw, 1.25rem)',
                color: 'rgba(255, 255, 255, 0.95)',
                marginBottom: '3rem',
                maxWidth: '600px',
                margin: '0 auto 3rem',
                lineHeight: 1.6,
              }}
            >
              Real-time fleet tracking, AI-optimized routes, and automated delivery coordination. Modernize your logistics operations today.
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
                  backgroundColor: 'white',
                  color: tokens.colors.primary,
                  padding: '1.25rem 2.5rem',
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: '0.75rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  boxShadow: '0 20px 40px rgba(0, 0, 0, 0.2)',
                }}
              >
                <Truck size={20} /> Start Free Trial
              </button>
              <button
                style={{
                  backgroundColor: 'transparent',
                  color: 'white',
                  padding: '1.25rem 2.5rem',
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  border: '2px solid white',
                  borderRadius: '0.75rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                }}
              >
                Request Demo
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
                { label: 'Active Fleets', value: 8500, prefix: '' },
                { label: 'Deliveries/Day', value: 2, suffix: 'M+', prefix: '' },
                { label: 'Countries', value: 42, prefix: '' },
              ].map((stat, idx) => (
                <div key={idx} style={{ textAlign: 'center', color: 'white' }}>
                  <div style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem', textShadow: '0 4px 12px rgba(0, 0, 0, 0.2)' }}>
                    <AnimatedCounter end={stat.value} prefix={stat.prefix} />
                    {stat.suffix}
                  </div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.9 }}>{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>

        {/* Decorative Elements */}
        <div
          style={{
            position: 'absolute',
            top: '120px',
            left: '60px',
            width: '400px',
            height: '400px',
            backgroundColor: '#cffafe',
            borderRadius: '50%',
            mixBlendMode: 'overlay',
            filter: 'blur(100px)',
            opacity: 0.15,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '100px',
            right: '80px',
            width: '400px',
            height: '400px',
            backgroundColor: '#d8b4fe',
            borderRadius: '50%',
            mixBlendMode: 'overlay',
            filter: 'blur(100px)',
            opacity: 0.15,
          }}
        />
      </section>

      {/* ============ SOLUTIONS SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#f0f7ff' }}>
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
                color: tokens.colors.primary,
                marginBottom: '1rem',
              }}
            >
              Solutions for Every Challenge
            </h2>
            <p style={{ fontSize: '1.125rem', color: '#4b5563', maxWidth: '600px', margin: '0 auto' }}>
              Comprehensive tools designed for modern logistics operations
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
                icon: Gauge,
                title: 'Real-Time Tracking',
                description: 'GPS tracking with live dashboards showing all vehicle locations and delivery status',
                color: 'from-cyan-500 to-blue-500',
              },
              {
                icon: Zap,
                title: 'Route Optimization',
                description: 'AI-powered algorithms to optimize routes, reduce fuel costs, and increase efficiency',
                color: 'from-blue-500 to-cyan-500',
              },
              {
                icon: DollarSign,
                title: 'Cost Management',
                description: 'Detailed analytics on fuel, maintenance, and delivery costs with predictive insights',
                color: 'from-purple-500 to-pink-500',
              },
              {
                icon: Shield,
                title: 'Compliance & Safety',
                description: 'Automated compliance tracking, driver safety monitoring, and incident reports',
                color: 'from-green-500 to-emerald-500',
              },
              {
                icon: Smartphone,
                title: 'Mobile First',
                description: 'Intuitive mobile apps for drivers with job management and customer communication',
                color: 'from-indigo-500 to-purple-500',
              },
              {
                icon: BarChart3,
                title: 'Advanced Analytics',
                description: 'Comprehensive reporting and insights to drive continuous improvement',
                color: 'from-orange-500 to-red-500',
              },
            ].map((solution, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '1rem',
                  padding: '2rem',
                  boxShadow: '0 10px 30px rgba(6, 182, 212, 0.1)',
                  border: `1px solid ${solution.color}20`,
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '0.75rem',
                    background: `linear-gradient(135deg, #0891b2, #0284c7)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <solution.icon size={24} color="white" />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '0.5rem' }}>
                  {solution.title}
                </h3>
                <p style={{ color: '#6b7280' }}>{solution.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ WORKFLOW SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#fff' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '1rem' }}>
              Streamlined Workflow
            </h2>
            <p style={{ fontSize: '1.125rem', color: '#4b5563' }}>
              From order dispatch to successful delivery in minutes
            </p>
          </motion.div>

          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            {[
              {
                number: '01',
                title: 'Orders Received',
                description: 'Incoming orders are instantly analyzed and prioritized by our AI system',
                icon: Package,
              },
              {
                number: '02',
                title: 'Smart Assignment',
                description: 'Optimal driver assignments based on location, capacity, and delivery time windows',
                icon: Users,
              },
              {
                number: '03',
                title: 'Route Optimization',
                description: 'Dynamic routes adjust in real-time based on traffic and new orders',
                icon: MapPin,
              },
              {
                number: '04',
                title: 'Live Monitoring',
                description: 'Track every delivery with GPS, customer notifications, and instant updates',
                icon: Eye,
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
                    background: `linear-gradient(135deg, ${tokens.colors.primary}, ${tokens.colors.accent})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'white',
                    fontSize: '1.5rem',
                    fontWeight: 'bold',
                    boxShadow: `0 10px 30px ${tokens.colors.primary}30`,
                  }}
                >
                  {step.number}
                </div>
                <div
                  style={{
                    flex: 1,
                    backgroundColor: '#f0f7ff',
                    borderRadius: '1rem',
                    padding: '2rem',
                    border: `2px solid ${tokens.colors.accent}30`,
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'start', gap: '1rem' }}>
                    <div
                      style={{
                        width: '48px',
                        height: '48px',
                        borderRadius: '0.5rem',
                        backgroundColor: 'white',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                        border: `2px solid ${tokens.colors.primary}20`,
                      }}
                    >
                      <step.icon size={24} color={tokens.colors.primary} />
                    </div>
                    <div>
                      <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '0.5rem' }}>
                        {step.title}
                      </h3>
                      <p style={{ color: '#6b7280' }}>{step.description}</p>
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

      {/* ============ METRICS SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#f0f7ff' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '1rem' }}>
              Results That Speak
            </h2>
            <p style={{ fontSize: '1.125rem', color: '#4b7280' }}>
              See the impact on your bottom line
            </p>
          </motion.div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '2rem',
            }}
          >
            {[
              { label: 'Route Efficiency', value: '40%', change: 'improvement' },
              { label: 'Cost per Delivery', value: '35%', change: 'reduction' },
              { label: 'On-Time Rate', value: '98%', change: 'achievement' },
              { label: 'Customer Satisfaction', value: '4.8/5', change: 'rating' },
            ].map((metric, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '1.25rem',
                  padding: '2rem',
                  textAlign: 'center',
                  boxShadow: '0 10px 25px rgba(6, 182, 212, 0.1)',
                  border: `1px solid ${tokens.colors.accent}20`,
                }}
              >
                <div
                  style={{
                    fontSize: '2.5rem',
                    fontWeight: 'bold',
                    color: tokens.colors.primary,
                    marginBottom: '0.5rem',
                  }}
                >
                  {metric.value}
                </div>
                <p style={{ color: '#6b7280', marginBottom: '0.5rem' }}>{metric.label}</p>
                <p style={{ fontSize: '0.875rem', color: tokens.colors.accent, fontWeight: 600 }}>
                  ↑ {metric.change}
                </p>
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
            borderRadius: '2rem',
            background: `linear-gradient(135deg, ${tokens.colors.primary}, ${tokens.colors.secondary})`,
          }}
        >
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>
            Transform Your Fleet Today
          </h2>
          <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.95)', marginBottom: '2rem' }}>
            Join leading logistics companies improving operations with intelligent fleet management
          </p>
          <button
            style={{
              backgroundColor: 'white',
              color: tokens.colors.primary,
              padding: '1rem 2.5rem',
              fontSize: '1.125rem',
              fontWeight: 600,
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              boxShadow: '0 10px 25px rgba(0, 0, 0, 0.2)',
            }}
          >
            Start Your Free Trial <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer
        style={{
          backgroundColor: tokens.colors.primary,
          color: 'white',
          padding: '3rem 2rem',
          borderTop: `1px solid ${tokens.colors.accent}30`,
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '2rem',
              marginBottom: '2rem',
            }}
          >
            <div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>🚚 Urban Mobility</h3>
              <p style={{ opacity: 0.9 }}>Intelligent logistics for modern delivery</p>
            </div>
            {[
              { title: 'Solutions', items: ['Tracking', 'Optimization', 'Analytics', 'Mobile App'] },
              { title: 'Company', items: ['About', 'Careers', 'Blog', 'Contact'] },
              { title: 'Resources', items: ['Docs', 'Support', 'Pricing', 'FAQ'] },
            ].map((section, idx) => (
              <div key={idx}>
                <h4 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>{section.title}</h4>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {section.items.map((item, jdx) => (
                    <li key={jdx} style={{ marginBottom: '0.5rem', opacity: 0.8, fontSize: '0.875rem' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: `1px solid ${tokens.colors.accent}30`,
              paddingTop: '2rem',
              textAlign: 'center',
              opacity: 0.8,
              fontSize: '0.875rem',
            }}
          >
            <p>© 2024 Urban Mobility. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default UrbanMobilityTheme;
