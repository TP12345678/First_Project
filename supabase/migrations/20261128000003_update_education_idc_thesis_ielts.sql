-- Add optional document link to education (e.g., Degree Certificate PDF)
alter table public.education
  add column if not exists document_url text;

-- Create private storage bucket for sensitive identity-bearing documents (e.g., raw IELTS TRF)
insert into storage.buckets (id, name, public)
values ('private-documents', 'private-documents', false)
on conflict (id) do nothing;

-- Update profile to reflect current studies in Germany and completed IDC Technologies role
update public.profile
set
  headline = 'Graduate Student at Hochschule Heilbronn · BSc (Hons) First Class in Computer Science (AI)',
  location = 'Heilbronn, Germany',
  bio = 'Currently pursuing graduate studies at Hochschule Heilbronn in Germany (Sep 2026 – 2028) after graduating with First-Class Honours in Computer Science (Artificial Intelligence) from Heriot-Watt University. Previously worked as an Associate Software Engineer at IDC Technologies, building backend systems, applied AI solutions, and data-driven products.',
  updated_at = now();

-- Fix IDC Technologies Associate Software Engineer end date (stopped November 2025)
update public.experience
set
  end_date = date '2025-11-30',
  description = 'Worked on software development projects, contributing to backend and AI initiatives.'
where organization = 'IDC Technologies'
  and role = 'Associate Software Engineer';

-- Update Heriot-Watt University education record with First-Class Honours & Degree Certificate link
update public.education
set
  degree = 'BSc (Hons) Computer Science (Artificial Intelligence) — First-Class Honours',
  graduation_date = 'Jul 2026',
  highlights = 'Awarded Honours of the First Class. Honours dissertation focused on hybrid deep and handcrafted feature fusion (ResNet-101 + ARLCP + 1D CNN) for eczema and psoriasis classification.',
  document_url = 'https://ipgyplpkpwaprsthaagm.supabase.co/storage/v1/object/public/portfolio-documents/Tushi_Degree_Certificate.pdf',
  sort_order = 1
where institution = 'Heriot-Watt University';

update public.education
set sort_order = 2
where institution = 'GEMS Modern Academy';

-- Add current education at Hochschule Heilbronn (Sep 2026 - 2028)
insert into public.education (institution, degree, location, graduation_date, highlights, sort_order)
select
  'Hochschule Heilbronn',
  'Graduate Studies (Current)',
  'Heilbronn, Germany',
  'Sep 2026 – 2028',
  'Currently pursuing graduate studies in Germany, building on First-Class Honours foundations in Computer Science and Artificial Intelligence.',
  0
where not exists (
  select 1 from public.education where institution = 'Hochschule Heilbronn'
);

-- Add Bachelor's Thesis (Eczema & Psoriasis Classification) with link to full paper PDF
insert into public.achievements (title, summary, achieved_on, link)
select
  'Bachelor''s Thesis — Eczema & Psoriasis Classification (Feature Fusion)',
  E'Honours Dissertation: "Feature Fusion of Deep and Handcrafted Features for Eczema and Psoriasis Skin Detection" (Heriot-Watt University).\n• Built a dual-stream hybrid framework pairing ResNet-101 deep spatial features with Adaptive Robust Local Complete Pattern (ARLCP) handcrafted texture descriptors.\n• Fused both feature vectors into a 1D Convolutional Neural Network (1D CNN) classifier for fine-grained dermatological lesion detection.\n• Achieved 82.46% overall classification accuracy on the Eczema & Psoriasis Skin dataset, outperforming baseline and compared state-of-the-art models across ablation studies.',
  date '2026-04-09',
  'https://ipgyplpkpwaprsthaagm.supabase.co/storage/v1/object/public/portfolio-documents/TUSHITHA_DISSERTATION.pdf'
where not exists (
  select 1 from public.achievements where title like 'Bachelor''s Thesis%'
);

-- Add IELTS Academic Grade (Band 8.0 / CEFR C1)
insert into public.achievements (title, summary, achieved_on, link)
select
  'IELTS Academic — Overall Band 8.0 (CEFR C1)',
  'Achieved an Overall Band Score of 8.0 (CEFR Level C1) on IELTS Academic (Dec 2025) — Listening: 9.0 · Reading: 8.0 · Writing: 6.5 · Speaking: 8.0.',
  date '2025-12-25',
  null::text
where not exists (
  select 1 from public.achievements where title like 'IELTS Academic%'
);

-- Add thesis & IELTS entries to skills/certifications
insert into public.skills (name, category, notes)
select * from (
  values
    ('ResNet-101, 1D CNN & Computer Vision', 'AI & Backend', 'Deep & handcrafted feature fusion for medical image classification'),
    ('IELTS Academic (Band 8.0 · CEFR C1)', 'Certifications', 'Listening 9.0, Reading 8.0, Writing 6.5, Speaking 8.0 (Dec 2025)')
) as v(name, category, notes)
where not exists (
  select 1 from public.skills s where s.name = v.name
);
