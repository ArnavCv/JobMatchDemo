"""Demo content for app.seed. Pictures, banners, resumes and voice intros live in backend/seed_assets/.

Profile photos are AI generated (StyleGAN, thispersondoesnotexist.com): none of these people exist.
Companies, emails and websites are made up (websites use the reserved example.com domain).
"""

COMPANIES = {
    "TechCorp": {
        "industry": "E-commerce", "size": "1,001-5,000 employees", "website": "https://techcorp.example.com",
        "logo": "techcorp.png", "cover": "cover-01.jpg",
        "about": "TechCorp runs one of India's largest online marketplaces, connecting 2 lakh sellers with "
                 "40 million shoppers. Small product teams, real ownership and a lot of traffic.",
    },
    "FinFlow": {
        "industry": "Financial services", "size": "201-500 employees", "website": "https://finflow.example.com",
        "logo": "finflow.png", "cover": "cover-15.jpg",
        "about": "FinFlow builds payments and cash-flow tools for small businesses: invoicing, payouts and "
                 "lending in one app. RBI-licensed payment aggregator, Series C.",
    },
    "Nimbus Health": {
        "industry": "Hospitals and health care", "size": "51-200 employees", "website": "https://nimbushealth.example.com",
        "logo": "nimbus.png", "cover": "cover-12.jpg",
        "about": "Nimbus Health makes clinic software used by 3,000 doctors across India: appointments, "
                 "e-prescriptions and patient records that work on a slow connection.",
    },
    "Orbit Logistics": {
        "industry": "Software development", "size": "501-1,000 employees", "website": "https://orbitlogistics.example.com",
        "logo": "orbit.png", "cover": "cover-04.jpg",
        "about": "Orbit plans routes and tracks shipments for 600 logistics companies. Our platform moves "
                 "over a million parcels a day across 19,000 pin codes.",
    },
    "Brightpath Learning": {
        "industry": "E-learning", "size": "11-50 employees", "website": "https://brightpath.example.com",
        "logo": "brightpath.png", "cover": "cover-05.jpg",
        "about": "Brightpath is a remote-first edtech startup teaching coding to college students in 8 Indian "
                 "languages. 120,000 learners so far, profitable since last year.",
    },
}

# (name, email, headline, location, company, avatar)
RECRUITERS = [
    ("Rachel Green", "rachel@techcorp.com", "Talent Partner @ TechCorp", "Bengaluru", "TechCorp", "f31.jpg"),
    ("Marcus Lee", "marcus@finflow.io", "Head of Engineering Hiring @ FinFlow", "Mumbai", "FinFlow", "f10.jpg"),
    ("Ananya Rao", "ananya@nimbushealth.in", "People & Talent Lead @ Nimbus Health", "Hyderabad", "Nimbus Health", "f55.jpg"),
    ("Vikram Shah", "vikram@orbitlogistics.in", "Engineering Recruiter @ Orbit Logistics", "Pune", "Orbit Logistics", "f07.jpg"),
    ("Meera Iyer", "meera@brightpath.in", "Co-founder & Hiring @ Brightpath", "Delhi", "Brightpath Learning", "f56.jpg"),
]

