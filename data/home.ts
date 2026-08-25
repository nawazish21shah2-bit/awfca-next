export const hero = {
  brand: "AWFCA",
  brandFull: "Arrahman Welfare Foundation Canada",
  title: "Hope that reaches families who need it most",
  text: "A CRA-registered Canadian charity delivering food, education, healthcare, and emergency relief with compassion and poverty relief.",
  cta: { label: "Donate Now", href: "/donate" },
  secondaryCta: { label: "Explore Projects", href: "/projects" },
  counter: { label: "Funds Reach Direct Aid", value: 0, suffix: "" },
  benefits: [
    {
      title: "Transparent Giving",
      text: "We publish reports and updates so you can see how donations create measurable impact.",
    },
    {
      title: "Zakat-Eligible Projects",
      text: "All AWFCA projects are designed to be Zakat-eligible, helping you fulfill your charitable obligations.",
    },
    {
      title: "Direct Community Impact",
      text: "Your support helps deliver food packages, scholarships, medical care, and emergency relief.",
    },
  ],
  // bg: "/images/awfca/home/food-bank.jpg",
  bg: "/images/awfca/home/hero-bg-image-silver.jpg",
};

export const about = {
  eyebrow: "About AWFCA",
  title: "Fighting poverty with compassion and sustainable support",
  text: "We are a non-profit charity committed to ending poverty and helping deserving people. Our volunteers work tirelessly to provide essential resources to families and individuals struggling to make ends meet.",
  images: [
    "/images/awfca/home/IMG-20241224-WA0019-2048x1727.jpg",
    // "/images/awfca/home/about-front.webp",
    // "/images/awfca/home/about-back.jpg",
  ],
  mission: {
    title: "Our Mission",
    text: "To fight poverty and create sustainable solutions that empower people to overcome hardship and build better futures.",
  },
  vision: {
    title: "Our Vision",
    text: "The betterment of society and humanity by helping destitute, deserving, and skilled families with a constructive approach.",
  },
  cta: { label: "Learn More About Us", href: "/about" },
};

export const services = {
  eyebrow: "Our Projects",
  title: "Dedicated projects that uplift families and communities",
  contactNote: "Have questions about our projects?",
  items: [
    {
      slug: "humanitarian-aid-programs",
      title: "Humanitarian Aid",
      text: "Clean water, emergency relief, nutritious food support, and essential healthcare for communities facing hardship.",
      href: "/projects?category=humanitarian-aid",
    },
    {
      slug: "educational-skills-development-programs",
      title: "Education & Skills",
      text: "Scholarships and computer training that open doors to opportunity for students and youth.",
      href: "/projects?category=educational-skills",
    },
    {
      slug: "social-welfare-and-community-support-programs",
      title: "Social Welfare",
      text: "Orphan support, New Beginnings program, and community campaigns that restore dignity and hope.",
      href: "/projects?category=social-welfare",
    },
    {
      slug: "religious-and-charitable-giving-programs",
      title: "Religious & Charitable Giving",
      text: "Zakat, Sadaqah, Fidyaa, Qurbani, and seasonal giving opportunities for spiritual fulfillment.",
      href: "/projects?category=religious-giving",
    },
  ],
};

export const whyChooseUs = {
  eyebrow: "Why Choose Us",
  title: "Why supporters trust AWFCA",
  text: "As a CRA-registered charity, we hold ourselves to high standards of accountability. Every donation is directed toward measurable change for families fighting poverty.",
  image: "/images/awfca/home/why-choose.jpg",
  items: [
    {
      title: "Direct Aid Focus",
      text: "We focus on delivering high-impact projects that improve lives and strengthen communities.",
    },
    {
      title: "CRA-Registered Charity",
      text: "We provide tax receipts and operate with open reporting and clear accountability.",
    },
    {
      title: "Volunteer-Led Approach",
      text: "Dedicated volunteers and local partners help deliver projects effectively and maximize the impact of your donations.",
    },
    {
      title: "Transparent Reporting",
      text: "Explore our annual reports and project updates to see the impact of your support.",
    },
  ],
};

