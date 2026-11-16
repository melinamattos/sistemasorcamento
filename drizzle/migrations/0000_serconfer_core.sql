CREATE TYPE public.app_role AS ENUM ('admin','user');
CREATE TABLE public.user_roles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own roles readable" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid());

CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user_role()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.user_roles(user_id, role)
  VALUES (NEW.id, CASE WHEN lower(NEW.email) = 'adm@serconfer.app' THEN 'admin'::public.app_role ELSE 'user'::public.app_role END)
  ON CONFLICT DO NOTHING;
  RETURN NEW;
END $$;
CREATE TRIGGER on_auth_user_created_role AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();

CREATE TABLE public.app_data (
  collection text NOT NULL,
  id text NOT NULL,
  data jsonb NOT NULL,
  updated_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (collection, id)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.app_data TO authenticated;
GRANT ALL ON public.app_data TO service_role;
ALTER TABLE public.app_data ENABLE ROW LEVEL SECURITY;
CREATE POLICY "read all" ON public.app_data FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert" ON public.app_data FOR INSERT TO authenticated
  WITH CHECK (collection IN ('quotes','clients','products','events') OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "update" ON public.app_data FOR UPDATE TO authenticated
  USING (collection IN ('quotes','clients','products','events') OR public.has_role(auth.uid(),'admin'))
  WITH CHECK (collection IN ('quotes','clients','products','events') OR public.has_role(auth.uid(),'admin'));
CREATE POLICY "delete" ON public.app_data FOR DELETE TO authenticated
  USING (collection IN ('quotes','clients','products','events') OR public.has_role(auth.uid(),'admin'));
ALTER PUBLICATION supabase_realtime ADD TABLE public.app_data;

INSERT INTO public.app_data(collection,id,data) VALUES
('companies','serconfer','{"id":"serconfer","shortName":"SERCONFER","name":"M SERCONFER SERVIÇOS EIRELI","cnpj":"06.203.214/0001-41","ie":"","address":"Av. Dr. Gerino de Souza Filho, Nº 1073 Galpão 12 - Lauro de Freitas-BA - CEP 42738-200","phone":"(71) 99966-7518 / 98794-2636","email":"valmirserconfer@hotmail.com / fabricioserconfer@hotmail.com"}'::jsonb),
('companies','vcas','{"id":"vcas","shortName":"VCAS","name":"VCA''S - SERRALHERIA IND. COMERCIO EIRELI - ME","cnpj":"10.344.443/0001-53","ie":"78.353.503","address":"Av. Dr. Gerino de Souza Filho, 1061 Galpão 10 - Itinga - Lauro de Freitas-BA - CEP 42700-000","phone":"(71) 99966-7518 / 98794-2636","email":"valmirserconfer@hotmail.com / fabricioserconfer@hotmail.com"}'::jsonb),
('companies','vgmetal','{"id":"vgmetal","shortName":"VG METAL","name":"VG METAL SERRALHERIA LTDA","cnpj":"54.537.260/0001-20","ie":"","address":"Av. Fortaleza - 573 Galpão 06 - Lauro de Freitas-BA - CEP 42.738-595","phone":"(71) 99966-7518 / 98794-2636","email":"valmirserconfer@hotmail.com / fabricioserconfer@hotmail.com"}'::jsonb),
('companies','mfp','{"id":"mfp","shortName":"MFP","name":"MFP SERRALHERIA INDUSTRIA E COMÉRCIO EIRELI","cnpj":"23.493.099/0001-06","ie":"","address":"Av. Dr. Gerino de Souza Filho, 1215 - Lauro de Freitas-BA - CEP 42738-200","phone":"(71) 99966-7518 / 98794-2636","email":"valmirserconfer@hotmail.com / fabricioserconfer@hotmail.com"}'::jsonb),
('clients','cli-1','{"id":"cli-1","name":"CILICON","cnpj":"06.203.214/0001-41","contact":"ENGº CAMILA","phone":"(71) 99966-7518","email":"camila@cilicon.com.br","address":"Salvador - BA"}'::jsonb),
('clients','cli-2','{"id":"cli-2","name":"Construtora Almeida Ltda","cnpj":"14.892.310/0001-88","contact":"Eng. Roberto Almeida","phone":"(71) 99123-4455","email":"compras@construtoraalmeida.com.br","address":"Rua das Obras, 88 - Lauro de Freitas - BA"}'::jsonb),
('clients','cli-3','{"id":"cli-3","name":"João Ferreira da Silva","cnpj":"321.654.987-00","contact":"João Ferreira","phone":"(71) 98845-1122","email":"joao.ferreira@email.com","address":"Villas do Atlântico - Lauro de Freitas - BA"}'::jsonb),
('clients','cli-4','{"id":"cli-4","name":"Prefeitura Municipal — Sec. de Obras","cnpj":"13.927.819/0001-40","contact":"Eng. Marcos","phone":"(71) 3288-0000","email":"obras@laurodefreitas.ba.gov.br","address":"Praça Matriz - Lauro de Freitas - BA"}'::jsonb),
('products','prod-1','{"id":"prod-1","name":"Portão de Correr Galvanizado — Chapa Lambri (PU WEG)","description":"PORTÃO DE CORRER GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.","dimensions":"2,00 x 2,50 m","unit":"PÇ","unitPrice":7212.6,"laborPrice":801.4}'::jsonb),
('products','prod-2','{"id":"prod-2","name":"Portão de Correr Duas Folhas Sentido ao Contrário — Lambri","description":"PORTÃO DE CORRER DUAS FOLHAS SENTIDO AO CONTRÁRIO, GALVANIZADO COM TRILHO SUPERIOR E INFERIOR, ROLETES E ROLDANAS, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.","dimensions":"2,60 x 3,10 m","unit":"PÇ","unitPrice":12034.8,"laborPrice":1337.2}'::jsonb),
('products','prod-3','{"id":"prod-3","name":"Portão de Abrir Galvanizado com Tela Galvanizada","description":"PORTÃO DE ABRIR GALVANIZADO COM TELA DE GALVANIZADA, GONZOS, BATENTE LATERAIS E SUPERIOR, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO.","dimensions":"1,60 x 2,10 m","unit":"PÇ","unitPrice":4050,"laborPrice":450}'::jsonb),
('products','prod-4','{"id":"prod-4","name":"Portão de Abrir Duas Folhas — Batente Cantoneira e Lambri","description":"PORTÃO DE ABRIR DUAS FOLHAS, GALVANIZADO, BATENTE EM CANTONEIRA, COM PINTURA BI-COMPONENTE MARCA WEG EM PU, PORTA CADEADO E TRINCO E FECHAMENTO EM CHAPA LAMBRI.","dimensions":"2,60 x 2,60 m","unit":"PÇ","unitPrice":10093.5,"laborPrice":1121.5}'::jsonb),
('products','prod-5','{"id":"prod-5","name":"Guarda-Corpo e Corrimão Tubular Galvanizado","description":"GUARDA-CORPO E CORRIMÃO EM TUBO GALVANIZADO 2\" PAREDE 2,00 MM COM PINTURA BI-COMPONENTE WEG EM PU GRAFITE RAL 76016.","dimensions":"10,00 x 1,10 m","unit":"CJ","unitPrice":5400,"laborPrice":650}'::jsonb),
('commissions','com-eduardo','{"id":"com-eduardo","seller":"Eduardo","rate":10}'::jsonb),
('commissions','com-fabricio','{"id":"com-fabricio","seller":"Fabricio","rate":15}'::jsonb);