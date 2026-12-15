-- Sample claims, as loaded from data/sample-claims.csv (invented data).
create table claims (
  claim_id             integer primary key,
  week                 integer not null,     -- 1 to 8
  ehr                  text    not null,     -- invented connections A to D
  lesion_count         integer,              -- null when the field did not arrive
  modifier_25_missing  integer not null,     -- 1 when a visit billed with a procedure has no modifier 25
  diagnosis_general    integer not null,     -- 1 when the diagnosis was less specific than the note supports
  denied               integer not null
);

-- Production shape of the monitor described in docs/monitor-spec.md
create table field_completeness (
  connection_id   text    not null,
  field_name      text    not null,          -- 'lesion_count', 'modifier_25', 'rendering_npi'
  service_date    date    not null,
  claims_total    integer not null,
  claims_present  integer not null,
  primary key (connection_id, field_name, service_date)
);
