-- 账号引导与 GitHub 登录兼容
--
-- 目标：
-- 1. 用户名密码注册和 GitHub OAuth 首次登录都能自动建立 profiles；
-- 2. 第一个注册用户自动成为管理员，解决“没有管理员就没人能建号”的死锁；
-- 3. GitHub 返回的 user_name / preferred_username / avatar_url 能正确落库。

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_username text;
  v_avatar_url text;
  v_has_admin boolean;
BEGIN
  v_username := COALESCE(
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'username'), ''),
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'user_name'), ''),
    NULLIF(btrim(NEW.raw_user_meta_data ->> 'preferred_username'), ''),
    NULLIF(btrim(split_part(COALESCE(NEW.email, ''), '@', 1)), ''),
    'user_' || substr(NEW.id::text, 1, 8)
  );

  -- profiles.username 只接受 ASCII 标识符；中文姓名等资料不放进登录名。
  v_username := left(regexp_replace(v_username, '[^A-Za-z0-9_.-]', '_', 'g'), 40);
  IF length(v_username) < 3 THEN
    v_username := left(v_username || '_' || substr(NEW.id::text, 1, 8), 40);
  END IF;

  -- 同名时用用户 ID 前缀消歧，保证注册不会因为用户名冲突而整体失败。
  IF EXISTS (SELECT 1 FROM public.profiles WHERE username = v_username) THEN
    v_username := left(v_username, 28) || '_' || substr(NEW.id::text, 1, 8);
  END IF;

  v_avatar_url := NULLIF(btrim(NEW.raw_user_meta_data ->> 'avatar_url'), '');

  INSERT INTO public.profiles (id, username, avatar_url)
  VALUES (NEW.id, v_username, v_avatar_url)
  ON CONFLICT (id) DO NOTHING;

  -- 首个账号提升为管理员；事务级 advisory lock 避免两个并发首次注册都拿到 admin。
  PERFORM pg_advisory_xact_lock(hashtext('public.user_roles.admin_bootstrap'));
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') INTO v_has_admin;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (
    NEW.id,
    CASE WHEN v_has_admin THEN 'user'::public.app_role ELSE 'admin'::public.app_role END
  )
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- 已有项目如果还没有管理员，把最早创建的账号补成管理员。
DO $$
DECLARE
  v_admin_id uuid;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') THEN
    SELECT id
      INTO v_admin_id
      FROM public.profiles
     ORDER BY created_at ASC NULLS LAST, id ASC
     LIMIT 1;

    IF v_admin_id IS NOT NULL THEN
      INSERT INTO public.user_roles (user_id, role)
      VALUES (v_admin_id, 'admin'::public.app_role)
      ON CONFLICT (user_id, role) DO NOTHING;
    END IF;
  END IF;
END;
$$;
