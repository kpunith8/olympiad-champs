import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Brain,
  Calculator,
  ChevronDown,
  FlaskConical,
  Lightbulb,
  Target,
  Trophy,
} from "lucide-react";
import { PatternDemo } from "@/components/pattern-demo";
import { AuthActions } from "@/components/auth-actions";
import { getKindeServerSession } from "@kinde-oss/kinde-auth-nextjs/server";
import { redirect } from "next/navigation";

const classes = Array.from({ length: 10 }, (_, index) => index + 1);

async function hasActiveSession() {
  const configured =
    process.env.KINDE_CLIENT_ID &&
    process.env.KINDE_CLIENT_SECRET &&
    process.env.KINDE_ISSUER_URL;

  if (!configured) return false;

  // isAuthenticated() can send expired sessions to login on this public route.
  const auth = getKindeServerSession();
  const token = await auth.getAccessToken();

  if (!token?.exp || token.exp * 1000 <= Date.now()) return false;

  return Boolean((await auth.getUser())?.id);
}

export default async function Home() {
  if (await hasActiveSession()) redirect("/dashboard");

  return (
    <>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="Olympiad Champs home">
          <Trophy className="brand-mark" aria-hidden="true" />
          <span>
            Olympiad
            <br />
            Champs
          </span>
        </a>
        <nav aria-label="Main navigation">
          <details className="nav-menu">
            <summary>
              Classes <ChevronDown size={16} />
            </summary>
            <div className="dropdown">
              {classes.map((item) =>
                item <= 3 ? (
                  <Link href={`/learn?class=${item}`} key={item}>
                    Class {item}
                  </Link>
                ) : (
                  <a href="#availability" key={item}>
                    Class {item} · coming soon
                  </a>
                ),
              )}
            </div>
          </details>
          <details className="nav-menu">
            <summary>
              Subjects <ChevronDown size={16} />
            </summary>
            <div className="dropdown">
              <Link href="/learn?subject=maths">Maths</Link>
              <Link href="/learn?subject=science">Science</Link>
              <Link href="/learn?subject=english">English</Link>
            </div>
          </details>
          <a href="#how-it-works">How It Works</a>
          <details className="nav-menu">
            <summary>
              Practice <ChevronDown size={16} />
            </summary>
            <div className="dropdown">
              <Link href="/practice/1">Class 1 Maths</Link>
              <Link href="/practice/1?subject=science">Class 1 Science</Link>
              <Link href="/practice/1?subject=english">Class 1 English</Link>
              <Link href="/practice/2">Class 2 Maths</Link>
              <Link href="/practice/2?subject=science">Class 2 Science</Link>
              <Link href="/practice/2?subject=english">Class 2 English</Link>
              <Link href="/practice/3">Class 3 Maths</Link>
              <Link href="/practice/3?subject=science">Class 3 Science</Link>
              <Link href="/practice/3?subject=english">Class 3 English</Link>
            </div>
          </details>
          <Link href="/learn">Learn</Link>
          <a href="#for-families">For Parents</a>
        </nav>
        <div className="header-actions">
          <AuthActions />
        </div>
      </header>
      <main id="top" className="landing-page">
        <section className="hero" aria-labelledby="hero-heading">
          <div className="hero-copy">
            <h1 id="hero-heading">
              Build
              <br />
              Olympiad
              <br />
              ready skills
            </h1>
            <p className="class-band">For classes 1–10</p>
            <p className="hero-description">
              A focused learning journey for Indian students and parents to
              build strong concepts, sharpen reasoning and prepare for
              Olympiads.
            </p>
            <a className="primary-button" href="#how-it-works">
              Explore how it works <ArrowRight size={22} aria-hidden="true" />
            </a>
          </div>
          <div className="hero-art">
            <Image
              src="/images/idea-press-children.png"
              alt="Two children excited to explore new ideas"
              width={1536}
              height={1024}
              sizes="(max-width: 760px) 92vw, (max-width: 1200px) 45vw, 540px"
              preload
            />
          </div>
          <div className="puzzle-wrap">
            <PatternDemo />
          </div>
        </section>
        <section
          className="subject-row"
          id="subjects"
          aria-labelledby="subjects-heading"
        >
          <h2 id="subjects-heading" className="paint-label pink-label">
            Explore
            <br />
            subjects
          </h2>
          <div className="subject-list">
            <div className="subject">
              <span className="icon-disc yellow">
                <Calculator aria-hidden="true" />
              </span>
              <strong>Mathematics</strong>
            </div>
            <div className="subject">
              <span className="icon-disc pink">
                <FlaskConical aria-hidden="true" />
              </span>
              <strong>Science</strong>
            </div>
            <div className="subject">
              <span className="icon-disc yellow">
                <BookOpen aria-hidden="true" />
              </span>
              <strong>English</strong>
            </div>
          </div>
        </section>
        <section
          className="journey"
          id="how-it-works"
          aria-labelledby="journey-heading"
        >
          <h2 id="journey-heading" className="paint-label yellow-label">
            The
            <br />
            learning
            <br />
            journey
          </h2>
          <ol className="journey-list">
            <li>
              <span className="icon-disc pink">
                <BookOpen aria-hidden="true" />
              </span>
              <strong>
                Learn
                <br />
                key concepts
              </strong>
            </li>
            <li>
              <span className="icon-disc pink">
                <Target aria-hidden="true" />
              </span>
              <strong>
                Practise
                <br />
                with variety
              </strong>
            </li>
            <li>
              <span className="icon-disc pink">
                <Lightbulb aria-hidden="true" />
              </span>
              <strong>
                Build
                <br />
                problem-solving skills
              </strong>
            </li>
            <li>
              <span className="icon-disc pink">
                <Trophy aria-hidden="true" />
              </span>
              <strong>
                Be Olympiad
                <br />
                ready
              </strong>
            </li>
          </ol>
        </section>
        <section className="why-section" id="for-families">
          <div>
            <Brain aria-hidden="true" />
            <h2>Why Olympiad Champs?</h2>
            <p>
              A little curiosity can lead to big discoveries. Children can
              explore ideas at their own pace, with families cheering them on.
            </p>
          </div>
        </section>
        <section className="availability" id="availability">
          <h2>More to explore, coming soon.</h2>
          <p>
            Class 1 to 3 lessons and practice are available. Sample tests are
            being built.
          </p>
        </section>
      </main>
      <footer className="site-footer">
        <span>Olympiad Champs</span>
        <span>Built for curious minds in India.</span>
        <a href="#top">Back to top ↑</a>
      </footer>
    </>
  );
}
