DROP POLICY IF EXISTS "insert" ON public.app_data;
DROP POLICY IF EXISTS "update" ON public.app_data;
DROP POLICY IF EXISTS "delete" ON public.app_data;
CREATE POLICY "insert" ON public.app_data FOR INSERT TO authenticated WITH CHECK (collection = ANY (ARRAY['quotes','clients','products','events','costs','cost_categories']) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "update" ON public.app_data FOR UPDATE TO authenticated USING (collection = ANY (ARRAY['quotes','clients','products','events','costs','cost_categories']) OR public.has_role(auth.uid(),'admin')) WITH CHECK (collection = ANY (ARRAY['quotes','clients','products','events','costs','cost_categories']) OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "delete" ON public.app_data FOR DELETE TO authenticated USING (collection = ANY (ARRAY['quotes','clients','products','events','costs','cost_categories']) OR public.has_role(auth.uid(),'admin'));