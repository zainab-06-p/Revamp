import React from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Users,
  TrendingUp,
  CheckCircle,
  Award,
  Shield,
  MessageSquare,
  Star,
  ArrowRight,
  Zap,
  Globe,
  Handshake,
  Clock,
  BarChart3,
  Download,
  Share2,
} from 'lucide-react';

/**
 * Corporate Connect Theme Showcase - LUXURY EDITION
 * Professional Services & Consulting Marketplace
 * Elegant, Minimalist, Asymmetric Design
 * Pure Luxury Aesthetic with Typography Focus
 */

const CorporateConnectTheme = () => {
  const tokens = {
    colors: {
      primary: '#1a1a1a',
      accent: '#ffffff',
      dark: '#0f0f0f',
      light: '#fafafa',
      gray: '#808080',
      lightGray: '#f0f0f0',
    },
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: tokens.colors.accent, color: tokens.colors.primary, overflow: 'hidden', fontFamily: "'Didot', 'Garamond', 'Georgia', serif" }}>
      {/* Luxury Hero */}
      <section style={{ backgroundColor: tokens.colors.accent, padding: '100px 60px 60px 60px', minHeight: '80vh', display: 'grid', gridTemplateColumns: '1fr 40%', gap: '80px', alignItems: 'center' }}>
        {/* Left Content - Elegant Typography */}
        <div>
          <p style={{ fontSize: '0.75rem', letterSpacing: '0.4em', textTransform: 'uppercase', marginBottom: '20px', opacity: 0.5, fontWeight: '600' }}>Premium Consulting Network</p>
          
          <h1 style={{ fontSize: '4.5rem', fontFamily: "'Didot', serif", fontWeight: '400', letterSpacing: '-0.02em', lineHeight: 1.1, marginBottom: '30px', color: tokens.colors.primary }}>
            Elevate Your<br/>Enterprise
          </h1>
          
          <p style={{ fontSize: '1rem', lineHeight: 1.9, fontWeight: '300', opacity: 0.7, marginBottom: '50px', maxWidth: '600px', color: tokens.colors.primary }}>
            Access an exclusive network of C-suite executives, industry visionaries, and strategic advisors. Elevate your organization with bespoke guidance from the world's finest consultants.
          </p>
          
          <button style={{ padding: '16px 40px', backgroundColor: tokens.colors.primary, color: tokens.colors.accent, fontFamily: "'Didot', serif", fontSize: '0.9rem', fontWeight: '400', letterSpacing: '0.1em', border: 'none', cursor: 'pointer', transition: 'all 0.4s ease', boxShadow: '0 20px 50px rgba(0,0,0,0.15)' }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-8px)'; e.target.style.boxShadow = '0 30px 70px rgba(0,0,0,0.25)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 20px 50px rgba(0,0,0,0.15)'; }}>
            EXPLORE CONSULTANTS
          </button>
        </div>

        {/* Right Accent - Vertical Card Stack */}
        <div style={{ position: 'relative', height: '500px' }}>
          {/* Decorative vertical line */}
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '2px', backgroundColor: tokens.colors.primary, opacity: 0.2 }}></div>
          
          {/* Cards */}
          <div style={{ position: 'absolute', top: '0', left: '40px', width: '280px', backgroundColor: tokens.colors.primary, color: tokens.colors.accent, padding: '40px 35px', boxShadow: '0 30px 60px rgba(0,0,0,0.1)' }}>
            <p style={{ fontSize: '2.2rem', fontFamily: "'Didot', serif", fontWeight: '400', marginBottom: '10px', marginTop: 0 }}>8K+</p>
            <p style={{ fontSize: '0.85rem', letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.7, fontWeight: '500' }}>Expert Consultants</p>
          </div>
          
          <div style={{ position: 'absolute', top: '140px', left: '100px', width: '280px', backgroundColor: tokens.colors.lightGray, color: tokens.colors.primary, padding: '40px 35px', boxShadow: '0 20px 50px rgba(0,0,0,0.08)' }}>
            <p style={{ fontSize: '2.2rem', fontFamily: "'Didot', serif", fontWeight: '400', marginBottom: '10px', marginTop: 0 }}>99%</p>
            <p style={{ fontSize: '0.85rem', letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.6, fontWeight: '500' }}>Client Satisfaction</p>
          </div>
          
          <div style={{ position: 'absolute', top: '280px', left: '40px', width: '280px', backgroundColor: tokens.colors.primary, color: tokens.colors.accent, padding: '40px 35px', boxShadow: '0 30px 60px rgba(0,0,0,0.1)' }}>
            <p style={{ fontSize: '2.2rem', fontFamily: "'Didot', serif", fontWeight: '400', marginBottom: '10px', marginTop: 0 }}>$12B+</p>
            <p style={{ fontSize: '0.85rem', letterSpacing: '0.15em', textTransform: 'uppercase', opacity: 0.7, fontWeight: '500' }}>Value Created</p>
          </div>
        </div>
      </section>

      {/* Expertise Showcase */}
      <section style={{ backgroundColor: tokens.colors.lightGray, padding: '100px 60px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '3.2rem', fontFamily: "'Didot', serif", fontWeight: '400', marginBottom: '15px', marginTop: 0 }}>Areas of Excellence</h2>
          <div style={{ height: '1px', width: '100px', backgroundColor: tokens.colors.primary, marginBottom: '80px' }}></div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '60px 80px' }}>
            {[
              { title: 'Strategic Leadership', desc: 'Executive coaching, board advisory, and organizational transformation' },
              { title: 'Market Operations', desc: 'Go-to-market strategy, operational excellence, and growth acceleration' },
              { title: 'Financial Architecture', desc: 'Capital optimization, M&A strategy, and investor relations' },
              { title: 'Digital Excellence', desc: 'Technology transformation, innovation labs, and digital-first strategy' },
              { title: 'Talent Elevation', desc: 'Executive search, succession planning, and leadership development' },
              { title: 'Brand Mastery', desc: 'Premium positioning, thought leadership, and market presence' }
            ].map((expertise, idx) => (
              <div key={idx} style={{ paddingBottom: '0px' }}>
                <h3 style={{ fontSize: '1.3rem', fontFamily: "'Didot', serif", fontWeight: '400', marginBottom: '12px', marginTop: 0 }}>
                  {expertise.title}
                </h3>
                <p style={{ fontSize: '0.95rem', lineHeight: 1.8, opacity: 0.68, fontWeight: '300', color: tokens.colors.primary }}>
                  {expertise.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Consultants - Luxury Profile Cards */}
      <section style={{ backgroundColor: tokens.colors.accent, padding: '100px 60px' }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <h2 style={{ fontSize: '3.2rem', fontFamily: "'Didot', serif", fontWeight: '400', marginBottom: '15px', marginTop: 0 }}>The Distinguished Circle</h2>
          <div style={{ height: '1px', width: '100px', backgroundColor: tokens.colors.primary, marginBottom: '80px' }}></div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '40px' }}>
            {[
              { name: 'Victoria Montgomery', title: 'Chief Strategy Advisor', exp: '32 Years', industry: 'Fortune 500' },
              { name: 'Alexander Whitmore', title: 'Financial Strategist', exp: '28 Years', industry: 'Investment Banking' },
              { name: 'Catherine Ashford', title: 'Innovation Director', exp: '26 Years', industry: 'Technology' }
            ].map((consultant, idx) => (
              <div key={idx} style={{ position: 'relative', backgroundColor: tokens.colors.lightGray, padding: '50px 35px 40px 35px', transition: 'all 0.5s ease' }} onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = tokens.colors.primary; Array.from(e.currentTarget.querySelectorAll('*')).forEach(el => { if (el.tagName !== 'BUTTON') el.style.color = 'white'; }); }} onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = tokens.colors.lightGray; Array.from(e.currentTarget.querySelectorAll('*')).forEach(el => { if (el.tagName !== 'BUTTON') el.style.color = tokens.colors.primary; }); }}>
                <p style={{ fontSize: '0.75rem', letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.5, marginBottom: '30px', marginTop: 0, fontWeight: '600' }}>Premium Consultant</p>
                
                <h3 style={{ fontSize: '1.5rem', fontFamily: "'Didot', serif", fontWeight: '400', marginBottom: '8px', marginTop: 0, color: tokens.colors.primary }}>
                  {consultant.name}
                </h3>
                
                <p style={{ fontSize: '0.95rem', fontWeight: '400', opacity: 0.8, marginBottom: '20px', marginTop: 0, color: tokens.colors.primary }}>
                  {consultant.title}
                </p>
                
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', opacity: 0.6, marginBottom: '30px', color: tokens.colors.primary }}>
                  <span>{consultant.exp}</span>
                  <span>{consultant.industry}</span>
                </div>
                
                <button style={{ width: '100%', padding: '12px 0', backgroundColor: 'transparent', color: tokens.colors.primary, border: `1px solid ${tokens.colors.primary}`, fontFamily: "'Didot', serif", fontSize: '0.9rem', fontWeight: '400', letterSpacing: '0.08em', cursor: 'pointer', transition: 'all 0.3s ease' }} onMouseEnter={(e) => { e.target.style.backgroundColor = tokens.colors.primary; e.target.style.color = tokens.colors.accent; }} onMouseLeave={(e) => { e.target.style.backgroundColor = 'transparent'; e.target.style.color = tokens.colors.primary; }}>
                  VIEW PROFILE
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Luxury CTA */}
      <section style={{ backgroundColor: tokens.colors.primary, color: tokens.colors.accent, padding: '120px 60px', textAlign: 'center', position: 'relative', overflow: 'hidden' }}>
        <div style={{ maxWidth: '900px', margin: '0 auto' }}>
          <p style={{ fontSize: '0.75rem', letterSpacing: '0.4em', textTransform: 'uppercase', marginBottom: '25px', opacity: 0.6, fontWeight: '600' }}>Your Next Chapter</p>
          
          <h2 style={{ fontSize: '3.5rem', fontFamily: "'Didot', serif", fontWeight: '400', lineHeight: 1.2, marginBottom: '25px', marginTop: 0 }}>
            Partner with Excellence
          </h2>
          
          <p style={{ fontSize: '1.05rem', opacity: 0.8, marginBottom: '60px', fontWeight: '300', lineHeight: 1.9 }}>
            Transform your enterprise with strategic guidance from the world's most accomplished consultants.
          </p>
          
          <button style={{ padding: '18px 50px', backgroundColor: tokens.colors.accent, color: tokens.colors.primary, fontFamily: "'Didot', serif", fontSize: '0.95rem', fontWeight: '400', letterSpacing: '0.1em', border: 'none', cursor: 'pointer', transition: 'all 0.4s ease', boxShadow: '0 20px 50px rgba(255,255,255,0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-6px)'; e.target.style.boxShadow = '0 30px 70px rgba(255,255,255,0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 20px 50px rgba(255,255,255,0.2)'; }}>
            SCHEDULE CONSULTATION
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer style={{ backgroundColor: tokens.colors.dark, color: tokens.colors.accent, padding: '80px 60px 40px', borderTop: `1px solid ${tokens.colors.gray}` }}>
        <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr', gap: '60px', marginBottom: '60px' }}>
            <div>
              <h3 style={{ fontSize: '1.3rem', fontFamily: "'Didot', serif", fontWeight: '400', marginBottom: '20px', marginTop: 0 }}>Corporate<br/>Connect</h3>
              <p style={{ opacity: 0.6, fontSize: '0.9rem', fontWeight: '300', lineHeight: 1.7 }}>Elevating enterprises through strategic consulting and executive partnership.</p>
            </div>
            
            <div>
              <p style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: '600', marginBottom: '20px', opacity: 0.6, marginTop: 0 }}>Services</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {['Strategy', 'Operations', 'Finance'].map((item, i) => (
                  <li key={i} style={{ marginBottom: '12px', opacity: 0.7, fontSize: '0.9rem', fontWeight: '300' }}>{item}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <p style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: '600', marginBottom: '20px', opacity: 0.6, marginTop: 0 }}>Company</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {['About', 'Careers', 'Contact'].map((item, i) => (
                  <li key={i} style={{ marginBottom: '12px', opacity: 0.7, fontSize: '0.9rem', fontWeight: '300' }}>{item}</li>
                ))}
              </ul>
            </div>
            
            <div>
              <p style={{ fontSize: '0.75rem', letterSpacing: '0.15em', textTransform: 'uppercase', fontWeight: '600', marginBottom: '20px', opacity: 0.6, marginTop: 0 }}>Resources</p>
              <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                {['Insights', 'Case Studies', 'Blog'].map((item, i) => (
                  <li key={i} style={{ marginBottom: '12px', opacity: 0.7, fontSize: '0.9rem', fontWeight: '300' }}>{item}</li>
                ))}
              </ul>
            </div>
          </div>
          
          <div style={{ borderTop: `1px solid ${tokens.colors.gray}`, paddingTop: '40px', textAlign: 'center', opacity: 0.5, fontSize: '0.85rem', fontWeight: '300' }}>
            © 2024 Corporate Connect. Excellence in Every Engagement.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default CorporateConnectTheme;