SEEKERS = [
    {
        "name": "Aisha Khan", "email": "aisha@demo.com", "avatar": "f01.jpg", "cover": "cover-06.jpg",
        "headline": "Backend Engineer | Python & APIs", "location": "Bengaluru",
        "skills": "python, fastapi, postgresql, docker, redis",
        "experience": "Backend engineer who likes boring, reliable systems. I've spent three years building APIs for "
                      "logistics and fintech products, mostly Python on Postgres, and I care a lot about tests and good docs.",
        "years": 3, "work_mode": "Hybrid", "availability": "30 days notice",
        "work_history": "Backend Engineer | Quikship | 2023 - Present | Shipment tracking APIs serving 4M requests a day\n"
                        "Software Engineer | Payfirst | 2021 - 2023 | Built the merchant settlements service in FastAPI",
        "education": "B.Tech, Computer Science | RV College of Engineering | 2017 - 2021",
        "certifications": "AWS Certified Developer - Associate",
        "languages": "English, Hindi, Urdu", "portfolio": "https://aishakhan.example.com",
        "voice": ("Heera", "Hi, I'm Aisha. I'm a backend engineer in Bengaluru with three years of experience building "
                           "APIs in Python and FastAPI. At Quikship I own the shipment tracking service, which handles about "
                           "four million requests a day. I enjoy making systems simple and well tested, and I'm looking for "
                           "a team where backend engineers get real ownership."),
        "resume": True,
    },
    {
        "name": "Dev Patel", "email": "dev@demo.com", "avatar": "f48.jpg", "cover": "cover-11.jpg",
        "headline": "Frontend Developer who loves design systems", "location": "Pune",
        "skills": "react, typescript, tailwind, figma, storybook",
        "experience": "Frontend developer focused on component libraries and accessibility. I like working closely "
                      "with designers and turning Figma files into fast, consistent UI.",
        "years": 4, "work_mode": "Remote", "availability": "Immediately",
        "work_history": "Frontend Developer | Craftly | 2022 - Present | Led the React design system used by 6 product teams\n"
                        "UI Developer | Pixelhaus Studio | 2020 - 2022 | Built marketing sites and dashboards for clients",
        "education": "B.E., Information Technology | Pune Institute of Computer Technology | 2016 - 2020",
        "certifications": "", "languages": "English, Hindi, Gujarati", "portfolio": "https://devpatel.example.com",
        "voice": ("Ravi", "Hey, I'm Dev, a frontend developer from Pune. For the last two years I've led the design system "
                          "at Craftly, which six product teams build on. I care about accessibility and about making the "
                          "UI feel fast. I'm open to remote roles and can start right away."),
        "resume": True,
    },
    {
        "name": "Sara Lopez", "email": "sara@demo.com", "avatar": "f09.jpg", "cover": "cover-02.jpg",
        "headline": "Data person: SQL, Python, ML", "location": "Remote",
        "skills": "python, sql, pandas, scikit-learn, tableau",
        "experience": "Data analyst moving towards ML. I turn messy data into dashboards and models that people "
                      "actually use to make decisions.",
        "years": 3, "work_mode": "Remote", "availability": "Immediately",
        "work_history": "Data Analyst | Greenbasket | 2022 - Present | Demand forecasting that cut fresh produce waste by 18%\n"
                        "Analytics Intern | Mapwise | 2021 - 2022 | Built the first company-wide KPI dashboard",
        "education": "M.Sc., Statistics | University of Delhi | 2019 - 2021",
        "certifications": "Google Data Analytics Certificate\nTableau Desktop Specialist",
        "languages": "English, Spanish, Hindi", "portfolio": "https://saralopez.example.com",
        "voice": ("Zira", "Hi, I'm Sara. I'm a data analyst with a statistics background, and I'm moving more and more into "
                          "machine learning. My favourite project so far was a demand forecast for a grocery startup that cut "
                          "fresh produce waste by eighteen percent."),
        "resume": True,
    },
    {
        "name": "Priya Sharma", "email": "priya@demo.com", "avatar": "f33.jpg", "cover": "cover-08.jpg",
        "headline": "Full stack developer, Django and React", "location": "Bengaluru",
        "skills": "python, django, react, postgresql, aws",
        "experience": "Full stack developer who enjoys owning a feature from database to UI. Five years in early-stage "
                      "startups, comfortable with ambiguity.",
        "years": 5, "work_mode": "Hybrid", "availability": "60 days notice",
        "work_history": "Senior Software Engineer | Hirely | 2022 - Present | Owns candidate search and the recruiter dashboard\n"
                        "Software Engineer | Tiffinbox | 2019 - 2022 | Built ordering and delivery tracking from scratch",
        "education": "B.Tech, Electronics | NIT Trichy | 2015 - 2019",
        "certifications": "AWS Certified Solutions Architect - Associate",
        "languages": "English, Hindi, Kannada", "portfolio": "https://priyasharma.example.com",
        "voice": ("Heera", "Hello, I'm Priya, a full stack developer in Bengaluru. I've spent five years at early stage "
                           "startups, building with Django and React, and I like owning a feature all the way from the "
                           "database to the screen."),
        "resume": True,
    },
    {
        "name": "Omar Haddad", "email": "omar@demo.com", "avatar": "f21.jpg", "cover": "cover-03.jpg",
        "headline": "Cloud and DevOps engineer", "location": "Hyderabad",
        "skills": "aws, kubernetes, terraform, docker, python",
        "experience": "DevOps engineer who automates everything twice. I've run Kubernetes in production for four years "
                      "and I like making deploys boring.",
        "years": 6, "work_mode": "Remote", "availability": "30 days notice",
        "work_history": "DevOps Engineer | Cloudnest | 2021 - Present | Moved 40 services to Kubernetes with zero-downtime deploys\n"
                        "Systems Engineer | Datavault | 2018 - 2021 | Ran the on-prem to AWS migration",
        "education": "B.Tech, Computer Science | JNTU Hyderabad | 2014 - 2018",
        "certifications": "Certified Kubernetes Administrator (CKA)\nHashiCorp Certified: Terraform Associate",
        "languages": "English, Arabic, Hindi", "portfolio": "",
        "voice": ("George", "Hi, I'm Omar. I'm a DevOps engineer based in Hyderabad. I've been running Kubernetes in "
                            "production for about four years and I like making deployments boring and predictable."),
        "resume": True,
    },
    {
        "name": "Lena Fischer", "email": "lena@demo.com", "avatar": "f40.jpg", "cover": "cover-17.jpg",
        "headline": "Product designer, research first", "location": "Remote",
        "skills": "figma, ux research, prototyping, design systems",
        "experience": "Product designer who starts with users, not screens. I run interviews, map journeys and then "
                      "design and test quickly.",
        "years": 5, "work_mode": "Remote", "availability": "Immediately",
        "work_history": "Senior Product Designer | Nestaway | 2021 - Present | Redesigned onboarding, +22% activation\n"
                        "Product Designer | Lumen Labs | 2019 - 2021 | Designed a B2B analytics product from zero",
        "education": "M.Des., Interaction Design | National Institute of Design | 2017 - 2019",
        "certifications": "Google UX Design Certificate", "languages": "English, German",
        "portfolio": "https://lenafischer.example.com",
        "voice": ("Hazel", "Hi, I'm Lena, a product designer. I always start with research: talking to users and mapping "
                           "their journey before I open Figma. Most recently I redesigned onboarding at Nestaway, which lifted "
                           "activation by twenty two percent."),
        "resume": True,
    },
    {
        "name": "Kabir Mehta", "email": "kabir@demo.com", "avatar": None, "cover": "cover-09.jpg",
        "headline": "Backend engineer, Java and Python", "location": "Mumbai",
        "skills": "java, spring boot, python, postgresql, kafka",
        "experience": "Backend engineer from the payments world. Strong on Java and Spring, picking up Python for "
                      "newer services.",
        "years": 4, "work_mode": "On-site", "availability": "90 days notice",
        "work_history": "Backend Engineer | Paysure | 2021 - Present | Card payment routing, 1,200 TPS at peak\n"
                        "Associate Engineer | Infobyte Systems | 2020 - 2021 | Maintained core banking integrations",
        "education": "B.E., Computer Engineering | VJTI Mumbai | 2016 - 2020",
        "certifications": "Oracle Certified Professional: Java SE 17 Developer", "languages": "English, Hindi, Marathi",
        "portfolio": "", "voice": None, "resume": True,
    },
    {
        "name": "Grace Chen", "email": "grace@demo.com", "avatar": "f06.jpg", "cover": "cover-20.jpg",
        "headline": "Data Scientist | NLP and forecasting", "location": "Bengaluru",
        "skills": "python, pytorch, sql, nlp, scikit-learn",
        "experience": "Data scientist who ships models, not notebooks. I work on NLP and forecasting, and I like "
                      "measuring impact with proper experiments.",
        "years": 4, "work_mode": "Hybrid", "availability": "30 days notice",
        "work_history": "Data Scientist | Medibuddy Labs | 2022 - Present | Clinical notes classifier used in 300 clinics\n"
                        "ML Engineer | Retailytics | 2020 - 2022 | Store-level sales forecasting",
        "education": "M.Tech, Data Science | IIIT Bangalore | 2018 - 2020",
        "certifications": "TensorFlow Developer Certificate", "languages": "English, Mandarin",
        "portfolio": "https://gracechen.example.com",
        "voice": ("Susan", "Hello, I'm Grace, a data scientist in Bengaluru. I work mostly on language models and "
                           "forecasting, and I care about shipping models that are measured properly in production."),
        "resume": True,
    },
    {
        "name": "Hana Kim", "email": "hana@demo.com", "avatar": "f51.jpg", "cover": "cover-23.jpg",
        "headline": "UI designer, mobile apps", "location": "Remote",
        "skills": "figma, prototyping, ui design, design systems",
        "experience": "Visual and UI designer for mobile apps. Clean layouts, careful type, lots of prototypes.",
        "years": 3, "work_mode": "Remote", "availability": "Immediately",
        "work_history": "UI Designer | Appsmith Studio | 2022 - Present | Designed 9 consumer apps for clients\n"
                        "Junior Designer | Kite Creative | 2021 - 2022 | Brand and marketing design",
        "education": "B.Des., Communication Design | Srishti Institute | 2017 - 2021",
        "certifications": "", "languages": "English, Korean", "portfolio": "https://hanakim.example.com",
        "voice": None, "resume": False,
    },
    {
        "name": "Ethan Brooks", "email": "ethan@demo.com", "avatar": "f05.jpg", "cover": "cover-14.jpg",
        "headline": "Android developer, Kotlin and Compose", "location": "Hyderabad",
        "skills": "kotlin, android, jetpack compose, firebase",
        "experience": "Android developer who obsesses over app size and cold start time. Five years, three apps with "
                      "over a million installs.",
        "years": 5, "work_mode": "Hybrid", "availability": "30 days notice",
        "work_history": "Senior Android Developer | Ridego | 2021 - Present | Rebuilt the rider app in Compose\n"
                        "Android Developer | Snapcart | 2019 - 2021 | Offline-first checkout",
        "education": "B.Tech, Computer Science | IIIT Hyderabad | 2015 - 2019",
        "certifications": "Associate Android Developer (Google)", "languages": "English",
        "portfolio": "https://ethanbrooks.example.com",
        "voice": ("Mark", "Hi, I'm Ethan. I build Android apps in Kotlin and Jetpack Compose. Three of the apps I've worked "
                          "on have more than a million installs, and I spend a lot of time on performance and app size."),
        "resume": True,
    },
    {
        "name": "Daniel Novak", "email": "daniel@demo.com", "avatar": "f19.jpg", "cover": "cover-24.jpg",
        "headline": "Site Reliability Engineer", "location": "Pune",
        "skills": "kubernetes, prometheus, go, aws, terraform",
        "experience": "SRE who writes Go and runbooks. I've been on call for high traffic systems and I like turning "
                      "incidents into better tooling.",
        "years": 7, "work_mode": "Hybrid", "availability": "60 days notice",
        "work_history": "Senior SRE | Streamly | 2020 - Present | Brought p99 latency down 40% during IPL traffic peaks\n"
                        "Platform Engineer | Hostcraft | 2017 - 2020 | Internal deploy platform",
        "education": "B.E., Computer Science | College of Engineering Pune | 2013 - 2017",
        "certifications": "Certified Kubernetes Administrator (CKA)", "languages": "English, Czech",
        "portfolio": "", "voice": None, "resume": True,
    },
    {
        "name": "Emma Walsh", "email": "emma@demo.com", "avatar": "f13.jpg", "cover": "cover-18.jpg",
        "headline": "Product Manager | B2B SaaS", "location": "Bengaluru",
        "skills": "product strategy, sql, analytics, user research, roadmapping",
        "experience": "Product manager for B2B tools. Former engineer, so I write specs developers like and I can "
                      "query the data myself.",
        "years": 6, "work_mode": "Hybrid", "availability": "30 days notice",
        "work_history": "Product Manager | Fleetly | 2021 - Present | Grew route planning revenue 3x in two years\n"
                        "Software Engineer | Zentrix | 2018 - 2021 | Built reporting features",
        "education": "MBA | IIM Bangalore | 2016 - 2018\nB.Tech, Computer Science | Manipal Institute of Technology | 2012 - 2016",
        "certifications": "Certified Scrum Product Owner (CSPO)", "languages": "English, French",
        "portfolio": "",
        "voice": ("Zira", "Hi, I'm Emma, a product manager working on B2B software. I started out as an engineer, so I'm "
                          "comfortable in the data and close to the team. At Fleetly I grew our route planning product to "
                          "three times its revenue."),
        "resume": True,
    },
    {
        "name": "Sofia Romano", "email": "sofia@demo.com", "avatar": "f36.jpg", "cover": "cover-07.jpg",
        "headline": "QA Automation Engineer", "location": "Pune",
        "skills": "selenium, playwright, python, api testing, ci/cd",
        "experience": "QA engineer who builds test frameworks so releases stop being scary.",
        "years": 4, "work_mode": "On-site", "availability": "Immediately",
        "work_history": "QA Automation Engineer | Shopwise | 2022 - Present | Playwright suite of 1,400 tests in CI\n"
                        "Test Engineer | Qualitix | 2020 - 2022 | API and regression testing",
        "education": "B.Sc., Computer Science | Fergusson College | 2017 - 2020",
        "certifications": "ISTQB Certified Tester, Foundation Level", "languages": "English, Italian",
        "portfolio": "", "voice": None, "resume": True,
    },
    {
        "name": "Lucas Martin", "email": "lucas@demo.com", "avatar": "f28.jpg", "cover": "cover-16.jpg",
        "headline": "Full stack engineer, Node and React", "location": "Mumbai",
        "skills": "node.js, react, typescript, postgresql, aws",
        "experience": "Full stack engineer who has shipped two products from zero to first customers. TypeScript "
                      "everywhere.",
        "years": 3, "work_mode": "Remote", "availability": "Immediately",
        "work_history": "Full Stack Engineer | Launchpad Labs | 2022 - Present | Built two SaaS MVPs end to end\n"
                        "Junior Developer | Webnest | 2021 - 2022 | Client e-commerce sites",
        "education": "B.Tech, Computer Science | DJ Sanghvi College | 2017 - 2021",
        "certifications": "", "languages": "English, French", "portfolio": "https://lucasmartin.example.com",
        "voice": ("David", "Hey, I'm Lucas. I'm a full stack engineer working in TypeScript, Node and React. I've taken two "
                           "products from an empty repo to their first paying customers, and I'd love to do that again."),
        "resume": True,
    },
    {
        "name": "Clara Weiss", "email": "clara@demo.com", "avatar": "f12.jpg", "cover": "cover-10.jpg",
        "headline": "Data Analyst | Operations and supply chain", "location": "Pune",
        "skills": "sql, excel, power bi, python",
        "experience": "Operations analyst. I find where money and time leak out of a process and build the reports "
                      "that keep it fixed.",
        "years": 2, "work_mode": "Hybrid", "availability": "15 days notice",
        "work_history": "Operations Analyst | Movekart | 2023 - Present | Warehouse KPI reporting across 12 hubs\n"
                        "Business Analyst Intern | Tradelink | 2022 - 2023 | Vendor cost analysis",
        "education": "B.Com (Hons) | Symbiosis College | 2019 - 2022",
        "certifications": "Microsoft Certified: Power BI Data Analyst Associate", "languages": "English, German",
        "portfolio": "", "voice": None, "resume": True,
    },
    {
        "name": "Tomás Silva", "email": "tomas@demo.com", "avatar": "f22.jpg", "cover": "cover-19.jpg",
        "headline": "Go backend engineer, distributed systems", "location": "Remote",
        "skills": "go, grpc, postgresql, kafka, kubernetes",
        "experience": "Backend engineer working in Go on high-throughput services. Happy with queues, retries and "
                      "the weird bugs they bring.",
        "years": 6, "work_mode": "Remote", "availability": "30 days notice",
        "work_history": "Senior Backend Engineer | Trackr | 2021 - Present | Event pipeline processing 2B events a month\n"
                        "Backend Engineer | Cartwheel | 2018 - 2021 | Order service rewrite from PHP to Go",
        "education": "B.Sc., Computer Engineering | University of Porto | 2014 - 2018",
        "certifications": "", "languages": "English, Portuguese, Spanish", "portfolio": "https://tomassilva.example.com",
        "voice": ("David", "Hello, I'm Tomás, a backend engineer who mostly writes Go. I work on event pipelines and "
                           "services with a lot of traffic, and I enjoy the hard parts: queues, retries and making it all "
                           "observable."),
        "resume": True,
    },
    {
        "name": "Leila Mansour", "email": "leila@demo.com", "avatar": "f37.jpg", "cover": "cover-13.jpg",
        "headline": "UX writer and content designer", "location": "Delhi",
        "skills": "ux writing, content strategy, figma, user research",
        "experience": "Content designer who makes products easier to understand, one button label at a time.",
        "years": 4, "work_mode": "Remote", "availability": "Immediately",
        "work_history": "Content Designer | Learnly | 2022 - Present | Rewrote checkout copy, +9% conversion\n"
                        "Copywriter | Wordsmith Agency | 2020 - 2022 | Tech and fintech clients",
        "education": "B.A., English Literature | Lady Shri Ram College | 2017 - 2020",
        "certifications": "", "languages": "English, Arabic, Hindi, French", "portfolio": "https://leilamansour.example.com",
        "voice": None, "resume": False,
    },
    {
        "name": "Adam Kowalski", "email": "adam@demo.com", "avatar": "f47.jpg", "cover": "cover-21.jpg",
        "headline": "Security engineer, AppSec and cloud", "location": "Bengaluru",
        "skills": "application security, aws, python, penetration testing",
        "experience": "Security engineer who prefers fixing to reporting. I run threat models with product teams and "
                      "automate checks in CI.",
        "years": 5, "work_mode": "Hybrid", "availability": "60 days notice",
        "work_history": "Security Engineer | Vaultic | 2021 - Present | Built the AppSec program for 30 engineers\n"
                        "Security Analyst | Cybershield | 2019 - 2021 | Pen testing for banks",
        "education": "B.Tech, Information Security | Amrita University | 2015 - 2019",
        "certifications": "OSCP\nAWS Certified Security - Specialty", "languages": "English, Polish",
        "portfolio": "", "voice": None, "resume": True,
    },
    {
        "name": "Chloe Bennett", "email": "chloe@demo.com", "avatar": None, "cover": "cover-22.jpg",
        "headline": "Flutter developer", "location": "Remote",
        "skills": "flutter, dart, firebase, android, ios",
        "experience": "Mobile developer building cross-platform apps in Flutter for startups.",
        "years": 2, "work_mode": "Remote", "availability": "Immediately",
        "work_history": "Flutter Developer | Appforge | 2023 - Present | Four client apps on iOS and Android",
        "education": "BCA | Christ University | 2020 - 2023",
        "certifications": "", "languages": "English", "portfolio": "",
        "voice": None, "resume": False,
    },
    {
        "name": "Isabel Costa", "email": "isabel@demo.com", "avatar": "f17.jpg", "cover": "cover-11.jpg",
        "headline": "Machine Learning Engineer", "location": "Remote",
        "skills": "python, pytorch, mlops, sql, docker",
        "experience": "ML engineer who takes models from research to production: training pipelines, serving and "
                      "monitoring.",
        "years": 4, "work_mode": "Remote", "availability": "30 days notice",
        "work_history": "ML Engineer | Visiona | 2022 - Present | Model serving platform, 25 models in production\n"
                        "Data Engineer | Insightly | 2020 - 2022 | Feature pipelines on Spark",
        "education": "M.Sc., Artificial Intelligence | University of Edinburgh | 2019 - 2020",
        "certifications": "Google Professional Machine Learning Engineer", "languages": "English, Portuguese",
        "portfolio": "https://isabelcosta.example.com",
        "voice": ("Hazel", "Hi, I'm Isabel, a machine learning engineer. My focus is everything after the notebook: "
                           "training pipelines, serving and monitoring. I currently look after twenty five models in "
                           "production."),
        "resume": True,
    },
]

