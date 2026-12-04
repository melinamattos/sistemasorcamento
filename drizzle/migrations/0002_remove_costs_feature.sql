DELETE FROM public.app_data WHERE collection IN ('costs', 'cost_categories');

DROP POLICY insert ON public.app_data;
CREATE POLICY insert ON public.app_data
FOR INSERT TO authenticated
WITH CHECK (collection IN ('quotes', 'clients', 'products', 'events') OR public.has_role(auth.uid(), 'admin'));

DROP POLICY update ON public.app_data;
CREATE POLICY update ON public.app_data
FOR UPDATE TO authenticated
USING (collection IN ('quotes', 'clients', 'products', 'events') OR public.has_role(auth.uid(), 'admin'))
WITH CHECK (collection IN ('quotes', 'clients', 'products', 'events') OR public.has_role(auth.uid(), 'admin'));

DROP POLICY delete ON public.app_data;
CREATE POLICY delete ON public.app_data
FOR DELETE TO authenticated
USING (collection IN ('quotes', 'clients', 'products', 'events') OR public.has_role(auth.uid(), 'admin'));