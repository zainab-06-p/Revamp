"use client";

import { motion } from "framer-motion";
import { ArrowRight, Check, Mail, MapPin, Phone, ShoppingBag, Star, Zap, Shield, TrendingUp, Users, Package, DollarSign, Award, ChevronDown } from "lucide-react";
import { useEffect, useRef, useState } from "react";

function cn(...classes) {
  return classes.filter(Boolean).join(" ");
}

// Geometric Shape Component
function GeometricShape({
  className,
  delay = 0,
  width = 400,
  height = 100,
  rotate = 0,
  gradient = "from-cyan-500/[0.15]",
}) {
  return (
    <motion.div
      initial={{
        opacity: 0,
        y: -150,
        rotate: rotate - 15,
      }}
      animate={{
        opacity: 1,
        y: 0,
        rotate: rotate,
      }}
      transition={{
        duration: 2.4,
        delay,
        ease: [0.23, 0.86, 0.39, 0.96],
        opacity: { duration: 1.2 },
      }}
      className={cn("absolute", className)}
    >
      <motion.div
        animate={{
          y: [0, 15, 0],
        }}
        transition={{
          duration: 12,
          repeat: Number.POSITIVE_INFINITY,
          ease: "easeInOut",
        }}
        style={{
          width,
          height,
        }}
        className="relative"
      >
        <div
          className={cn(
            "absolute inset-0 rounded-full",
            "bg-gradient-to-r to-transparent",
            gradient,
            "backdrop-blur-[2px] border-2 border-white/[0.15]",
            "shadow-[0_8px_32px_0_rgba(255,255,255,0.1)]"
          )}
        />
      </motion.div>
    </motion.div>
  );
}

// Hero Section
function HeroSection() {
  const fadeUpVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: (i) => ({
      opacity: 1,
      y: 0,
      transition: {
        duration: 1,
        delay: 0.5 + i * 0.2,
        ease: [0.25, 0.4, 0.25, 1],
      },
    }),
  };

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#FF1744]">
      <div className="absolute inset-0 bg-gradient-to-br from-yellow-400/[0.15] via-transparent to-cyan-400/[0.15] blur-3xl" />

      <div className="absolute inset-0 overflow-hidden">
        <GeometricShape
          delay={0.3}
          width={600}
          height={140}
          rotate={12}
          gradient="from-yellow-400/[0.25]"
          className="left-[-10%] md:left-[-5%] top-[15%] md:top-[20%]"
        />
        <GeometricShape
          delay={0.5}
          width={500}
          height={120}
          rotate={-15}
          gradient="from-cyan-400/[0.25]"
          className="right-[-5%] md:right-[0%] top-[70%] md:top-[75%]"
        />
        <GeometricShape
          delay={0.4}
          width={300}
          height={80}
          rotate={-8}
          gradient="from-black/[0.25]"
          className="left-[5%] md:left-[10%] bottom-[5%] md:bottom-[10%]"
        />
      </div>

      <div className="relative z-10 container mx-auto px-4 md:px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.div
            custom={0}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-none bg-black/[0.8] border-4 border-yellow-400 mb-8 md:mb-12"
          >
            <Zap className="h-4 w-4 fill-yellow-400 text-yellow-400" />
            <span className="text-sm text-white tracking-widest font-black uppercase">
              EXPLOSIVE DEALS
            </span>
          </motion.div>

          <motion.div
            custom={1}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
          >
            <h1 className="text-5xl sm:text-7xl md:text-9xl font-black mb-6 md:mb-8 tracking-tighter leading-none">
              <span className="text-white drop-shadow-[0_0_30px_rgba(255,255,255,0.5)]">
                SHOP
              </span>
              <br />
              <span className="text-yellow-400 drop-shadow-[0_0_30px_rgba(255,215,0,0.8)]">
                REVOLUTION
              </span>
            </h1>
          </motion.div>

          <motion.div
            custom={2}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
          >
            <p className="text-xl sm:text-2xl md:text-3xl text-white font-bold mb-8 leading-relaxed tracking-wide max-w-2xl mx-auto px-4 drop-shadow-lg">
              UNLEASH YOUR STYLE. DOMINATE THE STREETS.
            </p>
          </motion.div>

          <motion.div
            custom={3}
            variants={fadeUpVariants}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <button className="bg-yellow-400 hover:bg-yellow-500 text-black font-black text-lg px-8 py-6 rounded-none border-4 border-black shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] transition-all inline-flex items-center gap-2">
              SHOP NOW
              <ArrowRight className="h-6 w-6" />
            </button>
            <button className="bg-black hover:bg-gray-900 text-yellow-400 font-black text-lg px-8 py-6 rounded-none border-4 border-yellow-400 shadow-[8px_8px_0px_0px_rgba(255,215,0,1)] hover:shadow-[4px_4px_0px_0px_rgba(255,215,0,1)] transition-all">
              VIEW COLLECTION
            </button>
          </motion.div>
        </div>
      </div>

      <div className="absolute inset-0 bg-gradient-to-t from-[#FF1744] via-transparent to-[#FF1744]/80 pointer-events-none" />
    </div>
  );
}

