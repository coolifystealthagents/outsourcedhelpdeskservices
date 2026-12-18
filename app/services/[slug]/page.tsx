import ScopeExample from "../ScopeExample";
import editorialData from "../editorial-content.json";
import serviceReviews from "../service-reviews.json";
import Image from "next/image";
import { briefContent } from "../brief-content";
import { publishedServiceMetadata, publishedServiceSlugs, serviceBriefs } from "../published-service-data";
import refreshContent from '../../_refresh/content.json';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Header, Footer, JsonLd } from '../../components';
import { services, site } from '../../data';
import { serviceContent, type ServiceContent } from './service-content';
import './service-detail.css';

const base = `https://${String(site.domain).toLowerCase()}`;
const images: Record<string, string> = {
  'level-one-ticket-triage': '/blog-thumbnails/help-desk-support-portal-routing.svg',
  'email-helpdesk-support': '/blog-thumbnails/help-desk-email-triage-rules.svg',
  'chat-helpdesk-support': '/blog-thumbnails/help-desk-chat-support-boundaries.svg',
  'account-access-support': '/blog-thumbnails/help-desk-account-access-escalation.svg',
  'password-reset-coordination': '/blog-thumbnails/helpdesk-passwordless-enrollment-recovery-oct13.svg',
  'saas-user-support': '/blog-thumbnails/help-desk-saas-onboarding-support.svg',
  'ecommerce-customer-helpdesk': '/blog-thumbnails/help-desk-ecommerce-order-support.svg',
  'knowledge-base-maintenance': '/blog-thumbnails/help-desk-knowledge-article-brief.svg',
  'ticket-escalation-coordination': '/blog-thumbnails/help-desk-escalation-owner-map.svg',
  'bug-report-documentation': '/blog-thumbnails/help-desk-bug-reproduction-checklist.svg',
  'helpdesk-quality-review': '/blog-thumbnails/help-desk-quality-scorecard-design.svg',
  'support-queue-reporting': '/blog-thumbnails/help-desk-queue-dashboard-routine.svg',
};

