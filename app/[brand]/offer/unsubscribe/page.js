import UnsubscribeClient from './UnsubscribeClient';

// Private, per-person page: kept out of search results. Opening it changes nothing; the button does.
export const metadata = {
  title: 'Unsubscribe',
  robots: { index: false, follow: false },
};

export default function OfferUnsubscribePage() {
  return <UnsubscribeClient />;
}
