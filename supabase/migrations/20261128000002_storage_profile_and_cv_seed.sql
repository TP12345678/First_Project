-- Create public storage bucket for portfolio documents (CV, certificates, etc.)
insert into storage.buckets (id, name, public)
values ('portfolio-documents', 'portfolio-documents', true)
on conflict (id) do update set public = true;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'storage'
      and tablename = 'objects'
      and policyname = 'Public read access for portfolio-documents'
  ) then
    create policy "Public read access for portfolio-documents"
      on storage.objects for select
      using (bucket_id = 'portfolio-documents');
  end if;
end $$;

-- Profile table (single-row portfolio identity & links)
create table if not exists public.profile (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  headline text not null,
  bio text not null,
  location text,
  email text,
  github_url text,
  linkedin_url text,
  cv_url text,
  updated_at timestamptz not null default now()
);

alter table public.profile enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'profile'
      and policyname = 'Public can read profile'
  ) then
    create policy "Public can read profile"
      on public.profile for select using (true);
  end if;
end $$;

-- Education table
create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null,
  degree text not null,
  location text,
  graduation_date text not null,
  highlights text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

alter table public.education enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public'
      and tablename = 'education'
      and policyname = 'Public can read education'
  ) then
    create policy "Public can read education"
      on public.education for select using (true);
  end if;
end $$;

-- Seed profile
insert into public.profile (
  full_name,
  headline,
  bio,
  location,
  email,
  github_url,
  linkedin_url,
  cv_url
)
select
  'Tushitha Prakash',
  'Associate Software Engineer & Computer Science (AI) Student',
  'Building backend systems, applied AI solutions, and data-driven products. Currently contributing to backend and AI engineering initiatives at IDC Technologies while pursuing a BSc (Hons) in Computer Science (Artificial Intelligence) at Heriot-Watt University.',
  'Dubai, UAE',
  'tushithaprakash@gmail.com',
  'https://github.com/TP12345678',
  'https://www.linkedin.com/in/tushitha-prakash-039633248',
  'https://ipgyplpkpwaprsthaagm.supabase.co/storage/v1/object/public/portfolio-documents/CV_Current.pdf'
where not exists (select 1 from public.profile);

-- Seed education
insert into public.education (institution, degree, location, graduation_date, sort_order)
select * from (
  values
    ('Heriot-Watt University', 'BSc (Hons) Computer Science - Artificial Intelligence', 'Dubai, UAE', 'May 2026', 1),
    ('GEMS Modern Academy', 'IB Diploma', 'Dubai, UAE', 'May 2023', 2)
) as v(institution, degree, location, graduation_date, sort_order)
where not exists (select 1 from public.education);

-- Seed experience
insert into public.experience (role, organization, start_date, end_date, description)
select * from (
  values
    (
      'Associate Software Engineer',
      'IDC Technologies',
      date '2025-09-01',
      null::date,
      'Currently working on software development projects, contributing to backend and AI initiatives.'
    ),
    (
      'AI and Data Intern',
      'IDC Technologies',
      date '2025-06-01',
      date '2025-07-31',
      E'• Developed and deployed backend APIs for the Garage POC, integrating AI-driven logic that automated engineer assignment and NLP-based task mapping using Gemini, improving task allocation efficiency by 35%.\n• Initiated development of a chatbot for the IDC website, setting up web scraping scripts and a vector database for knowledge retrieval, and integrating Gemini to enhance response quality in early prototype stages.'
    ),
    (
      'Data Engineering Intern',
      'FlyDubai',
      date '2024-06-01',
      date '2024-08-31',
      E'• Developed predictive models to forecast passenger no-shows using machine learning techniques.\n• Analyzed booking and flight data in Power BI to identify trends, optimize capacity utilization, and enhance revenue management strategies.\n• Automated data processing workflows by cleaning and merging large datasets in Python.'
    ),
    (
      'Student Recruitment Intern',
      'Heriot-Watt University',
      date '2022-07-01',
      date '2022-07-31',
      E'• Conducted competitor analysis that led to revised outreach strategies, contributing to a 5% improvement in applicant conversion or retention.\n• Prepared and delivered presentations on market trends, competitor insights, and recruitment strategies to the Student Recruitment team.\n• Assisted in outreach initiatives, helping develop strategies to attract prospective students and increase engagement.'
    ),
    (
      'Student Intern',
      'Galaxkey (Remote)',
      date '2020-07-01',
      date '2020-07-31',
      'Learned cybersecurity fundamentals and explored Galaxkey''s encryption and security technologies.'
    )
) as v(role, organization, start_date, end_date, description)
where not exists (select 1 from public.experience);

