-- ===========================================================================
-- Optional sample data for Supabase.
-- Run AFTER schema.sql and AFTER creating a user with email demo@khmervows.com
-- in Supabase Auth. The seed finds that profile by email, so no UUID editing is
-- required. If the profile does not exist, it prints a notice and does nothing.
-- ===========================================================================

do $$
declare
  demo_user uuid;
  demo_invitation uuid;
begin
  select id into demo_user
  from public.profiles
  where lower(email) = 'demo@khmervows.com'
  limit 1;

  if demo_user is null then
    raise notice 'Create the demo@khmervows.com auth user first, then rerun this seed.';
    return;
  end if;

  insert into public.invitations (
    user_id, title, slug, template_id, status, language, wedding_date, timezone,
    groom_name, groom_name_kh, groom_photo, bride_name, bride_name_kh, bride_photo,
    groom_details, bride_details, messages, hashtag, cover_photo, thank_you_photo,
    primary_color, secondary_color, theme, gallery_layout, animations,
    music_url, music, location, rsvp, rsvp_enabled, qr, visits, published_at
  ) values (
    demo_user,
    'Sok Dara & Srey Neang',
    'sok-dara-and-srey-neang',
    'royal-khmer',
    'published',
    'km',
    '2027-12-20 17:00:00+07',
    'Asia/Phnom_Penh',
    'Sok Dara',
    'សុខ ដារ៉ា',
    '/images/demo/groom.svg',
    'Srey Neang',
    'ស្រី នាង',
    '/images/demo/bride.svg',
    '{"parents":"Son of Mr. Sok Vibol & Mrs. Chan Sreymom","bio":"An architect who believes every home begins with a good story."}'::jsonb,
    '{"parents":"Daughter of Mr. Chea Rithy & Mrs. Kong Bopha","bio":"A pastry chef with a love for Khmer flowers."}'::jsonb,
    '{"km":"ដោយក្តីស្រលាញ់ និងការគោរពយ៉ាងជ្រាលជ្រៅ យើងខ្ញុំសូមអញ្ជើញលោកអ្នកចូលរួមពិធីមង្គលការរបស់យើងខ្ញុំ។","en":"With hearts full of love, we invite you to share in the joy of our wedding day."}'::jsonb,
    '#DaraAndNeang2027',
    '/images/demo/cover.svg',
    '/images/demo/thanks.svg',
    '#c9a227',
    '#8d2237',
    '{"primary":"#c9a227","secondary":"#8d2237","background":"#3b0f1a","surface":"#fffaf0","ink":"#2a1518","accentText":"#f6e7bd","headingFont":"khmer-serif","bodyFont":"sans"}'::jsonb,
    'masonry',
    '{"enabled":true,"style":"cinematic","speed":"normal","petals":false,"goldDust":true}'::jsonb,
    '/audio/khmer-dreams.wav',
    '{"url":"/audio/khmer-dreams.wav","name":"Khmer Dreams (original demo)","loop":true,"volume":0.55,"startAt":0,"endAt":null}'::jsonb,
    '{"venue":"Sokha Siem Reap Resort & Convention Center","venueKm":"សណ្ឋាគារសុខាសៀមរាប","address":"Road 60, Svay Dangkum, Siem Reap, Cambodia","mapUrl":"https://maps.google.com/?q=Sokha+Siem+Reap+Resort+and+Convention+Center"}'::jsonb,
    '{"enabled":true,"allowPlusOnes":true,"maxAttendees":6,"phoneRequired":false,"thankYou":"អរគុណយ៉ាងជ្រាលជ្រៅ! យើងខ្ញុំរង់ចាំជួបលោកអ្នក។"}'::jsonb,
    true,
    '{"showInvitationQr":true,"paymentImage":"","paymentLabel":"Wedding gift · ABA Bank"}'::jsonb,
    428,
    now()
  )
  on conflict (slug) do update set
    title = excluded.title,
    updated_at = now()
  returning id into demo_invitation;

  insert into public.invitation_sections (invitation_id, section_type, title, display_order, is_visible)
  select demo_invitation, section_type, '', display_order, true
  from (values
    ('cover', 0), ('couple', 1), ('message', 2), ('countdown', 3), ('gallery', 4),
    ('schedule', 5), ('location', 6), ('rsvp', 7), ('qr', 8), ('thanks', 9)
  ) as t(section_type, display_order)
  on conflict (invitation_id, section_type) do nothing;

  insert into public.invitation_photos (invitation_id, image_url, caption, display_order)
  select demo_invitation, image_url, caption, display_order
  from (values
    ('/images/demo/gallery-1.svg', 'The moment we said yes', 0),
    ('/images/demo/cover.svg', 'Golden hour in Siem Reap', 1),
    ('/images/demo/gallery-2.svg', 'Hand in hand', 2),
    ('/images/demo/gallery-3.svg', 'Lotus blessings', 3),
    ('/images/demo/bride.svg', 'My beautiful bride', 4),
    ('/images/demo/gallery-4.svg', 'Our families together', 5)
  ) as t(image_url, caption, display_order)
  where not exists (
    select 1 from public.invitation_photos where invitation_id = demo_invitation
  );

  insert into public.wedding_events (
    invitation_id, event_name, event_name_kh, event_date, event_time, location, description, icon, display_order
  )
  select demo_invitation, event_name, event_name_kh, event_date, event_time, location, description, icon, display_order
  from (values
    ('Blessing Ceremony', 'ពិធីចម្រើនពរ', '2027-12-20'::date, '07:00'::time, 'Family home, Siem Reap', 'Monks chant blessings for the couple.', 'lotus', 0),
    ('Wedding Procession', 'ពិធីដង្ហែកូនកំលោះ', '2027-12-20'::date, '15:30'::time, 'Sokha Siem Reap Gardens', 'The groom''s procession arrives with drums and gifts.', 'rings', 1),
    ('Reception Dinner', 'ពិធីជប់លៀង', '2027-12-20'::date, '18:00'::time, 'Grand Ballroom, Sokha Siem Reap', 'Dinner, Khmer classical performances and dancing.', 'dinner', 2)
  ) as t(event_name, event_name_kh, event_date, event_time, location, description, icon, display_order)
  where not exists (
    select 1 from public.wedding_events where invitation_id = demo_invitation
  );

  raise notice 'Demo wedding seeded for %', demo_user;
end $$;
