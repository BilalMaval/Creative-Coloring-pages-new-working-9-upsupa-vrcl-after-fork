import ConfirmClient from './ConfirmClient';

// Private, per-person page: kept out of search results. Opening it changes nothing; the button does.
export const metadata = {
  title: 'Confirm your email',
  robots: { index: false, follow: false },
};

export default function OfferConfirmPage() {
  return <ConfirmClient />;
}