-- Seed achievements, competitions, projects, certifications & leadership
insert into public.achievements (title, summary, achieved_on, link)
select * from (
  values
    (
      '1st Place — CyberHack Capture the Flag (CTF)',
      'Secured 1st place in CyberHack: Capture The Flag hosted by HW Tech Club in collaboration with RedTeam Hacker Academy, tackling complex cybersecurity challenges.',
      date '2025-02-01',
      null::text
    ),
    (
      'MyWatt — Student Energy Consumption Tracker',
      'Project Manager & Backend Developer for a Heriot-Watt University web app tracking student accommodation energy usage. Built Python/Flask backend APIs, designed the database schema, and led team milestones.',
      date '2025-01-01',
      'https://github.com/TP12345678'
    ),
    (
      'Automated Mission Planning with PDDL — Underwater Robotics',
      'Modeled a robotic inspection mission for underwater wind farms using PDDL, designing domain predicates and UUV actions for waypoint navigation, sonar/image capture, and sample collection under memory constraints.',
      date '2024-11-01',
      null::text
    ),
    (
      'Secretary — Actuarial Finance & Mathematics Society',
      'Organized guest lectures, networking sessions, and case study challenges at Heriot-Watt University to expand industry exposure for members (2024–2025).',
      date '2024-09-01',
      null::text
    ),
    (
      'JPMorgan Chase & Co. — Agile Job Simulation',
      'Completed JPMorgan Chase & Co. Agile Job Simulation covering agile workflows, sprint planning, and collaborative software delivery.',
      date '2024-08-01',
      null::text
    ),
    (
      'Microsoft Certified: Azure AI Fundamentals',
      'Earned Microsoft Certified: Azure AI Fundamentals certification covering core AI, machine learning, NLP, and computer vision concepts on Azure.',
      date '2024-06-01',
      null::text
    ),
    (
      'Founder & Leader — Student Debate Club',
      'Founded and led the school''s student-led debate team, fostering critical thinking and public speaking skills among students.',
      date '2022-09-01',
      null::text
    )
) as v(title, summary, achieved_on, link)
where not exists (select 1 from public.achievements);

-- Seed skills
insert into public.skills (name, category, notes)
select * from (
  values
    ('Python', 'Languages', 'Backend APIs, data engineering, ML, and scripting'),
    ('Java', 'Languages', 'Object-oriented programming and coursework'),
    ('OCaml', 'Languages', 'Functional programming'),
    ('MATLAB', 'Languages', 'Scientific computing and modeling'),
    ('PDDL', 'AI & Backend', 'Automated mission planning for robotics'),
    ('Flask & REST APIs', 'AI & Backend', 'Backend services and API endpoints'),
    ('Gemini & Applied NLP', 'AI & Backend', 'AI task mapping, RAG chatbots, and prompt engineering'),
    ('Vector Databases & RAG', 'AI & Backend', 'Knowledge retrieval pipelines'),
    ('Machine Learning', 'AI & Backend', 'Predictive modeling and forecasting'),
    ('Pandas', 'Data & Analytics', 'Large dataset cleaning and workflow automation'),
    ('Seaborn', 'Data & Analytics', 'Statistical data visualization'),
    ('Microsoft Power BI', 'Data & Analytics', 'Business intelligence dashboards and trend analysis'),
    ('Tableau', 'Data & Analytics', 'Interactive visual analytics'),
    ('Microsoft Excel', 'Data & Analytics', 'Data modeling and reporting'),
    ('Azure AI Fundamentals', 'Certifications', 'Microsoft Certified (Jun 2024)'),
    ('Agile Delivery', 'Certifications', 'JPMorgan Chase & Co. Agile Job Simulation (Aug 2024)')
) as v(name, category, notes)
where not exists (select 1 from public.skills);

-- Seed starter currently learning & interests (easy to edit in Supabase anytime)
insert into public.learning_and_interests (topic, status, notes)
select * from (
  values
    (
      'Full-Stack Web Development with Next.js & Supabase',
      'currently_learning',
      'Building and deploying modern full-stack web apps with Next.js App Router, PostgreSQL, Row Level Security, and Vercel.'
    ),
    (
      'Applied Generative AI & RAG Architectures',
      'currently_learning',
      'Deepening experience with LLMs, vector search, embeddings, and production AI backend integrations.'
    ),
    (
      'Cloud-Native Backend Engineering',
      'interested_in',
      'Scalable APIs, serverless architectures, observability, and distributed systems.'
    ),
    (
      'Cybersecurity & Applied Cryptography',
      'interested_in',
      'Following up on 1st place CyberHack CTF with deeper exploration of security engineering.'
    )
) as v(topic, status, notes)
where not exists (select 1 from public.learning_and_interests);