// Features Section
function FeaturesSection() {
  const features = [
    {
      icon: Shield,
      title: "SECURE CHECKOUT",
      description: "Military-grade encryption protects every transaction",
      color: "cyan",
    },
    {
      icon: TrendingUp,
      title: "TRENDING ITEMS",
      description: "Stay ahead with our curated hot picks",
      color: "yellow",
    },
    {
      icon: Package,
      title: "FAST SHIPPING",
      description: "Lightning-fast delivery to your doorstep",
      color: "black",
    },
    {
      icon: Award,
      title: "PREMIUM QUALITY",
      description: "Only the finest products make the cut",
      color: "cyan",
    },
  ];

  return (
    <section className="py-24 bg-black relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(255,215,0,0.05)_25%,rgba(255,215,0,0.05)_50%,transparent_50%,transparent_75%,rgba(255,215,0,0.05)_75%,rgba(255,215,0,0.05))] bg-[length:60px_60px]" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter">
            WHY <span className="text-yellow-400">CHOOSE US</span>
          </h2>
          <div className="w-32 h-2 bg-yellow-400 mx-auto" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <div className="bg-white border-4 border-black rounded-none shadow-[8px_8px_0px_0px_rgba(0,0,0,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] transition-all h-full p-8">
                <div
                  className={cn(
                    "w-16 h-16 mb-6 flex items-center justify-center border-4 border-black",
                    feature.color === "yellow" && "bg-yellow-400",
                    feature.color === "cyan" && "bg-cyan-400",
                    feature.color === "black" && "bg-black"
                  )}
                >
                  <feature.icon
                    className={cn(
                      "h-8 w-8",
                      feature.color === "black" ? "text-yellow-400" : "text-black"
                    )}
                  />
                </div>
                <h3 className="text-2xl font-black mb-3 text-black tracking-tight">
                  {feature.title}
                </h3>
                <p className="text-gray-700 font-bold">{feature.description}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Proof Section
function ProofSection() {
  const stats = [
    { number: "50K+", label: "HAPPY CUSTOMERS", icon: Users },
    { number: "99.9%", label: "SATISFACTION RATE", icon: Star },
    { number: "24/7", label: "SUPPORT", icon: Shield },
    { number: "100+", label: "PRODUCTS", icon: ShoppingBag },
  ];

  return (
    <section className="py-24 bg-cyan-400 relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_25%,rgba(0,0,0,0.05)_25%,rgba(0,0,0,0.05)_50%,transparent_50%,transparent_75%,rgba(0,0,0,0.05)_75%,rgba(0,0,0,0.05))] bg-[length:60px_60px]" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-7xl font-black text-black mb-4 tracking-tighter">
            PROVEN <span className="text-white">RESULTS</span>
          </h2>
          <div className="w-32 h-2 bg-black mx-auto" />
        </motion.div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
              className="text-center"
            >
              <div className="bg-black border-4 border-white p-8 shadow-[8px_8px_0px_0px_rgba(255,255,255,1)]">
                <stat.icon className="h-12 w-12 mx-auto mb-4 text-yellow-400" />
                <div className="text-5xl md:text-6xl font-black text-white mb-2">
                  {stat.number}
                </div>
                <div className="text-lg font-black text-yellow-400 tracking-wider">
                  {stat.label}
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Testimonials Section
function TestimonialsSection() {
  const testimonials = [
    {
      name: "ALEX THUNDER",
      role: "Style Icon",
      content: "This shop changed my life! The quality is INSANE and the style is UNMATCHED!",
      rating: 5,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alex",
    },
    {
      name: "MAYA STORM",
      role: "Fashion Blogger",
      content: "EXPLOSIVE collection! Every piece is a statement. I'm OBSESSED!",
      rating: 5,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Maya",
    },
    {
      name: "JORDAN BLAZE",
      role: "Trendsetter",
      content: "The BEST shopping experience EVER! Fast shipping, amazing quality, PERFECT!",
      rating: 5,
      image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Jordan",
    },
  ];

  return (
    <section className="py-24 bg-black relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(45deg,transparent_25%,rgba(0,255,255,0.05)_25%,rgba(0,255,255,0.05)_50%,transparent_50%,transparent_75%,rgba(0,255,255,0.05)_75%,rgba(0,255,255,0.05))] bg-[length:60px_60px]" />
      
      <div className="container mx-auto px-4 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter">
            WHAT PEOPLE <span className="text-cyan-400">SAY</span>
          </h2>
          <div className="w-32 h-2 bg-cyan-400 mx-auto" />
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: index * 0.1 }}
            >
              <div className="bg-white border-4 border-cyan-400 rounded-none shadow-[8px_8px_0px_0px_rgba(0,255,255,1)] hover:shadow-[12px_12px_0px_0px_rgba(0,255,255,1)] transition-all h-full p-8">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-16 h-16 border-4 border-black overflow-hidden">
                    <img
                      src={testimonial.image}
                      alt={testimonial.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="text-xl font-black text-black">
                      {testimonial.name}
                    </h3>
                    <p className="text-sm font-bold text-gray-600">
                      {testimonial.role}
                    </p>
                  </div>
                </div>
                <div className="flex gap-1 mb-4">
                  {[...Array(testimonial.rating)].map((_, i) => (
                    <Star
                      key={i}
                      className="h-5 w-5 fill-yellow-400 text-yellow-400"
                    />
                  ))}
                </div>
                <p className="text-gray-700 font-bold text-lg">
                  "{testimonial.content}"
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// Footer
function Footer() {
  return (
    <footer className="bg-black border-t-8 border-yellow-400 py-12">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-black text-yellow-400 mb-4">SHOP REVOLUTION</h3>
            <p className="text-white font-bold">
              Unleashing style. Dominating fashion. Revolutionizing shopping.
            </p>
          </div>
          <div>
            <h4 className="text-lg font-black text-white mb-4 uppercase">Quick Links</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-cyan-400 font-bold hover:text-yellow-400 transition-colors">Shop</a></li>
              <li><a href="#" className="text-cyan-400 font-bold hover:text-yellow-400 transition-colors">About</a></li>
              <li><a href="#" className="text-cyan-400 font-bold hover:text-yellow-400 transition-colors">Contact</a></li>
              <li><a href="#" className="text-cyan-400 font-bold hover:text-yellow-400 transition-colors">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-black text-white mb-4 uppercase">Legal</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-cyan-400 font-bold hover:text-yellow-400 transition-colors">Privacy</a></li>
              <li><a href="#" className="text-cyan-400 font-bold hover:text-yellow-400 transition-colors">Terms</a></li>
              <li><a href="#" className="text-cyan-400 font-bold hover:text-yellow-400 transition-colors">Shipping</a></li>
              <li><a href="#" className="text-cyan-400 font-bold hover:text-yellow-400 transition-colors">Returns</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-black text-white mb-4 uppercase">Follow</h4>
            <div className="flex gap-4">
              <div className="w-12 h-12 bg-yellow-400 border-4 border-white flex items-center justify-center cursor-pointer hover:bg-cyan-400 transition-colors">
                <span className="text-black font-black">F</span>
              </div>
              <div className="w-12 h-12 bg-yellow-400 border-4 border-white flex items-center justify-center cursor-pointer hover:bg-cyan-400 transition-colors">
                <span className="text-black font-black">T</span>
              </div>
              <div className="w-12 h-12 bg-yellow-400 border-4 border-white flex items-center justify-center cursor-pointer hover:bg-cyan-400 transition-colors">
                <span className="text-black font-black">I</span>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t-4 border-yellow-400 pt-8 text-center">
          <p className="text-white font-black text-lg">
            © 2024 SHOP REVOLUTION. ALL RIGHTS RESERVED. STAY BOLD.
          </p>
        </div>
      </div>
    </footer>
  );
}

// Main Component
export default function ShopRevolutionTheme() {
  return (
    <div className="min-h-screen bg-black">
      <HeroSection />
      <FeaturesSection />
      <ProofSection />
      <TestimonialsSection />
      <Footer />
    </div>
  );
}
