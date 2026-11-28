import React from 'react';
import { motion } from 'framer-motion';
import {
  Palette,
  Sparkles,
  Zap,
  Users,
  TrendingUp,
  Layout,
  Layers,
  Code2,
  Rocket,
  Star,
  ArrowRight,
  CheckCircle,
  Download,
  Share2,
  ExternalLink,
  ChevronRight,
  Heart,
  Eye,
  Pen,
  Image,
  Video,
  FileText,
} from 'lucide-react';

/**
 * Creative Studio Theme Showcase
 * Modern Creative Agency & Design Platform
 * Color Scheme: Rose #f43f5e, Pink #ec4899, Red #dc2626
 */

const CreativeStudioTheme = () => {
  // Design tokens for pink/red theme
  const tokens = {
    colors: {
      primary: '#f43f5e', // Rose
      secondary: '#dc2626', // Red
      accent: '#ec4899', // Pink
      neutral: {
        50: '#fdf2f8',
        100: '#fce7f3',
        200: '#fbcfe8',
        300: '#f9a8d4',
        800: '#831843',
        900: '#500724',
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
          background: `linear-gradient(135deg, ${tokens.colors.primary} 0%, #be185d 25%, ${tokens.colors.secondary} 50%, #991b1b 75%, #7c2d12 100%)`,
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
                ✨ Unleash Your Creative Vision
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
              Design Studios
              <br />
              <span style={{ color: '#fce7f3' }}>Collaborate & Create.</span>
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
              Connect with top creative talents, build stunning portfolios, and bring your design ideas to life with our collaborative platform.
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
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.target.style.transform = 'translateY(-4px)';
                  e.target.style.boxShadow = '0 25px 50px rgba(0, 0, 0, 0.3)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 20px 40px rgba(0, 0, 0, 0.2)';
                }}
              >
                <Sparkles size={20} /> Start Creating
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
                  transition: 'all 0.3s ease',
                }}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                Explore Gallery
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
                { label: 'Creative Projects', value: 12500, prefix: '' },
                { label: 'Designers Connected', value: 45, suffix: 'K+', prefix: '' },
                { label: 'Global Studios', value: 380, prefix: '' },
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
            backgroundColor: '#fce7f3',
            borderRadius: '50%',
            mixBlendMode: 'overlay',
            filter: 'blur(100px)',
            opacity: 0.15,
            animation: 'pulse 8s ease-in-out infinite',
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: '100px',
            right: '80px',
            width: '400px',
            height: '400px',
            backgroundColor: '#fecdd3',
            borderRadius: '50%',
            mixBlendMode: 'overlay',
            filter: 'blur(100px)',
            opacity: 0.15,
            animation: 'pulse 8s ease-in-out infinite 2s',
          }}
        />

        <style>{`
          @keyframes pulse {
            0%, 100% { transform: scale(1); }
            50% { transform: scale(1.1); }
          }
        `}</style>
      </section>

      {/* ============ SERVICES SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#fef2f2' }}>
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
              Our Creative Services
            </h2>
            <p style={{ fontSize: '1.125rem', color: '#6b7280', maxWidth: '600px', margin: '0 auto' }}>
              From concept to launch, we bring your vision to life with world-class design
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
                icon: Palette,
                title: 'Brand Design',
                description: 'Craft unique brand identities that resonate with your audience',
                color: '#f43f5e',
              },
              {
                icon: Layout,
                title: 'UI/UX Design',
                description: 'Create intuitive and beautiful digital experiences',
                color: '#ec4899',
              },
              {
                icon: Code2,
                title: 'Web Development',
                description: 'Build responsive and high-performance websites',
                color: '#dc2626',
              },
              {
                icon: Video,
                title: 'Motion Graphics',
                description: 'Bring your stories to life with stunning animations',
                color: '#f43f5e',
              },
              {
                icon: Image,
                title: 'Photography',
                description: 'Professional photography for all your creative needs',
                color: '#ec4899',
              },
              {
                icon: Layers,
                title: 'Design Systems',
                description: 'Scalable design systems for enterprise solutions',
                color: '#dc2626',
              },
            ].map((service, idx) => (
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
                  boxShadow: '0 10px 30px rgba(244, 63, 94, 0.1)',
                  border: `1px solid ${service.color}20`,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-8px)';
                  e.currentTarget.style.boxShadow = `0 20px 50px ${service.color}20`;
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = `0 10px 30px rgba(244, 63, 94, 0.1)`;
                }}
              >
                <div
                  style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '0.75rem',
                    background: `linear-gradient(135deg, ${service.color}, ${service.color}dd)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '1rem',
                  }}
                >
                  <service.icon size={24} color="white" />
                </div>
                <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '0.5rem' }}>
                  {service.title}
                </h3>
                <p style={{ color: '#6b7280' }}>{service.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ============ PROCESS SECTION ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#fff' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '1rem' }}>
              Our Creative Process
            </h2>
            <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
              A streamlined approach to bring your ideas to perfection
            </p>
          </motion.div>

          <div style={{ maxWidth: '1000px', margin: '0 auto' }}>
            {[
              {
                number: '01',
                title: 'Discover',
                description: 'Understand your vision, goals, and target audience through detailed discovery sessions',
                icon: Sparkles,
              },
              {
                number: '02',
                title: 'Design',
                description: 'Create beautiful mockups and prototypes that bring your concepts to life',
                icon: Palette,
              },
              {
                number: '03',
                title: 'Develop',
                description: 'Build and optimize your project with cutting-edge technologies',
                icon: Code2,
              },
              {
                number: '04',
                title: 'Launch',
                description: 'Deploy and monitor your project for maximum impact and performance',
                icon: Rocket,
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
                    backgroundColor: '#fef2f2',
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

      {/* ============ PORTFOLIO PREVIEW ============ */}
      <section style={{ padding: '5rem 2rem', backgroundColor: '#fef2f2' }}>
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: '4rem' }}
          >
            <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '1rem' }}>
              Featured Works
            </h2>
            <p style={{ fontSize: '1.125rem', color: '#6b7280' }}>
              Showcase of our most impactful creative projects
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
                title: 'Brand Identity',
                description: 'Complete rebranding for tech startup',
                image: '🎨',
                award: 'Design Excellence',
              },
              {
                title: 'Mobile App',
                description: 'User-centered health tracking application',
                image: '📱',
                award: 'Best UX/UI',
              },
              {
                title: 'Website Design',
                description: 'E-commerce platform redesign',
                image: '💻',
                award: 'Best Web Design',
              },
              {
                title: 'Campaign Design',
                description: 'Multi-channel marketing campaign',
                image: '📊',
                award: 'Most Creative',
              },
              {
                title: 'Animation',
                description: 'Product launch motion graphics',
                image: '🎬',
                award: 'Best Animation',
              },
              {
                title: 'Packaging Design',
                description: 'Luxury brand packaging concept',
                image: '📦',
                award: 'Design Innovation',
              },
            ].map((project, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                style={{
                  backgroundColor: 'white',
                  borderRadius: '1.25rem',
                  overflow: 'hidden',
                  boxShadow: '0 15px 30px rgba(244, 63, 94, 0.12)',
                  border: `1px solid ${tokens.colors.accent}20`,
                  transition: 'all 0.3s ease',
                  cursor: 'pointer',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.transform = 'translateY(-12px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                <div
                  style={{
                    height: '200px',
                    background: `linear-gradient(135deg, ${tokens.colors.primary}20, ${tokens.colors.accent}20)`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontSize: '4rem',
                  }}
                >
                  {project.image}
                </div>
                <div style={{ padding: '1.5rem' }}>
                  <h3 style={{ fontSize: '1.25rem', fontWeight: 'bold', color: tokens.colors.primary, marginBottom: '0.5rem' }}>
                    {project.title}
                  </h3>
                  <p style={{ color: '#6b7280', marginBottom: '1rem', fontSize: '0.875rem' }}>
                    {project.description}
                  </p>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                    }}
                  >
                    <span
                      style={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: tokens.colors.accent,
                        backgroundColor: `${tokens.colors.accent}15`,
                        padding: '0.5rem 0.75rem',
                        borderRadius: '0.5rem',
                      }}
                    >
                      ⭐ {project.award}
                    </span>
                    <Eye size={16} color={tokens.colors.primary} style={{ opacity: 0.6 }} />
                  </div>
                </div>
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
            background: `linear-gradient(135deg, ${tokens.colors.primary}, ${tokens.colors.accent})`,
          }}
        >
          <h2 style={{ fontSize: '2.5rem', fontWeight: 'bold', color: 'white', marginBottom: '1rem' }}>
            Ready to Create Something Amazing?
          </h2>
          <p style={{ fontSize: '1.125rem', color: 'rgba(255,255,255,0.95)', marginBottom: '2rem' }}>
            Join hundreds of creative studios and bring your projects to life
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
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-4px)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
            }}
          >
            Get Started <ArrowRight size={20} />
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
              <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>🎨 Creative Studio</h3>
              <p style={{ opacity: 0.9 }}>Bringing creative visions to life</p>
            </div>
            {[
              { title: 'Services', items: ['Design', 'Development', 'Animation', 'Branding'] },
              { title: 'Company', items: ['About', 'Team', 'Blog', 'Contact'] },
              { title: 'Resources', items: ['Portfolio', 'Tutorials', 'Support', 'Pricing'] },
            ].map((section, idx) => (
              <div key={idx}>
                <h4 style={{ fontWeight: 'bold', marginBottom: '1rem' }}>{section.title}</h4>
                <ul style={{ listStyle: 'none', padding: 0, space: '0.5rem' }}>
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
            <p>© 2024 Creative Studio. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CreativeStudioTheme;
