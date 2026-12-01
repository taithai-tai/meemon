create table public.kaan_knowledge_documents (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(btrim(title)) between 1 and 120),
  question text not null default '' check (char_length(question) <= 300),
  content text not null check (char_length(btrim(content)) between 1 and 8000),
  language text not null check (language in ('th', 'en', 'both')),
  source_url text check (
    source_url is null or (
      char_length(source_url) <= 500
      and source_url !~ '[[:cntrl:][:space:]]'
      and strpos(source_url, chr(92)) = 0
      and source_url ~ '^(/v3($|[/?#])|https://[^/?#]+)'
    )
  ),
  status text not null default 'draft' check (status in ('draft', 'published')),
  revision integer not null default 1 check (revision > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.kaan_assistant_settings (
  singleton boolean primary key default true check (singleton),
  enabled boolean not null default true,
  greeting_th text not null default 'สวัสดีค่ะ น้องก้านช่วยแนะนำ Meemon และค้นหาสินค้าให้ได้ค่ะ' check (char_length(greeting_th) <= 300),
  greeting_en text not null default 'Hi! I’m Nong Kaan. Ask me about Meemon or browse the shop with me.' check (char_length(greeting_en) <= 300),
  instructions text not null default '' check (char_length(instructions) <= 8000),
  revision integer not null default 1 check (revision > 0),
  updated_at timestamptz not null default now()
);

insert into public.kaan_assistant_settings(singleton) values (true);

alter table public.kaan_knowledge_documents enable row level security;
alter table public.kaan_assistant_settings enable row level security;
revoke all on public.kaan_knowledge_documents from public, anon, authenticated, service_role;
revoke all on public.kaan_assistant_settings from public, anon, authenticated, service_role;

create index kaan_published_documents_updated_idx on public.kaan_knowledge_documents(updated_at desc, id)
where status = 'published';

create function public.kaan_document_json_v1(document public.kaan_knowledge_documents)
returns jsonb
language sql immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'id', document.id, 'title', document.title, 'question', document.question,
    'content', document.content, 'language', document.language, 'sourceUrl', document.source_url,
    'status', document.status, 'revision', document.revision,
    'createdAt', document.created_at, 'updatedAt', document.updated_at
  );
$$;

create function public.kaan_public_settings_json_v1(settings public.kaan_assistant_settings)
returns jsonb
language sql immutable
set search_path = ''
as $$
  select jsonb_build_object(
    'enabled', settings.enabled, 'greetingTh', settings.greeting_th, 'greetingEn', settings.greeting_en,
    'updatedAt', settings.updated_at
  );
$$;

create function public.kaan_admin_settings_json_v1(settings public.kaan_assistant_settings)
returns jsonb
language sql immutable
set search_path = ''
as $$
  select public.kaan_public_settings_json_v1(settings)
    || jsonb_build_object('instructions', settings.instructions, 'revision', settings.revision);
$$;

create function public.kaan_require_admin_v1(p_actor_id uuid)
returns void
language plpgsql
set search_path = ''
as $$
begin
  perform 1 from public.admin_profiles
  where user_id = p_actor_id and active
  for share;
  if not found then
    raise exception using errcode = '42501', message = 'KAAN_ADMIN_REQUIRED';
  end if;
end;
$$;

-- The public projection deliberately excludes draft rows and private instructions.
create function public.kaan_public_knowledge_v1()
returns jsonb
language sql stable security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'documents', case when settings.enabled then coalesce(
      (select jsonb_agg(public.kaan_document_json_v1(doc) order by doc.updated_at desc, doc.id)
       from public.kaan_knowledge_documents doc where doc.status = 'published'), '[]'::jsonb
    ) else '[]'::jsonb end,
    'settings', public.kaan_public_settings_json_v1(settings)
  )
  from public.kaan_assistant_settings settings;
$$;

create function public.kaan_admin_state_v1(p_actor_id uuid)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
begin
  perform public.kaan_require_admin_v1(p_actor_id);
  return (
    select jsonb_build_object(
      'documents', coalesce(
        (select jsonb_agg(public.kaan_document_json_v1(doc) order by doc.updated_at desc, doc.id)
         from public.kaan_knowledge_documents doc), '[]'::jsonb
      ),
      'settings', public.kaan_admin_settings_json_v1(settings),
      'catalog', jsonb_build_object(
        'productCount', (select count(*) from public.products where status <> 'inactive'),
        'updatedAt', greatest(
          (select max(updated_at) from public.products),
          (select max(updated_at) from public.product_skus),
          (select max(created_at) from public.audit_logs where entity_type = 'product')
        )
      )
    )
    from public.kaan_assistant_settings settings
  );
end;
$$;

create function public.kaan_save_document_v1(
  p_actor_id uuid, p_id uuid, p_revision integer, p_title text, p_question text,
  p_content text, p_language text, p_source_url text, p_status text
)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  previous public.kaan_knowledge_documents;
  saved public.kaan_knowledge_documents;
