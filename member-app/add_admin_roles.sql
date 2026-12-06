-- Create enum type for admin roles
CREATE TYPE admin_role AS ENUM('SUBMISSIONS', 'VIDEOS');

-- Add admin fields to User table
ALTER TABLE "User" ADD COLUMN "isSuperAdmin" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "User" ADD COLUMN "adminRoles" admin_role[] DEFAULT '{}';