export const projects = {
  eyebrow: "Featured Project",
  title: "Collective Wedding Project",
  text: "Part of our New Beginnings project, the Collective Wedding initiative helps families celebrate special moments with dignity and community support, easing the financial burden of wedding expenses.",
  image: "/images/awfca/home/collective-wedding-program.jpg",
  initiatives: [
    "Wedding Expense Support",
    "Community Celebration",
    "Family Dignity",
    "New Beginnings",
  ],
  cta: { label: "Learn More", href: "/projects?category=social-welfare" },
  profile: {
    name: "AWFCA Team",
    role: "Community Support",
    image: "/images/awfca/team/abdul-hafeez-khan.png",
  },
};

export const volunteersSection = {
  eyebrow: "Our Team",
  title: "Meet the people driving AWFCA’s mission forward",
};

export const keyFacts = {
  eyebrow: "Our Impact",
  title: "Impact figures behind our charity work",
  giftNote: {
    prefix: "Your monthly",
    linkLabel: "donation",
    linkHref: "/donate",
    suffix:
      " helps AWFCA deliver food packages, scholarships, emergency relief, healthcare and much more to families in need.",
  },
  itemBullets: [],
  items: [
    {
      label: "People Helped",
      value: 250,
      suffix: "K+",
      image: "/images/awfca/home/New_Beginnings_Impact.png",
      text: "Communities supported through food, healthcare, education, and emergency relief.",
    },
    {
      label: "New Beginnings Impact",
      value: 1750,
      suffix: "+",
      image: "/images/awfca/home/New Beginnings Impact.jpg",
      text: "Families supported through our New Beginnings program with essential resources and community assistance.",
    },
    {
      label: "Active Volunteers",
      value: 100,
      suffix: "+",
      image: "/images/awfca/projects/helping-hands.jpg",
      text: "Volunteers helping deliver projects with care, integrity, and compassion.",
    },
  ],
};

export const coreFeatures = {
  eyebrow: "Core Features",
  title: "What makes supporting AWFCA meaningful",
  text: "We combine compassionate service with clear accountability so donors can give confidently and communities receive dignified, lasting support.",
  features: [
    {
      title: "Secure Online Giving",
    },
    {
      title: "Zakat & Sadaqah Options",
    },
  ],
  bullets: [
    "Support verified projects across humanitarian aid, education, and community welfare.",
    "Receive updates, reports, and tax receipts for eligible donations.",
  ],
  highlight: "Serving communities with compassion and accountability",
  images: [
    "/images/feature-image-1-silver.jpg",
    "/images/feature-image-2-silver.jpg",
  ],
  cta: { label: "Get in Touch", href: "/contact" },
  stat: { value: 200, suffix: "+", label: "Food packages monthly" },
};

export const testimonials = {
  eyebrow: "Testimonials",
  title: "Stories of trust, impact, and hope",
  image: "/images/testimonials-hero.jpg",
  items: [
    {
      name: "Anonymous Donor",
      role: "Monthly Supporter",
      avatar: "/images/awfca/home/avatar.png",
      gender: "male",
      quote:
        "Supporting AWFCA gives me confidence that my donation reaches real families through food packages, education support, and emergency relief. I've seen firsthand how their transparent approach ensures every contribution makes a meaningful difference in the lives of those struggling to make ends meet.",
    },
    {
      name: "Anonymous Beneficiary",
      role: "Program Recipient",
      avatar: "/images/awfca/home/avatar.png",
      gender: "female",
      quote:
        "The New Beginnings program helped my family get back on our feet with essential resources and community assistance when we needed it most. The support we received went beyond just material help—it gave us hope and a pathway to rebuild our lives with dignity.",
    },
    {
      name: "Anonymous Volunteer",
      role: "Community Volunteer",
      avatar: "/images/awfca/home/avatar.png",
      gender: "male",
      quote:
        "Seeing students receive scholarships and families receive Ramadan support reminds me why this work matters every single day. The impact is visible and immediate—children getting access to education, families having food on their table during holy months, and communities coming together to support one another.",
    },
    {
      name: "Anonymous Donor",
      role: "Zakat Giver",
      avatar: "/images/awfca/home/avatar.png",
      gender: "female",
      quote:
        "I trust AWFCA to deliver my Zakat to those who truly need it. Their transparency and community-focused approach give me peace of mind. Knowing that my religious obligation is fulfilled through a well-organized, accountable system that directly benefits the most vulnerable members of our community means everything to me.",
    },
  ],
};

