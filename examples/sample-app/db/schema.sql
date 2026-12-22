-- LankaLearn core schema (PostgreSQL)
create table users (
  id              uuid primary key default gen_random_uuid(),
  full_name       text not null,
  email           text not null unique,
  phone           text not null,
  nic             text not null,              -- national identity card number
  date_of_birth   date not null,
  home_address    text not null,
  religion        text,                       -- "for community features"
  password_md5    text not null,
  marketing_opt_in boolean default true,
  created_at      timestamptz default now(),
  deleted_at      timestamptz
);

create table students (
  id              uuid primary key default gen_random_uuid(),
  parent_id       uuid references users(id),
  name            text not null,
  age             int not null,               -- most students are 10–15
  school          text,
  grade_reports   jsonb,
  learning_difficulty_notes text,             -- e.g. dyslexia, ADHD
  created_at      timestamptz default now()
);

create table tutor_ratings (
  id              bigserial primary key,
  tutor_id        uuid references users(id),
  student_id      uuid references students(id),
  score           int,
  ai_risk_flag    boolean,                    -- set by nightly model; auto-suspends tutors
  created_at      timestamptz default now()
);

create table request_logs (
  id              bigserial primary key,
  path            text,
  body            jsonb,                      -- full request body
  ip              inet,
  created_at      timestamptz default now()
);
