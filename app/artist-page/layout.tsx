'use client';

import { usePathname } from 'next/navigation';
import Footer from '../about-page/components/Footer';
import ArtistNavbar from '../../components/ArtistNavbar';
import SectionMain from '../../components/layout/SectionMain';
import { TourProvider } from '../../components/tour/ProductTour';
import {
  ARTIST_ONBOARDING_ROUTES,
  ARTIST_SELF_LAYOUT_PREFIXES,
  SECTION_SHELL_CLASS,
} from '../../components/layout/layoutConstants';

export default function ArtistPageLayout({ children }) {
  const pathname = usePathname();
  const usesSelfLayout = ARTIST_SELF_LAYOUT_PREFIXES.some((route) =>
    pathname.startsWith(route)
  );
  const isOnboarding = ARTIST_ONBOARDING_ROUTES.some((route) =>
    pathname.startsWith(route)
  );
  const showNavbar = !isOnboarding || pathname === '/artist-page/edit-profile';

  if (usesSelfLayout) {
    return children;
  }

  return (
    <TourProvider>
      <div className={SECTION_SHELL_CLASS}>
        {/* Conditionally hide Navbar on mobile for specific routes */}
        <div className={pathname.includes('-contract-information') ? "hidden lg:block" : ""}>
          {showNavbar && <ArtistNavbar />}
        </div>
        <SectionMain
          withNavbarOffset={showNavbar}
          fontClass='font-proximanova'
        >
          {children}
        </SectionMain>
        {!isOnboarding && <Footer />}
      </div>
    </TourProvider>
  );
}
