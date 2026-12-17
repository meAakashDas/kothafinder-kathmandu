import Container from "../layout/Container.jsx";
import Card from "../ui/Card.jsx";

const STEPS = [
  {
    step: "01",
    title: "Search Kathmandu Areas",
    description:
      "Filter rooms and flats by neighborhood, room type, water schedule, parking, and monthly NPR budget.",
  },
  {
    step: "02",
    title: "Check True Move-in Cost",
    description:
      "Review the full first-month breakdown including rent, refundable deposit, and estimated monthly utilities.",
  },
  {
    step: "03",
    title: "Request a Direct Visit",
    description:
      "Bookmark favorites and send an inspection request with your preferred date straight to the room owner.",
  },
];

export function HowItWorks() {
  return (
    <section className="py-16 sm:py-20">
      <Container>
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
            Simple Process
          </p>
          <h2 className="display mt-1.5 text-2xl sm:text-3xl font-bold text-ink">
            How KothaFinder works
          </h2>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {STEPS.map((item) => (
            <Card key={item.step} className="relative flex flex-col gap-3">
              <span className="inline-flex w-fit items-center justify-center rounded-full bg-accent-soft px-3 py-1 text-xs font-bold text-accent">
                Step {item.step}
              </span>
              <h3 className="text-lg font-semibold text-ink">{item.title}</h3>
              <p className="text-sm text-ink-secondary leading-relaxed">
                {item.description}
              </p>
            </Card>
          ))}
        </div>
      </Container>
    </section>
  );
}

export default HowItWorks;
