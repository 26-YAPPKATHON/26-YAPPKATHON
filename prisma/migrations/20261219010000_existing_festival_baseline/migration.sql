CREATE TABLE public.festivals (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 title text NOT NULL CHECK (length(btrim(title)) > 0),
 title_key text GENERATED ALWAYS AS (lower(regexp_replace(title, '[^[:alnum:]]', '', 'g'))) STORED,
 edition text NOT NULL CHECK (length(btrim(edition)) > 0),
 region text NOT NULL CHECK (length(btrim(region)) > 0),
 venue text NOT NULL CHECK (length(btrim(venue)) > 0),
 start_date date NOT NULL,
 end_date date NOT NULL CHECK (end_date >= start_date),
 source_url text NOT NULL CHECK (source_url ~ '^https://'),
 verified_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT festivals_identity UNIQUE (title_key, region, start_date, end_date)
);
ALTER TABLE public.festivals ENABLE ROW LEVEL SECURITY;
CREATE TABLE public.festival_travel_packages (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 festival_id uuid NOT NULL REFERENCES public.festivals(id),
 schedule_status text NOT NULL DEFAULT 'unplanned' CHECK (schedule_status IN ('unplanned','confirmed')),
 recruitment_status text NOT NULL DEFAULT 'unavailable' CHECK (recruitment_status IN ('unavailable','open','closed','cancelled')),
 origin_city text NOT NULL DEFAULT '서울' CHECK (origin_city = '서울'),
 visit_date date,
 outbound_origin_stop text CHECK (length(btrim(outbound_origin_stop)) > 0),
 outbound_destination_stop text CHECK (length(btrim(outbound_destination_stop)) > 0),
 return_origin_stop text CHECK (length(btrim(return_origin_stop)) > 0),
 return_destination_stop text CHECK (length(btrim(return_destination_stop)) > 0),
 outbound_departure_at timestamptz,
 outbound_arrival_at timestamptz,
 return_departure_at timestamptz,
 return_arrival_at timestamptz,
 round_trip_fare_krw integer CHECK (round_trip_fare_krw >= 0),
 recruitment_target integer CHECK (recruitment_target > 0 AND recruitment_target % 2 = 0),
 capacity integer CHECK (capacity > 0 AND capacity % 2 = 0),
 recruitment_deadline timestamptz,
 registered_count integer NOT NULL DEFAULT 0 CHECK (registered_count >= 0),
 created_at timestamptz NOT NULL DEFAULT CURRENT_TIMESTAMP,
 CONSTRAINT travel_confirmed_requires_both_legs CHECK (schedule_status <> 'confirmed' OR (
 visit_date IS NOT NULL AND outbound_origin_stop IS NOT NULL AND outbound_destination_stop IS NOT NULL
 AND return_origin_stop IS NOT NULL AND return_destination_stop IS NOT NULL
 AND outbound_departure_at IS NOT NULL AND outbound_arrival_at IS NOT NULL
 AND return_departure_at IS NOT NULL AND return_arrival_at IS NOT NULL)),
 CONSTRAINT travel_time_order CHECK (outbound_departure_at < outbound_arrival_at AND outbound_arrival_at <= return_departure_at AND return_departure_at < return_arrival_at),
 CONSTRAINT travel_same_or_next_day CHECK ((return_arrival_at AT TIME ZONE 'Asia/Seoul')::date - (outbound_departure_at AT TIME ZONE 'Asia/Seoul')::date BETWEEN 0 AND 1),
 CONSTRAINT travel_visit_dates CHECK ((outbound_arrival_at AT TIME ZONE 'Asia/Seoul')::date = visit_date AND (return_departure_at AT TIME ZONE 'Asia/Seoul')::date BETWEEN visit_date AND visit_date + 1),
 CONSTRAINT travel_target_capacity CHECK (recruitment_target <= capacity AND registered_count <= capacity),
 CONSTRAINT travel_open_requires_operations CHECK (recruitment_status <> 'open' OR (
 schedule_status = 'confirmed' AND round_trip_fare_krw IS NOT NULL AND recruitment_target IS NOT NULL
 AND capacity IS NOT NULL AND recruitment_deadline IS NOT NULL AND recruitment_deadline <= outbound_departure_at - INTERVAL '72 hours'
 AND registered_count < recruitment_target)),
 CONSTRAINT travel_fixed_departure_identity UNIQUE (festival_id,outbound_departure_at,outbound_origin_stop)
);
CREATE UNIQUE INDEX travel_one_unplanned_per_festival ON public.festival_travel_packages(festival_id) WHERE schedule_status='unplanned';
CREATE FUNCTION public.validate_festival_package_visit() RETURNS trigger LANGUAGE plpgsql SET search_path=pg_catalog,public AS $$
DECLARE starts date; ends date;
BEGIN
 SELECT start_date,end_date INTO starts,ends FROM public.festivals WHERE id=NEW.festival_id;
 IF NEW.visit_date IS NOT NULL AND (NEW.visit_date < starts OR NEW.visit_date > ends) THEN
  RAISE EXCEPTION 'Visit outside festival dates' USING ERRCODE='23514';
 END IF;
 IF NEW.return_departure_at IS NOT NULL AND ((NEW.return_departure_at AT TIME ZONE 'Asia/Seoul')::date < starts OR (NEW.return_departure_at AT TIME ZONE 'Asia/Seoul')::date > ends) THEN
  RAISE EXCEPTION 'Local return outside festival dates' USING ERRCODE='23514';
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER festival_package_visit_guard BEFORE INSERT OR UPDATE ON public.festival_travel_packages FOR EACH ROW EXECUTE FUNCTION public.validate_festival_package_visit();
ALTER TABLE public.festival_travel_packages ENABLE ROW LEVEL SECURITY;