_TECHCORP_BENEFITS = "Health cover for you and your family\nLearning budget of ₹50,000 a year\nHybrid: 3 days in office\nESOPs"
_FINFLOW_BENEFITS = "Health and life insurance\nRemote-friendly with quarterly meetups\nAnnual bonus\nHome office allowance"
_NIMBUS_BENEFITS = "Health cover including parents\nFlexible hours\nFree teleconsultations for your family"
_ORBIT_BENEFITS = "Health insurance\nCab and meal facilities\nPerformance bonus twice a year"
_BRIGHTPATH_BENEFITS = "Fully remote\n4-day work week in summer\nCo-working allowance\nMeaningful ESOPs"

JOBS = [
    # --- TechCorp (Rachel) ---
    {"recruiter": "rachel@techcorp.com", "title": "Backend Engineer", "company": "TechCorp", "location": "Bengaluru",
     "skills": "python, fastapi, postgresql, docker, aws", "type": "Full-time", "mode": "Hybrid", "seniority": "Mid-Senior",
     "exp": (2, 5), "salary": (18, 30), "openings": 2, "benefits": _TECHCORP_BENEFITS,
     "description": "Build and scale the APIs behind TechCorp's marketplace. You'll own services end to end, from design docs to on-call.",
     "responsibilities": "Design and build Python services used by 40 million shoppers\nOwn your services in production, including on-call\nImprove performance of our Postgres-heavy order flows\nReview code and mentor junior engineers"},
    {"recruiter": "rachel@techcorp.com", "title": "Frontend Developer", "company": "TechCorp", "location": "Bengaluru",
     "skills": "react, typescript, tailwind, figma", "type": "Full-time", "mode": "Hybrid", "seniority": "Mid-Senior",
     "exp": (2, 6), "salary": (16, 28), "openings": 2, "benefits": _TECHCORP_BENEFITS,
     "description": "Work on the seller dashboard used by 2 lakh small businesses every day. Fast, accessible, well designed UI.",
     "responsibilities": "Build features in React and TypeScript\nContribute to our design system with the design team\nKeep the dashboard fast on low-end devices"},
    {"recruiter": "rachel@techcorp.com", "title": "Data Analyst", "company": "TechCorp", "location": "Remote",
     "skills": "sql, python, tableau, statistics", "type": "Full-time", "mode": "Remote", "seniority": "Associate",
     "exp": (1, 3), "salary": (10, 16), "openings": 1, "benefits": _TECHCORP_BENEFITS,
     "description": "Help category teams understand what sells and why. SQL every day, Python when it helps.",
     "responsibilities": "Answer business questions with SQL and clear charts\nBuild and maintain Tableau dashboards\nDesign and read A/B tests with product managers"},
    {"recruiter": "rachel@techcorp.com", "title": "Mobile Developer", "company": "TechCorp", "location": "Bengaluru",
     "skills": "react native, typescript, ios, android", "type": "Full-time", "mode": "Hybrid", "seniority": "Mid-Senior",
     "exp": (3, 6), "salary": (20, 32), "openings": 1, "benefits": _TECHCORP_BENEFITS,
     "description": "Build the TechCorp app used by sellers every day. Offline-first, fast and reliable.",
     "responsibilities": "Ship features in React Native for iOS and Android\nImprove offline sync and startup time\nWork with backend engineers on API design"},
    {"recruiter": "rachel@techcorp.com", "title": "Site Reliability Engineer", "company": "TechCorp", "location": "Remote",
     "skills": "kubernetes, terraform, aws, prometheus", "type": "Full-time", "mode": "Remote", "seniority": "Senior",
     "exp": (4, 8), "salary": (28, 42), "openings": 1, "benefits": _TECHCORP_BENEFITS,
     "description": "Keep the marketplace up during sale days when traffic jumps 10x. Automate, measure, improve.",
     "responsibilities": "Run our Kubernetes platform on AWS\nOwn SLOs, alerting and incident reviews\nBuild tooling that makes deploys safe and boring"},
    {"recruiter": "rachel@techcorp.com", "title": "QA Automation Engineer", "company": "TechCorp", "location": "Pune",
     "skills": "selenium, python, api testing, ci/cd", "type": "Full-time", "mode": "On-site", "seniority": "Mid-Senior",
     "exp": (2, 5), "salary": (12, 20), "openings": 2, "benefits": _TECHCORP_BENEFITS,
     "description": "Build the test automation that lets us release twice a day with confidence.",
     "responsibilities": "Grow our UI and API test suites\nKeep CI fast and reliable\nWork with developers on testability"},
    # --- FinFlow (Marcus) ---
    {"recruiter": "marcus@finflow.io", "title": "Machine Learning Engineer", "company": "FinFlow", "location": "Remote",
     "skills": "python, pytorch, mlops, sql", "type": "Full-time", "mode": "Remote", "seniority": "Mid-Senior",
     "exp": (3, 6), "salary": (25, 40), "openings": 1, "benefits": _FINFLOW_BENEFITS,
     "description": "Build the credit and fraud models behind FinFlow lending. Real money, real impact, strong ML infra.",
     "responsibilities": "Train and ship credit risk and fraud models\nOwn model monitoring and retraining pipelines\nWork with risk and compliance teams"},
    {"recruiter": "marcus@finflow.io", "title": "Full Stack Developer", "company": "FinFlow", "location": "Mumbai",
     "skills": "python, django, react, postgresql", "type": "Full-time", "mode": "Hybrid", "seniority": "Mid-Senior",
     "exp": (2, 5), "salary": (18, 28), "openings": 2, "benefits": _FINFLOW_BENEFITS,
     "description": "Own invoicing features from database to UI for 80,000 small businesses.",
     "responsibilities": "Build features across Django and React\nTalk to customers with the product team\nKeep our payment flows correct and well tested"},
    {"recruiter": "marcus@finflow.io", "title": "DevOps Engineer", "company": "FinFlow", "location": "Remote",
     "skills": "aws, kubernetes, terraform, docker", "type": "Full-time", "mode": "Remote", "seniority": "Mid-Senior",
     "exp": (3, 7), "salary": (22, 36), "openings": 1, "benefits": _FINFLOW_BENEFITS,
     "description": "Run PCI-compliant infrastructure for a payments company. Security and automation first.",
     "responsibilities": "Manage AWS infrastructure with Terraform\nRun Kubernetes clusters and CI/CD\nHelp us pass PCI DSS audits"},
    {"recruiter": "marcus@finflow.io", "title": "Product Designer", "company": "FinFlow", "location": "Remote",
     "skills": "figma, ux research, prototyping", "type": "Full-time", "mode": "Remote", "seniority": "Mid-Senior",
     "exp": (3, 6), "salary": (18, 30), "openings": 1, "benefits": _FINFLOW_BENEFITS,
     "description": "Design the flows that move money for thousands of small businesses.",
     "responsibilities": "Run research with business owners\nDesign end-to-end flows in Figma\nWork closely with engineers through launch"},
    {"recruiter": "marcus@finflow.io", "title": "Backend Engineer, Payments", "company": "FinFlow", "location": "Mumbai",
     "skills": "java, spring boot, postgresql, kafka", "type": "Full-time", "mode": "On-site", "seniority": "Senior",
     "exp": (4, 8), "salary": (30, 45), "openings": 1, "benefits": _FINFLOW_BENEFITS,
     "description": "Work on the payouts engine that settles crores every day. Correctness matters more than speed.",
     "responsibilities": "Build payment and settlement services in Java\nDesign for idempotency and exactly-once processing\nWork with banking partners on integrations"},
    {"recruiter": "marcus@finflow.io", "title": "Data Engineer", "company": "FinFlow", "location": "Remote",
     "skills": "python, spark, airflow, sql", "type": "Contract", "mode": "Remote", "seniority": "Mid-Senior",
     "exp": (3, 6), "salary": (20, 30), "openings": 1, "benefits": "Remote\n12 month contract, extension likely",
     "description": "Build the data platform our risk and finance teams rely on. 12 month contract.",
     "responsibilities": "Build batch pipelines in Spark and Airflow\nModel data for analytics\nImprove data quality checks"},
    # --- Nimbus Health (Ananya) ---
    {"recruiter": "ananya@nimbushealth.in", "title": "Android Developer", "company": "Nimbus Health", "location": "Hyderabad",
     "skills": "kotlin, android, jetpack compose, firebase", "type": "Full-time", "mode": "Hybrid", "seniority": "Mid-Senior",
     "exp": (3, 6), "salary": (18, 28), "openings": 1, "benefits": _NIMBUS_BENEFITS,
     "description": "Build the Nimbus doctor app that has to work in clinics with patchy internet.",
     "responsibilities": "Build features in Kotlin and Compose\nOwn offline sync for patient records\nImprove performance on budget phones"},
    {"recruiter": "ananya@nimbushealth.in", "title": "Data Scientist", "company": "Nimbus Health", "location": "Hyderabad",
     "skills": "python, nlp, pytorch, sql", "type": "Full-time", "mode": "Hybrid", "seniority": "Mid-Senior",
     "exp": (2, 5), "salary": (20, 32), "openings": 1, "benefits": _NIMBUS_BENEFITS,
     "description": "Turn millions of clinical notes into tools that save doctors time.",
     "responsibilities": "Build NLP models for clinical text\nWork with doctors to label and validate data\nShip models into the product with the engineering team"},
    {"recruiter": "ananya@nimbushealth.in", "title": "Product Manager", "company": "Nimbus Health", "location": "Bengaluru",
     "skills": "product strategy, user research, analytics, sql", "type": "Full-time", "mode": "Hybrid", "seniority": "Senior",
     "exp": (4, 8), "salary": (30, 45), "openings": 1, "benefits": _NIMBUS_BENEFITS,
     "description": "Own the patient experience: booking, reminders and follow-ups for 3,000 clinics.",
     "responsibilities": "Set the roadmap for patient-facing products\nSpend time in clinics with doctors and staff\nWork with design and engineering from discovery to launch"},
    {"recruiter": "ananya@nimbushealth.in", "title": "Security Engineer", "company": "Nimbus Health", "location": "Remote",
     "skills": "application security, aws, python, penetration testing", "type": "Full-time", "mode": "Remote", "seniority": "Mid-Senior",
     "exp": (3, 7), "salary": (24, 38), "openings": 1, "benefits": _NIMBUS_BENEFITS,
     "description": "Protect patient data. Own application and cloud security for a small, fast team.",
     "responsibilities": "Run threat modelling with product teams\nAutomate security checks in CI\nLead our compliance work for health data"},
    # --- Orbit Logistics (Vikram) ---
    {"recruiter": "vikram@orbitlogistics.in", "title": "Senior Go Engineer", "company": "Orbit Logistics", "location": "Pune",
     "skills": "go, grpc, postgresql, kafka, kubernetes", "type": "Full-time", "mode": "Hybrid", "seniority": "Senior",
     "exp": (5, 9), "salary": (35, 50), "openings": 2, "benefits": _ORBIT_BENEFITS,
     "description": "Build the tracking platform that follows a million parcels a day in real time.",
     "responsibilities": "Design and build high-throughput Go services\nOwn our event streaming on Kafka\nLead technical design reviews"},
    {"recruiter": "vikram@orbitlogistics.in", "title": "Operations Data Analyst", "company": "Orbit Logistics", "location": "Pune",
     "skills": "sql, excel, power bi, python", "type": "Full-time", "mode": "On-site", "seniority": "Entry level",
     "exp": (0, 2), "salary": (6, 10), "openings": 3, "benefits": _ORBIT_BENEFITS,
     "description": "Find where deliveries get delayed and help fix it. Great first analytics role.",
     "responsibilities": "Build daily operations reports in Power BI\nDig into delays with SQL\nPresent findings to hub managers"},
    {"recruiter": "vikram@orbitlogistics.in", "title": "Engineering Manager", "company": "Orbit Logistics", "location": "Pune",
     "skills": "people management, go, system design, agile", "type": "Full-time", "mode": "Hybrid", "seniority": "Director",
     "exp": (8, 14), "salary": (55, 80), "openings": 1, "benefits": _ORBIT_BENEFITS,
     "description": "Lead a team of 8 engineers working on route planning.",
     "responsibilities": "Hire, grow and support a team of 8\nOwn delivery for the route planning roadmap\nStay hands-on in design reviews"},
    # --- Brightpath Learning (Meera) ---
    {"recruiter": "meera@brightpath.in", "title": "Flutter Developer", "company": "Brightpath Learning", "location": "Remote",
     "skills": "flutter, dart, firebase", "type": "Full-time", "mode": "Remote", "seniority": "Associate",
     "exp": (1, 3), "salary": (10, 16), "openings": 1, "benefits": _BRIGHTPATH_BENEFITS,
     "description": "Build the Brightpath learning app that students use on the bus, in 8 languages.",
     "responsibilities": "Build features in Flutter for Android and iOS\nWork on offline video and quizzes\nShip every week"},
    {"recruiter": "meera@brightpath.in", "title": "UX Writer", "company": "Brightpath Learning", "location": "Remote",
     "skills": "ux writing, content strategy, figma", "type": "Part-time", "mode": "Remote", "seniority": "Mid-Senior",
     "exp": (2, 5), "salary": (8, 12), "openings": 1, "benefits": _BRIGHTPATH_BENEFITS,
     "description": "Make learning to code feel less scary through clear, friendly words. 25 hours a week.",
     "responsibilities": "Write product copy and onboarding\nBuild our voice and tone guide\nWork with translators across 8 languages"},
    {"recruiter": "meera@brightpath.in", "title": "Customer Success Intern", "company": "Brightpath Learning", "location": "Delhi",
     "skills": "communication, excel, crm", "type": "Internship", "mode": "Remote", "seniority": "Internship",
     "exp": (0, 1), "salary": (3, 4), "openings": 2, "benefits": "Stipend\nCertificate and letter of recommendation\nPre-placement offer for top interns",
     "description": "Help colleges get the most out of Brightpath. 6 month internship.",
     "responsibilities": "Onboard new colleges\nRun feedback calls with students\nKeep our CRM tidy"},
]

