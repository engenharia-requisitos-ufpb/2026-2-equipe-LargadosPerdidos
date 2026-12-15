-- Issue #40: Permitir que o usuário autenticado edite itens cadastrados por ele
-- Regras de guarda aplicadas no banco:
--   1. Usuário autenticado (auth.uid() obrigatório) e perfil existente em public.perfis.
--   2. Autoria estrita: itens.cadastrado_por_id = auth.uid().
--   3. Status estrito: apenas itens com status = 'disponivel' (bloqueio com FOR UPDATE contra corrida).
--   4. Campos imutáveis preservados: id, entrada, status, cadastrado_por_id, solicitante_id, etc.
--   5. RN-006: categoria 'documentos' força sensivel = true e remove/bloqueia fotos públicas.
--   6. RN-010: data/hora do achado não pode estar no futuro.
--   7. RN-011: limite máximo de 5 fotos ordenadas em public.item_imagens.
--   8. Auditoria: registra evento no log de public.itens_auditoria sem expor a tabela ao perfil usuario.

CREATE OR REPLACE FUNCTION public.editar_proprio_item(
  p_item_id text,
  p_nome text,
  p_categoria text,
  p_descricao text,
  p_local text,
  p_achado_em timestamptz,
  p_foto text DEFAULT NULL,
  p_sensivel boolean DEFAULT false,
  p_fotos text[] DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_perfil record;
  v_item record;
  v_nome text := btrim(COALESCE(p_nome, ''));
  v_categoria text := btrim(COALESCE(p_categoria, ''));
  v_descricao text := btrim(COALESCE(p_descricao, ''));
  v_local text := btrim(COALESCE(p_local, ''));
  v_sensivel boolean := COALESCE(p_sensivel, false) OR btrim(COALESCE(p_categoria, '')) = 'documentos';
  v_fotos text[] := ARRAY[]::text[];
  v_url text;
  v_idx integer := 0;
  v_capa text := NULL;
BEGIN
  IF v_uid IS NULL THEN
    RAISE EXCEPTION 'Autenticação necessária para editar o item.';
  END IF;

  SELECT id, nome, matricula, perfil
    INTO v_perfil
    FROM public.perfis
   WHERE id = v_uid;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Perfil da conta não encontrado.';
  END IF;

  IF v_nome = '' OR v_categoria = '' OR v_descricao = '' OR v_local = '' OR p_achado_em IS NULL THEN
    RAISE EXCEPTION 'Preencha todos os campos obrigatórios.';
  END IF;

  IF char_length(v_nome) > 60 THEN
    RAISE EXCEPTION 'O nome do item pode ter no máximo 60 caracteres.';
  END IF;

  IF char_length(v_descricao) > 280 THEN
    RAISE EXCEPTION 'A descrição pode ter no máximo 280 caracteres.';
  END IF;

  -- RN-010: não permitir data/hora futura (tolerância de 5 min para variação de relógio)
  IF p_achado_em > now() + interval '5 minutes' THEN
    RAISE EXCEPTION 'A data e hora em que o item foi achado não pode estar no futuro.';
  END IF;

  -- Trava a linha para evitar condição de corrida com solicitações simultâneas
  SELECT id, status, cadastrado_por_id
    INTO v_item
    FROM public.itens
   WHERE id = p_item_id
     FOR UPDATE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Item não encontrado.';
  END IF;

  IF v_item.cadastrado_por_id IS DISTINCT FROM v_uid THEN
    RAISE EXCEPTION 'Você só pode editar itens cadastrados por você.';
  END IF;

  IF v_item.status <> 'disponivel' THEN
    RAISE EXCEPTION 'Só é possível editar itens que ainda estão disponíveis.';
  END IF;

  -- RN-006 e RN-011: itens sensíveis/documentos não mantêm fotos públicas; máximo de 5 fotos
  IF NOT v_sensivel THEN
    IF p_fotos IS NOT NULL THEN
      SELECT COALESCE(array_agg(btrim(u) ORDER BY ord), ARRAY[]::text[])
        INTO v_fotos
        FROM unnest(p_fotos) WITH ORDINALITY AS t(u, ord)
       WHERE u IS NOT NULL AND btrim(u) <> '';
    ELSIF p_foto IS NOT NULL AND btrim(p_foto) <> '' THEN
      v_fotos := ARRAY[btrim(p_foto)];
    END IF;

    IF COALESCE(array_length(v_fotos, 1), 0) > 5 THEN
      RAISE EXCEPTION 'Limite máximo de 5 fotos por item.';
    END IF;

    IF COALESCE(array_length(v_fotos, 1), 0) > 0 THEN
      v_capa := v_fotos[1];
    END IF;
  END IF;

  UPDATE public.itens
     SET nome = v_nome,
         categoria = v_categoria,
         descricao = v_descricao,
         local = v_local,
         achado_em = p_achado_em,
         foto = v_capa,
         sensivel = v_sensivel
   WHERE id = p_item_id;

  DELETE FROM public.item_imagens
   WHERE item_id = p_item_id;

  IF NOT v_sensivel AND COALESCE(array_length(v_fotos, 1), 0) > 0 THEN
    FOREACH v_url IN ARRAY v_fotos LOOP
      INSERT INTO public.item_imagens (item_id, url, ordem)
      VALUES (p_item_id, v_url, v_idx);
      v_idx := v_idx + 1;
    END LOOP;
  END IF;

  UPDATE public.itens_auditoria
     SET log = COALESCE(log, '[]'::jsonb) || jsonb_build_array(
       jsonb_build_object(
         'acao', 'Cadastro editado pelo autor',
         'em', to_char(now() AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'),
         'quem', v_perfil.nome
       )
     )
   WHERE item_id = p_item_id;

  RETURN true;
END;
$$;

REVOKE ALL ON FUNCTION public.editar_proprio_item(text, text, text, text, text, timestamptz, text, boolean, text[]) FROM PUBLIC;
REVOKE ALL ON FUNCTION public.editar_proprio_item(text, text, text, text, text, timestamptz, text, boolean, text[]) FROM anon;
GRANT EXECUTE ON FUNCTION public.editar_proprio_item(text, text, text, text, text, timestamptz, text, boolean, text[]) TO authenticated;
