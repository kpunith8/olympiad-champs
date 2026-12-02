-- Apply manually to the intended database; never run on application startup.
CREATE TABLE learner_profiles (
  kinde_subject text PRIMARY KEY CHECK (length(trim(kinde_subject)) BETWEEN 1 AND 255),
  class_number smallint NOT NULL CHECK (class_number BETWEEN 1 AND 10),
  updated_at timestamptz NOT NULL DEFAULT now()
);

-- Each check is recorded once. The class and question version are snapshots;
-- changing the learner's class does not move previous activity.
CREATE TABLE practice_checks (
  id uuid PRIMARY KEY,
  kinde_subject text NOT NULL REFERENCES learner_profiles(kinde_subject) ON DELETE CASCADE,
  class_number smallint NOT NULL CHECK (class_number BETWEEN 1 AND 10),
  subject text NOT NULL CHECK (subject IN ('maths', 'science', 'english')),
  question_id text NOT NULL CHECK (length(question_id) BETWEEN 1 AND 255),
  question_version integer NOT NULL CHECK (question_version > 0),
  session_id uuid NOT NULL,
  correct boolean NOT NULL,
  checked_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX practice_checks_owner_class_time ON practice_checks (kinde_subject, class_number, checked_at DESC);
