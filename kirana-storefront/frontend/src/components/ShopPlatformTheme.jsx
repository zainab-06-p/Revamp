import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { 
  Zap, 
  Shield, 
  TrendingUp, 
  Check, 
  X, 
  ChevronDown,
  Star,
  ShoppingBag,
  Sparkles,
  Award,
  Users,
  Mail,
  Phone,
  MapPin
} from 'lucide-react';
import { cn } from '../lib/utils';

const ShopPlatformTheme = () => {
  const [openFaq, setOpenFaq] = useState(null);
  const [currentTestimonial, setCurrentTestimonial] = useState(0);

  const pricingTiers = [
    {
      name: "STARTER",
      price: "$29",
      period: "/mo",
      description: "Perfect for small businesses starting their journey",
      features: [
        { text: "Up to 100 products", included: true },
        { text: "Basic analytics", included: true },
        { text: "Email support", included: true },
        { text: "Custom domain", included: false },
        { text: "Priority support", included: false },
      ],
    },
    {
      name: "PRO",
      price: "$79",
      period: "/mo",
      description: "For growing businesses that need more power",
      features: [
        { text: "Unlimited products", included: true },
        { text: "Advanced analytics", included: true },
        { text: "24/7 support", included: true },
        { text: "Custom domain", included: true },
        { text: "Priority support", included: true },
      ],
      highlighted: true,
    },
    {
      name: "ENTERPRISE",
      price: "$199",
      period: "/mo",
      description: "For large-scale operations with custom needs",
      features: [
        { text: "Everything in Pro", included: true },
        { text: "Dedicated account manager", included: true },
        { text: "Custom integrations", included: true },
        { text: "White-label solution", included: true },
        { text: "SLA guarantee", included: true },
      ],
    },
  ];

  const testimonials = [
    {
      text: "This platform transformed our online presence completely. Sales increased by 300% in just 3 months!",
      name: "Sarah Chen",
      role: "Founder, Urban Style",
      image: "https://randomuser.me/api/portraits/women/44.jpg",
    },
    {
      text: "The best e-commerce solution we've used. Intuitive, powerful, and the support team is incredible.",
      name: "Marcus Johnson",
      role: "CEO, Tech Gadgets",
      image: "https://randomuser.me/api/portraits/men/32.jpg",
    },
    {
      text: "We migrated from another platform and couldn't be happier. Everything just works seamlessly.",
      name: "Elena Rodriguez",
      role: "Owner, Artisan Crafts",
      image: "https://randomuser.me/api/portraits/women/68.jpg",
    },
  ];

  const faqs = [
    {
      question: "How quickly can I set up my store?",
      answer: "You can have your store up and running in less than 30 minutes. Our intuitive setup wizard guides you through every step.",
    },
    {
      question: "Can I migrate from another platform?",
      answer: "Absolutely! We offer free migration assistance for all plans. Our team will help transfer your products, customers, and data seamlessly.",
    },
    {
      question: "What payment methods do you support?",
      answer: "We support all major payment gateways including Stripe, PayPal, Square, and over 100 local payment methods worldwide.",
    },
    {
      question: "Is there a transaction fee?",
      answer: "No hidden fees! We don't charge any transaction fees on top of your plan. You only pay your payment processor's standard rates.",
    },
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTestimonial((prev) => (prev + 1) % testimonials.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="w-full bg-[#0a0a0a] text-white overflow-hidden">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden bg-gradient-to-br from-[#ff0080] via-[#7928ca] to-[#0a0a0a]">
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMzLjMxNCAwIDYgMi42ODYgNiA2cy0yLjY4NiA2LTYgNi02LTIuNjg2LTYtNiAyLjY4Ni02IDYtNnoiIHN0cm9rZT0iI2ZmZiIgc3Ryb2tlLW9wYWNpdHk9Ii4xIi8+PC9nPjwvc3ZnPg==')] opacity-20"></div>
        
        <motion.div 
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="relative z-10 max-w-6xl mx-auto px-6 text-center"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring" }}
            className="inline-block mb-6"
          >
            <Badge className="bg-white/20 text-white border-white/30 px-6 py-2 text-lg backdrop-blur-sm">
              <Sparkles className="w-4 h-4 mr-2" />
              Launch Your Store Today
            </Badge>
          </motion.div>
          
          <h1 className="text-7xl md:text-8xl font-black mb-6 tracking-tighter">
            SELL
            <span className="block text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-pink-500">
              ANYTHING
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl mb-12 text-white/80 max-w-3xl mx-auto font-light">
            The most powerful e-commerce platform built for modern entrepreneurs. 
            Start selling in minutes, scale to millions.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" className="bg-white text-black hover:bg-gray-200 text-lg px-8 py-6 font-bold">
              Start Free Trial
              <Zap className="ml-2 w-5 h-5" />
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white/10 text-lg px-8 py-6">
              Watch Demo
            </Button>
          </div>

          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="mt-16 flex flex-col sm:flex-row justify-center gap-8 text-sm flex-wrap"
          >
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-400" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-400" />
              <span>14-day free trial</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-5 h-5 text-green-400" />
              <span>Cancel anytime</span>
            </div>
          </motion.div>
        </motion.div>

        <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-[#0a0a0a] to-transparent"></div>
      </section>

      {/* Proof Section */}
      <section className="py-20 bg-[#0a0a0a] border-y border-white/10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-12 text-center">
            <div>
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-500 mb-2">
                50K+
              </div>
              <div className="text-white/60">Active Stores</div>
            </div>
            <div>
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500 mb-2">
                $2B+
              </div>
              <div className="text-white/60">Sales Processed</div>
            </div>
            <div>
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-500 mb-2">
                99.9%
              </div>
              <div className="text-white/60">Uptime</div>
            </div>
            <div>
              <div className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-500 to-green-500 mb-2">
                4.9★
              </div>
              <div className="text-white/60">Customer Rating</div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 bg-gradient-to-b from-[#0a0a0a] to-[#1a0a2e]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-20">
            <Badge className="bg-purple-500/20 text-purple-300 border-purple-500/30 mb-6">
              FEATURES
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black mb-6">
              Everything You Need
            </h2>
            <p className="text-xl text-white/60 max-w-2xl mx-auto">
              Built-in tools to help you sell more, manage less, and grow faster
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: <Zap className="w-8 h-8" />,
                title: "Lightning Fast",
                description: "Optimized for speed with sub-second page loads and instant checkout",
                color: "from-yellow-500 to-orange-500"
              },
              {
                icon: <Shield className="w-8 h-8" />,
                title: "Bank-Level Security",
                description: "PCI DSS compliant with SSL encryption and fraud protection",
                color: "from-blue-500 to-cyan-500"
              },
              {
                icon: <TrendingUp className="w-8 h-8" />,
                title: "Growth Analytics",
                description: "Real-time insights and AI-powered recommendations to boost sales",
                color: "from-pink-500 to-purple-500"
              },
              {
                icon: <ShoppingBag className="w-8 h-8" />,
                title: "Unlimited Products",
                description: "Sell as many products as you want with no restrictions",
                color: "from-green-500 to-emerald-500"
              },
              {
                icon: <Users className="w-8 h-8" />,
                title: "Customer Management",
                description: "Built-in CRM to track and engage with your customers",
                color: "from-red-500 to-pink-500"
              },
              {
                icon: <Award className="w-8 h-8" />,
                title: "24/7 Support",
                description: "Expert support team available around the clock",
                color: "from-purple-500 to-indigo-500"
              },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="bg-white/5 border-white/10 backdrop-blur-sm hover:bg-white/10 transition-all duration-300 h-full">
                  <CardHeader>
                    <div className={cn(
                      "w-16 h-16 rounded-2xl bg-gradient-to-br flex items-center justify-center mb-4",
                      feature.color
                    )}>
                      {feature.icon}
                    </div>
                    <CardTitle className="text-2xl text-white">{feature.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-white/60">{feature.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-32 bg-[#0a0a0a] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 via-transparent to-purple-500/10"></div>
        
        <div className="max-w-7xl mx-auto px-6 relative z-10">
          <div className="text-center mb-20">
            <Badge className="bg-pink-500/20 text-pink-300 border-pink-500/30 mb-6">
              PRICING
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black mb-6">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-white/60">
              Choose the plan that fits your business
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {pricingTiers.map((tier, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: tier.highlighted ? 1.05 : 1 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className={cn(
                  "relative h-full",
                  tier.highlighted 
                    ? "bg-gradient-to-br from-pink-500/20 to-purple-500/20 border-pink-500/50 shadow-2xl shadow-pink-500/20" 
                    : "bg-white/5 border-white/10"
                )}>
                  {tier.highlighted && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <Badge className="bg-gradient-to-r from-pink-500 to-purple-500 text-white border-0">
                        MOST POPULAR
                      </Badge>
                    </div>
                  )}
                  
                  <CardHeader className="text-center pb-8 pt-12">
                    <div className="text-sm font-bold text-white/60 tracking-widest mb-4">
                      {tier.name}
                    </div>
                    <CardTitle className="mb-6">
                      <div className="flex items-baseline justify-center">
                        <span className="text-6xl font-black text-white">{tier.price}</span>
                        <span className="text-xl text-white/60 ml-2">{tier.period}</span>
                      </div>
                    </CardTitle>
                    <CardDescription className="text-white/60 text-base">
                      {tier.description}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="space-y-4">
                    {tier.features.map((feature, featureIndex) => (
                      <div key={featureIndex} className="flex items-start gap-3">
                        {feature.included ? (
                          <Check className="w-5 h-5 text-green-400 flex-shrink-0 mt-0.5" />
                        ) : (
                          <X className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                        )}
                        <span className="text-white/80">{feature.text}</span>
                      </div>
                    ))}
                  </CardContent>

                  <CardFooter>
                    <Button 
                      className={cn(
                        "w-full py-6 text-lg font-bold",
                        tier.highlighted
                          ? "bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600"
                          : "bg-white/10 hover:bg-white/20 text-white"
                      )}
                    >
                      Get Started
                    </Button>
                  </CardFooter>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-32 bg-gradient-to-b from-[#0a0a0a] to-[#1a0a2e]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-20">
            <Badge className="bg-yellow-500/20 text-yellow-300 border-yellow-500/30 mb-6">
              TESTIMONIALS
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black mb-6">
              Loved by Thousands
            </h2>
          </div>

          <div className="relative">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentTestimonial}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ duration: 0.5 }}
              >
                <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
                  <CardContent className="p-12 text-center">
                    <div className="flex justify-center mb-6">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-6 h-6 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <p className="text-2xl text-white/90 mb-8 italic">
                      "{testimonials[currentTestimonial].text}"
                    </p>
                    <div className="flex items-center justify-center gap-4">
                      <img
                        src={testimonials[currentTestimonial].image}
                        alt={testimonials[currentTestimonial].name}
                        className="w-16 h-16 rounded-full"
                      />
                      <div className="text-left">
                        <div className="font-bold text-white">
                          {testimonials[currentTestimonial].name}
                        </div>
                        <div className="text-white/60">
                          {testimonials[currentTestimonial].role}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </AnimatePresence>

            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  onClick={() => setCurrentTestimonial(index)}
                  className={cn(
                    "w-3 h-3 rounded-full transition-all",
                    index === currentTestimonial
                      ? "bg-pink-500 w-8"
                      : "bg-white/20 hover:bg-white/40"
                  )}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 bg-[#0a0a0a]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-20">
            <Badge className="bg-blue-500/20 text-blue-300 border-blue-500/30 mb-6">
              FAQ
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black mb-6">
              Got Questions?
            </h2>
            <p className="text-xl text-white/60">
              We've got answers
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <Card className="bg-white/5 border-white/10 backdrop-blur-sm overflow-hidden">
                  <button
                    onClick={() => setOpenFaq(openFaq === index ? null : index)}
                    className="w-full text-left p-6 flex items-center justify-between hover:bg-white/5 transition-colors"
                  >
                    <span className="text-xl font-bold text-white">{faq.question}</span>
                    <ChevronDown
                      className={cn(
                        "w-6 h-6 text-white/60 transition-transform",
                        openFaq === index && "rotate-180"
                      )}
                    />
                  </button>
                  <AnimatePresence>
                    {openFaq === index && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                      >
                        <div className="px-6 pb-6 text-white/60">
                          {faq.answer}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-32 bg-gradient-to-b from-[#0a0a0a] to-[#1a0a2e]">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-20">
            <Badge className="bg-green-500/20 text-green-300 border-green-500/30 mb-6">
              CONTACT
            </Badge>
            <h2 className="text-5xl md:text-7xl font-black mb-6">
              Let's Talk
            </h2>
            <p className="text-xl text-white/60">
              Get in touch with our team
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-8">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-pink-500 to-purple-500 flex items-center justify-center flex-shrink-0">
                  <Mail className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-white mb-1">Email</div>
                  <div className="text-white/60">hello@shopplatform.com</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center flex-shrink-0">
                  <Phone className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-white mb-1">Phone</div>
                  <div className="text-white/60">+1 (555) 123-4567</div>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-emerald-500 flex items-center justify-center flex-shrink-0">
                  <MapPin className="w-6 h-6" />
                </div>
                <div>
                  <div className="font-bold text-white mb-1">Address</div>
                  <div className="text-white/60">123 Commerce Street, San Francisco, CA 94102</div>
                </div>
              </div>
            </div>

            <Card className="bg-white/5 border-white/10 backdrop-blur-sm">
              <CardContent className="p-8 space-y-6">
                <div>
                  <label className="block text-white mb-2 font-medium">Name</label>
                  <Input 
                    placeholder="Your name" 
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
                <div>
                  <label className="block text-white mb-2 font-medium">Email</label>
                  <Input 
                    type="email" 
                    placeholder="your@email.com" 
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
                <div>
                  <label className="block text-white mb-2 font-medium">Message</label>
                  <Textarea 
                    placeholder="Tell us about your project" 
                    rows={4}
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/40"
                  />
                </div>
                <Button className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 py-6 text-lg font-bold">
                  Send Message
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 bg-[#0a0a0a] border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <div className="text-2xl font-black mb-4 bg-gradient-to-r from-pink-500 to-purple-500 bg-clip-text text-transparent">
                SHOP PLATFORM
              </div>
              <p className="text-white/60">
                The ultimate e-commerce platform for modern businesses.
              </p>
            </div>
            <div>
              <div className="font-bold text-white mb-4">Product</div>
              <div className="space-y-2 text-white/60">
                <div>Features</div>
                <div>Pricing</div>
                <div>Security</div>
                <div>Roadmap</div>
              </div>
            </div>
            <div>
              <div className="font-bold text-white mb-4">Company</div>
              <div className="space-y-2 text-white/60">
                <div>About</div>
                <div>Blog</div>
                <div>Careers</div>
                <div>Press</div>
              </div>
            </div>
            <div>
              <div className="font-bold text-white mb-4">Legal</div>
              <div className="space-y-2 text-white/60">
                <div>Privacy</div>
                <div>Terms</div>
                <div>Cookie Policy</div>
                <div>Licenses</div>
              </div>
            </div>
          </div>
          <div className="pt-8 border-t border-white/10 text-center text-white/40">
            © 2024 ShopPlatform. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default ShopPlatformTheme;