export function generateStaticParams() {
  return [...new Set([...services.map(service => service.slug), ...publishedServiceSlugs])].map(slug => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const brief = serviceBriefs[slug];
  if (brief) return publishedServiceMetadata(brief, slug);
  const service = services.find((item) => item.slug === slug);
  if (!service) return { title: 'Service not found' };
  const photo = refreshContent.services.find((item) => item.slug === slug);
  return {
    title: service.title,
    description: photo?.summary || service.desc,
    alternates: { canonical: `/services/${service.slug}` },
    openGraph: { images: [{ url: photo?.image || images[service.slug], alt: photo?.imageAlt || service.title }] },
  };
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const brief = serviceBriefs[slug];
  const mapped = brief && !brief.existing ? briefContent(slug, brief) : undefined;
  const published = mapped ? brief : undefined;
  const relatedSlugs = services.filter((item) => item.slug !== slug).slice(0, 3).map(({ slug }) => slug);

  const service = published ?? services.find((item) => item.slug === slug);
  const content: ServiceContent | undefined = published && mapped ? {
    audience: published.intro,
    problem: published.description,
    scope: mapped.scope,
    inputs: [{ title: "A representative work sample", body: published.start }],
    workflow: mapped.steps,
    deliverables: [published.deliverable],
    boundaries: published.owner,
    quality: ["Agree on source guidance and the acceptance criteria before expanding queue coverage."],
    examples: mapped.examples.map(({ title, situation, approach }) => ({ title, body: approach ? `${situation} ${approach}` : situation })),
    faqs: mapped.faqs.map(({ question, answer }) => [question, answer]),
    decision: published.start,
    related: relatedSlugs,
  } : serviceContent[slug];
  const photo = published ? { image: published.photo, imageAlt: published.alt, summary: published.deliverable }
    : refreshContent.services.find((item) => item.slug === slug);
  if (!service || !content || !photo) notFound();

  const editorial = editorialData[slug as keyof typeof editorialData];
  if (!editorial) notFound();
  const existingBrief = brief?.existing ? brief : undefined;
  const existingMapped = existingBrief ? briefContent(slug, existingBrief) : undefined;
  const review = serviceReviews[slug as keyof typeof serviceReviews];
  const additionalExample = !mapped && !existingMapped && review ? {
    title: 'Review a routine exception',
    body: `${review.scenario} Review packet: ${review.evidence}. Before closing the item: ${review.check}.`,
  } : undefined;
  const scenarios = [
    ...content.examples,
    ...(existingMapped?.examples.map(({title, situation, approach}) => ({ title, body: approach ? `${situation} ${approach}` : situation })) ?? []),
    ...(additionalExample ? [additionalExample] : []),
  ];
  const faqEntries: [string, string][] = [
    ...content.faqs,
    ...(existingMapped?.faqs.map(({ question, answer }): [string, string] => [question, answer]) ?? []),
    ...(!mapped && !existingMapped && review ? [['Who reviews this exception?', `${review.owner}. Keep the item open with source references and the next action until the owner confirms the outcome.`] as [string, string]] : []),
    editorial.faq as [string, string],
  ];
  const faqs = [...new Map(faqEntries.map(([question, answer]) => [question, answer])).entries()];
  const related = content.related.map((relatedSlug) => services.find(item => item.slug === relatedSlug)).filter((item): item is (typeof services)[number] => Boolean(item));
  const url = `${base}/services/${slug}`;
  const title = mapped?.title ?? service.title;
  const photoPath = brief?.photo ?? photo.image;
  const photoAlt = brief?.alt ?? photo.imageAlt;

  return <>
    <Header />
    <main id="main-content" className="service-page helpdesk-detail hd-expanded" data-native-service-layout={published ? "true" : undefined}>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: service.title,
        description: photo.summary,
        url,
        provider: { '@type': 'Organization', name: site.brand },
        areaServed: 'US',
      }} />
      <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) }} />

      <section className="hd-hero">
        <div className="container hd-hero-grid">
          <div>
            <a className="helpdesk-back" href="/services">All help desk services</a>
            <h1 className={title.length > 48 ? 'hd-long-title' : undefined}>{title}</h1>
            <p className="hd-lead">{photo.summary}</p>
            <div className="hd-actions"><a className="btn primary" href="/contact-us">Discuss this service</a><a className="hd-text-link" href="#scope">Explore the scope</a></div>
          </div>
          <Image unoptimized className="service-hero-image hd-photo" src={photoPath} alt={photoAlt} width={1200} height={800} priority sizes="(max-width: 840px) 92vw, 48vw" />
        </div>
      </section>

      <nav className="hd-jumps" aria-label="On this page"><div className="container">
        <a href="#overview">Overview</a><a href="#scope">Scope</a><a href="#workflow">Workflow</a><a href="#handoff">Handoff</a><a href="#fit">Tools &amp; fit</a><a href="#example">Examples</a><a href="#faq">FAQ</a>
      </div></nav>

      <section className="hd-section" id="overview" aria-label="Audience and problem"><div className="container hd-split">
        <h2>{editorial.heading}</h2>
        <div><p className="hd-intro">{editorial.overview}</p><p>{content.problem}</p></div>
      </div></section>

      <section className="hd-section hd-tint" id="scope"><div className="container hd-split hd-scope">
        <div><h2>What your team can delegate</h2><ul className="hd-tasks">{editorial.tasks.map(task => <li key={task}><CheckIcon/><span>{task}</span></li>)}</ul></div>
        <aside className="hd-panel"><h3>Work in scope</h3><ul className="hd-list">{content.scope.map(item => <li key={item}><CheckIcon/>{item}</li>)}</ul><h3>Why outsource this function?</h3><p>{editorial.benefit}</p></aside>
      </div></section>

      <section className="hd-section" id="workflow"><span id="mapped-workflow" className="hd-legacy-anchor"/><div className="container">
        <h2>How the work moves from intake to review</h2>
        <div className="hd-workflow">{content.workflow.map(step => <article key={step.title}><FlowIcon/><h3>{step.title}</h3><p>{step.body}</p></article>)}</div>
        <div className="hd-inputs"><h3>Required inputs to begin</h3><div>{content.inputs.map(item => <article key={item.title}><h4>{item.title}</h4><p>{item.body}</p></article>)}{existingBrief && <p>{existingBrief.start}</p>}</div></div>
      </div></section>

      <section className="hd-section hd-dark" id="handoff"><span id="mapped-handoff" className="hd-legacy-anchor"/><div className="container hd-split">
        <div><h2>Deliverables your team can review</h2><ul className="hd-list">{content.deliverables.map(item => <li key={item}><CheckIcon/>{item}</li>)}</ul>{existingBrief && <p>{existingBrief.deliverable}</p>}<h3>What a usable handoff contains</h3><p>{editorial.packet}</p></div>
        <div><h2>Human decision boundaries</h2><p>{content.boundaries}</p>{existingBrief && <p>{existingBrief.owner}</p>}<h3>Quality controls</h3><ul className="hd-list">{content.quality.map(item => <li key={item}><CheckIcon/>{item}</li>)}</ul><p>{editorial.check}</p></div>
      </div></section>

      <section className="hd-section" id="fit"><div className="container hd-split">
        <div><h2>Tools and working environment</h2><p>Confirm the systems, role permissions and accepted workflow during your consultation.</p><ul className="hd-list">{editorial.tools.map(tool => <li key={tool}><CheckIcon/>{tool}</li>)}</ul></div>
        <div><h2>Who this service can help</h2><p>{content.audience}</p><ul className="hd-list">{editorial.audiences.map(audience => <li key={audience}><CheckIcon/>{audience}</li>)}</ul>{!content.inputs.some(input => input.body === content.decision) && <p className="hd-fit-note">{content.decision}</p>}</div>
      </div></section>

      <section className="hd-section hd-tint" id="example"><span id="mapped-example" className="hd-legacy-anchor"/><div className="container">
        <h2>Common scenarios and the appropriate response</h2><p className="hd-example-label">Illustrative workflows</p>
        <div className="hd-scenarios">{scenarios.map(({title: exampleTitle,body},index) => <article key={`${exampleTitle}-${index}`} data-service-review={exampleTitle === 'Review a routine exception' ? '' : undefined}><h3>{exampleTitle}</h3><p>{body}</p></article>)}</div>
        {existingMapped && <div className="hd-extended-workflow"><h3>Additional working sequence</h3><p>{existingBrief?.intro}</p><ul>{existingMapped.steps.map(step => <li key={step.title}><strong>{step.title}</strong><p>{step.body}</p></li>)}</ul></div>}
        {brief && <div className="hd-scoping"><ScopeExample id={brief.title}/></div>}
      </div></section>

      <section className="hd-section" id="faq"><span id="mapped-faq" className="hd-legacy-anchor"/><div className="container hd-faq">
        <h2>Frequently asked questions</h2>{faqs.map(([question, answer]) => <details key={question} data-service-review-faq={question === 'Who reviews this exception?' ? '' : undefined}><summary>{question}</summary><p>{answer}</p></details>)}
      </div></section>

      <section className="hd-section hd-tint"><div className="container">
        <h2>Related services for your help desk</h2>
        <div className="hd-related">{related.map(item => {const relatedPhoto = refreshContent.services.find(entry => entry.slug === item.slug);return <a href={`/services/${item.slug}`} key={item.slug}><h3>{item.title}</h3><p>{relatedPhoto?.summary || item.desc}</p><span>Explore this service</span></a>})}</div>
      </div></section>

      <section className="hd-final"><div className="container hd-final-inner">
        <div><h2>Plan your help desk support.</h2><p>Bring a representative request, your current queue and the authority you want to retain. We can discuss the responsibilities, handoff and review process in a free discovery call.</p></div>
        <a className="btn primary" href="/contact-us">Book a free discovery call</a>
      </div></section>
    </main>
    <Footer />
  </>;
}

function CheckIcon() {
  return <svg className="hd-check" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="m7.5 12 3 3 6-6"/></svg>;
}

function FlowIcon() {
  return <svg className="hd-flow" viewBox="0 0 32 32" fill="none" aria-hidden="true"><path d="M7 8h13M7 16h20M7 24h13m4-12 4 4-4 4"/><circle cx="6" cy="8" r="2"/><circle cx="6" cy="24" r="2"/></svg>;
}
