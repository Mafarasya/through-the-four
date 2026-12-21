create table if not exists answers (
  id integer generated always as identity primary key,
  answer_key text not null,
  answer_label text not null,
  stage text not null default 'production',
  created_at timestamptz not null default now()
);

create index if not exists answers_stage_created_idx
  on answers (stage, created_at desc);
