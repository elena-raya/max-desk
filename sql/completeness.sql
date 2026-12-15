-- Share of claims that arrived with a lesion count, per EHR connection and week.
-- This is the query behind the integration-map chart and the drop alert.
select ehr                                   as connection,
       week,
       count(*)                              as claims,
       round(100.0 * sum(case when lesion_count is not null then 1 else 0 end) / count(*)) as pct_with_count
from claims
where ehr = 'B'
group by ehr, week
order by week;
