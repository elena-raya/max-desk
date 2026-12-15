-- Weekly first-pass acceptance and the three denial causes used in the client report.
select week,
       count(*)                                                 as claims,
       round(100.0 * (1 - sum(denied) * 1.0 / count(*)), 1)     as first_pass_acceptance_pct,
       sum(denied)                                              as denied,
       sum(case when denied = 1 and lesion_count is null then 1 else 0 end) as missing_lesion_count,
       sum(case when denied = 1 and modifier_25_missing = 1 then 1 else 0 end) as missing_modifier_25,
       sum(case when denied = 1 and diagnosis_general = 1 then 1 else 0 end)  as diagnosis_too_general
from claims
group by week
order by week;
