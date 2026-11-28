import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Separator } from './ui/separator';
import { 
  ShoppingBag, 
  Zap, 
  TrendingUp, 
  Shield, 
  Star, 
  Check, 
  ArrowRight,
  Mail,
  Phone,
  MapPin,
  ChevronRight,
  Sparkles,
  Target,
  Users,
  Award,
  ChevronDown
} from 'lucide-react';

function cn(...classes) {
  return classes.filter(Boolean).join(' ');
}

const ShopWebsite = ({ variant = 'neon' }) => {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [openFaqIndex, setOpenFaqIndex] = useState(null);

  const themes = {
    neon: {
      bg: 'bg-black',
      primary: 'bg-[#00ff41]',
      secondary: 'bg-[#ff00ff]',
      accent: 'bg-[#00ffff]',
      text: 'text-[#00ff41]',
      textSecondary: 'text-[#ff00ff]',
      textAccent: 'text-[#00ffff]',
      border: 'border-[#00ff41]',
      glow: 'shadow-[0_0_30px_rgba(0,255,65,0.5)]',
      glowSecondary: 'shadow-[0_0_30px_rgba(255,0,255,0.5)]',
    },
    sunset: {
      bg: 'bg-[#0a0a0a]',
      primary: 'bg-[#ff6b35]',
      secondary: 'bg-[#f7931e]',
      accent: 'bg-[#ffd23f]',
      text: 'text-[#ff6b35]',
      textSecondary: 'text-[#f7931e]',
      textAccent: 'text-[#ffd23f]',
      border: 'border-[#ff6b35]',
      glow: 'shadow-[0_0_30px_rgba(255,107,53,0.5)]',
      glowSecondary: 'shadow-[0_0_30px_rgba(247,147,30,0.5)]',
    },
    cyber: {
      bg: 'bg-[#0d0221]',
      primary: 'bg-[#7209b7]',
      secondary: 'bg-[#f72585]',
      accent: 'bg-[#4cc9f0]',
      text: 'text-[#7209b7]',
      textSecondary: 'text-[#f72585]',
      textAccent: 'text-[#4cc9f0]',
      border: 'border-[#7209b7]',
      glow: 'shadow-[0_0_30px_rgba(114,9,183,0.5)]',
      glowSecondary: 'shadow-[0_0_30px_rgba(247,37,133,0.5)]',
    },
  };

  const theme = themes[variant];

  const features = [
    {
      icon: <Zap className="w-8 h-8" />,
      title: 'Lightning Fast',
      description: 'Optimized checkout process that converts visitors into customers in seconds',
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Boost Sales',
      description: 'Proven strategies that increase your revenue by up to 300%',
    },
    {
      icon: <Shield className="w-8 h-8" />,
      title: 'Secure Payments',
      description: 'Bank-level security with encrypted transactions and fraud protection',
    },
    {
      icon: <Target className="w-8 h-8" />,
      title: 'Smart Analytics',
      description: 'Real-time insights to understand your customers and optimize sales',
    },
  ];

  const testimonials = [
    {
      name: 'Sarah Chen',
      role: 'Fashion Boutique Owner',
      content: 'Sales tripled in the first month. The design is absolutely stunning and customers love it!',
      rating: 5,
    },
    {
      name: 'Marcus Rodriguez',
      role: 'Electronics Store',
      content: 'Best investment ever. The conversion rate went through the roof. Highly recommend!',
      rating: 5,
    },
    {
      name: 'Emily Watson',
      role: 'Jewelry Designer',
      content: 'My customers keep complimenting the website. Sales have never been better!',
      rating: 5,
    },
  ];

  const pricingPlans = [
    {
      name: 'Starter',
      price: '$29',
      period: '/month',
      features: ['Up to 100 products', 'Basic analytics', 'Email support', 'Mobile responsive', 'SSL certificate'],
      popular: false,
    },
    {
      name: 'Pro',
      price: '$79',
      period: '/month',
      features: ['Unlimited products', 'Advanced analytics', 'Priority support', 'Custom domain', 'Marketing tools', 'SEO optimization'],
      popular: true,
    },
    {
      name: 'Enterprise',
      price: '$199',
      period: '/month',
      features: ['Everything in Pro', 'Dedicated manager', '24/7 phone support', 'Custom integrations', 'White label', 'API access'],
      popular: false,
    },
  ];

  const faqs = [
    {
      question: 'How quickly can I set up my store?',
      answer: 'You can have your store up and running in less than 24 hours. Our streamlined setup process makes it incredibly easy.',
    },
    {
      question: 'Do I need technical knowledge?',
      answer: 'Not at all! Our platform is designed for everyone. If you can use social media, you can manage your store.',
    },
    {
      question: 'What payment methods do you support?',
      answer: 'We support all major payment methods including credit cards, PayPal, Apple Pay, Google Pay, and more.',
    },
    {
      question: 'Can I customize the design?',
      answer: 'Absolutely! You have full control over colors, fonts, layouts, and more. Make it truly yours.',
    },
    {
      question: 'Is there a money-back guarantee?',
      answer: 'Yes! We offer a 30-day money-back guarantee. If you\'re not satisfied, we\'ll refund you in full.',
    },
  ];

  const proofStats = [
    { value: '50K+', label: 'Active Stores' },
    { value: '$2.5B+', label: 'Sales Generated' },
    { value: '99.9%', label: 'Uptime' },
    { value: '4.9/5', label: 'Customer Rating' },
  ];

  return (
    <div className={`min-h-screen ${theme.bg} text-white overflow-hidden`}>
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center px-4 py-20">
        <div className="absolute inset-0 overflow-hidden">
          <div className={`absolute top-20 left-10 w-72 h-72 ${theme.primary} opacity-20 blur-[100px] rounded-full`}></div>
          <div className={`absolute bottom-20 right-10 w-96 h-96 ${theme.secondary} opacity-20 blur-[100px] rounded-full`}></div>
          <div className={`absolute top-1/2 left-1/2 w-64 h-64 ${theme.accent} opacity-10 blur-[100px] rounded-full`}></div>
        </div>
        
        <div className="relative z-10 max-w-6xl mx-auto text-center">
          <Badge className={`${theme.primary} text-black mb-6 text-lg px-6 py-2 ${theme.glow}`}>
            <Sparkles className="w-4 h-4 mr-2 inline" />
            #1 E-Commerce Platform
          </Badge>
          
          <h1 className="text-7xl md:text-9xl font-black mb-6 leading-none">
            <span className={theme.text}>SELL</span>
            <br />
            <span className={theme.textSecondary}>MORE</span>
            <br />
            <span className={theme.textAccent}>NOW</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-gray-300 mb-12 max-w-3xl mx-auto font-light">
            Transform your business with a stunning online store that converts visitors into loyal customers
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className={`${theme.primary} text-black hover:opacity-90 text-xl px-12 py-8 font-bold ${theme.glow} transition-all hover:scale-105`}
            >
              START FREE TRIAL
              <ArrowRight className="ml-2 w-6 h-6" />
            </Button>
            <Button 
              size="lg" 
              variant="outline" 
              className={`${theme.border} ${theme.text} border-2 text-xl px-12 py-8 font-bold hover:${theme.primary} hover:text-black transition-all`}
            >
              WATCH DEMO
            </Button>
          </div>
          
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8">
            {proofStats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className={`text-4xl md:text-5xl font-black ${theme.text} mb-2`}>{stat.value}</div>
                <div className="text-gray-400 text-sm uppercase tracking-wider">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-32 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-6xl md:text-7xl font-black mb-6">
              <span className={theme.textSecondary}>FEATURES THAT</span>
              <br />
              <span className={theme.text}>DOMINATE</span>
            </h2>
            <Separator className={`w-32 h-2 ${theme.primary} mx-auto ${theme.glow}`} />
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card 
                key={index} 
                className={`${theme.bg} border-2 ${theme.border} ${theme.glow} hover:scale-105 transition-all duration-300 cursor-pointer`}
              >
                <CardHeader>
                  <div className={`${theme.primary} w-16 h-16 rounded-lg flex items-center justify-center mb-4 ${theme.glow}`}>
                    <div className="text-black">{feature.icon}</div>
                  </div>
                  <CardTitle className={`text-2xl font-black ${theme.text}`}>{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-300">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Proof Section */}
      <section className={`py-32 px-4 relative ${theme.primary} bg-opacity-10`}>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-6xl md:text-7xl font-black mb-6">
              <span className={theme.textAccent}>PROVEN</span>
              <br />
              <span className={theme.textSecondary}>RESULTS</span>
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <Card className={`${theme.bg} border-2 ${theme.border} text-center ${theme.glowSecondary}`}>
              <CardHeader>
                <Award className={`w-16 h-16 ${theme.textAccent} mx-auto mb-4`} />
                <CardTitle className={`text-5xl font-black ${theme.text} mb-2`}>300%</CardTitle>
                <CardDescription className="text-gray-300 text-lg">Average Sales Increase</CardDescription>
              </CardHeader>
            </Card>
            
            <Card className={`${theme.bg} border-2 ${theme.border} text-center ${theme.glowSecondary}`}>
              <CardHeader>
                <Users className={`w-16 h-16 ${theme.textSecondary} mx-auto mb-4`} />
                <CardTitle className={`text-5xl font-black ${theme.text} mb-2`}>50K+</CardTitle>
                <CardDescription className="text-gray-300 text-lg">Happy Merchants</CardDescription>
              </CardHeader>
            </Card>
            
            <Card className={`${theme.bg} border-2 ${theme.border} text-center ${theme.glowSecondary}`}>
              <CardHeader>
                <ShoppingBag className={`w-16 h-16 ${theme.textAccent} mx-auto mb-4`} />
                <CardTitle className={`text-5xl font-black ${theme.text} mb-2`}>$2.5B+</CardTitle>
                <CardDescription className="text-gray-300 text-lg">Total Sales Volume</CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-32 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-6xl md:text-7xl font-black mb-6">
              <span className={theme.text}>WHAT PEOPLE</span>
              <br />
              <span className={theme.textSecondary}>ARE SAYING</span>
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <Card 
                key={index} 
                className={`${theme.bg} border-2 ${theme.border} ${theme.glow} hover:scale-105 transition-all`}
              >
                <CardHeader>
                  <div className="flex mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className={`w-5 h-5 ${theme.textAccent} fill-current`} />
                    ))}
                  </div>
                  <CardDescription className="text-gray-300 text-lg italic">
                    "{testimonial.content}"
                  </CardDescription>
                </CardHeader>
                <CardFooter className="flex flex-col items-start">
                  <p className={`font-bold ${theme.text} text-lg`}>{testimonial.name}</p>
                  <p className="text-gray-400 text-sm">{testimonial.role}</p>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-32 px-4 relative">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-6xl md:text-7xl font-black mb-6">
              <span className={theme.textSecondary}>SIMPLE</span>
              <br />
              <span className={theme.text}>PRICING</span>
            </h2>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <Card 
                key={index} 
                className={`${theme.bg} border-2 ${plan.popular ? theme.border : 'border-gray-700'} ${plan.popular ? theme.glow : ''} hover:scale-105 transition-all relative`}
              >
                {plan.popular && (
                  <Badge className={`${theme.secondary} text-white absolute -top-4 left-1/2 transform -translate-x-1/2 ${theme.glowSecondary}`}>
                    MOST POPULAR
                  </Badge>
                )}
                <CardHeader>
                  <CardTitle className={`text-3xl font-black ${theme.text} mb-4`}>{plan.name}</CardTitle>
                  <div className="flex items-baseline mb-6">
                    <span className={`text-6xl font-black ${theme.textSecondary}`}>{plan.price}</span>
                    <span className="text-gray-400 ml-2">{plan.period}</span>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-4">
                    {plan.features.map((feature, i) => (
                      <li key={i} className="flex items-start">
                        <Check className={`w-5 h-5 ${theme.textAccent} mr-3 mt-1 flex-shrink-0`} />
                        <span className="text-gray-300">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
                <CardFooter>
                  <Button 
                    className={`w-full ${plan.popular ? theme.primary : theme.secondary} text-black font-bold text-lg py-6 hover:opacity-90 transition-all`}
                  >
                    GET STARTED
                    <ChevronRight className="ml-2 w-5 h-5" />
                  </Button>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-32 px-4 relative">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-6xl md:text-7xl font-black mb-6">
              <span className={theme.text}>GOT</span>
              <br />
              <span className={theme.textSecondary}>QUESTIONS?</span>
            </h2>
          </div>
          
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <div 
                key={index} 
                className={`border-2 ${theme.border} rounded-lg px-6 py-4 ${theme.glow} cursor-pointer`}
                onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
              >
                <div className="flex justify-between items-center">
                  <h3 className={`text-xl font-bold ${theme.text}`}>{faq.question}</h3>
                  <ChevronDown 
                    className={`w-5 h-5 ${theme.text} transition-transform ${openFaqIndex === index ? 'rotate-180' : ''}`}
                  />
                </div>
                {openFaqIndex === index && (
                  <p className="text-gray-300 text-lg mt-4">{faq.answer}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="py-32 px-4 relative">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-20">
            <h2 className="text-6xl md:text-7xl font-black mb-6">
              <span className={theme.textAccent}>GET IN</span>
              <br />
              <span className={theme.text}>TOUCH</span>
            </h2>
          </div>
          
          <Card className={`${theme.bg} border-2 ${theme.border} ${theme.glow}`}>
            <CardContent className="pt-6">
              <form className="space-y-6">
                <div>
                  <label className={`block text-sm font-bold ${theme.text} mb-2`}>EMAIL</label>
                  <Input 
                    type="email" 
                    placeholder="your@email.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className={`${theme.bg} border-2 ${theme.border} text-white placeholder:text-gray-500 focus:${theme.glow}`}
                  />
                </div>
                
                <div>
                  <label className={`block text-sm font-bold ${theme.text} mb-2`}>MESSAGE</label>
                  <Textarea 
                    placeholder="Tell us what you need..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={6}
                    className={`${theme.bg} border-2 ${theme.border} text-white placeholder:text-gray-500 focus:${theme.glow}`}
                  />
                </div>
                
                <Button 
                  type="submit" 
                  className={`w-full ${theme.primary} text-black font-bold text-xl py-6 ${theme.glow} hover:opacity-90 transition-all`}
                >
                  SEND MESSAGE
                  <ArrowRight className="ml-2 w-6 h-6" />
                </Button>
              </form>
              
              <div className="grid md:grid-cols-3 gap-6 mt-12">
                <div className="text-center">
                  <Mail className={`w-8 h-8 ${theme.textAccent} mx-auto mb-3`} />
                  <p className="text-gray-300">hello@shop.com</p>
                </div>
                <div className="text-center">
                  <Phone className={`w-8 h-8 ${theme.textSecondary} mx-auto mb-3`} />
                  <p className="text-gray-300">+1 (555) 123-4567</p>
                </div>
                <div className="text-center">
                  <MapPin className={`w-8 h-8 ${theme.text} mx-auto mb-3`} />
                  <p className="text-gray-300">San Francisco, CA</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Footer */}
      <footer className={`${theme.primary} bg-opacity-10 border-t-2 ${theme.border} py-16 px-4`}>
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-12 mb-12">
            <div>
              <h3 className={`text-2xl font-black ${theme.text} mb-4`}>SHOP</h3>
              <p className="text-gray-400">The ultimate e-commerce platform for ambitious entrepreneurs.</p>
            </div>
            
            <div>
              <h4 className={`text-lg font-bold ${theme.textSecondary} mb-4`}>PRODUCT</h4>
              <ul className="space-y-2 text-gray-400">
                <li className="hover:text-white cursor-pointer transition-colors">Features</li>
                <li className="hover:text-white cursor-pointer transition-colors">Pricing</li>
                <li className="hover:text-white cursor-pointer transition-colors">Security</li>
                <li className="hover:text-white cursor-pointer transition-colors">Roadmap</li>
              </ul>
            </div>
            
            <div>
              <h4 className={`text-lg font-bold ${theme.textSecondary} mb-4`}>COMPANY</h4>
              <ul className="space-y-2 text-gray-400">
                <li className="hover:text-white cursor-pointer transition-colors">About</li>
                <li className="hover:text-white cursor-pointer transition-colors">Blog</li>
                <li className="hover:text-white cursor-pointer transition-colors">Careers</li>
                <li className="hover:text-white cursor-pointer transition-colors">Press</li>
              </ul>
            </div>
            
            <div>
              <h4 className={`text-lg font-bold ${theme.textSecondary} mb-4`}>CONNECT</h4>
              <div className="space-y-2">
                <p className="text-gray-400 hover:text-white cursor-pointer transition-colors">Twitter</p>
                <p className="text-gray-400 hover:text-white cursor-pointer transition-colors">LinkedIn</p>
                <p className="text-gray-400 hover:text-white cursor-pointer transition-colors">GitHub</p>
              </div>
            </div>
          </div>
          
          <Separator className="bg-gray-700 mb-8" />
          
          <div className="flex flex-col md:flex-row justify-between items-center text-gray-400 text-sm">
            <p>© 2024 SHOP. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <span className="hover:text-white cursor-pointer transition-colors">Privacy Policy</span>
              <span className="hover:text-white cursor-pointer transition-colors">Terms of Service</span>
              <span className="hover:text-white cursor-pointer transition-colors">Cookie Policy</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default function ShopWebsiteVariantTheme() {
  return (
    <div className="relative">
      <ShopWebsite variant="sunset" />
    </div>
  );
}
