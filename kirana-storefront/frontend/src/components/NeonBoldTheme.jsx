import React, { useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader } from './ui/card';
import { 
  Check, 
  Zap, 
  Shield, 
  TrendingUp, 
  Star, 
  Mail, 
  Phone, 
  MapPin,
  ChevronDown,
  Menu,
  X
} from 'lucide-react';

// Utility function
function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

const HeroSection = ({ className }) => {
  const { scrollY } = useScroll();
  const opacity = useTransform(scrollY, [0, 400], [1, 0]);
  const scale = useTransform(scrollY, [0, 400], [1, 0.95]);

  return (
    <motion.section
      className={cn(
        "relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#FF00FF] via-[#00FFFF] to-[#FFFF00]",
        className
      )}
      style={{ opacity, scale }}
    >
      <div className="absolute inset-0 bg-black/20" />
      
      {/* Geometric shapes */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-[#FF00FF] rotate-45 opacity-30" />
      <div className="absolute bottom-40 right-20 w-48 h-48 bg-[#00FFFF] rounded-full opacity-20" />
      <div className="absolute top-1/2 left-1/4 w-24 h-24 bg-[#FFFF00] opacity-25" />
      
      <div className="relative z-10 text-center px-6 max-w-5xl">
        <motion.h1
          className="text-6xl md:text-8xl font-black mb-6 text-white drop-shadow-2xl"
          initial={{ y: 50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8 }}
        >
          SHOP THE FUTURE
        </motion.h1>
        
        <motion.p
          className="text-xl md:text-3xl mb-8 text-white font-bold"
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.2 }}
        >
          Bold. Raw. Unstoppable.
        </motion.p>
        
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
        >
          <Button
            size="lg"
            className="bg-black text-white hover:bg-white hover:text-black text-xl px-12 py-8 rounded-none border-4 border-white font-black"
          >
            START NOW
          </Button>
        </motion.div>
      </div>
    </motion.section>
  );
};

