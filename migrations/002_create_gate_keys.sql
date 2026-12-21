create table if not exists gate_keys (
  id integer primary key,
  secret text not null
);
