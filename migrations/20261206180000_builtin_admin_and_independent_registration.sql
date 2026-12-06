-- 独立注册与内置管理员
--
-- 目标：
-- 1. 公开注册只创建普通用户，不再按“是否已有管理员”分配角色；
-- 2. 幂等确保内置管理员 shijingqi522 存在，并拥有 admin 角色；
-- 3. 已有同名账号不重置密码，避免覆盖用户后续修改。

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_username text;
  v_avatar_url text;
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

  -- 公开注册一律是普通用户；管理员只能由受控迁移或管理端授予。
  INSERT INTO public.user_roles (user_id, role)
  VALUES (NEW.id, 'user'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

DO $$
DECLARE
  v_admin_id uuid;
  v_email text := 'shijingqi522@meoo.local';
  v_username text := 'shijingqi522';
BEGIN
  SELECT id INTO v_admin_id
  FROM auth.users
  WHERE email = v_email
  LIMIT 1;

  IF v_admin_id IS NULL THEN
    v_admin_id := gen_random_uuid();

    INSERT INTO auth.users (
      instance_id,
      id,
      aud,
      role,
      email,
      encrypted_password,
      email_confirmed_at,
      raw_app_meta_data,
      raw_user_meta_data,
      created_at,
      updated_at,
      confirmation_token,
      recovery_token,
      email_change_token_new,
      email_change
    ) VALUES (
      '00000000-0000-0000-0000-000000000000'::uuid,
      v_admin_id,
      'authenticated',
      'authenticated',
      v_email,
      extensions.crypt('shijingqi522', extensions.gen_salt('bf')),
      now(),
      jsonb_build_object('provider', 'email', 'providers', jsonb_build_array('email')),
      jsonb_build_object(
        'username', v_username,
        'email', v_email,
        'email_verified', true,
        'phone_verified', false,
        'sub', v_admin_id::text
      ),
      now(),
      now(),
      '',
      '',
      '',
      ''
    );
  END IF;

  UPDATE auth.users
  SET
    email_confirmed_at = COALESCE(email_confirmed_at, now()),
    updated_at = now()
  WHERE id = v_admin_id;

  INSERT INTO auth.identities (
    user_id,
    provider_id,
    identity_data,
    provider,
    last_sign_in_at,
    created_at,
    updated_at
  ) VALUES (
    v_admin_id,
    v_admin_id::text,
    jsonb_build_object(
      'sub', v_admin_id::text,
      'email', v_email,
      'email_verified', true,
      'phone_verified', false,
      'username', v_username
    ),
    'email',
    now(),
    now(),
    now()
  )
  ON CONFLICT (provider_id, provider) DO NOTHING;

  INSERT INTO public.profiles (id, username)
  VALUES (v_admin_id, v_username)
  ON CONFLICT (id) DO NOTHING;

  INSERT INTO public.user_roles (user_id, role)
  VALUES (v_admin_id, 'admin'::public.app_role)
  ON CONFLICT (user_id, role) DO NOTHING;

  DELETE FROM public.user_roles
  WHERE user_id = v_admin_id
    AND role = 'user'::public.app_role;
END;
$$;
