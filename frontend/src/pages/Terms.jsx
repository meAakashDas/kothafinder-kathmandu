import { Link } from "react-router-dom";
import Container from "../components/layout/Container.jsx";
import Card from "../components/ui/Card.jsx";
import Button from "../components/ui/Button.jsx";

const SECTIONS = [
  {
    title: "1. Platform Role",
    body: "KothaFinder connects room seekers and property owners across Kathmandu, Lalitpur, and Bhaktapur without charging broker commissions. KothaFinder does not act as a real estate agency, hold rental deposits, or execute lease agreements on behalf of users.",
  },
  {
    title: "2. Admin Moderation Rules",
    body: "All new room submissions enter a pending moderation queue before appearing in public search results. Moderators may reject listings that lack clear descriptions, accurate water or parking disclosures, or realistic photos, and provide feedback so owners can revise and resubmit.",
  },
  {
    title: "3. Accurate Rent & Deposit Disclosures",
    body: "Property owners must state honest monthly rent, refundable security deposit, and estimated monthly utility charges in NPR. Hidden broker fees, bait-and-switch pricing, or misrepresenting shared spaces as private flats will result in listing removal.",
  },
  {
    title: "4. Kathmandu Viewing Safety Tips",
    body: "Always inspect the room, water supply pressure, bathroom condition, and neighborhood access in person during daylight hours before paying any deposit. Bring a friend if possible, verify owner identity, and ask for a signed receipt for any advance payment.",
  },
  {
    title: "5. Account Privacy",
    body: "KothaFinder uses HTTP-only authentication cookies to protect active sessions and never shares account passwords. Owner contact details are displayed only for approved rooms, and seeker inquiry contact information is shared strictly with the listing owner.",
  },
];

export default function Terms() {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="mx-auto max-w-3xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            KothaFinder Guidelines
          </p>
          <h1 className="display mt-2 text-3xl sm:text-4xl font-bold text-ink">
            Terms of Use &amp; Community Safety
          </h1>
          <p className="mt-3 text-sm sm:text-base text-ink-secondary">
            Clear guidelines for transparent room rentals across Kathmandu
            Valley.
          </p>

          <div className="mt-8 space-y-4">
            {SECTIONS.map((section) => (
              <Card key={section.title}>
                <h2 className="text-lg font-semibold text-ink">
                  {section.title}
                </h2>
                <p className="mt-2 text-sm text-ink-secondary leading-relaxed">
                  {section.body}
                </p>
              </Card>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/rooms">
              <Button variant="primary" size="md">
                Browse Rooms
              </Button>
            </Link>
            <Link to="/">
              <Button variant="outline" size="md">
                Back to Home
              </Button>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