export const faqSection = {
  eyebrow: "FAQ'S",
  title: "Frequently Asked Questions",
  text: "Learn how AWFCA accepts <a href=\"/donate\">donations</a>, supports <a href=\"/projects\">Zakat-eligible projects</a>, and keeps supporters informed about <a href=\"/about\">impact</a>.",
  image: "/images/awfca/home/food-bank.jpg",
  ctaBox: {
    title: "Let’s connect and make a difference",
    text: "Have questions about donations, volunteering, or our projects? Our team is here to help.",
    cta: { label: "Contact Us Now", href: "/contact" },
  },
  viewAllBtn: {
    btn: { label: "View All FAQ's", href: "/faqs" },
  }
};

export const blogSection = {
  eyebrow: "Latest Updates",
  title: "Stories, updates, and impact that inspire change",
  text: "Stay informed with the latest AWFCA campaigns, field stories, emergency responses, and transparent impact updates.",
  cta: { label: "View All Updates", href: "/blog" },
};

export const donationPresets = [25, 50, 100, 250, 500, 1000];

export const heroSlides = [
  {
    title: "Hope that reaches families who need it most",
    description:
      "A CRA-registered Canadian charity delivering food, education, healthcare, and emergency relief with compassion and poverty relief.",
    image: "/images/awfca/home/hero-bg-image-silver.jpg",
    donateUrl: "https://app.irm.io/awfca.ca",
    learnMoreHref: "/projects",
  },
  {
    title: "Empowering newlyweds for a brighter future",
    description:
      "Join us in supporting financially challenged newlywed couples in Pakistan. Help provide essential household items to start their new life with dignity and hope.",
    image: "/images/awfca/projects/new-beginnings.jpg",
    donateUrl: "https://app.irm.io/awfca.ca/newbeginningsprogram",
    learnMoreHref: "/projects/new-beginnings-program",
  },
  {
    title: "Caring for orphans, building brighter tomorrows",
    description:
      "Help provide love, shelter, and education to orphaned children in Chitral. Together, we can give them the support they need to grow and thrive.",
    image: "/images/awfca/projects/orphan-support.jpg",
    donateUrl: "https://app.irm.io/awfca.ca/orphansupport",
    learnMoreHref: "/projects/orphan-support-project",
  },
  {
    title: "Clean water, healthier communities",
    description:
      "Access to clean water is a basic human right. AWFCA's Clean Water Project helps families secure safe drinking water through treatment plants and hand pumps.",
    image: "/images/awfca/projects/clean-water.webp",
    donateUrl: "https://app.irm.io/awfca.ca/cleanwaterproject",
    learnMoreHref: "/projects/clean-water-project",
  },
  {
    title: "Breaking barriers, building futures through education",
    description:
      "Our Student Scholarship program provides deserving students with tuition, books, uniforms, and academic supplies — empowering them to achieve their full potential.",
    image: "/images/awfca/home/student-scholarship-slide.jpg",
    donateUrl: "https://app.irm.io/awfca.ca/studentscholarship",
    learnMoreHref: "/projects/student-scholarship-breaking-barriers-building-futures",
  },
];
