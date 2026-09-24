CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  desired_username text;
  final_username text;
  attempts int := 0;
BEGIN
  desired_username := COALESCE(NULLIF(NEW.raw_user_meta_data->>'username',''), NULLIF(split_part(COALESCE(NEW.email,''),'@',1),''));
  final_username := desired_username;
  LOOP
    BEGIN
      INSERT INTO public.profiles (id, username, full_name, role, department_id)
      VALUES (
        NEW.id,
        final_username,
        COALESCE(NULLIF(NEW.raw_user_meta_data->>'full_name',''), desired_username),
        CASE WHEN NEW.raw_user_meta_data->>'role' IN ('student','faculty') THEN NEW.raw_user_meta_data->>'role' ELSE 'student' END,
        NULLIF(NEW.raw_user_meta_data->>'department_id','')
      );
      EXIT;
    EXCEPTION WHEN unique_violation THEN
      attempts := attempts + 1;
      IF attempts > 5 THEN RAISE; END IF;
      final_username := desired_username || '_' || substring(NEW.id::text from 1 for 4) || CASE WHEN attempts > 1 THEN attempts::text ELSE '' END;
    END;
  END LOOP;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
