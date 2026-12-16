import { BlogBanner } from '../blog-banners';
export default function SupportPlanning() {
  return <section className="support-planning" aria-label="Plan your help desk support">
    <BlogBanner position="top" />
    <BlogBanner position="middle" />
    <BlogBanner position="bottom" />
  </section>;
}