const FeaturesSection = () => {
  const features = [
    {
      icon: <Zap className="w-12 h-12" />,
      title: "LIGHTNING FAST",
      description: "Experience speed like never before",
      color: "from-[#FF00FF] to-[#FF0080]"
    },
    {
      icon: <Shield className="w-12 h-12" />,
      title: "ULTRA SECURE",
      description: "Your data is protected 24/7",
      color: "from-[#00FFFF] to-[#0080FF]"
    },
    {
      icon: <TrendingUp className="w-12 h-12" />,
      title: "BOOST SALES",
      description: "Increase revenue by 300%",
      color: "from-[#FFFF00] to-[#FF8000]"
    }
  ];

  return (
    <section className="py-24 bg-black relative overflow-hidden">
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#FF00FF_1px,transparent_1px),linear-gradient(to_bottom,#00FFFF_1px,transparent_1px)] bg-[size:100px_100px] opacity-10" />
      
      <div className="container mx-auto px-6 relative z-10">
        <h2 className="text-5xl md:text-7xl font-black text-center mb-16 text-white">
          FEATURES
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              viewport={{ once: true }}
            >
              <Card className={cn(
                "bg-gradient-to-br p-8 border-4 border-white rounded-none h-full",
                feature.color
              )}>
                <CardHeader className="text-white">
                  <div className="mb-4">{feature.icon}</div>
                  <h3 className="text-3xl font-black mb-2">{feature.title}</h3>
                </CardHeader>
                <CardContent>
                  <p className="text-white text-lg font-bold">{feature.description}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const TestimonialsSection = () => {
  const testimonials = [
    {
      name: "ALEX K.",
      rating: 5,
      text: "This changed my business completely. Sales went through the roof!",
      color: "bg-[#FF00FF]"
    },
    {
      name: "SARAH M.",
      rating: 5,
      text: "Absolutely incredible. The best investment I've ever made.",
      color: "bg-[#00FFFF]"
    },
    {
      name: "MIKE R.",
      rating: 5,
      text: "Revolutionary platform. My customers love it!",
      color: "bg-[#FFFF00]"
    }
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-[#00FFFF] via-[#FFFF00] to-[#FF00FF]">
      <div className="container mx-auto px-6">
        <h2 className="text-5xl md:text-7xl font-black text-center mb-16 text-black">
          TESTIMONIALS
        </h2>
        
        <div className="grid md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              viewport={{ once: true }}
            >
              <Card className={cn(
                "p-8 border-4 border-black rounded-none",
                testimonial.color
              )}>
                <CardContent className="pt-6">
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-6 h-6 fill-black text-black" />
                    ))}
                  </div>
                  <p className="text-black text-xl font-bold mb-4">"{testimonial.text}"</p>
                  <p className="text-black font-black text-lg">- {testimonial.name}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const PricingSection = () => {
  const [isYearly, setIsYearly] = useState(false);
  
  const plans = [
    {
      name: "STARTER",
      price: isYearly ? 99 : 12,
      features: ["5 Products", "Basic Support", "Analytics"],
      color: "from-[#FF00FF] to-[#FF0080]",
      popular: false
    },
    {
      name: "PRO",
      price: isYearly ? 299 : 39,
      features: ["Unlimited Products", "Priority Support", "Advanced Analytics", "Custom Domain"],
      color: "from-[#00FFFF] to-[#0080FF]",
      popular: true
    },
    {
      name: "ENTERPRISE",
      price: isYearly ? 999 : 99,
      features: ["Everything in Pro", "Dedicated Manager", "White Label", "API Access"],
      color: "from-[#FFFF00] to-[#FF8000]",
      popular: false
    }
  ];

  return (
    <section className="py-24 bg-black relative overflow-hidden">
      <div className="absolute top-0 left-0 w-96 h-96 bg-[#FF00FF] rounded-full blur-3xl opacity-20" />
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-[#00FFFF] rounded-full blur-3xl opacity-20" />
      
      <div className="container mx-auto px-6 relative z-10">
        <h2 className="text-5xl md:text-7xl font-black text-center mb-8 text-white">
          PRICING
        </h2>
        
        <div className="flex justify-center mb-12">
          <div className="bg-white p-2 rounded-none border-4 border-white">
            <button
              onClick={() => setIsYearly(false)}
              className={cn(
                "px-8 py-3 font-black text-lg",
                !isYearly ? "bg-black text-white" : "bg-white text-black"
              )}
            >
              MONTHLY
            </button>
            <button
              onClick={() => setIsYearly(true)}
              className={cn(
                "px-8 py-3 font-black text-lg",
                isYearly ? "bg-black text-white" : "bg-white text-black"
              )}
            >
              YEARLY
            </button>
          </div>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          {plans.map((plan, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, y: 50 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: index * 0.2 }}
              viewport={{ once: true }}
              className={cn(plan.popular && "md:scale-110")}
            >
              <Card className={cn(
                "bg-gradient-to-br p-8 border-4 border-white rounded-none relative",
                plan.color
              )}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-black text-white px-6 py-2 font-black border-4 border-white">
                    POPULAR
                  </div>
                )}
                <CardHeader>
                  <h3 className="text-3xl font-black text-white mb-4">{plan.name}</h3>
                  <div className="text-5xl font-black text-white mb-6">
                    ${plan.price}
                    <span className="text-xl">/{isYearly ? "year" : "mo"}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4 mb-8">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-center text-white font-bold text-lg">
                        <Check className="w-6 h-6 mr-3" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full bg-black text-white hover:bg-white hover:text-black border-4 border-white rounded-none py-6 text-xl font-black">
                    GET STARTED
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ProofSection = () => {
  const stats = [
    { number: "10K+", label: "CUSTOMERS" },
    { number: "99%", label: "SATISFACTION" },
    { number: "24/7", label: "SUPPORT" },
    { number: "300%", label: "ROI" }
  ];

  return (
    <section className="py-24 bg-gradient-to-br from-[#FF00FF] via-[#00FFFF] to-[#FFFF00]">
      <div className="container mx-auto px-6">
        <h2 className="text-5xl md:text-7xl font-black text-center mb-16 text-black">
          PROOF
        </h2>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((stat, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, scale: 0.5 }}
              whileInView={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
              className="text-center"
            >
              <div className="text-6xl md:text-8xl font-black text-black mb-4">
                {stat.number}
              </div>
              <div className="text-2xl font-black text-black">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const FAQSection = () => {
  const [openIndex, setOpenIndex] = useState(null);
  
  const faqs = [
    {
      question: "HOW DOES IT WORK?",
      answer: "It's simple. Sign up, set up your shop, and start selling immediately."
    },
    {
      question: "IS IT SECURE?",
      answer: "Absolutely. We use military-grade encryption to protect your data."
    },
    {
      question: "CAN I CANCEL ANYTIME?",
      answer: "Yes! No contracts, no commitments. Cancel whenever you want."
    },
    {
      question: "DO YOU OFFER SUPPORT?",
      answer: "24/7 support via chat, email, and phone. We're always here for you."
    }
  ];

  return (
    <section className="py-24 bg-black">
      <div className="container mx-auto px-6 max-w-4xl">
        <h2 className="text-5xl md:text-7xl font-black text-center mb-16 text-white">
          FAQ
        </h2>
        
        <div className="space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -50 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
              viewport={{ once: true }}
            >
              <div
                className="bg-white border-4 border-white p-6 cursor-pointer"
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
              >
                <div className="flex justify-between items-center">
                  <h3 className="text-2xl font-black text-black">{faq.question}</h3>
                  <ChevronDown
                    className={cn(
                      "w-8 h-8 text-black transition-transform",
                      openIndex === index && "rotate-180"
                    )}
                  />
                </div>
                {openIndex === index && (
                  <motion.p
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-4 text-lg font-bold text-black"
                  >
                    {faq.answer}
                  </motion.p>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

const ContactSection = () => {
  return (
    <section className="py-24 bg-gradient-to-br from-[#00FFFF] via-[#FFFF00] to-[#FF00FF]">
      <div className="container mx-auto px-6 max-w-4xl">
        <h2 className="text-5xl md:text-7xl font-black text-center mb-16 text-black">
          CONTACT
        </h2>
        
        <div className="grid md:grid-cols-2 gap-8">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <Card className="bg-black border-4 border-black p-8 rounded-none">
              <CardContent className="space-y-6 pt-6">
                <div className="flex items-center space-x-4">
                  <Mail className="w-8 h-8 text-white" />
                  <span className="text-white font-black text-xl">hello@shop.com</span>
                </div>
                <div className="flex items-center space-x-4">
                  <Phone className="w-8 h-8 text-white" />
                  <span className="text-white font-black text-xl">+1 (555) 123-4567</span>
                </div>
                <div className="flex items-center space-x-4">
                  <MapPin className="w-8 h-8 text-white" />
                  <span className="text-white font-black text-xl">123 Future St, NYC</span>
                </div>
              </CardContent>
            </Card>
          </motion.div>
          
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5 }}
            viewport={{ once: true }}
          >
            <Card className="bg-white border-4 border-black p-8 rounded-none">
              <CardContent className="space-y-4 pt-6">
                <input
                  type="text"
                  placeholder="NAME"
                  className="w-full p-4 border-4 border-black rounded-none font-black text-lg"
                />
                <input
                  type="email"
                  placeholder="EMAIL"
                  className="w-full p-4 border-4 border-black rounded-none font-black text-lg"
                />
                <textarea
                  placeholder="MESSAGE"
                  rows={4}
                  className="w-full p-4 border-4 border-black rounded-none font-black text-lg"
                />
                <Button className="w-full bg-black text-white hover:bg-[#FF00FF] border-4 border-black rounded-none py-6 text-xl font-black">
                  SEND
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

const Footer = () => {
  return (
    <footer className="py-12 bg-black border-t-8 border-white">
      <div className="container mx-auto px-6">
        <div className="grid md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-2xl font-black text-white mb-4">SHOP</h3>
            <p className="text-white font-bold">The future of e-commerce</p>
          </div>
          <div>
            <h4 className="text-xl font-black text-white mb-4">PRODUCT</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-white font-bold hover:text-[#FF00FF]">Features</a></li>
              <li><a href="#" className="text-white font-bold hover:text-[#FF00FF]">Pricing</a></li>
              <li><a href="#" className="text-white font-bold hover:text-[#FF00FF]">FAQ</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xl font-black text-white mb-4">COMPANY</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-white font-bold hover:text-[#00FFFF]">About</a></li>
              <li><a href="#" className="text-white font-bold hover:text-[#00FFFF]">Blog</a></li>
              <li><a href="#" className="text-white font-bold hover:text-[#00FFFF]">Careers</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-xl font-black text-white mb-4">LEGAL</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-white font-bold hover:text-[#FFFF00]">Privacy</a></li>
              <li><a href="#" className="text-white font-bold hover:text-[#FFFF00]">Terms</a></li>
              <li><a href="#" className="text-white font-bold hover:text-[#FFFF00]">Security</a></li>
            </ul>
          </div>
        </div>
        <div className="text-center pt-8 border-t-4 border-white">
          <p className="text-white font-black text-lg">© 2024 SHOP. ALL RIGHTS RESERVED.</p>
        </div>
      </div>
    </footer>
  );
};

const NeonBoldTheme = () => {
  return (
    <div className="min-h-screen bg-black">
      <HeroSection />
      <FeaturesSection />
      <ProofSection />
      <TestimonialsSection />
      <PricingSection />
      <FAQSection />
      <ContactSection />
      <Footer />
    </div>
  );
};

export default NeonBoldTheme;
