import React, { useState, useMemo, useEffect } from 'react';
import { JOBS_DATA } from '../data';
import { JobProfile, StreamType } from '../types';
import { Briefcase, IndianRupee, TrendingUp, ShieldCheck, Plus, Terminal, Filter, GraduationCap, Search, Loader2, Globe, MapPin, ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import LiveJobCard from './LiveJobCard';

// ─── Pre-loaded trending jobs (shown before user searches) ────────────────────
const PRELOADED_JOBS = [
  {
    job_id: 'pre-1',
    job_title: 'Software Engineer (Full Stack)',
    employer_name: 'Infosys',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 600000,
    job_max_salary: 1200000,
    job_salary_currency: 'INR',
    job_description: 'Join Infosys as a Full Stack Engineer and work on cutting-edge enterprise applications. You will build scalable web apps using React, Node.js, and cloud platforms. Freshers with strong fundamentals are encouraged to apply.',
    job_apply_link: 'https://www.infosys.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-2',
    job_title: 'Data Analyst',
    employer_name: 'Wipro',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Hyderabad',
    job_country: 'India',
    job_min_salary: 450000,
    job_max_salary: 900000,
    job_salary_currency: 'INR',
    job_description: 'Wipro is hiring Data Analysts to help transform business data into actionable insights. Work with Python, SQL, Power BI, and Tableau. B.Sc/B.Tech graduates with analytical skills preferred.',
    job_apply_link: 'https://careers.wipro.com',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-3',
    job_title: 'Digital Marketing Executive',
    employer_name: 'Naukri.com (Info Edge)',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 300000,
    job_max_salary: 600000,
    job_salary_currency: 'INR',
    job_description: 'Plan and execute digital marketing campaigns including SEO, SEM, social media, and email marketing. Work with cross-functional teams to drive brand awareness and lead generation for India\'s top job portal.',
    job_apply_link: 'https://www.naukri.com/jobs',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-4',
    job_title: 'Cloud Infrastructure Engineer',
    employer_name: 'Tata Consultancy Services',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Pune',
    job_country: 'India',
    job_min_salary: 700000,
    job_max_salary: 1400000,
    job_salary_currency: 'INR',
    job_description: 'TCS is looking for Cloud Infrastructure Engineers proficient in AWS/Azure/GCP. Responsibilities include managing cloud deployments, setting up CI/CD pipelines, monitoring uptime, and cost optimization.',
    job_apply_link: 'https://www.tcs.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-5',
    job_title: 'UI/UX Designer',
    employer_name: 'Razorpay',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 800000,
    job_max_salary: 1600000,
    job_salary_currency: 'INR',
    job_description: 'Razorpay is hiring a UI/UX Designer to craft intuitive product experiences for millions of Indian businesses. You will work in Figma, conduct user research, and collaborate closely with product and engineering teams.',
    job_apply_link: 'https://razorpay.com/jobs',
    job_posted_at_datetime_utc: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-6',
    job_title: 'Cybersecurity Analyst',
    employer_name: 'HCL Technologies',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Noida',
    job_country: 'India',
    job_min_salary: 600000,
    job_max_salary: 1200000,
    job_salary_currency: 'INR',
    job_description: 'Join HCL\'s Security Operations Centre (SOC) and protect enterprise clients against cyber threats. Work on SIEM tools, threat hunting, incident response, and vulnerability assessments.',
    job_apply_link: 'https://www.hcltech.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-7',
    job_title: 'Machine Learning Engineer',
    employer_name: 'Flipkart',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 1200000,
    job_max_salary: 2500000,
    job_salary_currency: 'INR',
    job_description: 'Build and deploy ML models that power Flipkart\'s recommendation engine, search ranking, and demand forecasting. Strong Python, TensorFlow/PyTorch, and MLOps experience required.',
    job_apply_link: 'https://www.flipkartcareers.com',
    job_posted_at_datetime_utc: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-8',
    job_title: 'Content Writer & Strategist',
    employer_name: 'Byju\'s',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Remote',
    job_country: 'India',
    job_min_salary: 350000,
    job_max_salary: 700000,
    job_salary_currency: 'INR',
    job_description: 'Create compelling educational content for India\'s largest ed-tech platform. Research topics, write engaging articles, scripts, and study material for K-12 and competitive exam segments. Excellent English writing skills required.',
    job_apply_link: 'https://byjus.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-9',
    job_title: 'DevOps Engineer',
    employer_name: 'Zomato',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Gurugram',
    job_country: 'India',
    job_min_salary: 900000,
    job_max_salary: 1800000,
    job_salary_currency: 'INR',
    job_description: 'Zomato is scaling its infrastructure team. As a DevOps Engineer you\'ll manage Kubernetes clusters, build CI/CD pipelines using Jenkins & GitHub Actions, and ensure 99.9% uptime for food delivery services serving crores of users.',
    job_apply_link: 'https://www.zomato.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-10',
    job_title: 'Business Development Executive',
    employer_name: 'Paytm',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Delhi',
    job_country: 'India',
    job_min_salary: 350000,
    job_max_salary: 700000,
    job_salary_currency: 'INR',
    job_description: 'Drive merchant acquisition and grow Paytm\'s payments ecosystem across assigned territories. Pitch fintech solutions to retailers, manage key accounts, and exceed monthly revenue targets.',
    job_apply_link: 'https://paytm.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-11',
    job_title: 'Mobile App Developer (Android)',
    employer_name: 'CRED',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 1000000,
    job_max_salary: 2000000,
    job_salary_currency: 'INR',
    job_description: 'Build beautiful, performant Android experiences used by millions of premium users. Work with Kotlin, Jetpack Compose, and modern Android architecture. Strong understanding of material design and smooth UX animations is a plus.',
    job_apply_link: 'https://www.cred.club/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-12',
    job_title: 'Financial Analyst',
    employer_name: 'HDFC Bank',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 500000,
    job_max_salary: 1000000,
    job_salary_currency: 'INR',
    job_description: 'Analyze financial statements, prepare MIS reports, and support treasury operations at India\'s largest private sector bank. CA/MBA Finance freshers with strong Excel and analytical skills are preferred.',
    job_apply_link: 'https://www.hdfcbank.com/content/bbp/repositories/723fb80a-2dde-42a3-9793-7ae1be57c87f/?folderPath=/footer/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-13',
    job_title: 'Product Manager',
    employer_name: 'Swiggy',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 1500000,
    job_max_salary: 3000000,
    job_salary_currency: 'INR',
    job_description: 'Lead product strategy and roadmap for Swiggy\'s consumer experience. Work closely with design, engineering, data science, and business teams to define, build, and iterate on features used by 60M+ users.',
    job_apply_link: 'https://careers.swiggy.com',
    job_posted_at_datetime_utc: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-14',
    job_title: 'Network Engineer',
    employer_name: 'Airtel',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Chennai',
    job_country: 'India',
    job_min_salary: 400000,
    job_max_salary: 800000,
    job_salary_currency: 'INR',
    job_description: 'Configure, maintain, and troubleshoot LAN/WAN networks for Airtel\'s telecom backbone. Work with Cisco/Juniper routers and switches, and assist in 5G network rollout projects across Tamil Nadu.',
    job_apply_link: 'https://www.airtel.in/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-15',
    job_title: 'HR Executive',
    employer_name: 'Accenture India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Pune',
    job_country: 'India',
    job_min_salary: 350000,
    job_max_salary: 650000,
    job_salary_currency: 'INR',
    job_description: 'Support end-to-end recruitment, onboarding, and employee engagement initiatives. Partner with business leaders to manage talent pipelines, conduct interviews, and implement HR policies at a global consulting giant.',
    job_apply_link: 'https://www.accenture.com/in-en/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-16',
    job_title: 'Embedded Systems Engineer',
    employer_name: 'Bosch India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Coimbatore',
    job_country: 'India',
    job_min_salary: 550000,
    job_max_salary: 1100000,
    job_salary_currency: 'INR',
    job_description: 'Develop firmware for automotive ECUs using C/C++ and AUTOSAR framework. Work on CAN/LIN communication protocols and collaborate with global R&D teams on next-gen automotive software.',
    job_apply_link: 'https://www.bosch.in/careers/',
    job_posted_at_datetime_utc: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-17',
    job_title: 'Graphic Designer',
    employer_name: 'Meesho',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 400000,
    job_max_salary: 800000,
    job_salary_currency: 'INR',
    job_description: 'Create visually stunning creatives for Meesho\'s marketing campaigns across social media, app banners, and print. Proficiency in Adobe Illustrator, Photoshop, and After Effects is required.',
    job_apply_link: 'https://meesho.io/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-18',
    job_title: 'Clinical Research Associate',
    employer_name: 'Sun Pharmaceutical',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 500000,
    job_max_salary: 900000,
    job_salary_currency: 'INR',
    job_description: 'Monitor clinical trial sites to ensure compliance with GCP guidelines, ICH regulations, and study protocol. Coordinate with investigators, manage site data, and prepare detailed monitoring reports.',
    job_apply_link: 'https://sunpharma.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-19',
    job_title: 'Quality Assurance Engineer',
    employer_name: 'PhonePe',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 700000,
    job_max_salary: 1400000,
    job_salary_currency: 'INR',
    job_description: 'Design and execute test plans for PhonePe\'s payments platform. Write automation scripts using Selenium/Appium, perform regression testing, and ensure zero-defect releases for India\'s largest UPI app.',
    job_apply_link: 'https://www.phonepe.com/en/careers.html',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-20',
    job_title: 'Supply Chain Analyst',
    employer_name: 'Amazon India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Hyderabad',
    job_country: 'India',
    job_min_salary: 800000,
    job_max_salary: 1600000,
    job_salary_currency: 'INR',
    job_description: 'Analyze supply chain data to optimize inventory, reduce costs, and improve delivery SLAs for Amazon\'s fulfilment network. Use SQL, Python, and Tableau to build dashboards and drive data-driven decisions.',
    job_apply_link: 'https://www.amazon.jobs/en/locations/india',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-21',
    job_title: 'Frontend Developer (React)',
    employer_name: 'Myntra',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 800000,
    job_max_salary: 1600000,
    job_salary_currency: 'INR',
    job_description: 'Build pixel-perfect, high-performance UI components for Myntra\'s fashion e-commerce platform using React, TypeScript, and Redux. Work with a design-first culture serving 50M+ fashion consumers.',
    job_apply_link: 'https://careers.myntra.com',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-22',
    job_title: 'Backend Developer (Node.js)',
    employer_name: 'OYO Rooms',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Gurugram',
    job_country: 'India',
    job_min_salary: 750000,
    job_max_salary: 1500000,
    job_salary_currency: 'INR',
    job_description: 'Design and maintain scalable backend microservices for OYO\'s global hospitality platform. Work with Node.js, MongoDB, and Redis to power hotel booking engines handling millions of transactions daily.',
    job_apply_link: 'https://www.oyorooms.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-23',
    job_title: 'AI/ML Research Scientist',
    employer_name: 'Google India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Hyderabad',
    job_country: 'India',
    job_min_salary: 3000000,
    job_max_salary: 6000000,
    job_salary_currency: 'INR',
    job_description: 'Conduct cutting-edge research in machine learning, NLP, and computer vision. Publish papers, prototype models, and collaborate with global Google Brain and DeepMind teams to advance AI for Google\'s products.',
    job_apply_link: 'https://careers.google.com',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-24',
    job_title: 'Investment Banking Analyst',
    employer_name: 'Goldman Sachs India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 1800000,
    job_max_salary: 3500000,
    job_salary_currency: 'INR',
    job_description: 'Support M&A, equity, and debt capital market transactions for global clients. Build financial models, prepare pitch books, conduct due diligence, and work with senior bankers on live deals. MBA/CA with top academics preferred.',
    job_apply_link: 'https://www.goldmansachs.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-25',
    job_title: 'Mechanical Design Engineer',
    employer_name: 'Mahindra & Mahindra',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Pune',
    job_country: 'India',
    job_min_salary: 600000,
    job_max_salary: 1200000,
    job_salary_currency: 'INR',
    job_description: 'Design and develop mechanical components and assemblies for Mahindra\'s electric vehicle lineup using CATIA V5/NX. Conduct FEA simulations, prepare detailed engineering drawings, and collaborate with manufacturing teams.',
    job_apply_link: 'https://careers.mahindra.com',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-26',
    job_title: 'Chartered Accountant (Fresher)',
    employer_name: 'Deloitte India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 800000,
    job_max_salary: 1400000,
    job_salary_currency: 'INR',
    job_description: 'Join Deloitte\'s Audit & Assurance practice as a CA fresher. Conduct statutory audits, review financial statements, assist in IFRS advisory, and work with blue-chip clients across BFSI, FMCG, and technology sectors.',
    job_apply_link: 'https://www2.deloitte.com/in/en/careers.html',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-27',
    job_title: 'Social Media Manager',
    employer_name: 'Unacademy',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 400000,
    job_max_salary: 800000,
    job_salary_currency: 'INR',
    job_description: 'Manage Unacademy\'s social presence across Instagram, YouTube, Twitter, and LinkedIn. Create viral content calendars, run influencer campaigns, track analytics, and grow organic reach for India\'s leading ed-tech brand.',
    job_apply_link: 'https://unacademy.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-28',
    job_title: 'Civil Site Engineer',
    employer_name: 'L&T Construction',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Multiple Cities',
    job_country: 'India',
    job_min_salary: 450000,
    job_max_salary: 900000,
    job_salary_currency: 'INR',
    job_description: 'Supervise civil construction activities on infrastructure projects including highways, metro stations, and bridges. Manage contractor teams, ensure quality compliance, read engineering drawings, and prepare site progress reports.',
    job_apply_link: 'https://www.larsentoubro.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-29',
    job_title: 'Pharmacist (Retail)',
    employer_name: 'Apollo Pharmacy',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Chennai',
    job_country: 'India',
    job_min_salary: 250000,
    job_max_salary: 500000,
    job_salary_currency: 'INR',
    job_description: 'Dispense prescription medications, counsel patients on dosage and drug interactions, manage pharmacy inventory, and ensure regulatory compliance at Apollo\'s retail pharmacy outlets across South India.',
    job_apply_link: 'https://apollopharmacy.in/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-30',
    job_title: 'Data Engineer',
    employer_name: 'MakeMyTrip',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Gurugram',
    job_country: 'India',
    job_min_salary: 900000,
    job_max_salary: 1800000,
    job_salary_currency: 'INR',
    job_description: 'Build and maintain data pipelines for MakeMyTrip\'s travel analytics platform. Work with Apache Spark, Kafka, Airflow, and BigQuery to ingest and process billions of travel search and booking events daily.',
    job_apply_link: 'https://careers.makemytrip.com',
    job_posted_at_datetime_utc: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-31',
    job_title: 'Sales Executive (B2B SaaS)',
    employer_name: 'Freshworks',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Chennai',
    job_country: 'India',
    job_min_salary: 600000,
    job_max_salary: 1200000,
    job_salary_currency: 'INR',
    job_description: 'Drive SMB and mid-market sales for Freshdesk and Freshsales CRM products. Run product demos, manage the full sales cycle from outreach to closure, and consistently hit quarterly ARR targets.',
    job_apply_link: 'https://www.freshworks.com/company/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-32',
    job_title: 'Electrical Engineer (Power Systems)',
    employer_name: 'NTPC Limited',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Delhi',
    job_country: 'India',
    job_min_salary: 500000,
    job_max_salary: 900000,
    job_salary_currency: 'INR',
    job_description: 'Maintain and operate power plant electrical systems including generators, transformers, and switchgear. Conduct preventive maintenance schedules, troubleshoot faults, and ensure grid stability at India\'s largest power utility.',
    job_apply_link: 'https://www.ntpc.co.in/en/career',
    job_posted_at_datetime_utc: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-33',
    job_title: 'Customer Success Manager',
    employer_name: 'Zoho Corporation',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Chennai',
    job_country: 'India',
    job_min_salary: 500000,
    job_max_salary: 1000000,
    job_salary_currency: 'INR',
    job_description: 'Own the post-sales relationship for Zoho\'s enterprise CRM and productivity suite clients. Drive adoption, reduce churn, identify upsell opportunities, and serve as the voice of the customer internally.',
    job_apply_link: 'https://www.zoho.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-34',
    job_title: 'Biotechnology Research Associate',
    employer_name: 'Biocon',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 400000,
    job_max_salary: 800000,
    job_salary_currency: 'INR',
    job_description: 'Conduct cell culture, fermentation, and downstream purification research for biosimilar drug development. Operate analytical instruments including HPLC, ELISA, and flow cytometry in a cGMP-compliant R&D environment.',
    job_apply_link: 'https://biocon.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-35',
    job_title: 'Logistics & Operations Executive',
    employer_name: 'Delhivery',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Multiple Cities',
    job_country: 'India',
    job_min_salary: 300000,
    job_max_salary: 600000,
    job_salary_currency: 'INR',
    job_description: 'Manage last-mile delivery operations, coordinate with fleet partners, resolve escalations, and drive SLA adherence at Delhivery\'s fulfilment hubs. Diploma or graduate freshers with logistics interest are welcome.',
    job_apply_link: 'https://www.delhivery.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-36',
    job_title: 'Java Backend Developer',
    employer_name: 'Oracle India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Bengaluru',
    job_country: 'India',
    job_min_salary: 1000000,
    job_max_salary: 2000000,
    job_salary_currency: 'INR',
    job_description: 'Develop enterprise-grade Java microservices for Oracle Cloud Infrastructure. Work with Spring Boot, Hibernate, Oracle DB, and REST APIs. Experience with multithreading and distributed systems is a strong plus.',
    job_apply_link: 'https://www.oracle.com/in/corporate/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-37',
    job_title: 'Interior Designer',
    employer_name: 'Urban Company',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 400000,
    job_max_salary: 900000,
    job_salary_currency: 'INR',
    job_description: 'Design stylish, functional home interiors for Urban Company\'s premium home renovation segment. Create 3D renderings, mood boards, and BOQs using SketchUp and AutoCAD. Customer-facing with excellent communication required.',
    job_apply_link: 'https://www.urbancompany.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-38',
    job_title: 'Radiologist / Imaging Technician',
    employer_name: 'Fortis Healthcare',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Delhi',
    job_country: 'India',
    job_min_salary: 350000,
    job_max_salary: 700000,
    job_salary_currency: 'INR',
    job_description: 'Operate MRI, CT, and X-ray machines, position patients for imaging procedures, maintain equipment calibration, and assist radiologists in reporting. B.Sc Medical Imaging / DMRIT qualification required.',
    job_apply_link: 'https://www.fortishealthcare.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-39',
    job_title: 'Scrum Master / Agile Coach',
    employer_name: 'Capgemini India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Pune',
    job_country: 'India',
    job_min_salary: 900000,
    job_max_salary: 1700000,
    job_salary_currency: 'INR',
    job_description: 'Facilitate sprint planning, daily standups, retrospectives, and PI planning for multiple agile teams. Remove impediments, coach teams on SAFe/Scrum practices, and track velocity and delivery metrics for global clients.',
    job_apply_link: 'https://www.capgemini.com/in-en/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-40',
    job_title: 'SEO Specialist',
    employer_name: 'Semrush India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Remote',
    job_country: 'India',
    job_min_salary: 500000,
    job_max_salary: 1000000,
    job_salary_currency: 'INR',
    job_description: 'Drive organic traffic growth for clients through technical SEO audits, keyword research, on-page optimization, and link building strategies. Proficiency with SEMrush, Ahrefs, Google Search Console, and Screaming Frog required.',
    job_apply_link: 'https://www.semrush.com/company/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-41',
    job_title: 'Blockchain Developer',
    employer_name: 'Polygon (Matic)',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Remote',
    job_country: 'India',
    job_min_salary: 1500000,
    job_max_salary: 3000000,
    job_salary_currency: 'INR',
    job_description: 'Build and audit smart contracts on Ethereum and Polygon chains using Solidity. Develop Web3 DApps, integrate wallets like MetaMask, and contribute to Polygon\'s Layer-2 scaling solutions used by 50,000+ projects.',
    job_apply_link: 'https://polygon.technology/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-42',
    job_title: 'Animation & VFX Artist',
    employer_name: 'Prime Focus Technologies',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 400000,
    job_max_salary: 900000,
    job_salary_currency: 'INR',
    job_description: 'Create stunning 3D animations, compositing, and VFX for international film and OTT productions. Proficiency in Autodesk Maya, Nuke, and Adobe After Effects required. Build assets for Hollywood and Bollywood blockbusters.',
    job_apply_link: 'https://www.primefocustechnologies.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-43',
    job_title: 'Agricultural Officer (Agritech)',
    employer_name: 'DeHaat',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Patna',
    job_country: 'India',
    job_min_salary: 300000,
    job_max_salary: 600000,
    job_salary_currency: 'INR',
    job_description: 'Support smallholder farmers with crop advisory, input procurement, and market linkage through DeHaat\'s agritech platform. Travel to villages, conduct training sessions, and onboard farmers onto the app. B.Sc Agriculture required.',
    job_apply_link: 'https://dehaat.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-44',
    job_title: 'Legal Associate (Corporate Law)',
    employer_name: 'AZB & Partners',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 900000,
    job_max_salary: 1800000,
    job_salary_currency: 'INR',
    job_description: 'Draft and review contracts, term sheets, and shareholder agreements for M&A and PE transactions. Conduct legal due diligence, research case law, and support senior partners on high-value deals. LLB/LLM from a top law school required.',
    job_apply_link: 'https://www.azbpartners.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-45',
    job_title: 'Game Developer (Unity)',
    employer_name: 'Nazara Technologies',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 600000,
    job_max_salary: 1200000,
    job_salary_currency: 'INR',
    job_description: 'Develop cross-platform mobile and PC games using Unity and C#. Implement gameplay mechanics, optimize for performance on low-end Android devices, and collaborate with artists and designers at India\'s largest listed gaming company.',
    job_apply_link: 'https://nazara.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-46',
    job_title: 'Insurance Advisor (Life)',
    employer_name: 'LIC of India',
    employer_logo: null,
    job_employment_type: 'PARTTIME',
    job_city: 'Pan India',
    job_country: 'India',
    job_min_salary: 200000,
    job_max_salary: 800000,
    job_salary_currency: 'INR',
    job_description: 'Advise clients on life insurance and investment plans, generate new leads, and build a loyal policyholder base. Earn commission-based income with unlimited earning potential. 10+2 pass with IRDA agent license required.',
    job_apply_link: 'https://www.licindia.in/Home/Agents-Corner/Become-an-LIC-Agent',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-47',
    job_title: 'Cloud Security Engineer',
    employer_name: 'Microsoft India',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Hyderabad',
    job_country: 'India',
    job_min_salary: 1800000,
    job_max_salary: 3500000,
    job_salary_currency: 'INR',
    job_description: 'Secure Microsoft Azure\'s cloud infrastructure by implementing Zero Trust architecture, managing identity governance, and responding to security incidents. CISSP/AZ-500 certifications and 3+ years security experience preferred.',
    job_apply_link: 'https://careers.microsoft.com/en/in',
    job_posted_at_datetime_utc: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-48',
    job_title: 'Event Manager',
    employer_name: 'BookMyShow',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Mumbai',
    job_country: 'India',
    job_min_salary: 450000,
    job_max_salary: 900000,
    job_salary_currency: 'INR',
    job_description: 'Conceptualize, plan, and execute live events, concerts, and brand activations listed on BookMyShow. Manage vendor relationships, coordinate logistics, handle budgets, and ensure flawless on-ground execution.',
    job_apply_link: 'https://bookmyshow.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-49',
    job_title: 'Robotics Engineer',
    employer_name: 'Addverb Technologies',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Noida',
    job_country: 'India',
    job_min_salary: 700000,
    job_max_salary: 1400000,
    job_salary_currency: 'INR',
    job_description: 'Design and program warehouse automation robots using ROS, Python, and C++. Develop navigation algorithms, integrate sensors and actuators, and deploy autonomous mobile robots (AMRs) at fulfillment centers for clients like Reliance and Flipkart.',
    job_apply_link: 'https://addverb.in/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    job_id: 'pre-50',
    job_title: 'Journalism & Media Producer',
    employer_name: 'NDTV',
    employer_logo: null,
    job_employment_type: 'FULLTIME',
    job_city: 'Delhi',
    job_country: 'India',
    job_min_salary: 350000,
    job_max_salary: 700000,
    job_salary_currency: 'INR',
    job_description: 'Research, write, and produce news segments for NDTV\'s primetime shows. Coordinate with field reporters, edit video packages, manage rundowns, and ensure factually accurate, high-impact storytelling for India\'s leading news network.',
    job_apply_link: 'https://www.ndtv.com/careers',
    job_posted_at_datetime_utc: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

export default function JobFinder({ initialRole }: { initialRole?: string | null }) {
  // UI State
  const [viewMode, setViewMode] = useState<'explorer' | 'live'>('explorer');

  // Explorer State
  const [activeStreamId, setActiveStreamId] = useState<string>('all');
  const [activeGrowth, setActiveGrowth] = useState<string>('all');
  const [activeRole, setActiveRole] = useState<string | null>(initialRole || null);

  // Live Jobs State
  const [searchQuery, setSearchQuery] = useState('');
  const [searchLocation, setSearchLocation] = useState('India');
  const [liveJobs, setLiveJobs] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  // Pagination State (Live Jobs — server-side)
  const [currentPage, setCurrentPage] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const JOBS_PER_PAGE = 10; // JSearch returns ~10 per page by default
  const totalPages = totalCount > 0 ? Math.ceil(totalCount / JOBS_PER_PAGE) : 0;

  // Pagination State (Pre-loaded trending jobs — client-side)
  const PRELOADED_PER_PAGE = 10;
  const [preloadedPage, setPreloadedPage] = useState(1);
  const preloadedTotalPages = Math.ceil(PRELOADED_JOBS.length / PRELOADED_PER_PAGE);
  const paginatedPreloaded = PRELOADED_JOBS.slice(
    (preloadedPage - 1) * PRELOADED_PER_PAGE,
    preloadedPage * PRELOADED_PER_PAGE
  );

  const filteredJobs = useMemo(() => {
    return JOBS_DATA.filter((job) => {
      const matchesStream = activeStreamId === 'all' || job.stream === activeStreamId;
      const matchesGrowth = activeGrowth === 'all' || job.growthPotential === activeGrowth;
      const matchesRole = !activeRole || job.title.toLowerCase().includes(activeRole.toLowerCase());
      return matchesStream && matchesGrowth && matchesRole;
    });
  }, [activeStreamId, activeGrowth, activeRole]);

  const handleSearchLiveJobs = async (e?: React.FormEvent, page: number = 1) => {
    if (e) e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsLoading(true);
    setError(null);
    setHasSearched(true);
    try {
      // Assumes backend is running on same domain or proxy is set up
      const res = await fetch(`http://localhost:5000/api/jobs?query=${encodeURIComponent(searchQuery)}&location=${encodeURIComponent(searchLocation)}&page=${page}`);
      if (!res.ok) throw new Error('Failed to fetch jobs');
      const data = await res.json();
      if (data.success) {
        setLiveJobs(data.jobs || []);
        setTotalCount(data.totalCount ?? (data.jobs?.length ?? 0));
        setCurrentPage(page);
      } else {
        throw new Error(data.message || 'Error fetching jobs');
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred while fetching jobs.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div id="job-finder-page" className="space-y-8 animate-fade-in">
      {/* Intro Header */}
      <div className="bg-gradient-to-r from-indigo-800 to-indigo-950 rounded-3xl p-6 sm:p-10 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10 font-sans">
          <Briefcase className="w-64 h-64 -mr-16 -mt-16" />
        </div>
        <div className="relative z-10 max-w-3xl">
          <span className="bg-indigo-500/30 text-indigo-100 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
            Labor Market Intelligence
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold mt-3 tracking-tight font-sans">
            Post-10th & Graduate Job Explorer
          </h1>
          <p className="mt-4 text-sm sm:text-base text-indigo-100 leading-relaxed font-sans max-w-2xl">
            Understand your income prospects! Explore fundamental career pathways or search the real-time job market to see active hirings.
          </p>
        </div>
      </div>

      {/* View Mode Toggle */}
      <div className="flex justify-center">
        <div className="bg-slate-100 p-1.5 rounded-2xl inline-flex shadow-inner">
          <button
            onClick={() => setViewMode('explorer')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
              viewMode === 'explorer' 
                ? 'bg-white text-indigo-700 shadow-sm border border-slate-200/60' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            Career Pathways
          </button>
          <button
            onClick={() => setViewMode('live')}
            className={`px-6 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 transition-all ${
              viewMode === 'live' 
                ? 'bg-indigo-600 text-white shadow-sm' 
                : 'text-slate-500 hover:text-slate-700'
            }`}
          >
            <Globe className="w-4 h-4" />
            Live Market Jobs
            <span className="relative flex h-2.5 w-2.5 -mt-3 -ml-1">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
          </button>
        </div>
      </div>

      {viewMode === 'explorer' ? (
        <>
          {/* Filter Tabs */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap gap-2">
              <button
                onClick={() => setActiveStreamId('all')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeStreamId === 'all'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                All Fields
              </button>
              <button
                onClick={() => setActiveStreamId('12th_intermediate')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeStreamId === '12th_intermediate'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                12th / Intermediate
              </button>
              <button
                onClick={() => setActiveStreamId('diploma')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeStreamId === 'diploma'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Diploma Tech
              </button>
              <button
                onClick={() => setActiveStreamId('paramedical')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeStreamId === 'paramedical'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Paramedical
              </button>
              <button
                onClick={() => setActiveStreamId('iti')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeStreamId === 'iti'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                ITI Trades
              </button>
              <button
                onClick={() => setActiveStreamId('vocational')}
                className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  activeStreamId === 'vocational'
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                Vocational
              </button>
            </div>

            {/* Growth Potential Dropdown */}
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-slate-400" />
              <select
                id="filter-job-growth"
                value={activeGrowth}
                onChange={(e) => setActiveGrowth(e.target.value)}
                className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500"
              >
                <option value="all">Any Market Demand</option>
                <option value="High">🔥 High Potential Only</option>
                <option value="Medium">Medium Potential</option>
                <option value="Steady">Steady Careers</option>
              </select>
            </div>
          </div>

          {/* Grid of job modules */}
          {filteredJobs.length > 0 ? (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredJobs.map((job) => (
                <div
                  id={`job-card-${job.id}`}
                  key={job.id}
                  className="bg-white border border-slate-100 rounded-2xl p-6 hover:shadow-md transition-all flex flex-col justify-between space-y-4 font-sans"
                >
                  {/* Upper Content */}
                  <div className="space-y-3">
                    <div className="flex flex-wrap gap-2 items-center justify-between">
                      <button
                        onClick={() => {
                          window.dispatchEvent(new CustomEvent('navigate-tab-with-search', {
                            detail: {
                              tab: 'streams',
                              streamPreset: job.stream
                            }
                          }));
                        }}
                        className="bg-slate-100 hover:bg-indigo-50 hover:text-indigo-700 text-slate-700 text-[10px] font-extrabold px-2.5 py-1 rounded-md uppercase tracking-wider cursor-pointer transition-colors border border-transparent hover:border-indigo-150"
                        title={`Explore ${job.stream.split('_').join(' ')} stream details`}
                      >
                        🎓 Stream: {job.stream.split('_').join(' ')}
                      </button>

                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1 ${
                        job.growthPotential === 'High' 
                          ? 'bg-orange-50 text-orange-700' 
                          : 'bg-indigo-50 text-indigo-700'
                      }`}>
                        <TrendingUp className="w-3.5 h-3.5" />
                        Demand: {job.growthPotential}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base sm:text-lg font-bold text-slate-900">
                        {job.title}
                      </h3>
                      <div className="mt-1 text-xs text-slate-500 flex items-center gap-1">
                        <IndianRupee className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        Average Starter Salary: <strong className="text-slate-800">{job.averageSalary}</strong>
                      </div>
                    </div>

                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed font-sans">
                      {job.description}
                    </p>
                  </div>

                  {/* Core details */}
                  <div className="space-y-3 pt-3 border-t border-slate-50">
                    <div className="space-y-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                        🛡️ Essential Competencies & Tools
                      </span>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {job.keySkills.map((skill, index) => (
                          <span key={index} className="bg-slate-50 text-slate-700 text-xs px-2.5 py-0.5 rounded border border-slate-100">
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                        Difficulty Level / Entry Barrier
                      </span>
                      <span className={`text-xs font-bold px-2 py-0.5 rounded-md ${
                        job.entryBarrier === 'Low'
                          ? 'bg-green-50 text-green-700'
                          : job.entryBarrier === 'Medium'
                          ? 'bg-amber-50 text-amber-700'
                          : 'bg-rose-50 text-rose-700'
                      }`}>
                        {job.entryBarrier} Entry Barrier
                      </span>
                    </div>

                    {/* OPTION B: Proceed with live job search */}
                    <button
                      onClick={() => {
                        setSearchQuery(job.title);
                        setViewMode('live');
                        // Use setTimeout to ensure state updates before fetch
                        setTimeout(() => {
                          const formEvent = { preventDefault: () => {} } as React.FormEvent;
                          handleSearchLiveJobs(formEvent, 1);
                        }, 0);
                      }}
                      className="w-full mt-4 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold py-2.5 rounded-xl transition-colors flex items-center justify-center gap-2 shadow-sm"
                    >
                      <Search className="w-3.5 h-3.5" />
                      View Live Jobs for this Role
                    </button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-slate-50 rounded-2xl border border-slate-100 p-12 text-center max-w-xl mx-auto space-y-4">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
              <div>
                <h3 className="font-semibold text-slate-900">No careers matched your filters</h3>
                <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                  Try adjusting your query word, or select 'All Pathways'.
                </p>
              </div>
              <button
                onClick={() => {
                  const ev = new CustomEvent('navigate-tab-with-search', { detail: { tab: 'exams' } });
                  window.dispatchEvent(ev);
                }}
                className="mt-4 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl cursor-pointer shadow-sm transition-all flex items-center justify-center gap-2 mx-auto"
              >
                Explore Degree Pathways Instead
              </button>
            </div>
          )}
        </>
      ) : (
        /* Live Jobs Mode */
        <div className="space-y-6 animate-fade-in">
          {/* Search Bar */}
          <form onSubmit={handleSearchLiveJobs} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Job title, keywords, or company..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900 placeholder:text-slate-400"
              />
            </div>
            <div className="md:w-64 relative">
              <MapPin className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="City, State, or Country"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                className="w-full pl-12 pr-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium text-slate-900 placeholder:text-slate-400"
              />
            </div>
            <button
              type="submit"
              disabled={isLoading || !searchQuery.trim()}
              className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold px-8 py-3 rounded-xl transition-colors shadow-sm flex items-center justify-center min-w-[140px]"
            >
              {isLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : 'Find Jobs'}
            </button>
          </form>

          {/* Error Message */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-6 py-4 rounded-xl text-sm font-medium flex items-start gap-3">
              <div className="bg-rose-100 p-1 rounded-full shrink-0 mt-0.5">
                <ShieldCheck className="w-4 h-4 text-rose-600" />
              </div>
              <p>{error}</p>
            </div>
          )}

          {/* Results Area */}
          {!hasSearched ? (
            <div className="space-y-5">
              {/* Trending header */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="bg-orange-50 border border-orange-200 p-1.5 rounded-lg">
                    <Flame className="w-4 h-4 text-orange-500" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-800">Trending Jobs in India</h3>
                    <p className="text-xs text-slate-400 font-medium">Curated picks · Updated daily · Search above for live results</p>
                  </div>
                </div>
                <span className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-[10px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                  Featured
                </span>
              </div>

              {/* Pre-loaded jobs grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {paginatedPreloaded.map((job) => (
                  <LiveJobCard key={job.job_id} job={job} />
                ))}
              </div>

              {/* Pagination for pre-loaded jobs */}
              {preloadedTotalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-2 flex-wrap">
                  <button
                    onClick={() => setPreloadedPage(p => Math.max(1, p - 1))}
                    disabled={preloadedPage <= 1}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>

                  {Array.from({ length: preloadedTotalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      onClick={() => setPreloadedPage(page)}
                      className={`w-10 h-10 rounded-xl text-sm font-bold transition-all shadow-sm ${
                        page === preloadedPage
                          ? 'bg-indigo-600 text-white shadow-indigo-200'
                          : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700'
                      }`}
                    >
                      {page}
                    </button>
                  ))}

                  <button
                    onClick={() => setPreloadedPage(p => Math.min(preloadedTotalPages, p + 1))}
                    disabled={preloadedPage >= preloadedTotalPages}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>

                  <span className="text-xs text-slate-400 font-medium w-full text-center pt-1">
                    Showing {(preloadedPage - 1) * PRELOADED_PER_PAGE + 1}–{Math.min(preloadedPage * PRELOADED_PER_PAGE, PRELOADED_JOBS.length)} of {PRELOADED_JOBS.length} featured jobs
                  </span>
                </div>
              )}
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {[1, 2, 3, 4].map((n) => (
                <div key={n} className="bg-white border border-slate-200 rounded-2xl p-6 h-56 animate-pulse">
                  <div className="h-6 bg-slate-200 rounded w-2/3 mb-4"></div>
                  <div className="h-4 bg-slate-200 rounded w-1/3 mb-6"></div>
                  <div className="flex gap-2 mb-6">
                    <div className="h-6 bg-slate-200 rounded w-24"></div>
                    <div className="h-6 bg-slate-200 rounded w-24"></div>
                  </div>
                  <div className="h-4 bg-slate-200 rounded w-full mb-2"></div>
                  <div className="h-4 bg-slate-200 rounded w-4/5 mb-2"></div>
                </div>
              ))}
            </div>
          ) : liveJobs.length > 0 ? (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {liveJobs.map((job, idx) => (
                  <LiveJobCard key={job.job_id || idx} job={job} />
                ))}
              </div>

              {/* Pagination Bar */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 pt-4 flex-wrap">
                  <button
                    onClick={() => handleSearchLiveJobs(undefined, currentPage - 1)}
                    disabled={currentPage <= 1 || isLoading}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    <ChevronLeft className="w-4 h-4" /> Prev
                  </button>

                  {/* Page number pills */}
                  {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                    // Smart windowing: show pages around currentPage
                    let page: number;
                    if (totalPages <= 7) {
                      page = i + 1;
                    } else if (currentPage <= 4) {
                      page = i + 1;
                    } else if (currentPage >= totalPages - 3) {
                      page = totalPages - 6 + i;
                    } else {
                      page = currentPage - 3 + i;
                    }
                    return (
                      <button
                        key={page}
                        onClick={() => handleSearchLiveJobs(undefined, page)}
                        disabled={isLoading}
                        className={`w-10 h-10 rounded-xl text-sm font-bold transition-all shadow-sm ${
                          page === currentPage
                            ? 'bg-indigo-600 text-white shadow-indigo-200'
                            : 'bg-white border border-slate-200 text-slate-600 hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700'
                        } disabled:opacity-40 disabled:cursor-not-allowed`}
                      >
                        {page}
                      </button>
                    );
                  })}

                  <button
                    onClick={() => handleSearchLiveJobs(undefined, currentPage + 1)}
                    disabled={currentPage >= totalPages || isLoading}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-slate-200 text-slate-700 text-sm font-semibold hover:bg-indigo-50 hover:border-indigo-300 hover:text-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition-all shadow-sm"
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </button>

                  <span className="text-xs text-slate-400 font-medium w-full text-center pt-1">
                    Page {currentPage} of {totalPages} &nbsp;·&nbsp; {totalCount} total jobs found
                  </span>
                </div>
              )}
            </>
          ) : (
            <div className="bg-slate-50 rounded-2xl border border-slate-200 p-12 text-center space-y-4">
              <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
              <div>
                <h3 className="font-semibold text-slate-900">No active jobs found</h3>
                <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                  We couldn't find any real-time listings matching "{searchQuery}" in {searchLocation}. Try adjusting your keywords.
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
