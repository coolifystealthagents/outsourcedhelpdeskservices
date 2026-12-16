import SupportPlanning from "./SupportPlanning";
import { Header, Footer } from "../components";
import { blogPosts } from "../data";
import aug19Meta from "../aug19-meta.json";

export const metadata = {
  title: "Blog",
  description: "Practical Philippines staffing guides.",
  alternates: { canonical: "https://outsourcedhelpdeskservices.com/blog" },
};
const publishedOn = (post: (typeof blogPosts)[number], date: string) => "published" in post && post.published === date;
const publishedDate = (post: (typeof blogPosts)[number]) => "published" in post && typeof post.published === "string" ? post.published : undefined;
const postImage = (post: (typeof blogPosts)[number]) => "heroImage" in post && typeof post.heroImage === "string" && post.heroImage !== "/helpdesk-team.jpg" ? post.heroImage : "/illustrations/getillustrations/communication-illustrations-pack-svg/ticket-support.webp";
const formatDate = (date:string) => new Intl.DateTimeFormat("en-US",{month:"long",day:"numeric",year:"numeric",timeZone:"UTC"}).format(new Date(`${date}T00:00:00Z`));

function BlogCard({post}:{post:(typeof blogPosts)[number]}) {
  const date=publishedDate(post);
  if(!date) return null;
  const image=postImage(post);
  const photoCard=image.includes('/images/november-08/')||image.includes('/images/november-09/')||image.includes('/images/november-10/')||image.includes('/images/november-11/')||image.includes('/images/november-12/')||image.includes('/images/november-16/')||image.includes('/images/november-17/')||image.includes('/images/november-18/')||image.includes('/images/november-19/')||image.includes('/images/november-20/')||image.includes('/images/november-21/')||image.includes('/images/november-24/')||image.includes('/images/november-23/')||image.includes('/images/november-22/');
  return <a className={`editorial-index-card${photoCard?' photo-card-1200':''}`} href={`/blog/${post.slug}`}>
    <img src={image} width="640" height="400" alt="" loading="lazy"/>
    <div><p className="editorial-card-meta"><time dateTime={date}>{formatDate(date)}</time> · {post.minutes} min read</p><h3>{post.title}</h3><p>{post.excerpt}</p><span>Read article</span></div>
  </a>;
}

export default function Blog() {
  const operationsLibrary = Object.entries(aug19Meta as Record<string, { family: string; title: string; description: string; hero: string }>).filter(([, value]) => value.family === "blog");
  const latestPosts = blogPosts.filter((p) => publishedOn(p, "2026-10-28"));
  const campaignPosts = blogPosts.filter((p) => publishedOn(p, "2026-10-27"));
  const posts = blogPosts.filter((p) => !publishedOn(p, "2026-10-27") && !publishedOn(p, "2026-10-28") && publishedDate(p)).slice(0, 20);
  const pages = Math.max(1, Math.ceil(blogPosts.length / 20));
  return <><Header/><main className="editorial-index">
    <header className="editorial-index-hero"><div className="container editorial-index-hero-grid"><div><p className="eyebrow">Philippines staffing blog</p><h1>Practical role and handoff guides.</h1><p className="lead">Guidance for choosing, scoping, and managing Filipino help desk support, with clear ownership and operating boundaries.</p></div><img src="/refresh/ticket-escalation-coordination.webp" width="1200" height="675" alt="" loading="eager"/></div></header>
    <div className="container editorial-index-content">{latestPosts.length > 0 ? (<section aria-labelledby="latest-blog-heading"><h2 id="latest-blog-heading">Published October 28, 2026</h2><div className="editorial-card-grid">{latestPosts.map((post)=><BlogCard post={post} key={post.slug}/>)}</div></section>) : null}
    {campaignPosts.length > 0 ? (<section aria-labelledby="oct27-blog-heading"><h2 id="oct27-blog-heading">Published October 27, 2026</h2><div className="editorial-card-grid">{campaignPosts.map((post)=><BlogCard post={post} key={post.slug}/>)}</div></section>) : null}
    {posts.length > 0 ? (<section aria-labelledby="earlier-blog-heading"><h2 id="earlier-blog-heading">Earlier articles</h2><div className="editorial-card-grid">{posts.map((post)=><BlogCard post={post} key={post.slug}/>)}</div></section>) : null}
    <nav className="pagination" aria-label="Blog pages">{Array.from({length:pages},(_,i)=><a aria-current={i===0?"page":undefined} href={i===0?"/blog":`/blog/page/${i+1}`} key={i}>{i+1}</a>)}</nav>
    {operationsLibrary.length > 0 ? (<section aria-labelledby="operations-blog-heading"><h2 id="operations-blog-heading">Help desk operations library</h2><div className="editorial-card-grid">{operationsLibrary.map(([slug,entry])=><a className="editorial-index-card" href={`/blog/${slug}`} key={slug}><img src={entry.hero} width="640" height="400" alt="" loading="lazy"/><div><p className="editorial-card-meta"><time dateTime="2026-08-19">August 19, 2026</time> · Operations guide</p><h3>{entry.title}</h3><p>{entry.description}</p><span>Read operations guide</span></div></a>)}</div></section>) : null}</div>
  <SupportPlanning /></main><Footer/></>;
}
