import React from 'react';
import { motion } from 'framer-motion';
import {
  Code2,
  Zap,
  Users,
  GitBranch,
  Rocket,
  Shield,
  TrendingUp,
  Star,
  CheckCircle,
  ArrowRight,
  Lightbulb,
  Network,
  Download,
  Share2,
  Eye,
  MessageSquare,
  Award,
} from 'lucide-react';

/**
 * Tech Collective Theme Showcase
 * Modern Developer Collaboration & Builder Platform
 * Color Scheme: Neon Green #00ff88, Cyan #00d4ff, Magenta #ff00ff, Yellow #ffff00
 */

const TechCollectiveTheme = () => {
  const tokens = {
    colors: {
      primary: '#00ff88', // Neon Green
      secondary: '#00d4ff', // Cyan
      accent: '#ff00ff', // Magenta
      warn: '#ffff00', // Yellow
      dark: '#0a0a0f',
      surface: '#1a1a2e',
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
      <span style={{ color: tokens.colors.primary, fontWeight: 'bold', fontSize: '2rem' }}>
        {prefix}
        {count.toLocaleString()}
      </span>
    );
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: tokens.colors.dark,
        color: 'white',
        overflow: 'hidden',
      }}
    >
      {/* ============ HERO SECTION ============ */}
      <section
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          background: `linear-gradient(135deg, ${tokens.colors.dark} 0%, #111827 50%, ${tokens.colors.dark} 100%)`,
        }}
      >
        {/* Animated Background Grid */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.1,
            backgroundImage: `
              linear-gradient(to right, ${tokens.colors.primary}40 1px, transparent 1px),
              linear-gradient(to bottom, ${tokens.colors.primary}40 1px, transparent 1px)
            `,
            backgroundSize: '4rem 4rem',
          }}
        />

        {/* Glow Effects */}
        <div
          style={{
            position: 'absolute',
            top: '100px',
            left: '10%',
            width: '500px',
            height: '500px',
            borderRadius: '50%',
            background: tokens.colors.primary,
            filter: 'blur(120px)',
            opacity: 0.1,
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '10%',
            right: '5%',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: tokens.colors.accent,
            filter: 'blur(120px)',
            opacity: 0.08,
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 10,
            maxWidth: '1000px',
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
                  backgroundColor: `${tokens.colors.primary}20`,
                  backdropFilter: 'blur(10px)',
                  color: tokens.colors.primary,
                  padding: '0.75rem 1.75rem',
                  borderRadius: '9999px',
                  fontSize: '0.875rem',
                  fontWeight: 600,
                  border: `1px solid ${tokens.colors.primary}50`,
                }}
              >
                💻 Build. Collaborate. Launch.
              </span>
            </motion.div>

            <h1
              style={{
                fontSize: 'clamp(2.5rem, 10vw, 4.5rem)',
                fontWeight: 'bold',
                marginBottom: '1.5rem',
                lineHeight: 1.2,
              }}
            >
              Connect with
              <br />
              <span
                style={{
                  background: `linear-gradient(90deg, ${tokens.colors.primary}, ${tokens.colors.secondary}, ${tokens.colors.accent})`,
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  backgroundClip: 'text',
                }}
              >
                Next-Gen Builders
              </span>
            </h1>

            <p
              style={{
                fontSize: 'clamp(1rem, 2vw, 1.25rem)',
                color: 'rgba(255, 255, 255, 0.8)',
                marginBottom: '3rem',
                maxWidth: '600px',
                margin: '0 auto 3rem',
                lineHeight: 1.6,
              }}
            >
              Join a vibrant community of developers, designers, and innovators. Collaborate on cutting-edge projects, share knowledge, and build the future together.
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
                  backgroundColor: tokens.colors.primary,
                  color: tokens.colors.dark,
                  padding: '1.25rem 2.5rem',
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  border: 'none',
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  boxShadow: `0 0 30px ${tokens.colors.primary}80`,
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.target.style.boxShadow = `0 0 50px ${tokens.colors.primary}`;
                  e.target.style.transform = 'translateY(-2px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.boxShadow = `0 0 30px ${tokens.colors.primary}80`;
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                <Rocket size={20} /> Join Collective
              </button>
              <button
                style={{
                  backgroundColor: 'transparent',
                  color: tokens.colors.primary,
                  padding: '1.25rem 2.5rem',
                  fontSize: '1.125rem',
                  fontWeight: 600,
                  border: `2px solid ${tokens.colors.primary}`,
                  borderRadius: '0.5rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.75rem',
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = `${tokens.colors.primary}20`;
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                Explore Projects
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
                { label: 'Active Builders', value: 15000, prefix: '' },
                { label: 'Projects Created', value: 5500, suffix: '+', prefix: '' },
                { label: 'Line of Code', value: 500, suffix: 'M+', prefix: '' },
              ].map((stat, idx) => (
                <div key={idx} style={{ textAlign: 'center' }}>
                  <div style={{ marginBottom: '0.5rem' }}>
                    <AnimatedCounter end={stat.value} prefix={stat.prefix} />
                    {stat.suffix}
                  </div>
                  <div style={{ fontSize: '0.875rem', opacity: 0.8 }}>{stat.label}</div>
                </div>
              ))}
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* ============ FEATURES SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: tokens.colors.surface }}>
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
                marginBottom: '1rem',
                background: `linear-gradient(90deg, ${tokens.colors.primary}, ${tokens.colors.secondary})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Why Join Tech Collective?
            </h2>
            <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.7)' }}>
              Everything builders need to succeed
            </p>
          </motion.div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
              gap: '2rem',
            }}
          >
            {[
              {
                icon: Code2,
                title: 'Powerful IDE',
                description: 'Browser-based development environment with real-time collaboration',
              },
              {
                icon: Users,
                title: 'Global Community',
                description: 'Connect with builders worldwide. Share code, get feedback instantly',
              },
              {
                icon: GitBranch,
                title: 'Version Control',
                description: 'Built-in Git workflows with team collaboration features',
              },
              {
                icon: Zap,
                title: 'One-Click Deploy',
                description: 'Deploy your projects globally with a single click. Go Live instantly',
              },
              {
                icon: Shield,
                title: 'Security First',
                description: 'Enterprise-grade security with 2FA and encrypted repositories',
              },
              {
                icon: TrendingUp,
                title: 'Growth Tools',
                description: 'Analytics, monitoring, and performance optimization included',
              },
            ].map((feature, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '1rem',
                  padding: '2rem',
                  border: `1px solid ${tokens.colors.primary}20`,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = tokens.colors.primary;
                  e.currentTarget.style.boxShadow = `0 0 30px ${tokens.colors.primary}30`;
                  e.currentTarget.style.transform = 'translateY(-4px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = `${tokens.colors.primary}20`;
                  e.currentTarget.style.boxShadow = 'none';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '0.75rem',
                    background: `linear-gradient(135deg, ${tokens.colors.primary}, ${tokens.colors.secondary})`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <feature.icon size={24} color="white" />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {feature.title}
                </h3>
                <p style={{ color: 'rgba(255,255,255,0.6)' }}>{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PROJECTS GRID ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: tokens.colors.dark }}>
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
                marginBottom: '1rem',
                background: `linear-gradient(90deg, ${tokens.colors.secondary}, ${tokens.colors.accent})`,
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Featured Projects
            </h2>
            <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.7)' }}>
              Stunning builds from our community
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
                title: 'AI Chat Platform',
                creator: 'Sarah Dev',
                description: 'Real-time collaborative AI chat with custom LLM integration',
                tags: ['React', 'Python', 'WebSocket'],
                views: '2.5K',
              },
              {
                title: 'Web3 Dashboard',
                creator: 'Alex Code',
                description: 'Decentralized finance dashboard with real-time blockchain data',
                tags: ['Vue', 'Web3.js', 'Solidity'],
                views: '4.2K',
              },
              {
                title: 'Game Engine',
                creator: 'Maya Build',
                description: 'Lightweight 2D game engine with physics and animation support',
                tags: ['Rust', 'WASM', 'Canvas'],
                views: '3.8K',
              },
              {
                title: 'Design System',
                creator: 'Jordan Design',
                description: 'Comprehensive UI component library with accessibility features',
                tags: ['React', 'TypeScript', 'Storybook'],
                views: '5.1K',
              },
              {
                title: 'CMS Platform',
                creator: 'Taylor Full-Stack',
                description: 'Headless CMS with real-time collaboration and version control',
                tags: ['Next.js', 'Node.js', 'PostgreSQL'],
                views: '3.5K',
              },
              {
                title: 'Analytics Engine',
                creator: 'Morgan Data',
                description: 'High-performance data analytics with visualization tools',
                tags: ['Go', 'Apache Arrow', 'D3.js'],
                views: '2.9K',
              },
            ].map((project, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.03)',
                  borderRadius: '1.25rem',
                  padding: '1.5rem',
                  border: `1px solid ${tokens.colors.primary}15`,
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = tokens.colors.accent;
                  e.currentTarget.style.transform = 'translateY(-6px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = `${tokens.colors.primary}15`;
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div style={{ marginBottom: '1rem' }}>
                  <div
                    style={{
                      width: '100%',
                      height: '150px',
                      background: `linear-gradient(135deg, ${tokens.colors.primary}20, ${tokens.colors.secondary}20)`,
                      borderRadius: '0.75rem',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '3rem',
                    }}
                  >
                    💻
                  </div>
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
                  {project.title}
                </h3>
                <p style={{ fontSize: '0.875rem', color: 'rgba(255,255,255,0.5)', marginBottom: '1rem' }}>
                  by {project.creator}
                </p>
                <p style={{ color: 'rgba(255,255,255,0.7)', marginBottom: '1rem' }}>
                  {project.description}
                </p>
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
                  {project.tags.map((tag, i) => (
                    <span
                      key={i}
                      style={{
                        fontSize: '0.75rem',
                        backgroundColor: `${tokens.colors.primary}20`,
                        color: tokens.colors.primary,
                        padding: '0.25rem 0.75rem',
                        borderRadius: '9999px',
                      }}
                    >
                      {tag}
                    </span>
                  ))}
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.875rem',
                    color: 'rgba(255,255,255,0.6)',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                    <Eye size={16} /> {project.views}
                  </div>
                  <ArrowRight size={16} />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ CTA SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: tokens.colors.surface }}>
        <div
          style={{
            maxWidth: '900px',
            margin: '0 auto',
            textAlign: 'center',
            padding: '4rem 2rem',
            borderRadius: '2rem',
            background: `linear-gradient(135deg, ${tokens.colors.primary}20, ${tokens.colors.accent}20)`,
            border: `2px solid ${tokens.colors.primary}`,
          }}
        >
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            Ready to Build Something Amazing?
          </h2>
          <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.85)', marginBottom: '2rem' }}>
            Join thousands of builders creating the future of tech
          </p>
          <button
            style={{
              backgroundColor: tokens.colors.primary,
              color: tokens.colors.dark,
              padding: '1rem 2.5rem',
              fontSize: '1.125rem',
              fontWeight: 600,
              border: 'none',
              borderRadius: '0.75rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '0.75rem',
              boxShadow: `0 0 40px ${tokens.colors.primary}80`,
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.boxShadow = `0 0 60px ${tokens.colors.primary}`;
              e.target.style.transform = 'scale(1.05)';
            }}
            onMouseLeave={(e) => {
              e.target.style.boxShadow = `0 0 40px ${tokens.colors.primary}80`;
              e.target.style.transform = 'scale(1)';
            }}
          >
            Get Started Now <Rocket size={20} />
          </button>
        </div>
      </section>

      {/* ============ FOOTER ============ */}
      <footer
        style={{
          backgroundColor: tokens.colors.dark,
          color: 'white',
          padding: '3rem 2rem',
          borderTop: `1px solid ${tokens.colors.primary}20`,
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
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', color: tokens.colors.primary }}>
                💻 Tech Collective
              </h3>
              <p style={{ opacity: 0.8 }}>Where builders create the future</p>
            </div>
            {[
              { title: 'Product', items: ['Collaborate', 'Deploy', 'Monitor', 'Share'] },
              { title: 'Community', items: ['Forums', 'GitHub', 'Discord', 'Twitter'] },
              { title: 'Resources', items: ['Docs', 'Tutorials', 'API', 'Pricing'] },
            ].map((section, idx) => (
              <div key={idx}>
                <h4 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>{section.title}</h4>
                <ul style={{ listStyle: 'none', padding: 0 }}>
                  {section.items.map((item, jdx) => (
                    <li key={jdx} style={{ marginBottom: '0.5rem', opacity: 0.7, fontSize: '0.875rem' }}>
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div
            style={{
              borderTop: `1px solid ${tokens.colors.primary}20`,
              paddingTop: '2rem',
              textAlign: 'center',
              opacity: 0.6,
              fontSize: '0.875rem',
            }}
          >
            <p>© 2024 Tech Collective. Build the future together.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default TechCollectiveTheme;
