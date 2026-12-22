import { redirect } from "next/navigation";
import { subject } from "@/server/auth/subject";
import { getClass } from "@/server/learning/profile";
import { saveClass } from "./actions";
import { DashboardHeader } from "@/components/dashboard-header";
import { ChoiceSelect } from "@/components/ui/choice-select";
import "../dashboard/dashboard.css";

export const dynamic = "force-dynamic";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  let owner: string;

  try {
    owner = await subject();
  } catch {
    redirect("/api/auth/login");
  }

  let selectedClass: number | null = null;
  let unavailable = false;

  try {
    selectedClass = await getClass(owner);
  } catch {
    unavailable = true;
  }

  const { error } = await searchParams;

  return (
    <div className="dashboard-shell">
      <DashboardHeader active="settings" />
      <main className="dashboard-main">
        <section className="settings-panel">
          <h1>Choose your class</h1>
          <p>
            We’ll show practice and progress for your selected class. You can
            change it any time.
          </p>
          <p className="settings-availability">
            Lessons, practice and sample papers are available for Classes 1 to
            5. Classes 6 to 10 are coming soon.
          </p>
          {unavailable ? (
            <p role="alert">
              Settings are unavailable right now. Please try again later.
            </p>
          ) : (
            <form action={saveClass}>
              <label htmlFor="class">Your class</label>
              <ChoiceSelect
                id="class"
                name="class"
                label="Your class"
                placeholder="Select your class"
                defaultValue={
                  selectedClass && selectedClass <= 5
                    ? selectedClass.toString()
                    : undefined
                }
                options={Array.from({ length: 10 }, (_, i) => {
                  const grade = i + 1;
                  const disabled = grade > 5;

                  return {
                    value: String(grade),
                    label: disabled
                      ? `Class ${grade} · coming soon`
                      : `Class ${grade}`,
                    disabled,
                  };
                })}
                required
              />
              {error && (
                <p role="alert">
                  {error === "invalid"
                    ? "Please choose a class from 1 to 5."
                    : "We couldn’t save your class. Please try again."}
                </p>
              )}
              <button className="dashboard-primary" type="submit">
                Save class
              </button>
            </form>
          )}
        </section>
      </main>
    </div>
  );
}
