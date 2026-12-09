import './globals.css';
import StorageProvider from '@/local/StorageProvider';
import Sidebar from '@/components/Sidebar';
import AppTopbar from '@/components/AppTopbar';
import Footer from '@/components/Footer';
import AnalyticsScripts from '@/components/AnalyticsScripts';
import { getSiteUrl } from '@/utils/siteUrl';

const siteUrl = getSiteUrl();

export const metadata = {
  metadataBase: new URL(siteUrl),
  applicationName: 'MyFitLifeHub',
  title: {
    default: 'MyFitLifeHub | Your Workout and Progress Space',
    template: '%s | MyFitLifeHub'
  },
  description: 'Stop guessing what to do at the gym. Build a beginner-friendly workout plan, track progress, and get AI fitness guidance in one simple dashboard.',
  keywords: ['beginner workout plan','AI fitness coach','nutrition calculator','progress tracker','gym guide'],
  openGraph: {
    title: 'MyFitLifeHub Fitness Planner',
    description: 'Beginner AI workout, nutrition, and progress platform for people who feel lost at the gym.',
    url: siteUrl,
    siteName: 'MyFitLifeHub',
    images: [{ url: '/fitlifehub-logo.png', width: 1254, height: 1254, alt: 'FitLifeHub logo' }],
    type: 'website'
  },
  twitter: { card: 'summary', title: 'MyFitLifeHub Fitness Planner', description: 'Build your free beginner workout plan.', images: ['/fitlifehub-logo.png'] },
  icons: {
    icon: [{ url: '/fitlifehub-logo.png', type: 'image/png', sizes: '1254x1254' }],
    shortcut: '/fitlifehub-logo.png',
    apple: [{ url: '/fitlifehub-logo.png', type: 'image/png', sizes: '1254x1254' }]
  },
  alternates: { canonical: '/' }
};

export const viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#F5F7F3'
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AnalyticsScripts />
        <StorageProvider>
          <div className="app-frame">
            <Sidebar />
            <div className="app-main">
              <AppTopbar />
              <main className="app-page">{children}</main>
              <Footer />
            </div>
          </div>
        </StorageProvider>
      </body>
    </html>
  );
}
