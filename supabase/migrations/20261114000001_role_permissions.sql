-- ============================================================
-- Migration: role_permissions system
-- ============================================================

-- 1. Add is_site_admin to site_memberships
ALTER TABLE public.site_memberships
  ADD COLUMN IF NOT EXISTS is_site_admin boolean NOT NULL DEFAULT false;

-- 2. Create role_permissions table
CREATE TABLE IF NOT EXISTS public.role_permissions (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id     uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  site_id     uuid REFERENCES public.sites(id) ON DELETE CASCADE,  -- NULL = global permission
  permission  text NOT NULL,
  granted_by  uuid REFERENCES public.profiles(id) ON DELETE SET NULL,
  created_at  timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, site_id, permission)
);

-- Index for fast per-user lookups
CREATE INDEX IF NOT EXISTS role_permissions_user_id_idx ON public.role_permissions (user_id);
CREATE INDEX IF NOT EXISTS role_permissions_site_id_idx  ON public.role_permissions (site_id);

-- 3. Enable RLS
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "role_permissions_select" ON public.role_permissions;
DROP POLICY IF EXISTS "role_permissions_insert" ON public.role_permissions;
DROP POLICY IF EXISTS "role_permissions_delete" ON public.role_permissions;

-- SELECT policy: own rows, super_admin, or site_admin of the matching site
CREATE POLICY "role_permissions_select" ON public.role_permissions
  FOR SELECT USING (
    user_id = auth.uid()
    OR public.is_super_admin()
    OR (
      site_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.site_memberships m
        WHERE m.user_id = auth.uid()
          AND m.site_id = role_permissions.site_id
          AND m.is_site_admin = true
      )
    )
  );

-- INSERT policy: super_admin or site_admin of the target site
CREATE POLICY "role_permissions_insert" ON public.role_permissions
  FOR INSERT WITH CHECK (
    public.is_super_admin()
    OR (
      site_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.site_memberships m
        WHERE m.user_id = auth.uid()
          AND m.site_id = role_permissions.site_id
          AND m.is_site_admin = true
      )
    )
  );

-- DELETE policy: super_admin or site_admin of the target site
CREATE POLICY "role_permissions_delete" ON public.role_permissions
  FOR DELETE USING (
    public.is_super_admin()
    OR (
      site_id IS NOT NULL
      AND EXISTS (
        SELECT 1 FROM public.site_memberships m
        WHERE m.user_id = auth.uid()
          AND m.site_id = role_permissions.site_id
          AND m.is_site_admin = true
      )
    )
  );

-- 4. Helper function: has_permission(target_user_id, perm, target_site_id)
CREATE OR REPLACE FUNCTION public.has_permission(
  target_user_id uuid,
  perm           text,
  target_site_id uuid DEFAULT NULL
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = target_user_id AND is_super_admin = true
  )
  OR EXISTS (
    -- Global permission (site_id IS NULL)
    SELECT 1 FROM public.role_permissions
    WHERE user_id = target_user_id
      AND site_id IS NULL
      AND permission = perm
  )
  OR (
    target_site_id IS NOT NULL
    AND EXISTS (
      -- Site-scoped permission
      SELECT 1 FROM public.role_permissions
      WHERE user_id = target_user_id
        AND site_id = target_site_id
        AND permission = perm
    )
  );
$$;

-- 5. Helper function: caller_has_permission(perm, target_site_id)
CREATE OR REPLACE FUNCTION public.caller_has_permission(
  perm           text,
  target_site_id uuid DEFAULT NULL
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT public.has_permission(auth.uid(), perm, target_site_id);
$$;
