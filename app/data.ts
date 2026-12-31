export const site = {
  domain: 'OutsourcedHelpdeskServices.com',
  slug: 'outsourcedhelpdeskservices',
  brand: 'Outsourced Helpdesk Services',
  primary: 'outsourced helpdesk services',
  audience: 'companies that need tier 1 help desk, ticket triage, and user support',
  angle: 'ticket ownership, escalation rules, knowledge base upkeep, and quality review',
  style: 'Helpdesk ticket UI',
  dark: '#041014',
  color: '#2dd4bf',
  accent: '#f59e0b',
  heroImage: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80',
  serviceImage: 'https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1200&q=80',
  alt: 'help desk support specialist managing tickets',
  badge: 'Ticket ops',
} as const;

export const services = [
  { slug: "level-one-ticket-triage", title: "Level One Ticket Triage", desc: "Filipino helpdesk specialists can handle level one ticket triage with documented workflows, approval limits, and owner review." },
  { slug: "email-helpdesk-support", title: "Email Helpdesk Support", desc: "Filipino helpdesk specialists can handle email helpdesk support with documented workflows, approval limits, and owner review." },
  { slug: "chat-helpdesk-support", title: "Chat Helpdesk Support", desc: "Filipino helpdesk specialists can handle chat helpdesk support with documented workflows, approval limits, and owner review." },
  { slug: "account-access-support", title: "Account Access Support", desc: "Filipino helpdesk specialists can handle account access support with documented workflows, approval limits, and owner review." },
  { slug: "password-reset-coordination", title: "Password Reset Coordination", desc: "Filipino helpdesk specialists can handle password reset coordination with documented workflows, approval limits, and owner review." },
  { slug: "saas-user-support", title: "SaaS User Support", desc: "Filipino helpdesk specialists can handle saas user support with documented workflows, approval limits, and owner review." },
  { slug: "ecommerce-customer-helpdesk", title: "Ecommerce Customer Helpdesk", desc: "Filipino helpdesk specialists can handle ecommerce customer helpdesk with documented workflows, approval limits, and owner review." },
  { slug: "knowledge-base-maintenance", title: "Knowledge Base Maintenance", desc: "Filipino helpdesk specialists can handle knowledge base maintenance with documented workflows, approval limits, and owner review." },
  { slug: "ticket-escalation-coordination", title: "Ticket Escalation Coordination", desc: "Filipino helpdesk specialists can handle ticket escalation coordination with documented workflows, approval limits, and owner review." },
  { slug: "bug-report-documentation", title: "Bug Report Documentation", desc: "Filipino helpdesk specialists can handle bug report documentation with documented workflows, approval limits, and owner review." },
  { slug: "helpdesk-quality-review", title: "Helpdesk Quality Review", desc: "Filipino helpdesk specialists can handle helpdesk quality review with documented workflows, approval limits, and owner review." },
  { slug: "support-queue-reporting", title: "Support Queue Reporting", desc: "Filipino helpdesk specialists can handle support queue reporting with documented workflows, approval limits, and owner review." },
] as const;

import { december15BlogArticles } from './dec15-batch';
import { december16BlogArticles } from './dec16-batch';
import { december17BlogArticles } from './dec17-batch';
import { december21BlogArticles } from './dec21-batch';
import { december29BlogArticles } from './dec29-batch';
import { december30BlogArticles } from './dec30-batch';
import { december31BlogArticles } from './dec31-batch';

type HelpdeskBlogPost = { slug: string; title: string; metaTitle?: string; excerpt: string; minutes: number; heroImage?: string; published?: string; updated?: string; body?: readonly string[]; sources?: readonly { name: string; url: string }[]; cta?: { href: string; label: string }; sheet?: boolean; contextualLink?: { after: number; lead: string; href: string; label: string } };
export const blogPosts: HelpdeskBlogPost[] = [...(december31BlogArticles as unknown as HelpdeskBlogPost[]), ...(december30BlogArticles as unknown as HelpdeskBlogPost[]), ...(december29BlogArticles as unknown as HelpdeskBlogPost[]), ...(december21BlogArticles as unknown as HelpdeskBlogPost[]), ...(december17BlogArticles as unknown as HelpdeskBlogPost[]), ...(december16BlogArticles as unknown as HelpdeskBlogPost[]), ...(december15BlogArticles as unknown as HelpdeskBlogPost[])];

export const blogDetails = {};

export const helpdeskOffer = {
  included: [
    'ticket scope built from the requests your team handles now',
    'coverage plan based on channels, hours, volume, and manager overlap',
    'access and approval limits for sensitive customer work',
    'first-week review plan for answers, notes, and escalations',
  ],
} as const;

export const leadQuestions = [
  'Which ticket types take the most time now?',
  'Which channels and hours need coverage?',
  'What tools would the support team need to use?',
  'Which requests must always go to a manager?',
  'Who will review ticket quality during the first week?',
] as const;

export const helpdeskFitNote = 'The right setup depends on your ticket types, hours, tools, access rules, and available managers. Share those details so the first plan fits the queue you have.';

type ResearchSource = { name: string; url: string; note: string };

type ResearchPost = { slug: string; title: string; excerpt: string; published: string; updated?: string; sourceDate?: string; hero?: string; keyStats: Array<{ value: string; label: string }>; body: string[]; sources: ResearchSource[]; related: string[]; serviceHandoff?: { heading: string; body: string[]; href: string; label: string } };

export const researchPosts: ResearchPost[] = [];
