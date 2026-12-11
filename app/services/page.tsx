import { PublishedServiceDirectory } from "./published-service-catalog";
import ServiceOverview from "../_refresh/ServiceOverview";
export const metadata = {"title": "Give each part of support a clear owner.", "description": "Build a helpdesk around the work between a new request and a useful resolution. Explore ticket handling, access coordination, knowledge maintenance and quality support, then choose the responsibilities that fit your queue.", "alternates": {"canonical": "/services"}};
export default function Page(){return <ServiceOverview catalog={<PublishedServiceDirectory />} />}
