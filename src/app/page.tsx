import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ArrowDown } from "lucide-react";
import { PropertyCard } from "@/components/property-card";
import { ExperienceCard } from "@/components/experience-card";
import { SearchForm } from "@/components/search";
import { Newsletter } from "@/components/newsletter";
import { FAQ } from "@/components/faq";
import { getProperties } from "@/lib/properties";
import { getExperiences } from "@/lib/experiences";
import { metadata as seo } from "@/lib/seo";
export const metadata = seo(
  "Some places stay with you.",
  "Extraordinary escapes designed around the moments that matter. Explore Cabinly’s collection previews and four ways to experience the art of getting away.",
  "/",
);
export default function Home() {
  return (
    <>
      <section className="cinematic-hero" aria-labelledby="hero-heading">
        <Image
          className="hero-photo"
          src="/images/woodland.jpg"
          alt="Illustrative chalet reflected in still water on a winter evening; not a verified Cabinly rental"
          fill
          priority
          sizes="100vw"
        />
        <div className="cinema-shade" />
        <div className="shell cinema-content">
          <p className="eyebrow">THE ART OF GETTING AWAY</p>
          <h1 id="hero-heading">
            Some places
            <br />
            stay with <em>you.</em>
          </h1>
          <p>
            Extraordinary escapes designed around
            <br className="desktop-break" /> the moments that matter.
          </p>
          <div className="hero-actions">
            <Link className="button light-button" href="/properties">
              Explore the collection <ArrowUpRight size={17} />
            </Link>
            <Link className="cinema-link" href="/experiences">
              Discover the experiences <ArrowUpRight size={16} />
            </Link>
          </div>
        </div>
        <div className="cinema-baseline shell">
          <a href="#philosophy" className="scroll-note">
            <ArrowDown size={14} /> A different way to get away
          </a>
          <small>Illustrative photography · not a listed property</small>
        </div>
      </section>
      <section className="shell section philosophy" id="philosophy">
        <p className="eyebrow">THE ART OF GETTING AWAY</p>
        <div>
          <h2>
            Not just where you stay.
            <br />
            <em>How you feel.</em>
          </h2>
          <p>
            Somewhere between the first deep breath and the last unhurried
            morning, a place becomes a memory.
          </p>
          <p>
            We’re building Cabinly around that feeling. Beautiful spaces,
            meaningful connections, and time to discover what matters when the
            everyday falls away.
          </p>
          <Link className="text-link" href="/about">
            Our philosophy <ArrowUpRight size={16} />
          </Link>
        </div>
      </section>
      <section className="shell section collection-section" id="stays">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE COLLECTION / FIRST CHAPTER</p>
            <h2>
              Places with a story.
              <br />
              Make one your own.
            </h2>
          </div>
          <Link className="text-link" href="/properties">
            View the collection <ArrowUpRight size={16} />
          </Link>
        </div>
        <p className="intro-copy">
          Our first chapter begins in Deep Creek Lake, Maryland.
          <br />
          Two property previews. Many possibilities.
        </p>
        <div className="property-grid editorial-collection">
          {getProperties().map((p) => (
            <PropertyCard key={p.id} property={p} variant="editorial" />
          ))}
        </div>
      </section>
      <section className="experiences-section" id="experiences">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">FOUR WAYS TO GET AWAY</p>
              <h2>Follow the feeling.</h2>
            </div>
            <Link className="text-link" href="/experiences">
              Discover the experiences <ArrowUpRight size={16} />
            </Link>
          </div>
          <p className="intro-copy">
            Rest. Reconnect. Take the unfamiliar turn.
            <br />
            Begin with how you want to spend your days.
          </p>
          <div className="experience-grid">
            {getExperiences().map((e, i) => (
              <ExperienceCard key={e.id} experience={e} index={i} />
            ))}
          </div>
          <p className="editorial-disclosure">
            Experiences are editorial inspiration. Verified property matches and
            included offerings are not yet available.
          </p>
        </div>
      </section>
      <section className="shell section signature-section">
        <div className="moment-photo">
          <Image
            src="/images/coffee-moment.jpg"
            alt="Illustrative coffee ritual; not a service included with a stay"
            fill
            sizes="(max-width:700px) 100vw, 50vw"
          />
          <small>Illustrative moment · not an included service</small>
        </div>
        <div className="moment-story">
          <p className="eyebrow">THE MOMENTS IN BETWEEN</p>
          <h2>
            The little things.
            <br />
            <em>The lasting things.</em>
          </h2>
          <p>
            Not an itinerary. An invitation to imagine your own kind of time
            away.
          </p>
          <ol className="moment-list">
            <li>
              <span>01</span>
              <div>
                <h3>A morning without an agenda.</h3>
                <p>Coffee, a few quiet pages, and no need to hurry.</p>
              </div>
            </li>
            <li>
              <span>02</span>
              <div>
                <h3>A little further from the noise.</h3>
                <p>A change of scenery. Space for a different perspective.</p>
              </div>
            </li>
            <li>
              <span>03</span>
              <div>
                <h3>One more conversation.</h3>
                <p>The kind of evening you wish would last a little longer.</p>
              </div>
            </li>
          </ol>
          <small>
            Creative inspiration only. Views, facilities, and activities vary
            and require verification for each home.
          </small>
        </div>
      </section>
      <section className="difference-section">
        <div className="shell">
          <div className="section-heading">
            <div>
              <p className="eyebrow">THE CABINLY POINT OF VIEW</p>
              <h2>
                Considered places.
                <br />A more personal escape.
              </h2>
            </div>
            <p className="difference-intro">
              Extraordinary stays.
              <br />
              Unforgettable experiences.
              <br />
              <span>A promise we’re building toward, thoughtfully.</span>
            </p>
          </div>
          <div className="values-grid">
            {[
              [
                "01",
                "Places with character",
                "A collection taking shape around individuality, atmosphere, and a sense of place.",
              ],
              [
                "02",
                "A different perspective",
                "Ways to discover a destination through the moments that matter to you.",
              ],
              [
                "03",
                "A personal connection",
                "Clear information and a direct route to the people behind each stay, when our verified contact channel opens.",
              ],
              [
                "04",
                "Direct, made simple",
                "Explore a date-based quote for The Deep Creek Cabin. Payments and reservations will open after the booking services are connected and verified.",
              ],
            ].map(([n, title, copy]) => (
              <article key={n}>
                <span>{n}</span>
                <h3>{title}</h3>
                <p>{copy}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="shell section planning-section">
        <div>
          <p className="eyebrow">WHEN YOU’RE READY</p>
          <h2>
            Make a little
            <br />
            room for away.
          </h2>
          <p>Know your dates? Start with destination and party size.</p>
        </div>
        <div>
          <SearchForm />
          <p className="search-disclaimer">
            Search explores local property data. Dates are preferences, not
            verified availability. Preview listings are not bookable.
          </p>
        </div>
      </section>
      <section className="shell section faq-section">
        <div>
          <p className="eyebrow">THE ESSENTIALS</p>
          <h2>
            A few things
            <br />
            before you go.
          </h2>
          <Link href="/faq" className="text-link">
            Your questions, answered ↗
          </Link>
        </div>
        <FAQ />
      </section>
      <section className="closing-invitation">
        <Image
          src="/images/forest-light.jpg"
          alt="Illustrative sunlight filtering through woodland; not a property view"
          fill
          sizes="100vw"
        />
        <div className="cinema-shade" />
        <div className="shell">
          <p className="eyebrow">SOME PLACES STAY WITH YOU</p>
          <h2>
            Your next story
            <br />
            starts <em>somewhere.</em>
          </h2>
          <Link href="/properties" className="button light-button">
            Find your escape <ArrowUpRight size={17} />
          </Link>
        </div>
        <small className="cinema-credit">
          Illustrative landscape · not a property view
        </small>
      </section>
      <section className="newsletter-section">
        <div className="shell">
          <Newsletter />
        </div>
      </section>
    </>
  );
}
