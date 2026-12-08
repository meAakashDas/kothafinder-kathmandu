import Container from "../layout/Container.jsx";
import Card from "../ui/Card.jsx";

export function AuthCard({ title, subtitle, footer, children }) {
  return (
    <section className="py-12 sm:py-16">
      <Container>
        <div className="mx-auto w-full max-w-md">
          <Card padding="lg" elevated className="rounded-2xl">
            <div className="text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                KothaFinder
              </p>
              <h1 className="display mt-2 text-2xl sm:text-3xl font-bold text-ink">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-2 text-sm text-ink-secondary">{subtitle}</p>
              )}
            </div>

            <div className="mt-7">{children}</div>

            {footer && (
              <div className="mt-6 border-t border-border pt-5 text-center text-sm text-ink-secondary">
                {footer}
              </div>
            )}
          </Card>
        </div>
      </Container>
    </section>
  );
}

export default AuthCard;
