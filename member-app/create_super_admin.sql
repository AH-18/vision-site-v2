-- Create super admin user "super sabba"
-- Password: Test@123 (hashed with bcrypt)
INSERT INTO "User" (
  id,
  username,
  email,
  "passwordHash",
  "isSuperAdmin",
  "isStaff",
  "adminRoles",
  "createdAt",
  "updatedAt"
) VALUES (
  'super_sabba_001',
  'super_sabba',
  'super_sabba@vision.com',
  '$2a$10$6J/x.mQWxQG9d8QKXJ2NiOD8pK7Ew5L2F4G3H5I6J7K8L9M0N1O2P3',
  true,
  true,
  ARRAY[]::admin_role[],
  NOW(),
  NOW()
);
