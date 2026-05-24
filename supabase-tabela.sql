
create table demandas (
  id bigint generated always as identity primary key,
  titulo text,
  descricao text,
  responsavel text,
  prioridade text,
  status text default 'pendente',
  prazo date,
  criado_em timestamp default now()
);

alter table demandas enable row level security;

create policy "Permitir leitura"
on demandas for select using (true);

create policy "Permitir insercao"
on demandas for insert with check (true);

create policy "Permitir update"
on demandas for update using (true);

create policy "Permitir delete"
on demandas for delete using (true);
