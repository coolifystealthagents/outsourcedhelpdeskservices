import { AcrClient } from './acr-client';
import Script from 'next/script';
import './globals.css';
import './_refresh/refresh.css';
import type { Metadata } from 'next';
import "./site-chrome-fixes.css";

export const metadata: Metadata = { metadataBase: new URL('https://outsourcedhelpdeskservices.com'), title: { default: 'Filipino Help Desk Staff | Outsourced Help Desk Services', template: '%s | Outsourced Help Desk Services' }, description: 'Plan help desk coverage with Filipino staff for ticket triage, escalation, knowledge base work, and quality review.', icons: { icon: '/logo.svg', shortcut: '/logo.svg', apple: '/logo.svg' }, openGraph: { title: 'Filipino Help Desk Staff | Outsourced Help Desk Services', description: 'Plan a Philippines-based help desk team with clear ticket ownership, access limits, and escalation rules.', url: 'https://outsourcedhelpdeskservices.com', siteName: 'Outsourced Help Desk Services', type:'website' } };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang='en'><body>{children}<AcrClient/><Script id="acr-tracker-config" strategy="beforeInteractive">{`window.ACR_TRACKER_CONFIG={siteId:'outsourced-helpdesk-services',endpoint:'/ingest/track',debug:false,funnelSteps:[{path:'/contact-us',step:1,label:'Form Page',event:'funnel_form_page'},{path:'/contact',step:1,label:'Form Page',event:'funnel_form_page'},{path:'/thank-you',step:2,label:'Form Submitted',event:'funnel_form_submitted'},{path:'/thanks-whats-next',step:3,label:'Booking Confirmed',event:'funnel_booking_confirmed'}]};`}</Script><Script src="https://acrtracking.stealthagents.us/v1/tracker.js" strategy="afterInteractive"/>
        <Script
          id="databull-analytics"
          src="https://databull.stealthagents.us/js/script.js"
          data-website-id="dc_10kqp8z932di3s"
          data-domain="outsourcedhelpdeskservices.com"
          strategy="afterInteractive"
        /><PostCoverAssets /></body></html>}

import PostCoverAssets from "./PostCoverAssets";
