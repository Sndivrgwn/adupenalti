-- ============================================================================
-- PostgreSQL Schema for Football Leagues, Clubs & Wikipedia Current Squads
-- Compatible with PostgreSQL 14+ and Supabase Postgres
-- ============================================================================

create table if not exists public.leagues (
    id text primary key,
    name text not null,
    country text not null default '',
    region text not null default '',
    logo_url text not null default '',
    synced_at timestamptz not null default now()
);

create table if not exists public.teams (
    id text primary key,
    league_id text not null references public.leagues(id) on delete cascade,
    name text not null,
    abbr text not null default '',
    color text not null default '#1e40af',
    country text not null default '',
    logo_url text not null default '',
    squad_synced_at timestamptz,
    synced_at timestamptz not null default now()
);

create table if not exists public.players (
    id text primary key,
    team_id text not null references public.teams(id) on delete cascade,
    league_id text not null references public.leagues(id) on delete cascade,
    name text not null,
    shirt_number integer,
    nationality text not null default '',
    position text not null default '',
    is_captain boolean not null default false,
    is_loan boolean not null default false,
    synced_at timestamptz not null default now()
);

-- Indexes on foreign keys and frequent query columns
create index if not exists idx_teams_league_id on public.teams (league_id);
create index if not exists idx_teams_name_lower on public.teams (lower(name));
create index if not exists idx_players_team_id on public.players (team_id);
create index if not exists idx_players_league_id on public.players (league_id);
create index if not exists idx_players_position on public.players (position);
create index if not exists idx_players_nationality on public.players (nationality);