# Seeker swipes: (seeker email, job title, liked?). Aisha is left untouched so she can be used for a live demo.
SEEKER_SWIPES = [
    ("dev@demo.com", "Frontend Developer", True), ("dev@demo.com", "Full Stack Developer", True), ("dev@demo.com", "DevOps Engineer", False),
    ("sara@demo.com", "Data Analyst", True), ("sara@demo.com", "Machine Learning Engineer", True), ("sara@demo.com", "Frontend Developer", False),
    ("sara@demo.com", "Data Scientist", True),
    ("priya@demo.com", "Backend Engineer", True), ("priya@demo.com", "Full Stack Developer", True), ("priya@demo.com", "Product Manager", False),
    ("omar@demo.com", "Backend Engineer", True), ("omar@demo.com", "DevOps Engineer", True), ("omar@demo.com", "Site Reliability Engineer", True),
    ("lena@demo.com", "Frontend Developer", True), ("lena@demo.com", "Product Designer", True), ("lena@demo.com", "UX Writer", True),
    ("kabir@demo.com", "Backend Engineer", True), ("kabir@demo.com", "Backend Engineer, Payments", True), ("kabir@demo.com", "Data Engineer", False),
    ("grace@demo.com", "Data Scientist", True), ("grace@demo.com", "Machine Learning Engineer", True), ("grace@demo.com", "Data Analyst", True),
    ("hana@demo.com", "Product Designer", True), ("hana@demo.com", "Frontend Developer", False),
    ("ethan@demo.com", "Android Developer", True), ("ethan@demo.com", "Mobile Developer", True), ("ethan@demo.com", "Flutter Developer", False),
    ("daniel@demo.com", "Site Reliability Engineer", True), ("daniel@demo.com", "DevOps Engineer", True), ("daniel@demo.com", "Senior Go Engineer", True),
    ("emma@demo.com", "Product Manager", True), ("emma@demo.com", "Data Analyst", False),
    ("sofia@demo.com", "QA Automation Engineer", True), ("sofia@demo.com", "Backend Engineer", False),
    ("lucas@demo.com", "Full Stack Developer", True), ("lucas@demo.com", "Frontend Developer", True), ("lucas@demo.com", "Backend Engineer", True),
    ("clara@demo.com", "Operations Data Analyst", True), ("clara@demo.com", "Data Analyst", True),
    ("tomas@demo.com", "Senior Go Engineer", True), ("tomas@demo.com", "Backend Engineer, Payments", False), ("tomas@demo.com", "Backend Engineer", True),
    ("leila@demo.com", "UX Writer", True), ("leila@demo.com", "Product Designer", False),
    ("adam@demo.com", "Security Engineer", True), ("adam@demo.com", "Site Reliability Engineer", False),
    ("chloe@demo.com", "Flutter Developer", True), ("chloe@demo.com", "Mobile Developer", True),
    ("isabel@demo.com", "Machine Learning Engineer", True), ("isabel@demo.com", "Data Scientist", True), ("isabel@demo.com", "Data Engineer", True),
]

