-- 회원 등급 (줄이 없으면 가입 회원=1 · 2 Lyra · 3 Vega). mail은 로그인으로 이메일을 못 받은 사람이 직접 적고 확인한 주소만
CREATE TABLE IF NOT EXISTS pf_member (auth_id TEXT PRIMARY KEY, tier INTEGER NOT NULL DEFAULT 1, why TEXT, mail TEXT, mail_at INTEGER, news_at INTEGER, opened_at INTEGER, vega_at INTEGER, u INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS pf_member_tier ON pf_member(tier);
-- 이메일 확인 번호 (해시만, 10분, 5회까지 — 확인되면 지움). day·n은 하루 발송 횟수
CREATE TABLE IF NOT EXISTS pf_code (auth_id TEXT PRIMARY KEY, hash TEXT NOT NULL, mail TEXT NOT NULL, why TEXT NOT NULL, news INTEGER NOT NULL DEFAULT 0, exp INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0, sent INTEGER NOT NULL, day TEXT NOT NULL, n INTEGER NOT NULL DEFAULT 1);
