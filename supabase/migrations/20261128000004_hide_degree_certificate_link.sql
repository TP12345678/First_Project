-- Remove public degree certificate link from education so degree & IELTS certificates are not publicly viewable
update public.education
set document_url = null;
