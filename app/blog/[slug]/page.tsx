import SupportPlanning from "../SupportPlanning";
import { notFound } from "next/navigation";
import { Fragment } from "react";
import { Header, Footer, JsonLd } from "../../components";
import { blogPosts, site } from "../../data";
import { publisherArticles, type PublisherArticle } from "../../publisherArticles";
import { AUG17_BLOG_MODIFIED_DATE, AUG17_BLOG_PUBLICATION_DATE, aug17BlogArticles, isAug17BlogSlug, type Aug17BlogArticle } from "../../aug17BlogArticles";
import { isAug23BlogSlug } from "../../aug23BlogArticles";
import { EditorialToc } from "../../EditorialToc";
import { sanitizeEditorialText } from "../../editorial-text";

const licensedHelpdeskIllustration = '/illustrations/getillustrations/communication-illustrations-pack-svg/ticket-support.webp';
const blogHero=(hero?:string)=>!hero||hero==='/helpdesk-team.jpg'?licensedHelpdeskIllustration:hero;

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) return {};
  const canonical = `https://${site.domain.toLowerCase()}/blog/${post.slug}`;
  return {
    title: post.metaTitle ? { absolute: post.metaTitle } : post.title,
    description: post.excerpt,
    alternates: { canonical },
    openGraph: { title: post.title, description: post.excerpt, url: canonical, type: "article", images: [{ url: blogHero('heroImage' in post ? post.heroImage : undefined), width: 1200, height: 630, alt: post.title }] },
  };
}

const baseUrl = `https://${site.domain.toLowerCase()}`;
const formatPublicDate = (date: string) => new Intl.DateTimeFormat('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

const tocId = (value: string) => value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const tocItemsFromBody = (body: readonly string[]) => body.reduce<{ id: string; label: string; level: 2 | 3 }[]>((acc, block) => {
  const first = block.trim().split(/\n{2,}/)[0].trim();
  if (first.startsWith('## ')) acc.push({ id: tocId(first.slice(3)), label: first.slice(3), level: 2 });
  else if (first.startsWith('### ')) acc.push({ id: tocId(first.slice(4)), label: first.slice(4), level: 3 });
  return acc;
}, []);

const renderInline = (text: string, keyPrefix: string) => {
  const parts = text.split(/(\[[^\]]+\]\(https?:\/\/[^)\s]+\))/g);
  return parts.map((part, index) => {
    const match = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)$/);
    if (match) return <a key={`${keyPrefix}-link-${index}`} href={match[2]} rel="noreferrer">{match[1]}</a>;
    return <Fragment key={`${keyPrefix}-text-${index}`}>{part}</Fragment>;
  });
};

const sheetTableRow = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((cell) => cell.trim());
const sheetTableDivider = (cells: string[]) => cells.length > 0 && cells.every((cell) => /^:?-{3,}:?$/.test(cell));

