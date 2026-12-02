import { z } from 'zod';

export const siteContentSchema = z.object({
  title: z.string().min(1).max(100),
  tagline: z.string().min(1).max(180),
  about: z.string().min(1).max(1200),
  highlights: z.array(z.string().min(1).max(120)).min(3).max(5),
  schedule: z.array(z.object({ label: z.string().min(1).max(80), detail: z.string().min(1).max(180) }).strict()).max(6),
  contactPhone: z.string().max(40).optional(),
  contactEmail: z.string().email().max(254).optional(),
  ctaText: z.string().min(1).max(80),
}).strict();

export type SiteContent = z.infer<typeof siteContentSchema>;

export function safeDefaultContent(prompt: string): SiteContent {
  const description = prompt.trim().replace(/[<>]/g, '').slice(0, 350) || 'A welcoming local business';
  return {
    title: 'Welcome to Your Business',
    tagline: 'Friendly service, made for you',
    about: description,
    highlights: ['Personal attention', 'Clear and simple service', 'Here to help you get started'],
    schedule: [{ label: 'Get in touch', detail: 'Contact us to learn more about availability.' }],
    ctaText: 'Register your interest',
  };
}
