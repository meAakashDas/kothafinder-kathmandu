import Hero from "../components/landing/Hero.jsx";
import FeaturedRooms from "../components/landing/FeaturedRooms.jsx";
import Features from "../components/landing/Features.jsx";
import HowItWorks from "../components/landing/HowItWorks.jsx";
import CallToAction from "../components/landing/CallToAction.jsx";

export default function Home() {
  return (
    <div>
      <Hero />
      <FeaturedRooms />
      <Features />
      <HowItWorks />
      <CallToAction />
    </div>
  );
}
