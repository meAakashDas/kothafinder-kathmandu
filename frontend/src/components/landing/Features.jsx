import Container from "../layout/Container.jsx";
import FeatureCard from "./FeatureCard.jsx";

const VALUE_CARDS = [
  {
    title: "Admin-Verified Listings",
    description:
      "Every room submission is reviewed by KothaFinder moderators before going live, keeping stale or misleading posts off your feed.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M9 12.75 11.25 15 15 9.75m-3-7.036A11.959 11.959 0 0 1 3.598 6 11.99 11.99 0 0 0 3 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285Z"
        />
      </svg>
    ),
  },
  {
    title: "Transparent NPR Move-in Cost",
    description:
      "See monthly rent, security deposit, and estimated utilities side by side so you know the exact first-month total upfront.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33"
        />
      </svg>
    ),
  },
  {
    title: "Kathmandu Essentials",
    description:
      "Filter immediately by 24/7 or scheduled water supply, bike or car parking, Wi-Fi availability, attached bath, and kitchen access.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M12 3c-3.5 4.2-6 7.4-6 10.5a6 6 0 1 0 12 0C18 10.4 15.5 7.2 12 3Z"
        />
      </svg>
    ),
  },
  {
    title: "Direct Owner Visits",
    description:
      "Send viewing requests with your preferred visit date directly to property owners—no middlemen, no commission fees.",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5"
        />
      </svg>
    ),
  },
];

export function Features() {
  return (
    <section className="bg-surface border-y border-border py-16 sm:py-20">
      <Container>
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Built for Kathmandu Renters
          </p>
          <h2 className="display mt-1.5 text-2xl sm:text-3xl font-bold text-ink">
            Clear details before you visit
          </h2>
          <p className="mt-3 text-sm sm:text-base text-ink-secondary">
            Every listing highlights the practical details that actually matter
            when renting in Kathmandu, Lalitpur, and Bhaktapur.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {VALUE_CARDS.map((card) => (
            <FeatureCard
              key={card.title}
              icon={card.icon}
              title={card.title}
              description={card.description}
            />
          ))}
        </div>
      </Container>
    </section>
  );
}

export default Features;