# Recruiter decisions on candidates who liked their jobs: (candidate email, job title, liked?)
RECRUITER_SWIPES = [
    ("sara@demo.com", "Data Analyst", True),
    ("omar@demo.com", "DevOps Engineer", True),
    ("lena@demo.com", "Product Designer", True),
    ("grace@demo.com", "Data Scientist", True),
    ("ethan@demo.com", "Android Developer", True),
    ("daniel@demo.com", "Senior Go Engineer", True),
    ("tomas@demo.com", "Senior Go Engineer", True),
    ("emma@demo.com", "Product Manager", True),
    ("isabel@demo.com", "Machine Learning Engineer", True),
    ("leila@demo.com", "UX Writer", True),
    ("sofia@demo.com", "QA Automation Engineer", False),
    ("clara@demo.com", "Data Analyst", False),
    ("hana@demo.com", "Product Designer", False),
]

# Matches that have since been ended by one side
UNMATCHED = [("tomas@demo.com", "Senior Go Engineer")]

# Messages from the Contact Us page: (name, email, topic, message, resolved?)
CONTACT_MESSAGES = [
    ("Neha Gupta", "neha.gupta@example.com", "recruiting", "We're a 40 person startup in Pune. Can we post more than five roles at once, and is there a team plan?", False),
    ("Rohan Das", "rohan.das@example.com", "support", "My voice intro uploads from my laptop but not from my phone. It just keeps loading.", False),
    ("Dev Patel", "dev@demo.com", "privacy", "If I unmatch with a company, do they still keep my email address?", True),
    ("Kavya Menon", "kavya.m@example.com", "general", "Love the idea. Are you planning to add internships for first-year students?", False),
    ("Arjun Pillai", "arjun.pillai@example.com", "recruiting", "How do we verify our company page? A few candidates asked if we're legit.", True),
]
