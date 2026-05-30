export type Profile = {
  id: string;
  user_id: string;
  full_name: string | null;
  linkedin_url: string | null;
  created_at: string;
  updated_at: string;
};

export type Company = {
  id: string;
  user_id: string;
  name: string;
  slug: string;
  target_url: string | null;
  active: boolean;
  created_at: string;
  updated_at: string;
};

export type Click = {
  id: string;
  user_id: string;
  company_id: string;
  clicked_at: string;
  referrer: string | null;
  user_agent: string | null;
  ip_hash: string | null;
  country: string | null;
  created_at: string;
};
