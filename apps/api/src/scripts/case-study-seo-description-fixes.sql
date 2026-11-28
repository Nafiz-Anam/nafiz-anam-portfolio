-- Trim case study meta descriptions to 160 characters or less. Idempotent.
BEGIN;
UPDATE "Project" SET "seoDescription" = 'Agiloit gave Digital Native a modern website redesign and custom management dashboard, lifting engagement 30% and cutting project management time 25%.' WHERE slug = 'digital-transformation-digital-native';
UPDATE "Project" SET "seoDescription" = 'Agiloit built Kelly Industrial Services a WordPress site and MERN admin panel with scheduling automation, cutting operating costs 25% and admin work 20%.' WHERE slug = 'scheduling-automation-asset-management-kelly-industrial';
UPDATE "Project" SET "seoDescription" = 'Agiloit built London Installations a WordPress site and MERN admin panel with smart booking and job tracking, lifting bookings 30% and cutting delays 25%.' WHERE slug = 'seamless-operations-smart-systems-london-installations';
UPDATE "Project" SET "seoDescription" = 'A UI-UX redesign on WordPress and Divi elevated SGA Marketing''s digital presence, boosting engagement and streamlining content delivery.' WHERE slug = 'ui-ux-redesign-sga-marketing';
COMMIT;
