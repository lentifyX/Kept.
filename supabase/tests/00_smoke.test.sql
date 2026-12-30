begin;
select plan(1);

select has_schema('public', 'skema public tersedia');

select * from finish();
rollback;
