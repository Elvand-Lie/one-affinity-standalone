-- Migration: advisor_profiles table (8-tab profile form)
-- Created: 2026-07-22

CREATE TABLE IF NOT EXISTS advisor_profiles (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL UNIQUE,

    -- Personal Details
    full_name TEXT,
    preferred_name TEXT,
    personal_email TEXT,
    mobile TEXT,
    fa_code TEXT,
    rnf_number TEXT,
    rnf_date DATE,
    group_agency TEXT,
    tier TEXT,
    representative_branch TEXT,
    rank TEXT,
    id_doc_type TEXT,
    id_no TEXT,
    immigration_no TEXT,
    employment_pass_no TEXT,
    with_experience TEXT,

    -- Account Details
    bank_name TEXT,
    account_holder TEXT,
    account_no TEXT,
    bank_branch TEXT,
    paynow_id TEXT,

    -- Spouse & Next Kin
    spouse_name TEXT,
    spouse_id_no TEXT,
    spouse_mobile TEXT,
    next_kin_name TEXT,
    next_kin_relationship TEXT,
    next_kin_mobile TEXT,

    -- Education
    qualification TEXT,
    institution TEXT,
    major TEXT,
    year_graduated TEXT,

    -- Fit & Proper
    bankrupt TEXT,
    criminal_offence TEXT,
    civil_liability TEXT,
    fit_proper_confirmed BOOLEAN DEFAULT FALSE,

    -- Recruitment Checklist
    chk_resume BOOLEAN DEFAULT FALSE,
    chk_nric BOOLEAN DEFAULT FALSE,
    chk_rnf_cert BOOLEAN DEFAULT FALSE,
    chk_edu_cert BOOLEAN DEFAULT FALSE,
    chk_references BOOLEAN DEFAULT FALSE,
    chk_interview BOOLEAN DEFAULT FALSE,

    -- BDM Assessment
    bdm_date DATE,
    bdm_score TEXT,
    bdm_grade TEXT,
    bdm_remarks TEXT,

    -- Personal Item Issued
    item_laptop BOOLEAN DEFAULT FALSE,
    item_name_card BOOLEAN DEFAULT FALSE,
    item_email BOOLEAN DEFAULT FALSE,
    item_access_card BOOLEAN DEFAULT FALSE,
    item_notes TEXT,

    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- RLS: advisors can only read/write their own profile
ALTER TABLE advisor_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "advisors own profile" ON advisor_profiles
    FOR ALL USING (auth.uid() = user_id);

-- Auto-update updated_at
CREATE OR REPLACE FUNCTION update_advisor_profile_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER advisor_profiles_updated_at
    BEFORE UPDATE ON advisor_profiles
    FOR EACH ROW
    EXECUTE FUNCTION update_advisor_profile_updated_at();

-- Index for fast lookup by user_id
CREATE INDEX IF NOT EXISTS idx_advisor_profiles_user_id ON advisor_profiles(user_id);
