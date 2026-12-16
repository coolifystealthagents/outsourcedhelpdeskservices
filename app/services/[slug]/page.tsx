import ScopeExample from "../ScopeExample";
import { MappedServiceBrief } from "../published-service-catalog";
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

  const related = content.related
    .map((relatedSlug) => services.find((item) => item.slug === relatedSlug))
    .filter((item): item is (typeof services)[number] => Boolean(item));
  const url = `${base}/services/${slug}`;

  return <>
    <Header />
    <main id="main-content" className="service-page helpdesk-detail" data-native-service-layout={published ? "true" : undefined}>
      <JsonLd data={{
        '@context': 'https://schema.org',
        '@type': 'Service',
        name: service.title,
        description: photo.summary,
        url,
        provider: { '@type': 'Organization', name: site.brand },
        areaServed: 'US',
      }} />
      <section className="service-hero">
        <div className="container two">
          <div>
            <a className="helpdesk-back" href="/services">&larr; All services</a>
            <p className="eyebrow">Managed help desk operation</p>
            <h1 style={published ? { fontSize: "clamp(1.75rem, 3.65vw, 3.5rem)", overflowWrap: "anywhere" } : undefined}>{mapped?.title ?? service.title}</h1>
            <p className="lead">{photo.summary}</p>
            <p>{content.audience}</p>
            <a className="btn primary" href="/contact-us">Discuss this service</a>
          </div>
          <img className="service-hero-image" src={brief?.photo ?? photo.image} alt={brief?.alt ?? photo.imageAlt} />
        </div>
      </section>

      <div className="container service-detail">
        <section className="helpdesk-intro">
          <div><p className="eyebrow">Audience and problem</p><h2>Where {service.title.toLowerCase()} helps</h2></div>
          <div><p>{content.audience}</p><p>{content.problem}</p></div>
        </section>

        <section>
          <p className="eyebrow">Scope of work</p>
          <h2>Work included in this operating lane</h2>
          <ul>{content.scope.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>

        <section>
          <p className="eyebrow">Required inputs</p>
          <h2>What your team provides before handling begins</h2>
          <div className="service-grid">{content.inputs.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.body}</p></article>)}</div>
        </section>

        <section>
          <p className="eyebrow">Workflow</p>
          <h2>How the work moves from intake to review</h2>
          <ol className="workflow-list">{content.workflow.map((step) => <li key={step.title}><strong>{step.title}</strong><span>{step.body}</span></li>)}</ol>
        </section>

        <section>
          <p className="eyebrow">Deliverables</p>
          <h2>Records and outputs your team can inspect</h2>
          <ul>{content.deliverables.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>

        <section className="boundary-panel">
          <p className="eyebrow">Human decision boundaries</p>
          <h2>What this service does not decide</h2>
          <p>{content.boundaries}</p>
        </section>

        <section>
          <p className="eyebrow">Quality controls</p>
          <h2>How to review this work before expanding volume</h2>
          <ul>{content.quality.map((item) => <li key={item}>{item}</li>)}</ul>
        </section>

        <section>
          <p className="eyebrow">Working examples</p>
          <h2>Common scenarios and the appropriate response</h2>
          <div className="service-grid">{content.examples.map((item) => <article key={item.title}><h3>{item.title}</h3><p>{item.body}</p></article>)}</div>
        </section>

        <section>
          <p className="eyebrow">Decision guidance</p>
          <h2>Is this the right service to start with?</h2>
          <p>{content.decision}</p>
        </section>

        <section>
          <p className="eyebrow">Frequently asked questions</p>
          <h2>Questions to settle in the operating brief</h2>
          <div className="faq-list">{content.faqs.map(([question, answer]) => <details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>
        </section>

        <section>
          <p className="eyebrow">Related services</p>
          <h2>Connect the adjacent operating lanes</h2>
          <div className="service-grid">{related.map((item) => { const relatedPhoto = refreshContent.services.find((entry) => entry.slug === item.slug); return <a className="service-link-card" href={`/services/${item.slug}`} key={item.slug}>{relatedPhoto && <img src={relatedPhoto.image} alt={relatedPhoto.imageAlt} width="600" height="400" loading="lazy" />}<h3>{item.title}</h3><p>{relatedPhoto?.summary || item.desc}</p><strong>View service {'\u2197'}</strong></a>; })}</div>
        </section>
      </div>

      <section className="final-cta">
        <p className="eyebrow">Plan a bounded pilot</p>
        <h2>Use real examples to define the first operating lane</h2>
        <p>Bring representative work, source guidance, access limits, exception owners, and review criteria. We can use them to shape a staffing and handoff brief without assuming authority your team has not delegated.</p>
        <a className="btn primary" href="/contact-us">Build the operating brief</a>
      </section>
    {published ? <ScopeExample id={published.title} /> : <MappedServiceBrief slug={slug} />}</main>
    <Footer />
  </>;
}
