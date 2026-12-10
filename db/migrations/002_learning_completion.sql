-- Apply manually to the intended database after review; never on startup.
CREATE TABLE learner_topic_completions (
  kinde_subject text NOT NULL REFERENCES learner_profiles(kinde_subject) ON DELETE CASCADE,
  class_number smallint NOT NULL CHECK (class_number BETWEEN 1 AND 10),
  subject text NOT NULL CHECK (subject IN ('maths', 'science', 'english')),
  topic_id text NOT NULL CHECK (length(topic_id) BETWEEN 1 AND 255),
  completed_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (kinde_subject, class_number, subject, topic_id)
);