function renderArticleBlock(block: string, key: string | number) {
  const clean = sanitizeEditorialText(block).trim();
  if (!clean) return null;
  if (clean.startsWith('### ')) return <h3 key={key} id={tocId(clean.slice(4))}>{clean.slice(4)}</h3>;
  if (clean.startsWith('## ')) return <h2 key={key} id={tocId(clean.slice(3))}>{clean.slice(3)}</h2>;
  const lines = clean.split('\n').map((line) => line.trim()).filter(Boolean);
  if (lines.length >= 2 && lines.every((line) => line.startsWith('|') && line.endsWith('|'))) {
    const rows = lines.map(sheetTableRow);
    const header = rows[0];
    const bodyRows = rows.slice(1).filter((cells) => !sheetTableDivider(cells));
    return <div className="sheet-table-wrap" key={key}>
      <table>
        <thead><tr>{header.map((cell, index) => <th scope="col" key={index}>{cell}</th>)}</tr></thead>
        <tbody>{bodyRows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th scope="row" key={cellIndex}>{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
      </table>
    </div>;
  }
  if (lines.every((line) => /^[-*] /.test(line))) {
    return <ul key={key}>{lines.map((line, index) => <li key={index}>{renderInline(line.slice(2), `${key}-li-${index}`)}</li>)}</ul>;
  }
  return <p key={key}>{renderInline(lines.join(' '), `${key}-p`)}</p>;
}

function renderArticleText(text: string, key: string | number) {
  const clean = sanitizeEditorialText(text);
  const blocks = clean.trim().split(/\n{2,}/).map((item) => item.trim()).filter(Boolean);
  if (blocks.length === 1) return renderArticleBlock(blocks[0], key);
  return <Fragment key={key}>{blocks.map((block, index) => <Fragment key={`${key}-${index}`}>{renderArticleBlock(block, `${key}-${index}`)}</Fragment>)}</Fragment>;
}

type StrictSlug = keyof typeof publisherArticles;

function isStrictSlug(slug: string): slug is StrictSlug {
  return slug in publisherArticles;
}

function Aug17Article({ article, slug, title, excerpt }: { article: Aug17BlogArticle; slug: string; title: string; excerpt: string }) {
  const url = `${baseUrl}/blog/${slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: title,
        description: excerpt,
        datePublished: AUG17_BLOG_PUBLICATION_DATE,
        dateModified: AUG17_BLOG_MODIFIED_DATE,
        url,
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: site.brand, url: baseUrl },
        publisher: { "@type": "Organization", name: site.brand, url: baseUrl },
        articleSection: article.sections.map((section) => section.heading),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${baseUrl}/blog` },
          { "@type": "ListItem", position: 3, name: title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <Header hidePricing />
      <main className="section">
        <JsonLd data={schema} />
        <div className="editorial-layout">
        <article className="container guide-article" data-editorial-batch="2026-08-17-blog">
          <p className="eyebrow">Philippines staffing blog · <time dateTime={AUG17_BLOG_PUBLICATION_DATE}>{formatPublicDate(AUG17_BLOG_PUBLICATION_DATE)}</time></p>
          <h1>{title}</h1>
          <p className="lead">{excerpt}</p>
          <img className="editorial-hero-image" src={blogHero()} alt={`${title} help desk operations illustration`} width="1200" height="675" loading="eager" />

          <section className="article-module answer-module" aria-labelledby="direct-answer-heading">
            <p className="module-kicker">Direct answer</p>
            <h2 id="direct-answer-heading">The operating answer</h2>
            {article.directAnswer.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </section>

          <section className="article-module field-definition-module" aria-labelledby="field-definitions-heading">
            <p className="module-kicker">Field definitions</p>
            <h2 id="field-definitions-heading">Terms to define in the workflow</h2>
            <dl className="article-field-list">
              {article.fields.map(([term, definition], index) => <div key={`${term}-${index}`}><dt>{term}</dt><dd>{definition}</dd></div>)}
            </dl>
          </section>

          <section className="article-module table-module" aria-labelledby="decision-table-heading">
            <p className="module-kicker">Decision table</p>
            <h2 id="decision-table-heading">{article.table.heading}</h2>
            <div className="table-scroll" tabIndex={0} aria-label={`Horizontally scrollable ${article.table.heading}`}>
              <table>
                <thead><tr>{article.table.columns.map((column, index) => <th scope="col" key={`${column}-${index}`}>{column}</th>)}</tr></thead>
                <tbody>{article.table.rows.map((row, rowIndex) => <tr key={rowIndex}>{row.map((cell, cellIndex) => cellIndex === 0 ? <th scope="row" key={cellIndex}>{cell}</th> : <td key={cellIndex}>{cell}</td>)}</tr>)}</tbody>
              </table>
            </div>
            <p className="scroll-cue">Swipe or scroll sideways to read every column.</p>
          </section>

          {article.sections.map((section, sectionIndex) => (
            <section className="article-section" key={`${section.heading}-${sectionIndex}`}>
              <h2>{section.heading}</h2>
              {section.body.map((paragraph, paragraphIndex) => <p key={paragraphIndex}>{paragraph}</p>)}
            </section>
          ))}

          <section className="article-module worked-example-module" aria-labelledby="worked-example-heading">
            <p className="module-kicker">Worked example</p>
            <h2 id="worked-example-heading">{article.example.heading}</h2>
            {article.example.body.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          </section>

          <section className="article-module checklist-module" aria-labelledby="checklist-heading">
            <p className="module-kicker">Implementation checklist</p>
            <h2 id="checklist-heading">Review before the workflow goes live</h2>
            <ul>{article.checklist.map((item, index) => <li key={index}>{item}</li>)}</ul>
          </section>

          <section className="article-module caution-module" aria-labelledby="cautions-heading">
            <p className="module-kicker">Cautions</p>
            <h2 id="cautions-heading">Boundaries to keep visible</h2>
            {article.cautions.map((caution, index) => <p key={index}>{caution}</p>)}
          </section>
        </article>
        <EditorialToc family="Blog" published={AUG17_BLOG_PUBLICATION_DATE} updated={AUG17_BLOG_MODIFIED_DATE} publisher={site.brand} related={[{href:"/services/level-one-ticket-triage",label:"Level one ticket triage"},{href:"/services/helpdesk-quality-review",label:"Help desk quality review"}]} />
        </div>
      <SupportPlanning /></main>
      <Footer hidePricing />
    </>
  );
}

function WorkforceChart({ article }: { article: PublisherArticle }) {
  return (
    <section className="article-module evidence-chart" aria-labelledby="workforce-chart-title">
      <div className="module-heading">
        <p className="module-kicker">Philippine sector context</p>
        <h2 id="workforce-chart-title">What the workforce reports say</h2>
      </div>
      <div className="chart-scroll" tabIndex={0} aria-label="Horizontally scrollable workforce chart">
        <svg viewBox="0 0 900 420" role="img" aria-labelledby="workforce-svg-title workforce-svg-desc" data-visual="workforce-evidence-chart">
          <title id="workforce-svg-title">Three dated Philippine IT-BPM workforce statistics</title>
          <desc id="workforce-svg-desc">Bars show 1.82 million jobs in 2024, 4 percent sector employment growth in 2025, and a projected 1.85 million to 2.14 million full-time employees by 2028.</desc>
          <line x1="255" y1="55" x2="255" y2="365" className="chart-axis" />
          {article.stats.map((stat, index) => {
            const y = 72 + index * 112;
            const width = Math.max(16, Math.round(stat.barPercentage * 5.4));
            return (
              <g key={stat.value}>
                <text x="18" y={y + 18} className="chart-label">{stat.value}</text>
                <text x="18" y={y + 46} className="chart-small">Source {stat.sourceIndex}</text>
                <rect x="270" y={y} width="560" height="58" rx="10" className="chart-track" />
                <rect x="270" y={y} width={width} height="58" rx="10" className={`chart-bar chart-bar-${index + 1}`} />
                <text x="286" y={y + 36} className={index === 1 ? "chart-bar-label chart-bar-label-dark" : "chart-bar-label"}>{stat.label}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="stat-notes">
        {article.stats.map((stat) => <p key={stat.value}><strong>{stat.value}:</strong> {stat.context} <a href={`#source-${stat.sourceIndex}`}>[{stat.sourceIndex}]</a></p>)}
      </div>
      <p className="methods-note"><strong>Methods note:</strong> {article.chartMethods}</p>
    </section>
  );
}

function ProcessGraphic({ article }: { article: PublisherArticle }) {
  return (
    <section className="article-module process-module" aria-labelledby="process-title">
      <div className="module-heading">
        <p className="module-kicker">Separate graphic</p>
        <h2 id="process-title">A five-step provider check</h2>
      </div>
      <div className="process-scroll" tabIndex={0} aria-label="Horizontally scrollable provider-check graphic">
        <svg viewBox="0 0 960 240" role="img" aria-labelledby="process-svg-title process-svg-desc" data-visual="provider-vetting-process">
          <title id="process-svg-title">Five-step help desk provider vetting process</title>
          <desc id="process-svg-desc">The process moves from scope to team verification, access control, ticket testing, and final review.</desc>
          <line x1="105" y1="84" x2="855" y2="84" className="process-line" />
          {article.processSteps.map((item, index) => {
            const x = 105 + index * 187.5;
            return (
              <g key={item.step}>
                <circle cx={x} cy="84" r="42" className={`process-node process-node-${index + 1}`} />
                <text x={x} y="91" textAnchor="middle" className="process-number">{index + 1}</text>
                <text x={x} y="151" textAnchor="middle" className="process-label">{item.step}</text>
                <text x={x} y="177" textAnchor="middle" className="process-title">{item.title}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <div className="process-copy">
        {article.processSteps.map((item, index) => <div key={item.step}><strong>{index + 1}. {item.title}</strong><p>{item.body}</p></div>)}
      </div>
    </section>
  );
}

function StaffingBanner({ banner, index }: { banner: PublisherArticle["banners"][number]; index: number }) {
  return (
    <aside className={`article-banner article-banner-${index + 1}`} data-rotating-banner={index + 1}>
      <div><p>{banner.kicker}</p><h2>{banner.title}</h2><span>{banner.body}</span></div>
      <a href={banner.href}>{banner.label}</a>
    </aside>
  );
}

function StrictArticle({ article, slug, published }: { article: PublisherArticle; slug: string; published: string }) {
  const url = `${baseUrl}/blog/${slug}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: article.title,
        description: article.excerpt,
        datePublished: published,
        dateModified: published,
        url,
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: site.brand, url: baseUrl },
        publisher: { "@type": "Organization", name: site.brand, url: baseUrl },
        citation: article.sources.map((source) => source.url),
      },
      {
        "@type": "FAQPage",
        mainEntity: article.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: { "@type": "Answer", text: faq.answer },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${baseUrl}/blog` },
          { "@type": "ListItem", position: 3, name: article.title, item: url },
        ],
      },
    ],
  };

  return (
    <>
      <Header hidePricing />
      <main className="guide-page strict-publisher-page">
        <JsonLd data={schema} />
        <div className="editorial-layout">
        <article className="container strict-article" data-editorial-content data-article-marker="philippines-provider-vetting-2026">
          <header className="article-hero">
            <p className="eyebrow">Philippines help desk buyer guide · <time dateTime={published}>{`Published ${formatPublicDate(published)}`}</time></p>
            <h1>{article.title}</h1>
            <p className="lead">{article.excerpt}</p>
            <div className="article-meta"><span>{article.minutes} min read</span><span>Evidence checked July 25, 2026</span></div>
            <img className="editorial-hero-image" src={blogHero()} alt={`${article.title} help desk provider illustration`} width="1200" height="675" loading="eager" />
          </header>

          <section className="article-module answer-module">
            <p className="module-kicker">Direct answer</p>
            {article.directAnswer.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          </section>

          <section className="article-module takeaway-module">
            <h2>What to check first</h2>
            <ul>{article.keyTakeaways.map((item) => <li key={item}>{item}</li>)}</ul>
          </section>

          <WorkforceChart article={article} />
          <StaffingBanner banner={article.banners[0]} index={0} />

          {article.sections.slice(0, 2).map((section) => (
            <section className="article-section" key={section.heading}><h2>{section.heading}</h2>{section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>
          ))}

          <section className="article-module table-module">
            <div className="module-heading"><p className="module-kicker">Provider evidence table</p><h2>Compare the controls, not the sales pitch</h2></div>
            <p>Use the same questions for each company and keep a link to every document or sample you receive. A blank cell is an open item, not a reason to guess.</p>
            <div className="table-scroll" tabIndex={0} aria-label="Horizontally scrollable provider evidence table">
              <table><thead><tr>{article.table.columns.map((column) => <th scope="col" key={column}>{column}</th>)}</tr></thead><tbody>{article.table.rows.map((row) => <tr key={row[0]}>{row.map((cell, index) => index === 0 ? <th scope="row" key={cell}>{cell}</th> : <td key={cell}>{cell}</td>)}</tr>)}</tbody></table>
            </div>
            <p className="scroll-cue">Swipe or scroll sideways to read every column.</p>
          </section>

          {article.sections.slice(2, 4).map((section) => (
            <section className="article-section" key={section.heading}><h2>{section.heading}</h2>{section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>
          ))}

          <StaffingBanner banner={article.banners[1]} index={1} />
          <ProcessGraphic article={article} />

          <section className="article-module quote-module">
            <p className="module-kicker">Exact expert quote</p>
            <blockquote>"{article.expertQuote.quote}"</blockquote>
            <p>{article.expertQuote.attribution} <a href={`#source-${article.expertQuote.sourceIndex}`}>[{article.expertQuote.sourceIndex}]</a></p>
          </section>

          {article.sections.slice(4).map((section) => (
            <section className="article-section" key={section.heading}><h2>{section.heading}</h2>{section.body.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>
          ))}

          <section className="article-module script-module">
            <div className="module-heading"><p className="module-kicker">Copy-ready questions</p><h2>Send the same request to every provider</h2></div>
            {article.scripts.map((script) => <div className="script-card" key={script.title}><h3>{script.title}</h3><p>"{script.body}"</p></div>)}
          </section>

          <StaffingBanner banner={article.banners[2]} index={2} />

          <section className="article-module related-module">
            <h2>Related planning pages</h2>
            <ul>{article.relatedLinks.map((link) => <li key={link.href}><a href={link.href}>{link.label}</a></li>)}</ul>
          </section>

          <section className="article-module faq-module">
            <h2>Questions buyers ask</h2>
            {article.faqs.map((faq) => <div key={faq.question}><h3>{faq.question}</h3><p>{faq.answer}</p></div>)}
          </section>

          <section className="article-module sources-module">
            <h2>Sources</h2>
            <ol>{article.sources.map((source) => <li id={`source-${source.index}`} key={source.url}><a href={source.url} rel="noreferrer">{source.name}</a>. {source.note}</li>)}</ol>
          </section>
        </article>
        <EditorialToc family="Blog" published={published} readingTime={article.minutes} publisher={site.brand} sourceCount={article.sources.length} related={article.relatedLinks.slice(0,3)} />
        </div>
      <SupportPlanning /></main>
      <Footer hidePricing />
    </>
  );
}

const sheetBanners = [
  {
    eyebrow: 'Scope the work first',
    title: 'Turn ticket triage and reset checks into a clear task lane',
    body: 'We can help you define a Philippines-based help desk scope while your team keeps security exceptions, privileged access, and incident decisions.',
    label: 'Map the task lane',
    href: '/contact-us',
  },
  {
    eyebrow: 'Handoff check',
    title: 'Set the review line for ticket triage and escalations',
    body: 'Agree on what the desk can close, what it must send back, and who reviews a sample of real tickets each week.',
    label: 'Request a handoff check',
    href: '/contact-us',
  },
  {
    eyebrow: 'Before candidate matching',
    title: 'Write a practical help desk support brief',
    body: 'Name the tools, examples, and review owner for ticket triage, password-reset checks, and escalation notes.',
    label: 'Review my role brief',
    href: '/contact-us',
  },
] as const;

function SheetBanner({ index }: { index: number }) {
  const banner = sheetBanners[index];
  return <aside className={`article-banner article-banner-${index + 1} sheet-body-banner`} data-article-banner={index + 1} aria-label={`Help desk planning offer: ${banner.title}`}>
    <div>
      <p className="eyebrow">{banner.eyebrow}</p>
      <strong className="sheet-banner-title">{banner.title}</strong>
      <p>{banner.body}</p>
    </div>
    <a className="article-cta-button" data-banner-cta="true" href={banner.href}>{banner.label}</a>
  </aside>;
}

function SheetArticle({ post, slug, published }: { post: typeof blogPosts[number]; slug: string; published: string }) {
  const url = `${baseUrl}/blog/${slug}`;
  const body = 'body' in post && Array.isArray(post.body) ? post.body : [];
  const sources = 'sources' in post && Array.isArray(post.sources) ? post.sources : [];
  const heroImage = 'heroImage' in post && typeof post.heroImage === 'string' ? post.heroImage : '/images/december-15/outsourcedhelpdeskservices-outsourcing-it-help-desk.webp';
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: post.title,
        description: post.excerpt,
        datePublished: published,
        dateModified: published,
        url,
        mainEntityOfPage: url,
        author: { "@type": "Organization", name: site.brand, url: baseUrl },
        publisher: { "@type": "Organization", name: site.brand, url: baseUrl },
        citation: sources.map((source) => source.url),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: baseUrl },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${baseUrl}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };
  const middleIndex = Math.floor(body.length / 2);
  const content: React.ReactNode[] = [];
  body.forEach((block, index) => {
    content.push(<Fragment key={`sheet-block-${index}`}>{renderArticleText(block, `sheet-block-${index}`)}</Fragment>);
    if (index === 0) content.push(<SheetBanner key="sheet-banner-top" index={0} />);
    if (index === middleIndex) content.push(<SheetBanner key="sheet-banner-middle" index={1} />);
  });
  content.push(<SheetBanner key="sheet-banner-bottom" index={2} />);
  return <>
    <Header hidePricing />
    <main className="section sheet-article-page">
      <JsonLd data={schema} />
      <div className="editorial-layout">
        <article className="container guide-article sheet-article">
          <header className="sheet-article-hero">
            <div className="sheet-article-hero-copy">
              <p className="eyebrow">Philippines staffing blog · <time dateTime={published}>{`Published ${formatPublicDate(published)}`}</time></p>
              <h1>{post.title}</h1>
              <p className="lead">{post.excerpt}</p>
            </div>
            <img className="sheet-article-hero-image" src={heroImage} alt={`${post.title} help desk team illustration`} width="1200" height="630" loading="eager" />
          </header>
          <div className="article-body" data-editorial-content="true">{content}</div>
          {sources.length ? <section className="sheet-article-references" aria-labelledby="article-references-heading">
            <h2 id="article-references-heading">References</h2>
            <ul>{sources.map((source) => <li key={source.url}><a href={source.url} rel="noreferrer">{source.name}</a></li>)}</ul>
          </section> : null}
        </article>
        <EditorialToc items={tocItemsFromBody(body)} family="Blog" published={published} readingTime={post.minutes} publisher={site.brand} sourceCount={sources.length} />
      </div>
    <SupportPlanning /></main>
    <Footer hidePricing />
  </>;
}

export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = blogPosts.find((item) => item.slug === slug);
  if (!post) notFound();
  if (isAug17BlogSlug(slug)) return <Aug17Article article={aug17BlogArticles[slug]} slug={slug} title={post.title} excerpt={post.excerpt} />;
  if (isAug23BlogSlug(slug)) return <DefaultArticle article={post} slug={slug} />;
  if (isStrictSlug(slug)) return <StrictArticle article={publisherArticles[slug]} slug={slug} published={'published' in post && typeof post.published === 'string' ? post.published : '2026-08-10'} />;
  if (post.sheet) return <SheetArticle post={post} slug={slug} published={post.published ?? '2026-12-15'} />;

  const url = `${baseUrl}/blog/${post.slug}`;
  const published: string | undefined = 'published' in post && typeof post.published === 'string' ? post.published : undefined;
  const updated: string | undefined = 'updated' in post && typeof post.updated === 'string' ? post.updated : undefined;

  const defaultBody = [
    'Start with a defined request, the approved answer, and the owner who handles exceptions. A support specialist should know what can be completed and where the work must stop.',
    'Use the smallest set of permissions and facts needed for the request. Keep identity, money, security, policy, and ownership decisions with the named owner.',
    'Record the action, evidence, next step, and customer expectation in the ticket. That gives the next owner enough context to continue without starting over.',
    'Review a small sample of completed work and fix the source instruction when the same confusion appears again.'
  ];
  const body = 'body' in post && Array.isArray(post.body) ? post.body : defaultBody;
  const publicSources = 'sources' in post && Array.isArray(post.sources) ? post.sources as readonly { name: string; url: string }[] : [];
  const articleCta = 'cta' in post && post.cta && typeof post.cta === 'object' ? post.cta as { href: string; label: string } : null;
  return (
    <>
      <Header hidePricing />
      <main className="section">
        <JsonLd data={{ "@context": "https://schema.org", "@graph": [
          { "@type": "BlogPosting", headline: post.title, description: post.excerpt, datePublished: published, dateModified: updated ?? published, url, mainEntityOfPage: url, author: { "@type": "Organization", name: site.brand, url: baseUrl }, publisher: { "@type": "Organization", name: site.brand, url: baseUrl } },
          { "@type": "BreadcrumbList", itemListElement: [{ "@type": "ListItem", position: 1, name: "Home", item: baseUrl }, { "@type": "ListItem", position: 2, name: "Blog", item: `${baseUrl}/blog` }, { "@type": "ListItem", position: 3, name: post.title, item: url }] },
          { "@type": "FAQPage", mainEntity: [{ "@type": "Question", name: "How should this help desk workflow start?", acceptedAnswer: { "@type": "Answer", text: "Start with a narrow set of recurring requests, approved answers, named ownership, and a review sample." } }, { "@type": "Question", name: "What should stay with an owner?", acceptedAnswer: { "@type": "Answer", text: "Keep identity, money, security, policy, and unusual technical decisions with named owners until the controls are proven." } }] }
        ] }} />
        <div className="editorial-layout">
        <article className="container guide-article" data-editorial-content>
          <p className="eyebrow">Philippines staffing blog · {published ? <time dateTime={published}>{`Published ${formatPublicDate(published)}`}</time> : null}{updated ? <> · Updated <time dateTime={updated}>{formatPublicDate(updated)}</time></> : null}</p><h1>{post.title}</h1><p className="lead">{post.excerpt}</p><img className="editorial-hero-image" src={blogHero('heroImage' in post ? post.heroImage : undefined)} alt={`${post.title} help desk operations illustration`} width="1200" height="675" loading="eager" />
          <div className="card"><p className="eyebrow">Direct answer</p><h2>Operational guidance</h2>{body.map((paragraph, index) => <>{renderArticleText(paragraph, paragraph)}{'contextualLink' in post && post.contextualLink && index + 1 === post.contextualLink.after ? <p key={post.contextualLink.href}>{post.contextualLink.lead} <a href={post.contextualLink.href}>{post.contextualLink.label}</a></p> : null}</>)}{publicSources.length ? <><h2>Authoritative sources</h2><ul>{publicSources.map((source) => <li key={source.url}><a href={source.url} rel="noreferrer">{source.name}</a></li>)}</ul></> : null}<h2>Related planning pages</h2><ul>{articleCta ? <li><a href={articleCta.href}>Explore {articleCta.label}</a></li> : null}<li><a href="/services/level-one-ticket-triage">Level one ticket triage</a></li><li><a href="/services/ticket-escalation-coordination">Ticket escalation coordination</a></li><li><a href="/services/helpdesk-quality-review">Help desk quality review</a></li></ul></div>
        </article>
        <EditorialToc items={tocItemsFromBody(body)} family="Blog" published={published} updated={updated} readingTime={post.minutes} publisher={site.brand} sourceCount={publicSources.length} related={[{href:"/services/level-one-ticket-triage",label:"Level one ticket triage"},{href:"/services/ticket-escalation-coordination",label:"Ticket escalation coordination"},{href:"/services/helpdesk-quality-review",label:"Help desk quality review"}]} />
        </div>
      <SupportPlanning /></main>
      <Footer hidePricing />
    </>
  );
}

function DefaultArticle({ article, slug }: { article: typeof blogPosts[number]; slug: string }) {
  const url = `${baseUrl}/blog/${slug}`;
  const published = 'published' in article && typeof article.published === 'string' ? article.published : undefined;
  const body = 'body' in article && Array.isArray(article.body) ? article.body : [];
  const articleSources = 'sources' in article && Array.isArray(article.sources) ? article.sources : [];
  const cta = 'cta' in article && article.cta && typeof article.cta === 'object' ? article.cta as { href: string; label: string } : undefined;
  const related = [{href:'/services/level-one-ticket-triage',label:'Level one ticket triage'},{href:'/services/helpdesk-quality-review',label:'Help desk quality review'}];
  return <><Header hidePricing/><main className="section"><JsonLd data={{ "@context": "https://schema.org", "@type": "BlogPosting", headline: article.title, description: article.excerpt, datePublished: published, dateModified: published, url, mainEntityOfPage: url, author: { "@type": "Organization", name: site.brand, url: baseUrl }, publisher: { "@type": "Organization", name: site.brand, url: baseUrl }, citation: articleSources.map((source) => source.url) }} /><div className="editorial-layout"><article className="container guide-article" data-editorial-content data-editorial-batch={published === '2026-10-07' ? '2026-10-07-blog' : '2026-08-23-blog'}><p className="eyebrow">Philippines staffing blog · <time dateTime={published}>{published ? formatPublicDate(published) : ''}</time></p><h1>{article.title}</h1><p className="lead">{article.excerpt}</p><img className="editorial-hero-image" src={blogHero('heroImage' in article ? article.heroImage : undefined)} alt={`${article.title} illustration`} width="1200" height="675" loading="eager" /><section className="article-section"><h2>Operational guidance</h2>{body.map((paragraph, index) => renderArticleText(paragraph,index))}</section>{articleSources.length ? <section className="article-section"><h2>Sources</h2><ul>{articleSources.map((source) => <li key={source.url}><a href={source.url} rel="noreferrer">{source.name}</a></li>)}</ul></section> : null}{cta ? <p><a className="btn primary" href={cta.href}>{cta.label}</a></p> : null}</article><EditorialToc items={tocItemsFromBody(body)} family="Blog" published={published} readingTime={article.minutes} publisher={site.brand} sourceCount={articleSources.length} related={related}/></div><SupportPlanning /></main><Footer hidePricing/></>;
}
