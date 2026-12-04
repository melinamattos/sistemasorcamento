DROP POLICY "read all" ON public.app_data;

CREATE POLICY "read shared collections"
ON public.app_data
FOR SELECT
TO authenticated
USING (collection IN ('companies', 'quotes', 'clients', 'products', 'events', 'commissions'));