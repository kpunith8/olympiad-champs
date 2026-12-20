"use client";

import Link from "next/link";
import { ChevronDown, Trophy } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { guestPracticeClasses, subjects } from "@/lib/practice-config";
import { guestLearningClasses } from "@/lib/learning-config";

const classes = Array.from({ length: 10 }, (_, index) => index + 1);
const availableGradeSet = new Set<number>(guestLearningClasses);
const guestPracticeGrades = guestPracticeClasses.map(Number);

const classLinks = classes.map((grade) => {
  const available = availableGradeSet.has(grade);
  const unavailableLabel =
    grade <= 5 ? `Class ${grade} · sign in` : `Class ${grade} · coming soon`;

  return {
    grade,
    available,
    href: available ? `/learn?class=${grade}` : "#availability",
    label: available ? `Class ${grade}` : unavailableLabel,
  };
});

const practiceLinks = guestPracticeGrades.flatMap((grade) =>
  subjects.map((subject) => ({
    key: `${grade}-${subject}`,
    href:
      subject === "maths"
        ? `/practice/${grade}`
        : `/practice/${grade}?subject=${subject}`,
    label: `Class ${grade} ${subject[0].toUpperCase() + subject.slice(1)}`,
  })),
);

const COMPACT_QUERY = "(max-width: 900px)";

function compactSnapshot() {
  return window.matchMedia(COMPACT_QUERY).matches;
}

function compactServerSnapshot() {
  return false;
}

type GroupKey = "classes" | "subjects" | "practice";

export function SiteHeader({ authActions }: { authActions: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<GroupKey | null>(null);
  const toggleRef = useRef<HTMLButtonElement>(null);
  const subscribeCompact = useCallback((onChange: () => void) => {
    const query = window.matchMedia(COMPACT_QUERY);

    const handleChange = () => {
      if (!query.matches) setOpen(false);
      onChange();
    };

    query.addEventListener("change", handleChange);

    return () => query.removeEventListener("change", handleChange);
  }, []);
  const compact = useSyncExternalStore(
    subscribeCompact,
    compactSnapshot,
    compactServerSnapshot,
  );
  const menuOpen = compact && open;

  useEffect(() => {
    if (!menuOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      setExpanded(null);
      toggleRef.current?.focus();
    };

    document.addEventListener("keydown", onKeyDown);

    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const close = () => {
    setOpen(false);
    setExpanded(null);
  };

  const closeAndReturnFocus = () => {
    close();
    toggleRef.current?.focus();
  };

  const toggleGroup = (key: GroupKey) =>
    setExpanded((current) => (current === key ? null : key));

  return (
    <header className={`site-header${menuOpen ? " is-menu-open" : ""}`}>
      <a className="brand" href="#top" aria-label="Olympiad Champs home">
        <Trophy className="brand-mark" aria-hidden="true" />
        <span>
          Olympiad
          <br />
          Champs
        </span>
      </a>

      <nav className="site-nav" aria-label="Main navigation">
        <details className="nav-menu">
          <summary>
            Classes <ChevronDown size={16} />
          </summary>
          <div className="dropdown">
            {classLinks.map((item) =>
              item.available ? (
                <Link href={item.href} key={item.grade}>
                  {item.label}
                </Link>
              ) : (
                <a href={item.href} key={item.grade}>
                  {item.label}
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
            {practiceLinks.map((item) => (
              <Link key={item.key} href={item.href}>
                {item.label}
              </Link>
            ))}
            <p className="dropdown-note">Sign in to unlock Classes 3–5.</p>
          </div>
        </details>
        <Link href="/learn">Learn</Link>
      </nav>

      {!compact && <div className="header-actions">{authActions}</div>}

      <button
        ref={toggleRef}
        type="button"
        className="mobile-toggle"
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        onClick={() => setOpen((current) => !current)}
      >
        <span className="mobile-toggle-icon" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {compact && (
        <div className={`mobile-menu${menuOpen ? " is-open" : ""}`}>
          <div
            className="mobile-backdrop"
            aria-hidden="true"
            onClick={closeAndReturnFocus}
          />
          <div
            id="mobile-menu"
            className="mobile-panel"
            aria-hidden={!menuOpen}
            inert={!menuOpen}
          >
            <nav className="mobile-nav" aria-label="Mobile navigation">
              <div
                className={`mobile-group${expanded === "classes" ? " is-expanded" : ""}`}
              >
                <button
                  type="button"
                  className="mobile-group-toggle"
                  aria-expanded={expanded === "classes"}
                  aria-controls="mobile-group-classes"
                  onClick={() => toggleGroup("classes")}
                >
                  Classes
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                <div
                  id="mobile-group-classes"
                  className="mobile-group-panel"
                  inert={expanded !== "classes"}
                >
                  <div className="mobile-group-content mobile-submenu">
                    {classLinks.map((item) =>
                      item.available ? (
                        <Link href={item.href} key={item.grade} onClick={close}>
                          {item.label}
                        </Link>
                      ) : (
                        <a href={item.href} key={item.grade} onClick={close}>
                          {item.label}
                        </a>
                      ),
                    )}
                  </div>
                </div>
              </div>

              <div
                className={`mobile-group${expanded === "subjects" ? " is-expanded" : ""}`}
              >
                <button
                  type="button"
                  className="mobile-group-toggle"
                  aria-expanded={expanded === "subjects"}
                  aria-controls="mobile-group-subjects"
                  onClick={() => toggleGroup("subjects")}
                >
                  Subjects
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                <div
                  id="mobile-group-subjects"
                  className="mobile-group-panel"
                  inert={expanded !== "subjects"}
                >
                  <div className="mobile-group-content mobile-submenu">
                    <Link href="/learn?subject=maths" onClick={close}>
                      Maths
                    </Link>
                    <Link href="/learn?subject=science" onClick={close}>
                      Science
                    </Link>
                    <Link href="/learn?subject=english" onClick={close}>
                      English
                    </Link>
                  </div>
                </div>
              </div>

              <a href="#how-it-works" onClick={close}>
                How It Works
              </a>

              <div
                className={`mobile-group${expanded === "practice" ? " is-expanded" : ""}`}
              >
                <button
                  type="button"
                  className="mobile-group-toggle"
                  aria-expanded={expanded === "practice"}
                  aria-controls="mobile-group-practice"
                  onClick={() => toggleGroup("practice")}
                >
                  Practice
                  <ChevronDown size={18} aria-hidden="true" />
                </button>
                <div
                  id="mobile-group-practice"
                  className="mobile-group-panel"
                  inert={expanded !== "practice"}
                >
                  <div className="mobile-group-content mobile-submenu">
                    {practiceLinks.map((item) => (
                      <Link key={item.key} href={item.href} onClick={close}>
                        {item.label}
                      </Link>
                    ))}
                    <p className="mobile-submenu-note">
                      Sign in to unlock Classes 3–5.
                    </p>
                  </div>
                </div>
              </div>

              <Link href="/learn" onClick={close}>
                Learn
              </Link>
            </nav>
            <div className="mobile-auth">{authActions}</div>
          </div>
        </div>
      )}
    </header>
  );
}
