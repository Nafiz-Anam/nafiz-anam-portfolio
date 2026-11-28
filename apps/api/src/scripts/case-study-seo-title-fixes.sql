-- Case study meta titles: max 46 chars so the layout's ' | Nafiz Anam' suffix stays within 60. Idempotent.
BEGIN;
UPDATE "Project" SET "seoTitle" = 'Bikrighor: Ecommerce SaaS Case Study' WHERE slug = 'bikrighor-multi-tenant-ecommerce-saas-bangladesh';
UPDATE "Project" SET "seoTitle" = 'AgiloPay: Payment Orchestration Case Study' WHERE slug = 'agilopay-payment-gateway-orchestration-platform';
UPDATE "Project" SET "seoTitle" = 'Broker Note: Grain Broker SaaS Case Study' WHERE slug = 'broker-note-grain-broker-platform-australia';
UPDATE "Project" SET "seoTitle" = 'ISP Nova: ISP Billing SaaS Case Study' WHERE slug = 'ispnova-isp-management-billing-saas-bangladesh';
UPDATE "Project" SET "seoTitle" = 'Servero: Server-Side GTM SaaS Case Study' WHERE slug = 'servero-server-side-gtm-hosting-saas';
UPDATE "Project" SET "seoTitle" = 'Ponnokhata: Cloud POS SaaS Case Study' WHERE slug = 'ponnokhata-pos-business-management-saas-bangladesh';
UPDATE "Project" SET "seoTitle" = 'SGA Marketing: UI-UX Redesign Case Study' WHERE slug = 'ui-ux-redesign-sga-marketing';
UPDATE "Project" SET "seoTitle" = 'APM Shipping: Logistics Automation Case Study' WHERE slug = 'automated-logistics-solutions-apm-shipping';
UPDATE "Project" SET "seoTitle" = 'Kelly Industrial: Scheduling Case Study' WHERE slug = 'scheduling-automation-asset-management-kelly-industrial';
UPDATE "Project" SET "seoTitle" = 'London Installations: Smart Booking Case Study' WHERE slug = 'seamless-operations-smart-systems-london-installations';
UPDATE "Project" SET "seoTitle" = 'Sure Cleaning: Website Development Case Study' WHERE slug = 'professional-website-development-sure-cleaning';
UPDATE "Project" SET "seoTitle" = 'Digital Native: Web Redesign Case Study' WHERE slug = 'digital-transformation-digital-native';
COMMIT;
