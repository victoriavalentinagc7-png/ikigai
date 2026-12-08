import React from 'react';
import { createClient } from '@/lib/supabase/server';
import { getSupabaseConfig } from '@/lib/supabase/config';
import type { Announcement, Member } from '@/types/database';
import { HomeClient } from '@/components/home/HomeClient';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const { isConfigured } = getSupabaseConfig();
  let members: Member[] = [];
  let announcements: Announcement[] = [];

  if (isConfigured) {
    const supabase = await createClient();

    const [membersRes, announcementsRes] = await Promise.all([
      supabase
        .from('members')
        .select('*')
        .order('display_order', { ascending: true }),
      supabase
        .from('announcements')
        .select('*')
        .eq('is_active', true)
        .order('created_at', { ascending: false }),
    ]);

    if (!membersRes.error && membersRes.data) {
      members = membersRes.data as Member[];
    }
    if (!announcementsRes.error && announcementsRes.data) {
      announcements = announcementsRes.data as Announcement[];
    }
  }

  return (
    <HomeClient
      members={members}
      announcements={announcements}
      envConfigured={isConfigured}
    />
  );
}
