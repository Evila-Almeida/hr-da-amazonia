-- Atualiza o que foi salvo no portal antes das mudanças pedidas pela diretoria.
-- Só troca o que ainda está com o texto antigo: edições posteriores do marketing ficam como estão.

-- Missão, Visão e Valores (Textos e números)
UPDATE "site_texts"
SET "data" = jsonb_set("data", '{mission}', to_jsonb('Entregar soluções logísticas efetivas e inovadoras ao mercado, focada na excelência em cada operação.'::text)),
    "updated_at" = CURRENT_TIMESTAMP
WHERE "id" = 1 AND "data"->>'mission' LIKE 'Fazer do ato de Transportar%';

UPDATE "site_texts"
SET "data" = jsonb_set("data", '{vision}', to_jsonb('Ser referência nacional na multimodalidade logística, aliando tecnologia e pessoas.'::text)),
    "updated_at" = CURRENT_TIMESTAMP
WHERE "id" = 1 AND "data"->>'vision' LIKE 'Ser referência na consolidação logística%';

UPDATE "site_texts"
SET "data" = jsonb_set("data", '{values}', '["Clareza", "DNA Próprio", "Parceria", "Família", "Fé", "Engajamento"]'::jsonb),
    "updated_at" = CURRENT_TIMESTAMP
WHERE "id" = 1 AND "data"->'values' @> '["Civismo"]'::jsonb;

-- Ponto de apoio de Santa Catarina (Contatos e redes): entra no primeiro item que já lista pontos de apoio
DO $$
DECLARE
  d jsonb;
  idx int := -1;
BEGIN
  SELECT "data" INTO d FROM "site_settings" WHERE "id" = 1;
  IF d IS NULL OR jsonb_typeof(d->'branches') <> 'array' OR (d->'branches')::text ILIKE '%Santa Catarina%' THEN
    RETURN;
  END IF;
  FOR i IN 0 .. jsonb_array_length(d->'branches') - 1 LOOP
    IF coalesce(d->'branches'->i->>'support', '') <> '' THEN
      idx := i;
      EXIT;
    END IF;
  END LOOP;
  IF idx = -1 THEN
    RETURN;
  END IF;
  UPDATE "site_settings"
  SET "data" = jsonb_set("data", ARRAY['branches', idx::text, 'support'], to_jsonb((d->'branches'->idx->>'support') || ', Santa Catarina/SC')),
      "updated_at" = CURRENT_TIMESTAMP
  WHERE "id" = 1;
END $$;