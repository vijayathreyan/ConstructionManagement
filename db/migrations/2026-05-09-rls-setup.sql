-- Basic (scaffold) Row-Level Security setup for MVP
-- Enable RLS on core tables and create permissive policies (to be refined in future)
ALTER TABLE DayLog ENABLE ROW LEVEL SECURITY;
ALTER TABLE Photo ENABLE ROW LEVEL SECURITY;
ALTER TABLE Bill ENABLE ROW LEVEL SECURITY;
ALTER TABLE CostEntry ENABLE ROW LEVEL SECURITY;

-- Simple allow-all policy for MVP (replace with proper RBAC in future)
CREATE POLICY allow_all ON DayLog USING (true);
CREATE POLICY allow_all ON Photo USING (true);
CREATE POLICY allow_all ON Bill USING (true);
CREATE POLICY allow_all ON CostEntry USING (true);
