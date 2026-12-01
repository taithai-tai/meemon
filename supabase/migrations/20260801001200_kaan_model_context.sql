-- Only the Edge Function can load the assistant's private instructions.
create function public.kaan_model_context_v1()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'enabled', settings.enabled,
    'instructions', case when settings.enabled then settings.instructions else '' end,
    'documents', case when settings.enabled then coalesce(
      (select jsonb_agg(jsonb_build_object(
        'title', doc.title,
        'question', doc.question,
        'content', doc.content,
        'language', doc.language
      ) order by doc.updated_at desc, doc.id)
       from public.kaan_knowledge_documents doc
       where doc.status = 'published'), '[]'::jsonb
    ) else '[]'::jsonb end
  )
  from public.kaan_assistant_settings settings;
$$;

revoke all on function public.kaan_model_context_v1() from public, anon, authenticated, service_role;
grant execute on function public.kaan_model_context_v1() to service_role;