begin
  perform public.kaan_require_admin_v1(p_actor_id);
  if p_id is null then
    insert into public.kaan_knowledge_documents(title, question, content, language, source_url, status)
    values (p_title, p_question, p_content, p_language, p_source_url, p_status)
    returning * into saved;
  else
    select * into previous from public.kaan_knowledge_documents where id = p_id for update;
    if not found then
      raise exception using errcode = 'P0002', message = 'KAAN_DOCUMENT_NOT_FOUND';
    end if;
    if previous.revision is distinct from p_revision then
      raise exception using errcode = 'P0001', message = 'KAAN_STALE_REVISION';
    end if;
    update public.kaan_knowledge_documents
    set title = p_title, question = p_question, content = p_content, language = p_language,
        source_url = p_source_url, status = p_status, revision = revision + 1, updated_at = now()
    where id = p_id
    returning * into saved;
  end if;

  insert into public.audit_logs(actor_id, action, entity_type, entity_id, before_data, after_data)
  values (
    p_actor_id, case when p_id is null then 'kaan.document.create' else 'kaan.document.update' end,
    'kaan_document', saved.id::text,
    case when p_id is null then null else jsonb_build_object('revision', previous.revision, 'status', previous.status) end,
    jsonb_build_object('revision', saved.revision, 'status', saved.status)
  );
  return public.kaan_document_json_v1(saved);
end;
$$;

create function public.kaan_delete_document_v1(p_actor_id uuid, p_id uuid, p_revision integer)
returns void
language plpgsql security definer
set search_path = ''
as $$
declare
  previous public.kaan_knowledge_documents;
begin
  perform public.kaan_require_admin_v1(p_actor_id);
  select * into previous from public.kaan_knowledge_documents where id = p_id for update;
  if not found then
    raise exception using errcode = 'P0002', message = 'KAAN_DOCUMENT_NOT_FOUND';
  end if;
  if previous.revision is distinct from p_revision then
    raise exception using errcode = 'P0001', message = 'KAAN_STALE_REVISION';
  end if;
  delete from public.kaan_knowledge_documents where id = p_id;
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, before_data)
  values (p_actor_id, 'kaan.document.delete', 'kaan_document', p_id::text,
    jsonb_build_object('revision', previous.revision, 'status', previous.status));
end;
$$;

create function public.kaan_save_settings_v1(
  p_actor_id uuid, p_revision integer, p_enabled boolean, p_greeting_th text, p_greeting_en text, p_instructions text
)
returns jsonb
language plpgsql security definer
set search_path = ''
as $$
declare
  previous public.kaan_assistant_settings;
  saved public.kaan_assistant_settings;
begin
  perform public.kaan_require_admin_v1(p_actor_id);
  select * into strict previous from public.kaan_assistant_settings for update;
  if previous.revision is distinct from p_revision then
    raise exception using errcode = 'P0001', message = 'KAAN_STALE_REVISION';
  end if;
  update public.kaan_assistant_settings
  set enabled = p_enabled, greeting_th = p_greeting_th, greeting_en = p_greeting_en,
      instructions = p_instructions, revision = revision + 1, updated_at = now()
  where singleton
  returning * into saved;
  insert into public.audit_logs(actor_id, action, entity_type, entity_id, before_data, after_data)
  values (p_actor_id, 'kaan.settings.update', 'kaan_settings', null,
    jsonb_build_object('revision', previous.revision, 'enabled', previous.enabled),
    jsonb_build_object('revision', saved.revision, 'enabled', saved.enabled));
  return public.kaan_admin_settings_json_v1(saved);
end;
$$;

revoke all on function public.kaan_document_json_v1(public.kaan_knowledge_documents),
  public.kaan_public_settings_json_v1(public.kaan_assistant_settings),
  public.kaan_admin_settings_json_v1(public.kaan_assistant_settings),
  public.kaan_require_admin_v1(uuid)
from public, anon, authenticated, service_role;

revoke all on function public.kaan_public_knowledge_v1(), public.kaan_admin_state_v1(uuid),
  public.kaan_save_document_v1(uuid, uuid, integer, text, text, text, text, text, text),
  public.kaan_delete_document_v1(uuid, uuid, integer),
  public.kaan_save_settings_v1(uuid, integer, boolean, text, text, text)
from public, anon, authenticated, service_role;

grant execute on function public.kaan_public_knowledge_v1() to anon, authenticated;
grant execute on function public.kaan_admin_state_v1(uuid),
  public.kaan_save_document_v1(uuid, uuid, integer, text, text, text, text, text, text),
  public.kaan_delete_document_v1(uuid, uuid, integer),
  public.kaan_save_settings_v1(uuid, integer, boolean, text, text, text)
to service_role;
