import { NewsletterCard } from './newsletter-card';
export const Wide = () => (
  <div className="w-full max-w-xl">
    <NewsletterCard />
  </div>
);
export const Stacked = () => (
  <div className="w-full max-w-md">
    <NewsletterCard stacked />
  </div>
);
