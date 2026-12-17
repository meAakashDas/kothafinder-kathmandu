import Card from "../ui/Card.jsx";

export function FeatureCard({ icon, title, description }) {
  return (
    <Card className="h-full flex flex-col gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-soft text-accent border border-accent/15">
        {icon}
      </div>
      <h3 className="text-base font-semibold text-ink">{title}</h3>
      <p className="text-sm text-ink-secondary leading-relaxed">{description}</p>
    </Card>
  );
}

export default FeatureCard;
